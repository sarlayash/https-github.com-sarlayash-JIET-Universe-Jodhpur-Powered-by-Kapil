
const cacheName='jiet-learning-shell-2026-12-16-v37';
const shell=['index.html','app.js','aptitude-studio.js','schedule.js','qr.js','js-runner.html','style.css','powerbi.css','gmail.css','landing.css','manifest.webmanifest',
    'assets/hero.jpg','assets/jodhpur.jpg','assets/aptitude-studio.jpg','assets/communication-bridge.jpg','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png','assets/apple-touch-icon.png','assets/visual-morning-real.jpg','assets/visual-shopping-real.jpg','assets/visual-campus-real.jpg','assets/visual-deadlines-real.jpg','assets/visual-platforms-real.jpg','assets/visual-network-real.jpg','assets/visual-campus.png','assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf'];
const root=new URL('./',self.location.href);
const address=file=>new URL(file,root).href;
const allowed=new Set(shell.map(address));
self.addEventListener('install',event=>{
    event.waitUntil(caches.open(cacheName).then(cache=>Promise.allSettled([...allowed].map(url=>cache.add(url)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
    event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('jiet-learning-shell-')&&key!==cacheName)
        .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
    const request=event.request;
    if(request.method!=='GET'||!request.url.startsWith(root.href))return;
    const navigation=request.mode==='navigate';
    const url=new URL(request.url);
    const canonical=url.origin+url.pathname;
    if(!navigation&&!allowed.has(canonical))return;
    event.respondWith(fetch(request).catch(()=>caches.match(navigation?address('index.html'):canonical)));
});
