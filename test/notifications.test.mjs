import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';

await import('../build-worker.mjs');
const {
    default: worker,
    dailyReminderJob,
    ensureNoticeTables,
    queueNotice,
    dbNoticeOnce,
    ensureDailyNoticeForLearner,
    sendEmail,
    adminPortal,
    awardStats,
    claimDayReward,
    learnerWindowOpen
} = await import('../dist/server/index.js');

async function createTestDb({legacyBrokenIndex = false} = {}) {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys=ON;');
    const {entries} = JSON.parse(await readFile(new URL('../drizzle/meta/_journal.json', import.meta.url), 'utf8'));
    for (const {tag} of entries) {
        if (legacyBrokenIndex && tag === '0005_notifications_dedupe') continue;
        const sql = await readFile(new URL('../drizzle/' + tag + '.sql', import.meta.url), 'utf8');
        db.exec(sql);
        if (legacyBrokenIndex && tag === '0004_notifications') {
            db.exec('CREATE UNIQUE INDEX IF NOT EXISTS portal_notifications_once ON portal_notifications(uid,kind);');
        }
    }
    const statement = (sql, params = []) => {
        const query = db.prepare(sql);
        return {
            bind: (...values) => statement(sql, values),
            first: key => {
                const row = query.get(...params);
                return key ? row?.[key] ?? null : row ?? null;
            },
            all: () => ({results: query.all(...params)}),
            run: () => ({meta: {changes: Number(query.run(...params).changes)}})
        };
    };
    const DB = {
        prepare: statement,
        batch(steps) {
            db.exec('BEGIN');
            try {
                const results = steps.map(step => step.run());
                db.exec('COMMIT');
                return results;
            } catch (error) {
                db.exec('ROLLBACK');
                throw error;
            }
        }
    };
    return {db, DB};
}

function startWebhookServer() {
    const received = [];
    let failMode = false;
    const server = http.createServer(async (req, res) => {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (failMode) {
            res.writeHead(500, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({error: 'Simulated webhook outage'}));
            return;
        }
        received.push({
            auth: req.headers.authorization || null,
            ...body
        });
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({accepted: true}));
    });
    return new Promise(resolve => {
        server.listen(0, '127.0.0.1', () => {
            const addr = server.address();
            resolve({
                url: `http://127.0.0.1:${addr.port}/email`,
                received,
                setFailMode: v => { failMode = v; },
                close: () => new Promise(r => server.close(r))
            });
        });
    });
}

test('legacy database with broken (uid, kind) unique index upgrades cleanly and allows multiple admin reminders', async () => {
    const {db, DB} = await createTestDb({legacyBrokenIndex: true});
    const now = Date.UTC(2026, 11, 9, 4, 0, 0); // 09:30 IST on 2026-12-09
    db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
        .run('u1', 'Asha', 'asha@example.com', now, now);
    db.prepare('INSERT INTO portal_notifications (uid, kind, title, body, created_at) VALUES (?, ?, ?, ?, ?)')
        .run('u1', 'welcome', 'Welcome', 'Hello', now);

    await ensureNoticeTables(DB);

    const first = await queueNotice(DB, {}, 'u1', 'reminder', 'Reminder 1', 'Body 1', 'asha@example.com', now + 1000);
    const second = await queueNotice(DB, {}, 'u1', 'reminder', 'Reminder 2', 'Body 2', 'asha@example.com', now + 2000);
    assert.equal(first.inserted, true);
    assert.equal(second.inserted, true);

    const rows = db.prepare('SELECT kind, dedupe_key FROM portal_notifications WHERE uid = ? ORDER BY id').all('u1');
    assert.equal(rows.length, 3);
    assert.equal(rows[0].dedupe_key, 'welcome');
    assert.equal(rows[1].dedupe_key, null);
    assert.equal(rows[2].dedupe_key, null);
});

