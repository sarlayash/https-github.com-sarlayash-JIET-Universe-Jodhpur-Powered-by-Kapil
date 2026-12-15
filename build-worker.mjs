import {readFile,writeFile,mkdir,cp,access} from 'node:fs/promises';

const rootDir = new URL('./',import.meta.url);
const webDir = new URL('./web/',import.meta.url);
const path = new URL('./dist/',import.meta.url);
const staticPublicFiles = [
    'index.html','style.css','powerbi.css','gmail.css','landing.css',
    'app.js','aptitude-studio.js','schedule.js','qr.js','js-runner.html','sw.js','manifest.webmanifest'
];
try {
    await access(webDir);
    await mkdir(path,{recursive:true});
    await cp(webDir,path,{recursive:true,force:true});
    for (const file of staticPublicFiles) {
        await cp(new URL(file,webDir),new URL(file,rootDir),{force:true});
    }
    await cp(new URL('assets/',webDir),new URL('assets/',rootDir),{recursive:true,force:true});
    await cp(new URL('handbooks/',webDir),new URL('handbooks/',rootDir),{recursive:true,force:true});
    try {
        const aistudioSrc = new URL('./public/assets/aistudio/', import.meta.url);
        await cp(aistudioSrc, new URL('assets/aistudio/', path), {recursive:true, force:true});
        await cp(aistudioSrc, new URL('assets/aistudio/', rootDir), {recursive:true, force:true});
    } catch {}
    await writeFile(new URL('.nojekyll',rootDir),'');
} catch {}

const entries = [
    ['/','index.html','text/html; charset=utf-8'],
    ['/index.html','index.html','text/html; charset=utf-8'],
    ['/favicon.ico','assets/icon-192.png','image/png'],
    ['/style.css','style.css','text/css; charset=utf-8'],
    ['/powerbi.css','powerbi.css','text/css; charset=utf-8'],
    ['/gmail.css','gmail.css','text/css; charset=utf-8'],
    ['/landing.css','landing.css','text/css; charset=utf-8'],
    ['/app.js','app.js','text/javascript; charset=utf-8'],
    ['/aptitude-studio.js','aptitude-studio.js','text/javascript; charset=utf-8'],
    ['/schedule.js','schedule.js','text/javascript; charset=utf-8'],
    ['/qr.js','qr.js','text/javascript; charset=utf-8'],
    ['/js-runner.html','js-runner.html','text/html; charset=utf-8'],
    ['/sw.js','sw.js','text/javascript; charset=utf-8'],
    ['/manifest.webmanifest','manifest.webmanifest','application/manifest+json; charset=utf-8'],
    ['/assets/icon-192.png','assets/icon-192.png','image/png'],
    ['/assets/icon-512.png','assets/icon-512.png','image/png'],
    ['/assets/icon-maskable-512.png','assets/icon-maskable-512.png','image/png'],
    ['/assets/apple-touch-icon.png','assets/apple-touch-icon.png','image/png'],
    ['/assets/hero.jpg','assets/hero.jpg','image/jpeg'],
    ['/assets/jodhpur.jpg','assets/jodhpur.jpg','image/jpeg'],
    ['/assets/aptitude-studio.jpg','assets/aptitude-studio.jpg','image/jpeg'],
    ['/assets/communication-bridge.jpg','assets/communication-bridge.jpg','image/jpeg'],
    ['/assets/visual-morning-real.jpg','assets/visual-morning-real.jpg','image/jpeg'],
    ['/assets/visual-shopping-real.jpg','assets/visual-shopping-real.jpg','image/jpeg'],
    ['/assets/visual-campus-real.jpg','assets/visual-campus-real.jpg','image/jpeg'],
    ['/assets/visual-deadlines-real.jpg','assets/visual-deadlines-real.jpg','image/jpeg'],
    ['/assets/visual-platforms-real.jpg','assets/visual-platforms-real.jpg','image/jpeg'],
    ['/assets/visual-network-real.jpg','assets/visual-network-real.jpg','image/jpeg'],
    ['/assets/visual-campus.png','assets/visual-campus.png','image/png'],
    ['/assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf','assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf','application/pdf']
];
const assets = {};
for (const [route,file,type] of entries) {
    assets[route] = {type,base64:(await readFile(new URL(file,path))).toString('base64')};
}
const shared = (await Promise.all(['schedule.js','lessons.js','solutions.js'].map(file=>readFile(new URL(file,path),'utf8'))))
    .map(code=>code.replace(/^export /gm,'')).join('\n');
const worker = (await Promise.all(['portal-quizzes.js','portal-auth.js','worker.js'].map(file=>readFile(new URL(file,import.meta.url),'utf8')))).join('\n');
await mkdir(new URL('server/',path),{recursive:true});
await writeFile(new URL('server/index.js',path),'const assets = '+JSON.stringify(assets)+';\n'+shared+'\n'+worker+'\nexport { ensureNoticeTables, queueNotice, dbNoticeOnce, ensureDailyNoticeForLearner, sendEmail, emailProviderName, adminPortal, accountPortal, ensureDayProgressTable, awardStats, claimDayReward, learnerWindowOpen };\n');
