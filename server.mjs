import 'dotenv/config';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import nodemailer from 'nodemailer';

await import('./build-worker.mjs');
const {default:worker, dailyReminderJob}=await import('./dist/server/index.js');

const db=new DatabaseSync(fileURLToPath(new URL('./jiet.sqlite',import.meta.url)));
db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
const {entries}=JSON.parse(await readFile(new URL('./drizzle/meta/_journal.json',import.meta.url),'utf8'));
for (const {tag} of entries) {
    if (db.prepare('SELECT 1 FROM local_migrations WHERE name=?').get(tag)) continue;
    const sql=await readFile(new URL('./drizzle/'+tag+'.sql',import.meta.url),'utf8');
    db.exec('BEGIN');
    try {
        db.exec(sql);
        db.prepare('INSERT INTO local_migrations VALUES (?)').run(tag);
        db.exec('COMMIT');
    } catch(error) {db.exec('ROLLBACK');throw error;}
}

function statement(sql,params=[]) {
    const query=db.prepare(sql);
    return {
        bind:(...values)=>statement(sql,values),
        first:key=>{const row=query.get(...params);return key?row?.[key]??null:row??null;},
        all:()=>({results:query.all(...params)}),
        run:()=>({meta:{changes:Number(query.run(...params).changes)}})
    };
}
const DB={
    prepare:statement,
    batch(steps) {
        db.exec('BEGIN');
        try {const results=steps.map(step=>step.run());db.exec('COMMIT');return results;}
        catch(error) {db.exec('ROLLBACK');throw error;}
    }
};

const DEFAULT_KAPIL_EMAIL='kapilnarula27july@gmail.com';
const DEFAULT_SENDER_NAME='Kapil Narula · Aptitude To Algorithm';

function createSmtpTransport() {
    const gmailUser=(process.env.GMAIL_USER || DEFAULT_KAPIL_EMAIL).trim();
    const gmailPass=String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g,'');
    const senderName=process.env.JIET_EMAIL_SENDER_NAME || DEFAULT_SENDER_NAME;
    if (gmailUser && gmailPass) {
        const transporter=nodemailer.createTransport({
            host:'smtp.gmail.com',
            port:465,
            secure:true,
            auth:{user:gmailUser,pass:gmailPass}
        });
        return {
            provider:'Gmail SMTP ('+gmailUser+')',
            from:process.env.JIET_EMAIL_FROM || (senderName+' <'+gmailUser+'>'),
            transporter
        };
    }
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        const port=Number(process.env.SMTP_PORT || 587);
        const secure=process.env.SMTP_SECURE==='true' || port===465;
        const transporter=nodemailer.createTransport({
            host:process.env.SMTP_HOST,
            port,
            secure,
            auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}
        });
        return {
            provider:'SMTP',
            from:process.env.JIET_EMAIL_FROM || (senderName+' <'+gmailUser+'>'),
            transporter
        };
    }
    return null;
}

const smtpConfig=createSmtpTransport();
function buildEnv() {
    const gmailUser=process.env.GMAIL_USER || DEFAULT_KAPIL_EMAIL;
    const senderName=process.env.JIET_EMAIL_SENDER_NAME || DEFAULT_SENDER_NAME;
    const base={
        ...process.env,
        JIET_ADMIN_EMAILS:process.env.JIET_ADMIN_EMAILS || DEFAULT_KAPIL_EMAIL,
        GMAIL_USER:gmailUser,
        JIET_EMAIL_SENDER_NAME:senderName,
        JIET_EMAIL_FROM:process.env.JIET_EMAIL_FROM || (senderName+' <'+gmailUser+'>'),
        JIET_EMAIL_REPLY_TO:process.env.JIET_EMAIL_REPLY_TO || gmailUser,
        DB
    };
    if (smtpConfig) {
        base.EMAIL_PROVIDER=smtpConfig.provider;
        base.EMAIL_SENDER=async({to,from,replyTo,subject,text,html})=>{
            await smtpConfig.transporter.sendMail({
                from:from || smtpConfig.from,
                replyTo:replyTo || gmailUser,
                to,
                subject,
                text,
                html
            });
            return {sent:true,provider:smtpConfig.provider};
        };
    }
    return base;
}

let schedulerRunning=false;
async function runScheduledDailyJob(triggerSource) {
    if (schedulerRunning) return;
    schedulerRunning=true;
    try {
        const summary=await dailyReminderJob(buildEnv());
        if (summary?.notificationsCreated>0 || summary?.emailsSent>0 || summary?.emailFailed>0) {
            console.log('[Aptitude To Algorithm Scheduler]',triggerSource,JSON.stringify({
                day:summary.day,
                learnersChecked:summary.learnersChecked,
                notificationsCreated:summary.notificationsCreated,
                emailsSent:summary.emailsSent,
                emailFailed:summary.emailFailed,
                provider:summary.emailProvider||'in-app only'
            }));
        }
    } catch (error) {
        console.error('[Aptitude To Algorithm Scheduler] failed:',error?.message||error);
    } finally {
        schedulerRunning=false;
    }
}

const server=http.createServer(async (req,res)=>{
    try {
        const method=req.method;
        const origin=process.env.JIET_ORIGIN || ('http://'+(req.headers.host || 'localhost:3000'));
        const url=new URL(req.url,origin);
        const requestHeaders=new Headers(req.headers);
        if (req.socket.remoteAddress) requestHeaders.set('CF-Connecting-IP',req.socket.remoteAddress);
        const request=new Request(url,{method,headers:requestHeaders,
            ...(['GET','HEAD'].includes(method)?{}:{body:req,duplex:'half'})});
        const result=await worker.fetch(request,buildEnv());
        res.writeHead(result.status,Object.fromEntries(result.headers));
        res.end(Buffer.from(await result.arrayBuffer()));
    } catch (error) {
        console.error('Local portal request failed',error.name,error.message);
        if (!res.headersSent) res.writeHead(500,{'Content-Type':'application/json'});
        res.end(JSON.stringify({error:'The local portal could not complete this request.'}));
    }
});

const port=Number(process.env.PORT || 3000);
const host=process.env.JIET_HOST || '0.0.0.0';
server.listen(port,host,function(){
    console.log('Aptitude To Algorithm: http://'+host+':'+this.address().port);
    setTimeout(()=>runScheduledDailyJob('startup'),2000);
    setInterval(()=>runScheduledDailyJob('interval'),60000);
});