test('dailyReminderJob skips before 8:00 AM IST, triggers once per IST day after 8:00 AM IST, and delivers automatic emails via webhook', async () => {
    const webhook = await startWebhookServer();
    try {
        const {db, DB} = await createTestDb();
        const env = {
            DB,
            JIET_EMAIL_WEBHOOK: webhook.url,
            JIET_EMAIL_WEBHOOK_SECRET: 'test-secret',
            APP_URL: 'https://jiet.example.com'
        };
        const tEarly = Date.UTC(2026, 11, 9, 2, 0, 0); // 07:30 IST
        db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
            .run('u1', 'Asha', 'asha@example.com', tEarly, tEarly);
        db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
            .run('u2', 'Vikram', 'vikram@example.com', tEarly, tEarly);
        db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 1)')
            .run('u3', 'Locked', 'locked@example.com', tEarly, tEarly);

        // Complete all 12 sessions for u2 to verify daily wheel reminder path
        for (let i = 0; i < 12; i++) {
            db.prepare('INSERT INTO portal_completions (uid, session, completed_at) VALUES (?, ?, ?)').run('u2', i, tEarly);
        }

        // Before 8:00 AM IST -> should skip automatically
        const earlyResult = await dailyReminderJob(env, {now: tEarly});
        assert.equal(earlyResult.skipped, 'before_trigger_hour');
        assert.equal(webhook.received.length, 0);

        // At 08:15 IST -> should trigger in-app notifications AND emails for active learners only (u1, u2)
        const tMorning = Date.UTC(2026, 11, 9, 2, 45, 0); // 08:15 IST
        const morningResult = await dailyReminderJob(env, {now: tMorning});
        assert.equal(morningResult.ok, true);
        assert.equal(morningResult.day, '2026-12-09');
        assert.equal(morningResult.learnersChecked, 2);
        assert.equal(morningResult.notificationsCreated, 2);
        assert.equal(morningResult.emailsSent, 2);
        assert.equal(morningResult.emailFailed, 0);
        assert.equal(morningResult.emailProvider, 'Webhook');
        assert.equal(webhook.received.length, 2);
        assert.equal(webhook.received[0].auth, 'Bearer test-secret');
        assert.equal(webhook.received[0].to, 'asha@example.com');
        assert.match(webhook.received[0].text, /12 pending sessions/);
        assert.match(webhook.received[0].html, /Aptitude To Algorithm/);
        assert.equal(webhook.received[1].to, 'vikram@example.com');
        assert.match(webhook.received[1].subject, /Daily MCQ wheel reminder/);

        // Re-running on the same IST day -> deduplicated (0 duplicates, 0 duplicate emails)
        const repeatResult = await dailyReminderJob(env, {now: tMorning + 600000});
        assert.equal(repeatResult.notificationsCreated, 0);
        assert.equal(repeatResult.emailsSent, 0);
        assert.equal(webhook.received.length, 2);

        // Next IST day (2026-12-10 at 08:05 IST) -> triggers again automatically!
        const tNextDay = Date.UTC(2026, 11, 10, 2, 35, 0);
        const nextDayResult = await dailyReminderJob(env, {now: tNextDay});
        assert.equal(nextDayResult.day, '2026-12-10');
        assert.equal(nextDayResult.notificationsCreated, 2);
        assert.equal(nextDayResult.emailsSent, 2);
        assert.equal(webhook.received.length, 4);
    } finally {
        await webhook.close();
    }
});

