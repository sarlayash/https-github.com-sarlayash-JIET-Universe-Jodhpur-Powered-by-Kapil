const firebaseProject = 'picture-connect-with-kapil';
const issuer = 'https://securetoken.google.com/'+firebaseProject;
const signingKeysUrl = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let firebaseKeys = {byId:new Map(), expires:0, loaded:0};
let loadingKeys;
const jwtBytes = value => Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
const jwtPart = value => JSON.parse(new TextDecoder().decode(jwtBytes(value)));

async function getFirebaseKey(kid) {
    const now=Date.now();
    const known=firebaseKeys.byId.get(kid);
    if (now<firebaseKeys.expires && (known || now-firebaseKeys.loaded<60000)) return known;
    if (!loadingKeys) {
        loadingKeys=(async()=>{
            const response=await fetch(signingKeysUrl,{signal:AbortSignal.timeout(6000)});
            if (!response.ok) throw Error('Signing keys unavailable');
            const {keys}=await response.json();
            const entries=await Promise.all(keys.filter(key=>key.kty==='RSA' && key.kid).map(async key=>[
                key.kid,await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
            ]));
            const age=Number(response.headers.get('Cache-Control')?.match(/max-age=(\d+)/)?.[1] || 300);
            firebaseKeys={byId:new Map(entries),expires:now+age*1000,loaded:now};
        })().finally(()=>{loadingKeys=undefined;});
    }
    await loadingKeys;
    return firebaseKeys.byId.get(kid);
}

async function verifiedLearner(request) {
    const token=request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_.-]{1,8192})$/)?.[1];
    if (!token) return null;
    const segments=token.split('.');
    if (segments.length!==3 || segments.some(part=>!part)) return null;
    let header, identity, signature;
    try {
        header=jwtPart(segments[0]);
        identity=jwtPart(segments[1]);
        signature=jwtBytes(segments[2]);
    } catch {return null;}
    const now=Math.floor(Date.now()/1000);
    if (header?.alg!=='RS256' || typeof header.kid!=='string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(header.kid)
        || identity?.aud!==firebaseProject || identity.iss!==issuer || typeof identity.sub!=='string'
        || !identity.sub || identity.sub.length>128 || !Number.isInteger(identity.exp) || identity.exp<=now
        || !Number.isInteger(identity.iat) || identity.iat>now+30 || !Number.isInteger(identity.auth_time) || identity.auth_time>now+30
        || identity.firebase?.sign_in_provider!=='google.com' || identity.email_verified!==true
        || typeof identity.email!=='string' || !identity.email || identity.email.length>320) return null;
    const key=await getFirebaseKey(header.kid);
    if (!key || !await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,signature,new TextEncoder().encode(segments[0]+'.'+segments[1]))) return null;
    let photo='';
    if (typeof identity.picture==='string' && identity.picture.length<=1500) {
        try {
            const image=new URL(identity.picture);
            if (image.protocol==='https:' && !image.username && !image.password &&
                (image.hostname==='googleusercontent.com' || image.hostname.endsWith('.googleusercontent.com')))
                photo=image.href;
        } catch {}
    }
    return {uid:identity.sub,email:identity.email.toLowerCase(),photo,
        name:(typeof identity.name==='string'?identity.name.trim().slice(0,80):'')||'Learner'};
}

const defaultAdminEmail='kapilnarula27july@gmail.com';
const defaultSenderName='Kapil Narula · Aptitude To Algorithm';
const senderInfo=(env={})=>{
    const senderEmail=String(env?.GMAIL_USER||defaultAdminEmail).trim()||defaultAdminEmail;
    const senderName=String(env?.JIET_EMAIL_SENDER_NAME||defaultSenderName).trim()||defaultSenderName;
    const from=String(env?.JIET_EMAIL_FROM||(senderName+' <'+senderEmail+'>')).trim();
    const replyTo=String(env?.JIET_EMAIL_REPLY_TO||senderEmail).trim();
    return {senderEmail,senderName,from,replyTo};
};
const adminAllowed=(env,user)=>String(env.JIET_ADMIN_EMAILS||defaultAdminEmail).toLowerCase().split(',').some(email=>email.trim()===user.email);
const istHour=now=>Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'numeric',hourCycle:'h23'}).format(new Date(now)));
const learnerWindowOpen=now=>{const hour=istHour(now);return hour>=8&&hour<20;};
const dailyTriggerHour=env=>{const parsed=Number(env?.JIET_DAILY_REMINDER_HOUR ?? 8);return Number.isInteger(parsed)&&parsed>=0&&parsed<=23?parsed:8;};