test('failed daily email is recorded and automatically retried on next scheduler run when webhook recovers', async () => {
    const webhook = await startWebhookServer();
    try {
        const {db, DB} = await createTestDb();
        const env = {DB, JIET_EMAIL_WEBHOOK: webhook.url};
        const now = Date.UTC(2026, 11, 9, 3, 0, 0); // 08:30 IST
        db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
            .run('u1', 'Asha', 'asha@example.com', now, now);

        webhook.setFailMode(true);
        const firstRun = await dailyReminderJob(env, {now});
        assert.equal(firstRun.notificationsCreated, 1);
        assert.equal(firstRun.emailsSent, 0);
        assert.equal(firstRun.emailFailed, 1);

        let row = db.prepare('SELECT email_status, email_error FROM portal_notifications WHERE uid = ?').get('u1');
        assert.equal(row.email_status, 'failed');
        assert.match(row.email_error, /500/);

        // Webhook recovers -> next tick retries email without creating a duplicate in-app notification
        webhook.setFailMode(false);
        const retryRun = await dailyReminderJob(env, {now: now + 60000});
        assert.equal(retryRun.notificationsCreated, 0);
        assert.equal(retryRun.emailsRetried, 1);
        assert.equal(retryRun.emailsSent, 1);
        assert.equal(webhook.received.length, 1);

        row = db.prepare('SELECT email_status, email_error, emailed_at FROM portal_notifications WHERE uid = ?').get('u1');
        assert.equal(row.email_status, 'sent');
        assert.equal(row.email_error, null);
        assert.ok(row.emailed_at > 0);
    } finally {
        await webhook.close();
    }
});

test('worker serves all frontend stylesheets, visual assets, Coding Too Simple PDF, and status/feedback APIs', async () => {
    const {DB} = await createTestDb();
    const env = {DB};
    for (const path of ['/', '/favicon.ico', '/style.css', '/gmail.css', '/landing.css', '/powerbi.css', '/app.js', '/aptitude-studio.js', '/qr.js', '/assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf', '/assets/icon-192.png', '/assets/icon-512.png', '/assets/icon-maskable-512.png', '/assets/apple-touch-icon.png', '/assets/aptitude-studio.jpg', '/assets/communication-bridge.jpg', '/assets/visual-campus-real.jpg', '/assets/visual-deadlines-real.jpg', '/assets/visual-platforms-real.jpg', '/assets/visual-network-real.jpg', '/api/status', '/api/feedback']) {
        const res = await worker.fetch(new Request('http://localhost:3000' + path), env);
        assert.equal(res.status, 200, `Expected 200 for ${path}, got ${res.status}`);
    }
    const pdfRes = await worker.fetch(new Request('http://localhost:3000/assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf'), env);
    assert.equal(pdfRes.headers.get('Content-Type'), 'application/pdf');
    const homeRes = await worker.fetch(new Request('http://localhost:3000/'), env);
    const csp = homeRes.headers.get('Content-Security-Policy') || '';
    assert.equal(csp.includes("frame-ancestors 'none'"), false);
});

test('sendEmail handles custom EMAIL_SENDER transport cleanly', async () => {
    const sentMessages = [];
    const env = {
        EMAIL_PROVIDER: 'Gmail SMTP',
        EMAIL_SENDER: async payload => {
            sentMessages.push(payload);
            return {sent: true, provider: 'Gmail SMTP'};
        }
    };
    const res = await sendEmail(env, {
        to: 'Student@Example.com',
        subject: 'Daily reminder',
        text: 'Complete your practice today.',
        template: 'reminder'
    });
    assert.equal(res.sent, true);
    assert.equal(res.provider, 'Gmail SMTP');
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to, 'student@example.com');
    assert.equal(sentMessages[0].senderEmail, 'kapilnarula27july@gmail.com');
    assert.equal(sentMessages[0].replyTo, 'kapilnarula27july@gmail.com');
    assert.match(sentMessages[0].from, /kapilnarula27july@gmail\.com/);
    assert.match(sentMessages[0].html, /kapilnarula27july@gmail\.com/);
    assert.match(sentMessages[0].html, /Complete your practice today\./);
});

test('adminPortal sends repeat template messages, triggers daily reminders, sends test email, and reports assessment metrics', async () => {
    const webhook = await startWebhookServer();
    try {
        const {db, DB} = await createTestDb();
        const now = Date.UTC(2026, 11, 9, 4, 0, 0); // 09:30 IST
        const env = {
            DB,
            JIET_EMAIL_WEBHOOK: webhook.url
        };
        const adminUser = {uid: 'admin1', email: 'kapilnarula27july@gmail.com', name: 'Kapil Narula'};
        db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
            .run('u1', 'Asha', 'asha@example.com', now, now);

        // Send first reminder template
        const req1 = new Request('http://localhost:3000/api/admin/notify', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({template: 'reminder', title: 'First reminder', body: 'Complete session 1.'})
        });
        const res1 = await (await adminPortal(req1, env, adminUser, new URL(req1.url), now)).json();
        assert.equal(res1.sent, 1);
        assert.equal(res1.template, 'reminder');
        assert.equal(res1.emailConfigured, true);
        assert.equal(res1.emailsSent, 1);

        // Send second reminder template to the same user (previously crashed on UNIQUE(uid, kind)!)
        const req2 = new Request('http://localhost:3000/api/admin/notify', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({template: 'reminder', title: 'Second reminder', body: 'Complete session 2.'})
        });
        const res2 = await (await adminPortal(req2, env, adminUser, new URL(req2.url), now + 1000)).json();
        assert.equal(res2.sent, 1);
        assert.equal(res2.emailsSent, 1);

        // Trigger daily job via admin API
        const trigReq = new Request('http://localhost:3000/api/admin/daily-trigger', {method: 'POST', body: '{}'});
        const trigRes = await (await adminPortal(trigReq, env, adminUser, new URL(trigReq.url), now + 2000)).json();
        assert.equal(trigRes.notificationsCreated, 1);
        assert.equal(trigRes.emailsSent, 1);

        // Check automation status API
        const autoReq = new Request('http://localhost:3000/api/admin/automation');
        const autoRes = await (await adminPortal(autoReq, env, adminUser, new URL(autoReq.url), now + 3000)).json();
        assert.equal(autoRes.emailConfigured, true);
        assert.equal(autoRes.emailProvider, 'Webhook');
        assert.equal(autoRes.senderEmail, 'kapilnarula27july@gmail.com');
        assert.match(autoRes.senderFrom, /kapilnarula27july@gmail\.com/);
        assert.equal(autoRes.todayStats.total, 1);
        assert.equal(autoRes.todayStats.emails_sent, 1);

        // Send test email to admin
        const testReq = new Request('http://localhost:3000/api/admin/test-email', {method: 'POST', body: '{}'});
        const testRes = await (await adminPortal(testReq, env, adminUser, new URL(testReq.url), now + 4000)).json();
        assert.equal(testRes.sent, true);
        assert.equal(testRes.to, 'kapilnarula27july@gmail.com');
        assert.equal(webhook.received.length, 4);
        assert.equal(webhook.received[0].senderEmail, 'kapilnarula27july@gmail.com');
        assert.equal(webhook.received[0].replyTo, 'kapilnarula27july@gmail.com');

        // Check admin report includes pre/post/wheel assessment stats
        const repReq = new Request('http://localhost:3000/api/admin/report?q=&offset=0');
        const repRes = await (await adminPortal(repReq, env, adminUser, new URL(repReq.url), now + 5000)).json();
        assert.equal(repRes.learners.length, 1);
        assert.ok('pre_count' in repRes.learners[0]);
        assert.ok('post_count' in repRes.learners[0]);
        assert.ok('wheel_count' in repRes.learners[0]);
    } finally {
        await webhook.close();
    }
});