const emailTemplates={
    welcome:{kind:'welcome',title:'Welcome to Aptitude To Algorithm',body:'Welcome to Aptitude To Algorithm. Start with your notes, then complete today’s learning checklist.'},
    appreciation:{kind:'appreciation',title:'Great work in Aptitude To Algorithm',body:'Thank you for showing up and practising today. Your consistency is building placement-ready confidence.'},
    reminder:{kind:'reminder',title:'Your Aptitude To Algorithm reminder',body:'You have pending learning tasks. Complete your notes, two problems, daily wheel and feedback today.'}
};

const escapeEmailHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function buildEmailHtml(env,subject,text) {
    const portalLink=(env?.APP_URL && !String(env.APP_URL).includes('MY_APP_URL'))
        ? String(env.APP_URL)
        : 'https://sarlayash.github.io/https-github.com-sarlayash-JIET-Universe-Jodhpur-Powered-by-Kapil/';
    const sender=senderInfo(env);
    const logoUrl=portalLink.replace(/\/+$/,'')+'/assets/icon-192.png';
    return '<!doctype html><html><body style="margin:0;padding:24px;background:#f8f9fa;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#202124;">'
        +'<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dadce0;border-radius:12px;overflow:hidden;">'
        +'<div style="background:#1a73e8;color:#ffffff;padding:20px 24px;">'
        +'<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%;"><tr>'
        +'<td style="width:48px;vertical-align:middle;"><img src="'+escapeEmailHtml(logoUrl)+'" width="38" height="38" alt="Aptitude To Algorithm" style="display:block;border-radius:9px;border:1px solid #8ab4f8;"></td>'
        +'<td style="vertical-align:middle;"><div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#e8f0fe;font-weight:700;">Aptitude To Algorithm · Powered by Kapil</div>'
        +'<h1 style="margin:4px 0 0;font-size:20px;line-height:1.3;color:#ffffff;">'+escapeEmailHtml(subject)+'</h1></td>'
        +'</tr></table>'
        +'</div>'
        +'<div style="padding:24px;font-size:15px;line-height:1.6;color:#202124;">'
        +'<p style="margin:0 0 20px;">'+escapeEmailHtml(text).replaceAll('\n','<br>')+'</p>'
        +'<a href="'+escapeEmailHtml(portalLink)+'" style="display:inline-block;background:#1a73e8;color:#ffffff;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:8px;">Open Aptitude To Algorithm</a>'
        +'</div>'
        +'<div style="padding:14px 24px;background:#f0f4f9;border-top:1px solid #dadce0;font-size:12px;color:#5f6368;">'
        +'Sent by <strong>'+escapeEmailHtml(sender.senderName)+'</strong> ('+escapeEmailHtml(sender.senderEmail)+') · Aptitude To Algorithm'
        +'</div></div></body></html>';
}

function emailProviderName(env) {
    if (typeof env?.EMAIL_SENDER==='function' && env?.EMAIL_PROVIDER) return String(env.EMAIL_PROVIDER);
    if (env?.RESEND_API_KEY) return 'Resend';
    if (env?.JIET_EMAIL_WEBHOOK) return 'Webhook';
    return null;
}

async function sendEmail(env,{to,subject,text,template='custom'}) {
    const recipient=typeof to==='string'?to.trim().toLowerCase():'';
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
        return {sent:false,provider:emailProviderName(env),status:'skipped',error:'Invalid recipient email'};
    }
    const sender=senderInfo(env);
    const html=buildEmailHtml(env,subject,text);
    const provider=emailProviderName(env);
    if (typeof env?.EMAIL_SENDER==='function') {
        try {
            const res=await env.EMAIL_SENDER({
                to:recipient,
                from:sender.from,
                replyTo:sender.replyTo,
                senderName:sender.senderName,
                senderEmail:sender.senderEmail,
                subject,
                text,
                html,
                template
            });
            if (res && res.sent) return {sent:true,provider:res.provider||provider||'SMTP',status:'sent',from:sender.from,senderEmail:sender.senderEmail};
            return {sent:false,provider:res?.provider||provider||'SMTP',status:'failed',error:res?.error||'Email transport rejected message'};
        } catch (error) {
            return {sent:false,provider:provider||'SMTP',status:'failed',error:error?.message||'SMTP send failed'};
        }
    }
    if (env?.RESEND_API_KEY) {
        try {
            const response=await fetch('https://api.resend.com/emails',{
                method:'POST',
                headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
                body:JSON.stringify({
                    from:sender.from,
                    reply_to:sender.replyTo,
                    to:[recipient],
                    subject,
                    text,
                    html
                }),
                signal:AbortSignal.timeout(10000)
            });
            if (!response.ok) {
                const detail=await response.text().catch(()=>'');
                return {sent:false,provider:'Resend',status:'failed',error:'Resend HTTP '+response.status+(detail?': '+detail.slice(0,160):'')};
            }
            return {sent:true,provider:'Resend',status:'sent',from:sender.from,senderEmail:sender.senderEmail};
        } catch (error) {
            return {sent:false,provider:'Resend',status:'failed',error:error?.message||'Resend request failed'};
        }
    }
    if (env?.JIET_EMAIL_WEBHOOK) {
        try {
            const headers={'Content-Type':'application/json'};
            if (env.JIET_EMAIL_WEBHOOK_SECRET) headers['Authorization']='Bearer '+env.JIET_EMAIL_WEBHOOK_SECRET;
            const response=await fetch(env.JIET_EMAIL_WEBHOOK,{
                method:'POST',
                headers,
                body:JSON.stringify({
                    from:sender.from,
                    senderName:sender.senderName,
                    senderEmail:sender.senderEmail,
                    replyTo:sender.replyTo,
                    to:recipient,
                    subject,
                    text,
                    html,
                    template,
                    source:'aptitude-to-algorithm'
                }),
                signal:AbortSignal.timeout(10000)
            });
            if (!response.ok) {
                const detail=await response.text().catch(()=>'');
                return {sent:false,provider:'Webhook',status:'failed',error:'Webhook HTTP '+response.status+(detail?': '+detail.slice(0,160):'')};
            }
            return {sent:true,provider:'Webhook',status:'sent',from:sender.from,senderEmail:sender.senderEmail};
        } catch (error) {
            return {sent:false,provider:'Webhook',status:'failed',error:error?.message||'Webhook request failed'};
        }
    }
    return {sent:false,provider:null,status:'not_configured',error:'Configure GMAIL_APP_PASSWORD for '+sender.senderEmail+', JIET_EMAIL_WEBHOOK, or RESEND_API_KEY'};
}