test('ensureDailyNoticeForLearner creates daily in-app and email reminder cleanly and preserves sender info', async () => {
    const sent = [];
    const {db, DB} = await createTestDb();
    const now = Date.UTC(2026, 11, 9, 4, 0, 0); // 09:30 IST
    const env = {
        DB,
        EMAIL_PROVIDER: 'Gmail SMTP (kapilnarula27july@gmail.com)',
        EMAIL_SENDER: async payload => {
            sent.push(payload);
            return {sent: true, provider: 'Gmail SMTP (kapilnarula27july@gmail.com)'};
        }
    };
    const learner = {uid: 'u10', email: 'student@example.com', name: 'Student'};
    db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
        .run(learner.uid, learner.name, learner.email, now, now);

    const first = await ensureDailyNoticeForLearner(DB, env, learner, now);
    assert.equal(first.inserted, true);
    assert.equal(first.emailSent, true);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].senderEmail, 'kapilnarula27july@gmail.com');

    // Second call on the same IST day should not duplicate notification or resend email
    const second = await ensureDailyNoticeForLearner(DB, env, learner, now + 60000);
    assert.equal(second.inserted, false);
    assert.equal(second.emailSent, false);
    assert.equal(sent.length, 1);

    const inboxRows = db.prepare('SELECT id, kind, title, body, created_at, read_at, email_status, emailed_at FROM portal_notifications WHERE uid = ?').all(learner.uid);
    assert.equal(inboxRows.length, 1);
    assert.equal(inboxRows[0].read_at, null);
    assert.equal(inboxRows[0].email_status, 'sent');
});

test('portal uptime window is strictly 8:00 AM to 8:00 PM IST and /api/status reflects portalOpen', async () => {
    const t0759 = Date.UTC(2026, 11, 12, 2, 29, 0);  // 07:59 IST
    const t0800 = Date.UTC(2026, 11, 12, 2, 30, 0);  // 08:00 IST
    const t1959 = Date.UTC(2026, 11, 12, 14, 29, 0); // 19:59 IST
    const t2000 = Date.UTC(2026, 11, 12, 14, 30, 0); // 20:00 IST
    const t2330 = Date.UTC(2026, 11, 12, 18, 0, 0);  // 23:30 IST

    assert.equal(learnerWindowOpen(t0759), false);
    assert.equal(learnerWindowOpen(t0800), true);
    assert.equal(learnerWindowOpen(t1959), true);
    assert.equal(learnerWindowOpen(t2000), false);
    assert.equal(learnerWindowOpen(t2330), false);

    const {DB} = await createTestDb();
    const res = await worker.fetch(new Request('http://localhost:3000/api/status'), {DB});
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(typeof body.portalOpen, 'boolean');
    assert.equal(body.opensAt, '08:00 IST');
    assert.equal(body.closesAt, '20:00 IST');
});

test('claimDayReward awards daily XP & badge, enforces sequential progression, and blocks completing multiple days in one IST day', async () => {
    const {db, DB} = await createTestDb();
    const day1Time = Date.UTC(2026, 11, 10, 4, 0, 0); // 09:30 IST on 2026-12-10
    const learner = {uid: 'u-daily', email: 'daily@example.com', name: 'Daily Learner'};
    db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
        .run(learner.uid, learner.name, learner.email, day1Time, day1Time);

    // Cannot skip ahead to Day 2 before claiming Day 1
    const skipFirst = await claimDayReward(DB, learner, 2, day1Time);
    assert.equal(skipFirst.status, 403);
    assert.equal(skipFirst.payload.sequentialLocked, true);

    // Day 1 completes & claims +150 XP and Day 01 Badge
    const d1 = await claimDayReward(DB, learner, 1, day1Time);
    assert.equal(d1.status, 201);
    assert.equal(d1.payload.xpEarned, 150);
    assert.match(d1.payload.badgeTitle, /^Day 01/);
    assert.equal(d1.payload.awards.dayXp, 150);
    assert.equal(d1.payload.awards.dayClaims.length, 1);
    assert.equal(d1.payload.awards.claimedToday.day_num, 1);

    // Re-claiming already completed Day 1 is idempotent (200)
    const repeatD1 = await claimDayReward(DB, learner, 1, day1Time + 1000);
    assert.equal(repeatD1.status, 200);
    assert.equal(repeatD1.payload.alreadyClaimed, true);

    // Trying to finish Day 2 on the SAME IST calendar day is blocked (409)
    const sameDayD2 = await claimDayReward(DB, learner, 2, day1Time + 3600000);
    assert.equal(sameDayD2.status, 409);
    assert.equal(sameDayD2.payload.dailyLimitReached, true);
    assert.equal(sameDayD2.payload.completedDayToday, 1);

    // Next IST calendar day (2026-12-11 08:30 IST) -> Day 2 unlocks & awards another +150 XP (300 total)
    const day2Time = Date.UTC(2026, 11, 11, 3, 0, 0);
    const d2 = await claimDayReward(DB, learner, 2, day2Time);
    assert.equal(d2.status, 201);
    assert.equal(d2.payload.xpEarned, 150);
    assert.equal(d2.payload.awards.dayXp, 300);
    assert.equal(d2.payload.awards.dayClaims.length, 2);
    assert.equal(d2.payload.awards.claimedToday.day_num, 2);

    const stats = await awardStats(DB, learner.uid, day2Time);
    assert.equal(stats.dayXp, 300);
    assert.equal(stats.dayClaims.length, 2);
});