const migratedNoticeDbs=new WeakSet();
async function ensureNoticeTables(db) {
    if (migratedNoticeDbs.has(db)) return;
    await db.prepare('CREATE TABLE IF NOT EXISTS portal_notifications (id INTEGER PRIMARY KEY, uid TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL, read_at INTEGER, dedupe_key TEXT, email_status TEXT, email_error TEXT, emailed_at INTEGER)').run();
    await db.prepare('CREATE TABLE IF NOT EXISTS portal_automation_state (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();
    await db.prepare('DROP INDEX IF EXISTS portal_notifications_once').run();
    const {results:columns}=await db.prepare('PRAGMA table_info(portal_notifications)').all();
    const existingCols=new Set((columns||[]).map(col=>col.name));
    if (!existingCols.has('dedupe_key')) await db.prepare('ALTER TABLE portal_notifications ADD COLUMN dedupe_key TEXT').run();
    if (!existingCols.has('email_status')) await db.prepare('ALTER TABLE portal_notifications ADD COLUMN email_status TEXT').run();
    if (!existingCols.has('email_error')) await db.prepare('ALTER TABLE portal_notifications ADD COLUMN email_error TEXT').run();
    if (!existingCols.has('emailed_at')) await db.prepare('ALTER TABLE portal_notifications ADD COLUMN emailed_at INTEGER').run();
    await db.prepare("UPDATE portal_notifications SET dedupe_key=kind WHERE dedupe_key IS NULL AND (kind='welcome' OR kind LIKE 'daily-%')").run();
    await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS portal_notifications_dedupe ON portal_notifications(uid,dedupe_key)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS portal_notifications_recent ON portal_notifications(uid,created_at DESC)').run();
    migratedNoticeDbs.add(db);
}

async function queueNotice(db,env,uid,kind,title,body,email,now,options={}) {
    await ensureNoticeTables(db);
    const dedupeKey=typeof options?.dedupeKey==='string' && options.dedupeKey ? options.dedupeKey : null;
    let insertResult;
    if (dedupeKey) {
        insertResult=await db.prepare('INSERT OR IGNORE INTO portal_notifications (uid,kind,title,body,created_at,dedupe_key,email_status) VALUES (?,?,?,?,?,?,?)')
            .bind(uid,kind,title,body,now,dedupeKey,'pending').run();
        if (!insertResult.meta.changes) {
            return {inserted:false,emailSent:false,emailStatus:'duplicate',emailProvider:emailProviderName(env)};
        }
    } else {
        insertResult=await db.prepare('INSERT INTO portal_notifications (uid,kind,title,body,created_at,dedupe_key,email_status) VALUES (?,?,?,?,?,NULL,?)')
            .bind(uid,kind,title,body,now,'pending').run();
    }
    const row=dedupeKey
        ? await db.prepare('SELECT id FROM portal_notifications WHERE uid=? AND dedupe_key=?').bind(uid,dedupeKey).first()
        : await db.prepare('SELECT id FROM portal_notifications WHERE uid=? AND kind=? AND created_at=? ORDER BY id DESC LIMIT 1').bind(uid,kind,now).first();
    const emailResult=await sendEmail(env,{to:email,subject:title,text:body,template:kind});
    if (row?.id) {
        await db.prepare('UPDATE portal_notifications SET email_status=?,email_error=?,emailed_at=? WHERE id=?')
            .bind(emailResult.status,emailResult.error||null,emailResult.sent?now:null,row.id).run();
    }
    return {
        inserted:true,
        id:row?.id??null,
        emailSent:emailResult.sent,
        emailStatus:emailResult.status,
        emailError:emailResult.error||null,
        emailProvider:emailResult.provider||null
    };
}

async function dbNoticeOnce(db,env,user,dedupeKey,title,body,now,kind='reminder') {
    await ensureNoticeTables(db);
    const existing=await db.prepare('SELECT id,email_status FROM portal_notifications WHERE uid=? AND dedupe_key=?')
        .bind(user.uid,dedupeKey).first();
    if (!existing) {
        return queueNotice(db,env,user.uid,kind,title,body,user.email,now,{dedupeKey});
    }
    if ((existing.email_status==='failed' || existing.email_status==='not_configured') && emailProviderName(env)) {
        const emailResult=await sendEmail(env,{to:user.email,subject:title,text:body,template:kind});
        await db.prepare('UPDATE portal_notifications SET email_status=?,email_error=?,emailed_at=? WHERE id=?')
            .bind(emailResult.status,emailResult.error||null,emailResult.sent?now:null,existing.id).run();
        return {
            inserted:false,
            retried:true,
            id:existing.id,
            emailSent:emailResult.sent,
            emailStatus:emailResult.status,
            emailError:emailResult.error||null,
            emailProvider:emailResult.provider||null
        };
    }
    return {inserted:false,emailSent:false,emailStatus:existing.email_status||'already_sent',emailProvider:emailProviderName(env)};
}

async function learnerProfile(db,user,now,recordSignIn,env={}) {
    if (recordSignIn) {
        await ensureNoticeTables(db);
        const existing=await db.prepare('SELECT uid FROM portal_learners WHERE uid=?').bind(user.uid).first();
        await db.prepare('INSERT INTO portal_learners (uid,name,email,joined_at,last_seen) VALUES (?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,email=excluded.email,last_seen=excluded.last_seen')
            .bind(user.uid,user.name,user.email,now,now).run();
        if (!existing) {
            await queueNotice(
                db,env,user.uid,'welcome',
                emailTemplates.welcome.title,
                emailTemplates.welcome.body,
                user.email,now,{dedupeKey:'welcome'}
            );
        }
    }
    return db.prepare('SELECT locked,award_name,linkedin,hackerrank FROM portal_learners WHERE uid=?').bind(user.uid).first();
}

function socialHandle(value,platform) {
    if (typeof value!=='string' || value.length>200) return null;
    let handle=value.trim().replace(/^@/,'');
    if (!handle) return '';
    if (handle.startsWith('https://')) {
        try {
            const link=new URL(handle);
            const host=link.hostname.replace(/^www\./,'');
            if (link.username || link.password || link.port) return null;
            const prefix=platform==='linkedin'?'in':'profile';
            if (host!==platform+'.com') return null;
            const parts=link.pathname.split('/').filter(Boolean);
            if (parts.length===2 && parts[0]===prefix) handle=decodeURIComponent(parts[1]);
            else if (platform==='hackerrank' && parts.length===1) handle=decodeURIComponent(parts[0]);
            else return null;
        } catch {return null;}
    }
    return /^[a-z0-9][a-z0-9_.-]{0,79}$/i.test(handle)?handle:null;
}

async function saveLearnerProfile(request,db,uid) {
    let body;
    try {body=JSON.parse(await request.text());} catch {return json({error:'Invalid profile data.'},400);}
    if (typeof body?.awardName!=='string' || body.awardName.length>80 || /[\u0000-\u001f\u007f]/.test(body.awardName))
        return json({error:'Use up to 80 characters for your award name.'},400);
    const linkedin=socialHandle(body.linkedin,'linkedin'),hackerrank=socialHandle(body.hackerrank,'hackerrank');
    if (linkedin===null || hackerrank===null) return json({error:'Enter a LinkedIn or HackerRank profile handle or its profile URL.'},400);
    const awardName=body.awardName.trim();
    await db.prepare('UPDATE portal_learners SET award_name=?,linkedin=?,hackerrank=? WHERE uid=?').bind(awardName,linkedin,hackerrank,uid).run();
    return json({student:{awardName,linkedin,hackerrank}});
}

async function learnerProgress(db,uid) {
    const {results}=await db.prepare('SELECT session,completed_at FROM portal_completions WHERE uid=? ORDER BY completed_at,session').bind(uid).all();
    return results;
}

async function ensureDailyNoticeForLearner(db,env,user,now,options={}) {
    const date=istDate(new Date(now)).date;
    const progress=await learnerProgress(db,user.uid);
    const pending=Math.max(0,titles.length-progress.length);
    if (pending>0) {
        return dbNoticeOnce(
            db,env,user,'daily-'+date,
            'Daily learning reminder',
            'You have '+pending+' pending session'+(pending===1?'':'s')+'. Complete your notes, problems, wheel and feedback today.',
            now,'reminder'
        );
    }
    const dailyWheel=await db.prepare("SELECT score FROM portal_quizzes WHERE uid=? AND kind='daily' AND scope=?").bind(user.uid,date).first();
    if (!dailyWheel || options.includeCompleted) {
        return dbNoticeOnce(
            db,env,user,'daily-'+date,
            'Daily MCQ wheel reminder',
            'All 12 sessions are complete! Spin today’s Daily MCQ wheel and submit daily feedback to keep your streak active.',
            now,'reminder'
        );
    }
    return {inserted:false,emailSent:false,emailStatus:'completed_today',emailProvider:emailProviderName(env)};
}

async function adminPortal(request,env,user,url,now) {
    if (!adminAllowed(env,user)) return json({error:'This Google account does not have admin access.'},403);
    const db=env.DB;
    await ensureNoticeTables(db);
    if (request.method==='GET' && url.pathname==='/api/admin/automation') {
        const day=istDate(new Date(now)).date;
        const [todayStats,lastRunRow,recentEmails]=await Promise.all([
            db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN email_status='sent' THEN 1 ELSE 0 END) AS emails_sent, SUM(CASE WHEN email_status='failed' THEN 1 ELSE 0 END) AS email_failed, SUM(CASE WHEN email_status='not_configured' THEN 1 ELSE 0 END) AS email_unconfigured FROM portal_notifications WHERE dedupe_key=?")
                .bind('daily-'+day).first(),
            db.prepare("SELECT value,updated_at FROM portal_automation_state WHERE key='daily_reminder_last_run'").first(),
            db.prepare('SELECT n.id,n.kind,n.title,n.created_at,n.email_status,n.email_error,n.emailed_at,l.email FROM portal_notifications n LEFT JOIN portal_learners l ON l.uid=n.uid ORDER BY n.created_at DESC,n.id DESC LIMIT 10').all()
        ]);
        let lastRun=null;
        try {if (lastRunRow?.value) lastRun=JSON.parse(lastRunRow.value);} catch {}
        const sender=senderInfo(env);
        return json({
            emailConfigured:Boolean(emailProviderName(env)),
            emailProvider:emailProviderName(env),
            senderEmail:sender.senderEmail,
            senderName:sender.senderName,
            senderFrom:sender.from,
            adminEmail:defaultAdminEmail,
            dailyReminderHour:dailyTriggerHour(env),
            currentIstDate:day,
            currentIstHour:istHour(now),
            todayStats:todayStats||{total:0,emails_sent:0,email_failed:0,email_unconfigured:0},
            lastRun,
            recentEmails:recentEmails.results||[],
            now
        });
    }
    if (request.method==='POST' && url.pathname==='/api/admin/daily-trigger') {
        let body={};
        try {const raw=await request.text();if (raw) body=JSON.parse(raw);} catch {}
        const result=await dailyReminderJob(env,{force:true,now,forceResend:Boolean(body?.forceResend)});
        return json(result);
    }
    if (request.method==='POST' && url.pathname==='/api/admin/test-email') {
        let body={};
        try {const raw=await request.text();if (raw) body=JSON.parse(raw);} catch {}
        const to=typeof body?.to==='string' && body.to.trim() ? body.to.trim() : user.email;
        const result=await sendEmail(env,{
            to,
            subject:'Aptitude To Algorithm · Test email delivery',
            text:'Automatic and admin email delivery is working for Aptitude To Algorithm ('+istDate(new Date(now)).date+').',
            template:'reminder'
        });
        return json({to,...result,emailConfigured:Boolean(emailProviderName(env))},result.sent?200:(result.status==='not_configured'?400:502));
    }
    if (request.method==='POST' && url.pathname==='/api/admin/notify') {
        let body; try {body=JSON.parse(await request.text());} catch {return json({error:'Invalid notification.'},400);}
        const template=typeof body?.template==='string'?body.template.trim().toLowerCase():'';
        const preset=emailTemplates[template];
        const title=(typeof body?.title==='string'?body.title.trim().slice(0,120):'') || preset?.title || '';
        const message=(typeof body?.body==='string'?body.body.trim().slice(0,500):'') || preset?.body || '';
        const kind=preset?.kind || 'custom';
        const uid=typeof body?.uid==='string'?body.uid:'';
        if (!title || !message) return json({error:'Title and message are required.'},400);
        const target=uid?await db.prepare('SELECT uid,email FROM portal_learners WHERE uid=? AND locked=0').bind(uid).first():null;
        if (uid && !target) return json({error:'Active learner not found.'},404);
        const recipients=target?[target]:(await db.prepare('SELECT uid,email FROM portal_learners WHERE locked=0').all()).results;
        let emailsSent=0, emailFailed=0;
        for (const row of recipients) {
            const outcome=await queueNotice(db,env,row.uid,kind,title,message,row.email,now);
            if (outcome.emailSent) emailsSent++;
            else if (outcome.emailStatus==='failed') emailFailed++;
        }
        return json({
            sent:recipients.length,
            template:kind,
            emailConfigured:Boolean(emailProviderName(env)),
            emailProvider:emailProviderName(env),
            emailsSent,
            emailFailed
        });
    }
    if (request.method==='POST' && url.pathname==='/api/admin/account') {
        let action;
        try {action=JSON.parse(await request.text());} catch {return json({error:'Invalid account update.'},400);}
        if (typeof action?.uid!=='string' || !action.uid || action.uid.length>128 || typeof action.locked!=='boolean')
            return json({error:'Invalid account update.'},400);
        if (action.uid===user.uid) return json({error:'You cannot lock or unlock your own admin account here.'},400);
        const target=await db.prepare('SELECT email FROM portal_learners WHERE uid=?').bind(action.uid).first();
        if (!target) return json({error:'Learner account not found.'},404);
        if (adminAllowed(env,target)) return json({error:'Admin accounts are managed in the server allowlist.'},403);
        const locked=action.locked?1:0;
        await db.batch([
            db.prepare('INSERT INTO portal_account_events (actor,target,locked,created_at) SELECT ?,uid,?,? FROM portal_learners WHERE uid=? AND locked<>?')
                .bind(user.uid,locked,now,action.uid,locked),
            db.prepare('UPDATE portal_learners SET locked=? WHERE uid=?').bind(locked,action.uid)
        ]);
        return json({saved:true});
    }
    if (request.method!=='GET' || url.pathname!=='/api/admin/report') return json({error:'Page not found.'},404);
    const query=(url.searchParams.get('q')||'').trim().toLowerCase().slice(0,160);
    const offset=Number(url.searchParams.get('offset')||0);
    if (!Number.isSafeInteger(offset) || offset<0 || offset>1000000) return json({error:'Invalid page.'},400);
    const range='WHERE instr(lower(l.name),?)>0 OR instr(lower(l.email),?)>0';
    await ensureDayProgressTable(db);
    const [learners,totals,matching,sessions,ratings,events]=await Promise.all([
        db.prepare('SELECT l.uid,l.name,l.email,l.joined_at,l.last_seen,l.locked,COUNT(c.session) AS completed,GROUP_CONCAT(c.session) AS sessions,'+
            '(SELECT COALESCE(SUM(q.xp),0) FROM portal_quizzes q WHERE q.uid=l.uid) AS quiz_xp,(SELECT COUNT(*) FROM portal_quizzes q WHERE q.uid=l.uid) AS assessments,'+
            '(SELECT COUNT(*) FROM portal_day_claims dc WHERE dc.uid=l.uid) AS day_count,(SELECT COALESCE(SUM(dc.xp),0) FROM portal_day_claims dc WHERE dc.uid=l.uid) AS day_xp,'+
            "(SELECT COUNT(*) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='pre') AS pre_count,"+
            "(SELECT ROUND(AVG(q.score),2) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='pre') AS pre_avg,"+
            "(SELECT MAX(q.score) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='pre') AS pre_best,"+
            "(SELECT COUNT(*) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='post') AS post_count,"+
            "(SELECT ROUND(AVG(q.score),2) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='post') AS post_avg,"+
            "(SELECT MAX(q.score) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='post') AS post_best,"+
            "(SELECT COUNT(*) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='daily') AS wheel_count,"+
            "(SELECT ROUND(AVG(q.score),2) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='daily') AS wheel_avg,"+
            "(SELECT MAX(q.score) FROM portal_quizzes q WHERE q.uid=l.uid AND q.kind='daily') AS wheel_best "+
            'FROM portal_learners l LEFT JOIN portal_completions c ON c.uid=l.uid '+range+
            ' GROUP BY l.uid ORDER BY l.joined_at DESC,l.uid LIMIT 50 OFFSET ?').bind(query,query,offset).all(),
        db.prepare('SELECT COUNT(*) AS learners,COALESCE(SUM(locked),0) AS locked,COALESCE(SUM(CASE WHEN last_seen>=? AND locked=0 THEN 1 ELSE 0 END),0) AS active FROM portal_learners').bind(now-15*60000).first(),
        db.prepare('SELECT COUNT(*) AS n FROM portal_learners l '+range).bind(query,query).first('n'),
        db.prepare('SELECT session,COUNT(*) AS completed FROM portal_completions GROUP BY session ORDER BY session').all(),
        db.prepare('SELECT COUNT(*) AS submissions,ROUND(AVG(content),2) AS content,ROUND(AVG(delivery),2) AS delivery FROM lab_feedback WHERE day=?').bind(istDate(new Date(now)).date).first(),
        db.prepare('SELECT e.created_at,e.locked,actor.name AS actor,target.name AS learner FROM portal_account_events e JOIN portal_learners actor ON actor.uid=e.actor JOIN portal_learners target ON target.uid=e.target ORDER BY e.id DESC LIMIT 10').all()
    ]);
    return json({learners:learners.results,totals,matching,sessions:sessions.results,ratings,events:events.results,now});
}

async function accountPortal(request,env,url,now) {
    if (!env.DB) return json({error:'The learner database is temporarily unavailable.'},503);
    let user;
    try {user=await verifiedLearner(request);} catch {return json({error:'Google sign-in could not be verified. Try again shortly.'},503);}
    if (!user) return json({error:'Sign in with Google to continue.'},401);
    const path=url.pathname;
    const record=path==='/api/profile' && request.method==='GET';
    const profile=await learnerProfile(env.DB,user,now,record,env);
    if (!profile) return json({error:'Open the portal to finish Google sign-in.'},409);
    const isAdmin=adminAllowed(env,user);
    if (profile.locked && !isAdmin) return json({error:'Your learner account is locked. Contact the Aptitude To Algorithm administrator.',locked:true},403);
    if (!isAdmin && !learnerWindowOpen(now)) return json({error:'The learner portal is open from 8:00 AM to 8:00 PM IST. Please return during opening hours.',portalClosed:true,opensAt:'08:00 IST',closesAt:'20:00 IST'},403);
    if (record) return json({name:user.name,photo:user.photo,admin:isAdmin,portalOpen:learnerWindowOpen(now),opensAt:'08:00 IST',closesAt:'20:00 IST',
        progress:await learnerProgress(env.DB,user.uid),awards:await awardStats(env.DB,user.uid,now),
        student:{awardName:profile.award_name||'',linkedin:profile.linkedin||'',hackerrank:profile.hackerrank||''}});
    await env.DB.prepare('UPDATE portal_learners SET last_seen=? WHERE uid=? AND last_seen<?')
        .bind(now,user.uid,now-60000).run();
    if (path.startsWith('/api/admin/')) return adminPortal(request,env,user,url,now);
    if (path==='/api/notifications' && request.method==='GET') {
        await ensureNoticeTables(env.DB);
        if (istHour(now)>=dailyTriggerHour(env)) {
            await ensureDailyNoticeForLearner(env.DB,env,user,now);
        }
        const {results}=await env.DB.prepare('SELECT id,kind,title,body,created_at,read_at,email_status,emailed_at FROM portal_notifications WHERE uid=? ORDER BY created_at DESC,id DESC LIMIT 30').bind(user.uid).all();
        const unreadCount=results.filter(item=>!item.read_at).length;
        const sender=senderInfo(env);
        return json({notifications:results,unreadCount,senderName:sender.senderName,senderEmail:sender.senderEmail,senderFrom:sender.from,portalOpen:learnerWindowOpen(now),now});
    }
    if (path==='/api/notifications/read' && request.method==='POST') {
        await ensureNoticeTables(env.DB);
        let body;
        try {body=JSON.parse(await request.text());} catch {return json({error:'Invalid notification update.'},400);}
        if (body?.all===true) {
            const res=await env.DB.prepare('UPDATE portal_notifications SET read_at=? WHERE uid=? AND read_at IS NULL').bind(now,user.uid).run();
            return json({updated:res.meta.changes,readAt:now});
        }
        const id=Number(body?.id);
        if (Number.isInteger(id) && id>0) {
            const res=await env.DB.prepare('UPDATE portal_notifications SET read_at=? WHERE uid=? AND id=? AND read_at IS NULL').bind(now,user.uid,id).run();
            return json({updated:res.meta.changes,readAt:now});
        }
        return json({error:'Specify all: true or a valid notification id.'},400);
    }
    if (path==='/api/profile' && request.method==='POST') return saveLearnerProfile(request,env.DB,user.uid);
    if (path==='/api/quiz') return quizPortal(request,env.DB,user,url,now);
    if (request.method==='POST' && path==='/api/day-complete') {
        let body;
        try {body=JSON.parse(await request.text());} catch {return json({error:'Invalid day completion request.'},400);}
        const dayNum=Number(body?.day);
        const maxDays=Array.isArray(dayCurriculum)?dayCurriculum.length:21;
        if (!Number.isInteger(dayNum) || dayNum<1 || dayNum>maxDays)
            return json({error:'Invalid roadmap day.'},400);
        const outcome=await claimDayReward(env.DB,user,dayNum,now);
        return json(outcome.payload,outcome.status);
    }
    if (request.method==='POST' && path==='/api/progress') {
        let body;
        try {body=JSON.parse(await request.text());} catch {return json({error:'Invalid session.'},400);}
        const incoming=Array.isArray(body?.sessions)?body.sessions:[body?.session];
        if (incoming.length===0 || incoming.length>titles.length || !incoming.every(isSession))
            return json({error:'Invalid session.'},400);
        const result=await env.DB.batch([...new Set(incoming)].map(session=>env.DB.prepare(
            'INSERT OR IGNORE INTO portal_completions (uid,session,completed_at) SELECT uid,?,? FROM portal_learners WHERE uid=? AND locked=0'
        ).bind(session,now,user.uid)));
        return json({added:result.reduce((count,item)=>count+item.meta.changes,0),progress:await learnerProgress(env.DB,user.uid)});
    }
    if (request.method==='GET' && path==='/api/lesson') {
        const input=url.searchParams.get('session');
        const index=input===null?null:Number(input);
        if (input==='' || !isSession(index)) return json({error:'Session not found.'},404);
        return json({topic:topics[index],lesson:lessons[index],practiceCases:judgeCasesByLesson[index],
            code:Object.fromEntries(Object.entries(solutions).map(([language,programs])=>[language,programs[index]]))});
    }
    if (request.method==='POST' && path==='/api/run') return runCode(request,env,user.uid);
    return json({error:'Page not found.'},404);
}
const isSession=index=>Number.isInteger(index)&&index>=0&&index<titles.length;