test('js-runner.html serves isolated sandbox CSP while main portal preserves strict CSP without unsafe-eval', async () => {
    const {DB} = await createTestDb();
    const env = {DB};
    const [homeRes, runnerRes] = await Promise.all([
        worker.fetch(new Request('http://localhost:3000/'), env),
        worker.fetch(new Request('http://localhost:3000/js-runner.html'), env)
    ]);
    assert.equal(homeRes.status, 200);
    assert.equal(runnerRes.status, 200);
    const homeCsp = homeRes.headers.get('Content-Security-Policy') || '';
    const runnerCsp = runnerRes.headers.get('Content-Security-Policy') || '';
    assert.equal(homeCsp.includes("'unsafe-eval'"), false);
    assert.equal(homeCsp.includes("script-src 'self'"), true);
    assert.equal(homeCsp.includes("frame-src 'self'"), true);
    assert.equal(runnerCsp.includes("default-src 'none'"), true);
    assert.equal(runnerCsp.includes("'unsafe-eval'"), true);
    const runnerHtml = await runnerRes.text();
    assert.match(runnerHtml, /addEventListener\('message'/);
});

test('claimDayReward awards +300 XP capstone bonus on Day 30 and totals 4650 XP across 30 consecutive IST days', async () => {
    const {db, DB} = await createTestDb();
    const startUtc = Date.UTC(2026, 11, 1, 4, 0, 0); // 09:30 IST Day 1
    const learner = {uid: 'u-grad', email: 'grad@example.com', name: 'Grad Learner'};
    db.prepare('INSERT INTO portal_learners (uid, name, email, joined_at, last_seen, locked) VALUES (?, ?, ?, ?, ?, 0)')
        .run(learner.uid, learner.name, learner.email, startUtc, startUtc);

    let lastRes = null;
    for (let day = 1; day <= 30; day++) {
        const ts = startUtc + (day - 1) * 86400000;
        lastRes = await claimDayReward(DB, learner, day, ts);
        assert.equal(lastRes.status, 201, `Expected Day ${day} to succeed`);
        assert.equal(lastRes.payload.xpEarned, day === 30 ? 300 : 150);
    }
    assert.equal(lastRes.payload.awards.dayClaims.length, 30);
    assert.equal(lastRes.payload.awards.dayXp, 4650); // 29 * 150 + 300
    assert.match(lastRes.payload.badgeTitle, /^Day 30/);

    const overflow = await claimDayReward(DB, learner, 31, startUtc + 30 * 86400000);
    assert.equal(overflow.status, 400);
});

test('unauthenticated mutations return 401 cleanly without leaking data', async () => {
    const {DB} = await createTestDb();
    const env = {DB};
    const feedbackRes = await worker.fetch(new Request('http://localhost:3000/api/feedback', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({content: 5, delivery: 5, share: true, comment: 'Test'})
    }), env);
    assert.equal(feedbackRes.status, 401);

    const dayRes = await worker.fetch(new Request('http://localhost:3000/api/day-complete', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({day: 1})
    }), env);
    assert.equal(dayRes.status, 401);
});
