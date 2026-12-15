
import {istDate, titles, topics, dayCurriculum, upcomingDayPacks} from './schedule.js';
import {aptitudeBridges, softSkillBridges, cyberSecurityBridges, aiDataScienceBridges, placementProblems} from './aptitude-studio.js';

const main = document.querySelector('#main');
const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
const readJson = (key, fallback) => { try { const v = read(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
const studioSolvedMap = () => readJson('jiet.studio.solved', {});
const markStudioSolved = id => { const m = studioSolvedMap(); m[id] = Date.now(); write('jiet.studio.solved', JSON.stringify(m)); };
const roadmapManualMap = () => readJson('jiet.roadmap.checks', {});
const toggleRoadmapCheck = (taskId, val) => { const m = roadmapManualMap(); if (val) m[taskId] = true; else delete m[taskId]; write('jiet.roadmap.checks', JSON.stringify(m)); };
const visualSimMap = () => readJson('jiet.visual.simDone', {});
const markVisualSim = simKey => { const m = visualSimMap(); m[simKey] = true; write('jiet.visual.simDone', JSON.stringify(m)); };
const fullDate = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata', dateStyle:'long'});
const clock = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata', timeStyle:'medium'});
const istHourClock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'numeric', hourCycle:'h23'});
let serverOffset = 0, runner = false, runnerName = '';
let name = '';
let activeKey = '', renderVersion = 0;
const DEVICE_KEY = 'jiet.deviceMode';
const GATE_KEY = 'jiet.entryPassed';
const urlDeviceParam = (() => { try { return new URLSearchParams(location.search).get('device'); } catch { return ''; } })();
if (urlDeviceParam === 'mobile' || urlDeviceParam === 'laptop') {
    write(DEVICE_KEY, urlDeviceParam);
}
let deviceMode = read(DEVICE_KEY) === 'mobile' || read(DEVICE_KEY) === 'laptop' ? read(DEVICE_KEY) : '';
let guestUnlocked = read(GATE_KEY) === 'yes';
let forceDeviceGate = false;
const applyDeviceMode = mode => {
    deviceMode = mode === 'mobile' || mode === 'laptop' ? mode : '';
    if (deviceMode) write(DEVICE_KEY, deviceMode);
    document.documentElement.dataset.device = deviceMode || (window.innerWidth <= 959 ? 'mobile' : 'laptop');
};
applyDeviceMode(deviceMode);
const mobileScanUrl = () => {
    try {
        const u = new URL(location.href);
        u.searchParams.set('device', 'mobile');
        u.hash = '';
        return u.toString();
    } catch {
        return location.origin + location.pathname + '?device=mobile';
    }
};

// Inlined ISO/IEC 18004 QR Code Generator (Versions 1-10, Byte Mode, Level M ECC)
const QR_ALIGNMENT_CENTERS = [
    [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
];
const QR_VERSION_M_SPECS = [
    null,
    [26, 10, 1, 16, 0, 0], [44, 16, 1, 28, 0, 0], [70, 26, 1, 44, 0, 0],
    [100, 18, 2, 32, 0, 0], [134, 24, 2, 43, 0, 0], [172, 16, 4, 27, 0, 0],
    [196, 18, 4, 31, 0, 0], [242, 22, 2, 38, 2, 39], [292, 22, 3, 36, 2, 37],
    [346, 26, 4, 43, 1, 44]
];
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        QR_GF_EXP[i] = x;
        QR_GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
})();
function qrGfMul(a, b) {
    return a === 0 || b === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}
function qrRsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = QR_GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
            next[j] ^= poly[j];
            next[j + 1] ^= qrGfMul(poly[j], factor);
        }
        poly = next;
    }
    return poly;
}
function qrRsComputeEcc(data, ecCount) {
    const gen = qrRsGeneratorPoly(ecCount);
    const work = new Uint8Array(data.length + ecCount);
    work.set(data);
    for (let i = 0; i < data.length; i++) {
        const factor = work[i];
        if (factor === 0) continue;
        for (let j = 0; j < gen.length; j++) work[i + j] ^= qrGfMul(gen[j], factor);
    }
    return work.slice(data.length);
}
function qrChooseVersionAndEncode(bytes) {
    let payload = bytes;
    let version = 0;
    const findVersion = buf => {
        for (let v = 1; v < QR_VERSION_M_SPECS.length; v++) {
            const [, , b1, c1, b2, c2] = QR_VERSION_M_SPECS[v];
            const capBits = (b1 * c1 + b2 * c2) * 8;
            const headerBits = 4 + (v >= 10 ? 16 : 8);
            if (headerBits + buf.length * 8 <= capBits) return v;
        }
        return 0;
    };
    version = findVersion(payload);
    if (!version) {
        payload = payload.slice(0, 213);
        version = findVersion(payload) || 10;
    }
    const [, ecPerBlock, b1, c1, b2, c2] = QR_VERSION_M_SPECS[version];
    const totalDataCW = b1 * c1 + b2 * c2;
    const bits = [];
    const pushBits = (val, len) => {
        for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(payload.length, version >= 10 ? 16 : 8);
    for (const byte of payload) pushBits(byte, 8);
    const maxDataBits = totalDataCW * 8;
    const termLen = Math.min(4, maxDataBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataCWs = [];
    for (let i = 0; i < bits.length; i += 8) {
        let byte = 0;
        for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
        dataCWs.push(byte);
    }
    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (dataCWs.length < totalDataCW) dataCWs.push(padBytes[(padIdx++) % 2]);
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < b1; i++) {
        const blk = dataCWs.slice(offset, offset + c1);
        offset += c1;
        dataBlocks.push(blk);
        ecBlocks.push(qrRsComputeEcc(blk, ecPerBlock));
    }
    for (let i = 0; i < b2; i++) {
        const blk = dataCWs.slice(offset, offset + c2);
        offset += c2;
        dataBlocks.push(blk);
        ecBlocks.push(qrRsComputeEcc(blk, ecPerBlock));
    }
    const interleaved = [];
    const maxDataLen = Math.max(c1, c2);
    for (let i = 0; i < maxDataLen; i++) {
        for (const blk of dataBlocks) if (i < blk.length) interleaved.push(blk[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
        for (const blk of ecBlocks) interleaved.push(blk[i]);
    }
    const finalBits = [];
    for (const cw of interleaved) {
        for (let i = 7; i >= 0; i--) finalBits.push((cw >> i) & 1);
    }
    const remBits = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0][version];
    for (let i = 0; i < remBits; i++) finalBits.push(0);
    return {version, bits: finalBits};
}
function qrMakeBaseMatrix(version) {
    const size = version * 4 + 17;
    const mod = Array.from({length: size}, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({length: size}, () => new Uint8Array(size));
    const setFixed = (r, c, val) => {
        if (r >= 0 && r < size && c >= 0 && c < size) {
            mod[r][c] = val;
            fixed[r][c] = 1;
        }
    };
    const drawFinder = (r0, c0) => {
        for (let dr = -1; dr <= 7; dr++) {
            for (let dc = -1; dc <= 7; dc++) {
                const r = r0 + dr, c = c0 + dc;
                if (r < 0 || r >= size || c < 0 || c >= size) continue;
                const onOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
                const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
                const inFrame = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
                setFixed(r, c, inFrame && (onOuter || inInner) ? 1 : 0);
            }
        }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);
    for (let i = 8; i < size - 8; i++) {
        setFixed(6, i, i % 2 === 0 ? 1 : 0);
        setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }
    const centers = QR_ALIGNMENT_CENTERS[version];
    for (const cr of centers) {
        for (const cc of centers) {
            if (fixed[cr][cc]) continue;
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const edge = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
                    setFixed(cr + dr, cc + dc, edge ? 1 : 0);
                }
            }
        }
    }
    for (let i = 0; i < 9; i++) {
        if (i !== 6) {
            setFixed(8, i, 0);
            setFixed(i, 8, 0);
        }
    }
    for (let i = size - 8; i < size; i++) setFixed(8, i, 0);
    for (let i = size - 7; i < size; i++) setFixed(i, 8, 0);
    setFixed(size - 8, 8, 1);
    if (version >= 7) {
        let rem = version;
        for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
        const verBits = (version << 12) | rem;
        for (let i = 0; i < 18; i++) {
            const bit = (verBits >> i) & 1;
            const a = Math.floor(i / 3);
            const b = size - 11 + (i % 3);
            setFixed(a, b, bit);
            setFixed(b, a, bit);
        }
    }
    return {size, mod, fixed};
}
function qrDrawFormatBits(mod, size, maskId) {
    const data = maskId;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    const format = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
        const bit = (format >> i) & 1;
        if (i < 6) mod[i][8] = bit;
        else if (i < 8) mod[i + 1][8] = bit;
        else mod[size - 15 + i][8] = bit;
        if (i < 8) mod[8][size - i - 1] = bit;
        else if (i < 9) mod[8][15 - i] = bit;
        else mod[8][14 - i] = bit;
    }
}
const QR_MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
];
function qrScoreMatrix(mod, size) {
    let penalty = 0;
    const countRuns = isRow => {
        for (let i = 0; i < size; i++) {
            let prev = -1, run = 0;
            for (let j = 0; j < size; j++) {
                const v = isRow ? mod[i][j] : mod[j][i];
                if (v === prev) {
                    run++;
                    if (run === 5) penalty += 3;
                    else if (run > 5) penalty += 1;
                } else {
                    prev = v;
                    run = 1;
                }
            }
        }
    };
    countRuns(true);
    countRuns(false);
    for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
            const v = mod[r][c];
            if (v === mod[r + 1][c] && v === mod[r][c + 1] && v === mod[r + 1][c + 1]) penalty += 3;
        }
    }
    const pA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const pB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    const matchFinder = line => {
        for (let i = 0; i <= size - 11; i++) {
            let matchA = true, matchB = true;
            for (let k = 0; k < 11; k++) {
                if (line[i + k] !== pA[k]) matchA = false;
                if (line[i + k] !== pB[k]) matchB = false;
            }
            if (matchA || matchB) penalty += 40;
        }
    };
    for (let i = 0; i < size; i++) {
        matchFinder(mod[i]);
        const col = [];
        for (let r = 0; r < size; r++) col.push(mod[r][i]);
        matchFinder(col);
    }
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (mod[r][c]) dark++;
    const pct = Math.abs((dark * 100) / (size * size) - 50);
    penalty += Math.floor(pct / 5) * 10;
    return penalty;
}
function encodeQrMatrix(text) {
    let src = String(text);
    let bytes = new TextEncoder().encode(src);
    if (bytes.length > 213) {
        try {
            const u = new URL(src);
            src = u.origin + u.pathname + '?device=mobile';
            bytes = new TextEncoder().encode(src);
        } catch {}
    }
    const {version, bits} = qrChooseVersionAndEncode(bytes);
    const {size, mod, fixed} = qrMakeBaseMatrix(version);
    let bitIdx = 0;
    let dirUp = true;
    for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let i = 0; i < size; i++) {
            const r = dirUp ? size - 1 - i : i;
            for (let dx = 0; dx < 2; dx++) {
                const c = col - dx;
                if (!fixed[r][c]) mod[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
            }
        }
        dirUp = !dirUp;
    }
    let bestMask = 0, bestScore = Infinity, bestMatrix = null;
    for (let m = 0; m < 8; m++) {
        const candidate = mod.map(row => Int8Array.from(row));
        const fn = QR_MASKS[m];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (!fixed[r][c] && fn(r, c)) candidate[r][c] ^= 1;
            }
        }
        qrDrawFormatBits(candidate, size, m);
        const s = qrScoreMatrix(candidate, size);
        if (s < bestScore) {
            bestScore = s;
            bestMask = m;
            bestMatrix = candidate;
        }
    }
    return {version, size, mask: bestMask, matrix: bestMatrix};
}
function renderQrSvg(text, {label = 'QR Code to open mobile workspace'} = {}) {
    const {size, matrix} = encodeQrMatrix(text);
    const quiet = 4;
    const total = size + quiet * 2;
    const parts = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (matrix[r][c]) parts.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
    }
    return (
        '<svg class="qr-svg" viewBox="0 0 ' + total + ' ' + total + '" role="img" aria-label="' + escape(label) + '" shape-rendering="crispEdges">' +
            '<rect width="' + total + '" height="' + total + '" fill="#ffffff" rx="2"/>' +
            '<path d="' + parts.join('') + '" fill="#0f172a"/>' +
        '</svg>'
    );
}
const now = () => new Date(Date.now()+serverOffset);
const istHourNow = () => Number(istHourClock.format(now()));
const isPortalOpen = () => { const h = istHourNow(); return h >= 8 && h < 20; };
const padDay = n => String(n).padStart(2, '0');
const route = () => /^#lesson(?:\/\d+)?$/.test(location.hash) || /^#quiz\/(?:pre|post)\/\d+$/.test(location.hash) || ['#roadmap','#simple-coding','#aptitude','#soft-skills','#cyber','#ai-ds','#path','#placements','#visual-lab','#rewards','#admin','#profile','#wheel','#notifications'].includes(location.hash) ? location.hash : '#home';


const googlePortal = 'https://sarlayash.github.io/https-github.com-sarlayash-JIET-Universe-Jodhpur-Powered-by-Kapil/';
const googleHere = location.hostname==='sarlayash.github.io' || location.hostname==='localhost' || location.hostname==='127.0.0.1' || location.hostname.endsWith('.run.app');
const firebaseSdk = 'https://www.gstatic.com/firebasejs/13.4.0/';
const firebaseConfig = {
    apiKey: 'AIzaSyCz6bAcN9kCvU6Fp822wq_W9Jc4hfupS48',
    authDomain: 'picture-connect-with-kapil.firebaseapp.com',
    projectId: 'picture-connect-with-kapil',
    messagingSenderId: '461344041752',
    appId: '1:461344041752:web:be01873e0d4eff25d04c6d'
};
let googleUser = null;
let googleClientPromise;
let changingGoogleSession = false;

let profile = null, profileError = '', authenticating = false;
let offlineMode=false, offlineUid='';
const publishedBackend = 'https://ais-pre-k63eseztgvr4c42alc3zep-252756721792.asia-east1.run.app';
const legacyBackend = 'https://jiet-code-lab-by-kapil.stableflea2048.chatgpt.site';
const apiParam = new URLSearchParams(location.search).get('api');
if (apiParam !== null) {
    try {
        const parsed = apiParam ? new URL(apiParam) : null;
        write('jiet.apiOrigin', parsed && parsed.protocol === 'https:' ? parsed.origin : '');
    } catch {}
}
let apiOrigin = location.hostname==='sarlayash.github.io' ? (read('jiet.apiOrigin') || legacyBackend) : '';
const apiUrl = path => apiOrigin+path;
async function apiRequest(path,options={},user=googleUser) {
    const token = await user.getIdToken();
    return fetch(apiUrl(path),{...options,cache:'no-store',headers:{...options.headers,Authorization:'Bearer '+token}});
}
async function apiData(path,options,user) {
    const response=await apiRequest(path,options,user);
    const data=await response.json();
    if (data.locked && profile && (!user || user===googleUser)) {
        write('jiet.offline.active','');
        profile=null;name='';profileError=data.error;
        render();
    }
    if (data.portalClosed && (!user || user===googleUser)) {
        profileError=data.error;
        if (!profile?.admin) render();
    }
    if (!response.ok) throw new Error(data.error || 'The portal request failed.');
    return data;
}
const postJson = body => ({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
async function syncGoogleUser(user) {
    if (offlineMode && !navigator.onLine) return;
    offlineMode=false;
    if (!user) {
        googleUser=null;profile=null;name='';profileError='';authenticating=false;
        if(navigator.onLine) write('jiet.offline.active','');
        if (!changingGoogleSession) render();
        return;
    }
    googleUser=user;profile=null;profileError='';authenticating=true;name='';
    if (!changingGoogleSession) render();
    try {
        const current=await apiData('/api/profile',{},user);
        if (googleUser!==user) return;
        let saved=[];
        try {saved=Object.values(JSON.parse(read('jiet.progress.google.'+user.uid)||'{}'));} catch {}
        const marker='jiet.cloudImport.'+user.uid;
        const sessions=[...new Set(saved)].filter(index=>Number.isInteger(index)&&index>=0&&index<titles.length);
        if (sessions.length && !read(marker)) {
            try {
                const migrated=await apiData('/api/progress',postJson({sessions}),user);
                current.progress=migrated.progress;
                write(marker,'yes');
            } catch {}
        }
        if (googleUser!==user) return;
        profile=current;name=current.name;
        if (deviceMode) { guestUnlocked = true; write(GATE_KEY, 'yes'); forceDeviceGate = false; }
        syncOfflineProfile();
    } catch(error) {
        if (googleUser===user) profileError=error.message;
    } finally {
        if (googleUser===user) {
            authenticating=false;
            if (!changingGoogleSession) render();
        }
    }
}
function googleClient() {
    if (!googleClientPromise) {
        googleClientPromise = Promise.all([
            import(firebaseSdk+'firebase-app.js'),
            import(firebaseSdk+'firebase-auth.js')
        ]).then(([appSdk,authSdk])=>{
            const auth = authSdk.getAuth(appSdk.initializeApp(firebaseConfig,'jiet-code-lab'));
            if (read('jiet.pendingSignOut')==='yes') authSdk.signOut(auth).then(()=>write('jiet.pendingSignOut','')).catch(()=>{});
            authSdk.onAuthStateChanged(auth,syncGoogleUser);
            return {auth,authSdk};
        }).catch(error=>{googleClientPromise=undefined;throw error;});
    }
    return googleClientPromise;
}
function googleError(error) {
    return ({
        'auth/popup-blocked':'Allow sign-in pop-ups for this page and try again.',
        'auth/popup-closed-by-user':'The sign-in window was closed. You can try again.',
        'auth/cancelled-popup-request':'A sign-in window is already open.',
        'auth/unauthorized-domain':'Open the GitHub Pages portal to continue with Google.',
        'auth/network-request-failed':'Google sign-in could not connect. Try again shortly.'
    })[error?.code] || 'Google sign-in is temporarily unavailable.';
}
async function useGoogle(button) {
    const status = document.querySelector('#google-status');
    if (offlineMode) {disableOffline();render();return;}
    const signingOut = Boolean(googleUser);
    button.disabled=true;
    if (status) status.textContent=signingOut?'Signing out…':'Opening Google sign-in…';
    changingGoogleSession=true;
    try {
        const {auth,authSdk}=await googleClient();
        if (signingOut) {
            await authSdk.signOut(auth);
            guestUnlocked = false;
            write(GATE_KEY, '');
            forceDeviceGate = false;
            await syncGoogleUser(null);
            render();
        } else {
            const provider=new authSdk.GoogleAuthProvider();
            provider.setCustomParameters({prompt:'select_account'});
            const result=await authSdk.signInWithPopup(auth,provider);
            await syncGoogleUser(result.user);
            if (!profileError && profile) {
                guestUnlocked = true;
                write(GATE_KEY, 'yes');
                forceDeviceGate = false;
                if (!location.hash || location.hash==='#profile') location.hash='#home';
                else render();
            } else {
                button.disabled=false;
                render();
            }
        }
    } catch(error) {
        if (status) status.textContent=signingOut?'Sign-out could not finish. Try again.':googleError(error);
        button.disabled=false;
    } finally {changingGoogleSession=false;}
}
const googleButton = () => googleHere ?
    '<button class="secondary" type="button" id="google-action">'+(googleUser||offlineMode?'Sign out of Google':'Continue with Google')+'</button>' :
    '<a class="button secondary" href="'+googlePortal+'">Continue with Google on GitHub Pages</a>';

const visitorId=read('jiet.visitor') || crypto.randomUUID();
write('jiet.visitor',visitorId);
const completed=index=>Boolean(profile?.progress.some(item=>item.session===index));
const progress=()=>profile?.progress.map(item=>[istDate(new Date(item.completed_at)).date,item.session]) || [];
const todayKey=()=>istDate(now()).date;
const noteKey=index=>'jiet.notes.'+(googleUser?.uid||offlineUid)+'.'+index;
const dailyChecklist=()=>{
    const today=todayKey();
    const sessions=progress().filter(([date])=>date===today).length;
    const feedback=Boolean(googleUser&&read('jiet.feedback.'+googleUser.uid+'.'+today)==='yes');
    const wheel=Boolean(googleUser&&read('jiet.quiz.'+googleUser.uid+'.daily.'+today));
    const notes=titles.reduce((count,_,i)=>count+(read(noteKey(i))?.trim()?1:0),0);
    return {sessions,feedback,wheel,notes,ready:sessions>=2&&feedback&&wheel&&notes>=2};
};
const awards=[
    {title:'First Step',detail:'Complete 1 different DSA session',threshold:1,icon:'01',type:'Achievement badge'},
    {title:'Problem Solver',detail:'Complete 6 different DSA sessions',threshold:6,icon:'06',type:'Achievement badge'},
    {title:'Aptitude To Algorithm Completion',detail:'Complete all 12 DSA sessions',threshold:12,icon:'12',type:'Completion certificate'},
    {title:'30-Day Mastery Graduate',detail:'Complete all 30 guided days sequentially (1 day per IST day)',threshold:dayCurriculum.length,icon:'30',type:'Completion certificate',roadmapComplete:true},
    {title:'Wheel Starter',detail:'Score 4 or higher on one daily wheel',threshold:1,icon:'★',type:'Achievement badge',wheel:true},
    {title:'Wheel Champion',detail:'Score 4 or higher on five daily wheels',threshold:5,icon:'✦',type:'Achievement badge',wheel:true},
    {title:'Daily Mastery',detail:'Complete two problems, notes, the wheel and feedback today',threshold:1,icon:'◆',type:'Daily certificate',daily:true}
];
function evaluateDayCurriculum() {
    const solvedMap = studioSolvedMap();
    const manualMap = roadmapManualMap();
    const visualMap = visualSimMap();
    const hasWheelDone = (() => { try { return Object.keys(localStorage).some(k => k.includes('.daily.') && Boolean(read(k))) || (profile?.awards?.dailyMedals?.length || 0) > 0; } catch { return (profile?.awards?.dailyMedals?.length || 0) > 0; } })();
    const dayClaims = Array.isArray(profile?.awards?.dayClaims) ? profile.awards.dayClaims : [];
    const claimMap = new Map(dayClaims.map(c => [Number(c.day_num), c]));
    const today = todayKey();
    const claimedToday = dayClaims.find(c => c.ist_date === today) || profile?.awards?.claimedToday || null;
    const nextDayNum = Math.min(dayCurriculum.length + 1, dayClaims.length + 1);
    const isRawTaskDone = task => {
        if (manualMap[task.id]) return true;
        if (task.type === 'aptitude' || task.type === 'soft' || task.type === 'cyber' || task.type === 'ai-ds') return Boolean(solvedMap[task.targetId]);
        if (task.type === 'simple') return Boolean(task.targetId && solvedMap[task.targetId]);
        if (task.type === 'lesson') return completed(task.sessionIndex);
        if (task.type === 'visual-step') return Object.keys(visualMap).length > 0;
        if (task.type === 'wheel') return hasWheelDone;
        return false;
    };
    const isTaskDoneForDay = (dayNum, task) => claimMap.has(dayNum) || isRawTaskDone(task);
    const dayStates = dayCurriculum.map(d => {
        const claimed = claimMap.get(d.day) || null;
        const doneCount = claimed ? d.tasks.length : d.tasks.filter(t => isRawTaskDone(t)).length;
        return {doneCount, complete: Boolean(claimed) || doneCount === d.tasks.length, claimed};
    });
    return {solvedMap, manualMap, visualMap, dayClaims, claimMap, claimedToday, nextDayNum, isTaskDoneForDay, dayStates};
}
async function claimDayRewardAction(dayNum, button, statusEl, onDone) {
    if (!profile || !googleUser || offlineMode) return;
    if (button) button.disabled = true;
    if (statusEl) statusEl.textContent = 'Recording Day ' + padDay(dayNum) + ' XP & daily badge…';
    try {
        const res = await apiData('/api/day-complete', postJson({day: dayNum}));
        if (res.awards && profile) {
            profile.awards = res.awards;
            syncOfflineProfile();
        }
        if (statusEl) {
            statusEl.textContent = res.alreadyClaimed
                ? 'Day ' + padDay(dayNum) + ' reward is already claimed.'
                : '✓ Claimed +' + (res.xpEarned || (dayNum === dayCurriculum.length ? 300 : 150)) + ' XP & unlocked ' + (res.badgeTitle || ('Day ' + padDay(dayNum) + ' badge')) + '!';
        }
        if (typeof onDone === 'function') onDone();
    } catch (error) {
        if (statusEl) statusEl.textContent = error.message;
        if (button) button.disabled = false;
    }
}
function loadBrandLogo() {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = 'assets/icon-192.png';
    });
}
function drawRoundedLogo(g, img, x, y, size, radius) {
    g.save();
    g.beginPath();
    if (typeof g.roundRect === 'function') g.roundRect(x, y, size, size, radius);
    else {
        g.moveTo(x + radius, y);
        g.arcTo(x + size, y, x + size, y + size, radius);
        g.arcTo(x + size, y + size, x, y + size, radius);
        g.arcTo(x, y + size, x, y, radius);
        g.arcTo(x, y, x + size, y, radius);
    }
    g.clip();
    g.drawImage(img, x, y, size, size);
    g.restore();
    g.save();
    g.beginPath();
    if (typeof g.roundRect === 'function') g.roundRect(x, y, size, size, radius);
    else g.rect(x, y, size, size);
    g.strokeStyle = '#d2e3fc';
    g.lineWidth = 3;
    g.stroke();
    g.restore();
}
async function downloadAward(award,earned) {
    const certificate=award.type==='Completion certificate';
    const canvas=document.createElement('canvas');
    canvas.width=certificate?1600:1200;
    canvas.height=certificate?1000:1200;
    const g=canvas.getContext('2d');
    const w=canvas.width, h=canvas.height;
    const logo=await loadBrandLogo();
    function line(content,y,size,color,face='system-ui',weight='600',max=w-180) {
        g.font=weight+' '+size+'px '+face;
        while (g.measureText(content).width>max && size>24) g.font=weight+' '+(--size)+'px '+face;
        g.fillStyle=color;g.textAlign='center';g.fillText(content,w/2,y,max);
    }
    g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
    g.strokeStyle='#1a73e8';g.lineWidth=6;g.strokeRect(42,42,w-84,h-84);
    g.strokeStyle='#dadce0';g.lineWidth=2;g.strokeRect(60,60,w-120,h-120);
    if (logo) {
        const logoSize=certificate?96:88;
        drawRoundedLogo(g,logo,w/2-logoSize/2,certificate?78:80,logoSize,20);
    }
    line('APTITUDE TO ALGORITHM',certificate?222:216,certificate?38:34,'#1a73e8');
    line('Powered by Kapil · Open Engineering Studio',certificate?270:258,certificate?28:24,'#5f6368');
    if (!certificate) {
        g.beginPath();g.arc(w/2,426,118,0,Math.PI*2);g.fillStyle='#e8f0fe';g.fill();
        g.lineWidth=4;g.strokeStyle='#1a73e8';g.stroke();
        line(award.icon,464,96,'#1967d2','Georgia','700');
    }
    line(award.type.toUpperCase(),certificate?354:608,certificate?28:26,'#1967d2');
    line(profile.student?.awardName || name,certificate?492:798,certificate?88:62,'#202124','Georgia','700');
    line(award.title,certificate?594:702,certificate?58:74,'#202124','Georgia','700');
    line(award.detail.replace(/^Complete /,'Completed '),certificate?674:890,certificate?34:32,'#5f6368');
    const stamp=earned?new Date(earned):now();
    line('Earned '+fullDate.format(Number.isNaN(stamp.getTime())?now():stamp),certificate?795:996,certificate?28:26,'#1967d2');
    line('APTITUDE TO ALGORITHM · VERIFIED CREDENTIAL',certificate?865:1066,22,'#5f6368');
    canvas.toBlob(blob=>{
        if (!blob) return;
        const url=URL.createObjectURL(blob), link=document.createElement('a');
        link.href=url;link.download='Aptitude-To-Algorithm-'+award.title.replaceAll(/[^a-zA-Z0-9]+/g,'-')+'.png';
        link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    },'image/png');
}
function drawRewards() {
    if (!profile) {
        main.innerHTML='<section class="wrap section">'+intro+'<h2>Rewards</h2><p>Sign in with Google to see your XP, daily badges and certificate.</p><a class="button" href="#home">Go to sign-in</a></section>';
        return;
    }
    const records=progress();
    const milestones=new Map();
    for (const [date,index] of records) if (!milestones.has(index)) milestones.set(index,date);
    const distinct=milestones.size, bonus=profile.awards?.bonus||0;
    const {dayClaims, claimMap, claimedToday, nextDayNum, dayStates, isTaskDoneForDay} = evaluateDayCurriculum();
    const dayXp=Number(profile.awards?.dayXp ?? dayClaims.reduce((s,c)=>s+Number(c.xp||0),0));
    const xp=records.length*100+bonus+dayXp;
    const wheelDates=profile.awards?.dailyMedals||[];
    const daily=dailyChecklist();
    const activeDayMeta = nextDayNum <= dayCurriculum.length ? dayCurriculum[nextDayNum - 1] : null;
    const activeDayState = nextDayNum <= dayCurriculum.length ? dayStates[nextDayNum - 1] : null;
    const activeDayXp = nextDayNum === dayCurriculum.length ? 300 : 150;

    main.innerHTML='<section class="wrap section">'+intro+
        '<h2>'+escape(profile.student?.awardName||name)+'’s rewards &amp; daily badges</h2>'+
        '<div class="reward-summary card">'+
            '<div><strong>'+new Intl.NumberFormat('en-IN').format(xp)+' XP</strong><span>Sessions '+(records.length*100)+' · Quiz '+bonus+' · Daily '+dayXp+' XP</span></div>'+
            '<div><strong>'+dayClaims.length+' / '+dayCurriculum.length+'</strong><span>Daily badges &amp; days claimed</span></div>'+
            '<div><strong>'+distinct+' / '+titles.length+'</strong><span>DSA sessions completed</span></div>'+
            '<div><strong>8 AM – 8 PM</strong><span>IST hours · '+(claimedToday?'Day '+padDay(claimedToday.day_num)+' claimed today':activeDayMeta?'Day '+padDay(nextDayNum)+' open today':dayCurriculum.length+' days complete')+'</span></div>'+
        '</div>'+
        '<section class="card day-reward-banner">'+
            '<div class="roadmap-day-top">'+
                '<div><p class="eyebrow">Daily Progression &amp; XP Gate</p>' +
                    (claimedToday
                        ? '<h3>✓ Day '+padDay(claimedToday.day_num)+' completed today (+'+claimedToday.xp+' XP &amp; badge earned)</h3>'
                        : activeDayMeta
                            ? '<h3>● Active Today: Day '+padDay(activeDayMeta.day)+' · '+escape(activeDayMeta.title)+' (+'+activeDayXp+' XP)</h3>'
                            : '<h3>✓ All '+dayCurriculum.length+' Guided Days Complete!</h3>') +
                '</div>'+
                '<span class="roadmap-state-label">'+(claimedToday?'Daily Limit Reached':activeDayMeta?'1 Day / IST Day':'Graduated')+'</span>'+
            '</div>'+
            (claimedToday
                ? '<p class="where">No learner can finish multiple days in a single day. Come back tomorrow between 8:00 AM and 8:00 PM IST to unlock Day '+padDay(Math.min(dayCurriculum.length, nextDayNum))+'.</p>'
                : activeDayMeta
                    ? '<p class="where">Finish all '+activeDayMeta.tasks.length+' steps of Day '+padDay(activeDayMeta.day)+' to claim +'+activeDayXp+' XP and download your Day '+padDay(activeDayMeta.day)+' Badge.</p>'+
                      '<ul class="roadmap-task-list">'+activeDayMeta.tasks.map(t=>{const ok=isTaskDoneForDay(activeDayMeta.day,t);return '<li class="'+(ok?'is-done':'')+'"><span>'+(ok?'✓':'○')+' '+escape(t.label)+'</span><a class="roadmap-go" href="'+escape(t.href)+'">Open →</a></li>';}).join('')+'</ul>'+
                      '<div class="toolbar reward-claim-row">'+
                        (activeDayState?.complete && !offlineMode
                            ? '<button type="button" data-claim-day="'+activeDayMeta.day+'">Claim Day '+padDay(activeDayMeta.day)+' Reward (+'+activeDayXp+' XP &amp; Badge)</button>'
                            : '<a class="button secondary" href="#roadmap">Continue Day '+padDay(activeDayMeta.day)+' in Roadmap</a>') +
                        '<span class="status" id="reward-claim-status" role="status"></span>'+
                      '</div>'
                    : '<p class="where">You have earned every daily badge from Day 01 to Day '+dayCurriculum.length+'.</p>')+
        '</section>'+
        dailyChecklistCard(daily)+
        '<div class="section-intro"><p class="eyebrow">Daily Badges · +150 XP Each (+300 XP Day '+dayCurriculum.length+')</p><h3>Earned &amp; upcoming daily completion badges</h3><p class="where">Strictly 1 day may be completed per IST calendar day during portal hours (8:00 AM – 8:00 PM IST).</p></div>'+
        '<div class="grid">'+
        dayCurriculum.map(d=>{
            const claim=claimMap.get(d.day);
            const rewardXp=d.day===dayCurriculum.length?300:150;
            const statusText=claim
                ? '✓ Claimed '+claim.ist_date
                : d.day===nextDayNum && claimedToday
                    ? '⏳ Unlocks tomorrow 8 AM IST'
                    : d.day===nextDayNum
                        ? '● Today’s day'
                        : '🔒 Locked · Day '+padDay(d.day-1)+' first';
            return '<article class="card reward-card'+(claim?' is-earned':'')+'"><div class="reward-card-head"><img class="reward-emblem" src="assets/icon-192.png" width="38" height="38" alt="Aptitude To Algorithm badge seal"><div><p class="eyebrow">Day '+padDay(d.day)+' · +'+rewardXp+' XP</p><span class="roadmap-state-label">'+escape(statusText)+'</span></div></div><h3>'+escape(d.title)+'</h3><p>'+escape(d.phase)+' daily completion badge.</p><button type="button" data-day-badge="'+d.day+'"'+(claim?'':' disabled')+'>Download PNG</button></article>';
        }).join('')+
        '</div>'+
        '<div class="section-intro reward-subhead"><p class="eyebrow">Track Milestones &amp; Wheel Awards</p><h3>Course certificates &amp; daily wheel badges</h3></div>'+
        '<div class="grid">'+
        awards.map((award,i)=>{
            const unlocked=award.daily?daily.ready:award.roadmapComplete?dayClaims.length>=award.threshold:(award.wheel?wheelDates.length:distinct)>=award.threshold;
            return '<article class="card reward-card'+(unlocked?' is-earned':'')+'"><div class="reward-card-head"><img class="reward-emblem" src="assets/icon-192.png" width="38" height="38" alt="Aptitude To Algorithm badge seal"><div><p class="eyebrow">'+award.type+'</p><span class="roadmap-state-label">'+(unlocked?'✓ Earned':'Locked')+'</span></div></div><h3>'+award.title+'</h3><p>'+award.detail+'.</p><button type="button" data-award="'+i+'"'+(unlocked?'':' disabled')+'>Download PNG</button></article>';
        }).join('')+'</div></section>';

    main.querySelectorAll('[data-claim-day]').forEach(btn=>btn.onclick=()=>{
        const dayNum=Number(btn.dataset.claimDay);
        claimDayRewardAction(dayNum,btn,document.querySelector('#reward-claim-status'),()=>drawRewards());
    });
    main.querySelectorAll('[data-day-badge]:enabled').forEach(btn=>btn.onclick=()=>{
        const dNum=Number(btn.dataset.dayBadge);
        const claim=claimMap.get(dNum);
        const meta=dayCurriculum.find(x=>x.day===dNum);
        if(!claim||!meta)return;
        const rewardXp=dNum===dayCurriculum.length?300:150;
        downloadAward({
            title:'Day '+padDay(dNum)+' · '+meta.title,
            detail:'Completed Day '+padDay(dNum)+' ('+meta.phase+') · +'+rewardXp+' XP',
            icon:'D'+padDay(dNum),
            type:'Daily Completion Badge'
        }, claim.completed_at);
    });
    main.querySelectorAll('[data-award]:enabled').forEach(button=>button.onclick=()=>{
        const award=awards[Number(button.dataset.award)];
        const earnedAt=award.daily?now():award.roadmapComplete?(dayClaims.at(-1)?.completed_at||now()):award.wheel?wheelDates[award.threshold-1]:[...milestones.values()][award.threshold-1]+'T06:30:00Z';
        downloadAward(award,earnedAt);
    });
}
function dailyChecklistCard(daily) {
    const row=(ok,label,detail)=>'<li class="'+(ok?'done':'pending')+'"><strong>'+(ok?'✓':'○')+' '+label+'</strong><span>'+detail+'</span></li>';
    return '<section class="card daily-checklist"><h3>Today’s completion checklist</h3><p>Two problems, notes, spinning wheel and feedback are required for the Daily Mastery certificate.</p><ul>'+
        row(daily.sessions>=2,'Two problems','Completed '+daily.sessions+' today')+
        row(daily.notes>=2,'Learning notes','Written for '+daily.notes+' sessions')+
        row(daily.wheel,'Spinning wheel','Five shuffled MCQs completed')+
        row(daily.feedback,'Daily feedback','Content and delivery ratings submitted')+'</ul></section>';
}

const anonymousReviewPool = {
    5: [
        {stars:5, track:'Aptitude → Code', note:'Never realized clock hand angles and pipe LCM math reduce to 5-line O(1) functions until solving both side by side here.'},
        {stars:5, track:'Soft Skills → String Lab', note:'Testing filler-word cleanup and STAR structure against actual string slicing helped a lot before my HR + technical screen.'},
        {stars:5, track:'4-Language Runner', note:'Checking the same train-crossing logic in Python and then switching straight to C++ in one view saved me from juggling tabs.'},
        {stars:5, track:'Daily Wheel · DSA', note:'Finished two greedy sessions plus the 5-MCQ wheel spin before morning class. Short enough to stick with daily.'},
        {stars:5, track:'Aptitude → Code', note:'The sliding sliders for pipes and compound interest let you verify edge cases before even running the Java template.'}
    ],
    4: [
        {stars:4, track:'Placement Patterns', note:'The 24 company challenges (14 classic + 10 recent 2025–2026) with full Java/Python solutions and hidden test runners are solid for quick revision.'},
        {stars:4, track:'Aptitude → Code', note:'Liked how the permutation and remainder problems explain why modulo avoids overflow. A tiny hint toggle for the harder cases would help.'},
        {stars:4, track:'Visual DSA Lab', note:'Very clean layout without noisy popups or distractions. Would appreciate slightly larger code font options on smaller laptop screens.'},
        {stars:4, track:'Soft Skills → String Lab', note:'Turning crisp executive writing rules into regex and state-machine code is a neat angle. Could use a couple more email-tone prompts.'}
    ],
    3: [
        {stars:3, track:'Compiler Sandbox', note:'Solved aptitude examples are genuinely useful for placement prep, though switching languages and re-running takes an extra second sometimes.'},
        {stars:3, track:'Mobile Browser', note:'Great for reading walkthroughs on desktop, while editing longer C++ code on a phone screen still feels a bit tight.'},
        {stars:3, track:'DSA Sessions', note:'Appreciate having aptitude, string communication, and greedy coding in one spot. Hoping more graph and DP walkthroughs get added next.'},
        {stars:3, track:'Rewards & Wheel', note:'Steady daily practice tracker and straightforward MCQs. Would be nice if completed solutions stayed expandable offline without signing in.'}
    ]
};

function pickAnonymousReviews(count=5, liveItems=[]) {
    const chosen=[];
    const seen=new Set();
    for (const item of liveItems) {
        const text=String(item?.comment||'').trim();
        if (!text || seen.has(text)) continue;
        seen.add(text);
        const stars=Number.isFinite(Number(item?.stars)) ? Math.max(3,Math.min(5,Math.round(Number(item.stars)))) : (3+Math.floor(Math.random()*3));
        chosen.push({stars, track:'Today’s cohort', note:text, live:true});
        if (chosen.length>=count) return chosen;
    }
    const need=count-chosen.length;
    const starSlots=[];
    const counts={3:0,4:0,5:0};
    for (let i=0;i<need;i++) {
        let s=3+Math.floor(Math.random()*3);
        if (counts[s]>=2) s=[3,4,5].find(k=>counts[k]<2) ?? s;
        counts[s]++;
        starSlots.push(s);
    }
    if (need>=3 && new Set(starSlots).size<2) starSlots[0]=starSlots[0]===3?5:3;
    const buckets={
        3:[...anonymousReviewPool[3]].sort(()=>Math.random()-0.5),
        4:[...anonymousReviewPool[4]].sort(()=>Math.random()-0.5),
        5:[...anonymousReviewPool[5]].sort(()=>Math.random()-0.5)
    };
    for (const stars of starSlots) {
        const bucket=buckets[stars];
        let picked=bucket.pop();
        while (picked && seen.has(picked.note)) picked=bucket.pop();
        if (!picked) {
            const fallback=[...buckets[4],...buckets[5],...buckets[3]].find(x=>!seen.has(x.note));
            picked=fallback || {stars, track:'Aptitude To Algorithm', note:'Practical mix of aptitude math and clean multi-language solutions.'};
        }
        seen.add(picked.note);
        chosen.push({...picked, stars});
    }
    return chosen;
}

function renderAnonymousReviews(items) {
    const list=document.querySelector('#daily-comments');
    const summary=document.querySelector('#reviews-summary');
    if (!list) return;
    list.replaceChildren();
    let total=0;
    for (const review of items.slice(0,5)) {
        const stars=Math.max(3,Math.min(5,Number(review.stars)||4));
        total+=stars;
        const card=document.createElement('article');
        card.className='review-card';

        const top=document.createElement('div');
        top.className='review-card-top';

        const rating=document.createElement('div');
        rating.className='review-rating';
        rating.setAttribute('aria-label',`${stars} out of 5 stars`);

        const glyphs=document.createElement('span');
        glyphs.className='review-stars';
        glyphs.setAttribute('aria-hidden','true');
        glyphs.textContent='★'.repeat(stars)+'☆'.repeat(5-stars);

        const score=document.createElement('span');
        score.className='review-score';
        score.textContent=`${stars}/5`;
        rating.append(glyphs,score);

        const meta=document.createElement('span');
        meta.className='review-meta';
        meta.textContent=`Anonymous · ${review.track || 'Studio learner'}`;

        top.append(rating,meta);

        const quote=document.createElement('p');
        quote.className='review-quote';
        quote.textContent=review.note;

        card.append(top,quote);
        list.append(card);
    }
    if (summary && items.length) {
        const avg=(total/Math.min(5,items.length)).toFixed(1);
        summary.textContent=`${avg} / 5 average · ${Math.min(5,items.length)} anonymous reviews`;
    }
}

function showDailyComments() {
    const list=document.querySelector('#daily-comments');
    if (!list) return;
    const baseReviews=pickAnonymousReviews(5);
    renderAnonymousReviews(baseReviews);
    fetch(apiUrl('/api/feedback'),{cache:'no-store'}).then(async response=>{
        if (!response.ok) return;
        const data=await response.json();
        const live=Array.isArray(data.reviews) && data.reviews.length
            ? data.reviews
            : (Array.isArray(data.comments) ? data.comments.map(comment=>({comment})) : []);
        if (live.length) renderAnonymousReviews(pickAnonymousReviews(5,live));
    }).catch(()=>{});
}
function feedbackForm() {
    const rating=(field,label)=>'<label for="rating-'+field+'">'+label+'</label><select name="'+field+'" id="rating-'+field+'" required><option value="">Choose 1–5</option>'+
        [1,2,3,4,5].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select>';
    return '<form id="feedback-form"><p>Rate your learning experience today. 1 means poor and 5 means excellent.</p><div class="ratings">'+rating('content','Content')+rating('delivery','Delivery')+'</div>'+
        '<label for="feedback-comment">Optional public comment</label><textarea class="input" id="feedback-comment" name="comment" maxlength="240" placeholder="What helped you learn today?"></textarea>'+
        '<label class="consent"><input type="checkbox" name="share"> Share my comment anonymously on the landing page</label>'+
        '<p class="where status">Keep names, links and contact details out of public comments. Ratings are saved separately from learner names.</p><button type="submit">Submit feedback</button><p class="status" id="feedback-status" role="status"></p></form>';
}
function bindFeedback(slot) {
    const form=document.querySelector('#feedback-form');
    if (!form) return;
    form.onsubmit=async event=>{
        event.preventDefault();
        const status=document.querySelector('#feedback-status'), button=form.querySelector('button');
        const data=new FormData(form);
        const comment=String(data.get('comment')||'').trim(), share=data.has('share');
        if (comment && !share) {status.textContent='Select anonymous sharing to include your comment, or clear the comment to send ratings only.';return;}
        button.disabled=true;status.textContent='Submitting…';
        try {
            const response=await apiRequest('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
                body:JSON.stringify({content:Number(data.get('content')),delivery:Number(data.get('delivery')),comment,share})});
            const result=await response.json();
            status.textContent=response.ok?'Thanks. Your feedback has been recorded.':result.error || 'Feedback could not be saved.';
            if (response.ok || response.status===409) {write('jiet.feedback.'+googleUser.uid+'.'+slot.date,'yes');button.textContent='Feedback recorded';}
            else button.disabled=false;
        } catch {status.textContent='Feedback is temporarily unavailable. Try again shortly.';button.disabled=false;}
    };
}

const intro = '<p class="eyebrow">Aptitude To Algorithm · Powered by Kapil</p>';
const capstones = [
    {project:'Campus Interview Slot Optimizer',pattern:'Activity selection',objective:'Maximize non-overlapping recruiter sessions in one interview room.',contract:'Intervals (id,start,end), start < end. End-to-start equality is allowed. Return selected IDs and count.',evidence:'Show the daily schedule, rejected slots, earliest-finish proof, and empty, touching, equal-finish and nested tests.'},
    {project:'University Exam Hall Allocator',pattern:'Interval partitioning',objective:'Use the minimum number of interchangeable halls for simultaneous exams.',contract:'Exam intervals (id,start,end), start < end. Return hall count and hall assignment.',evidence:'Show the hall timetable, peak occupancy lower bound, and all-overlap, no-overlap, equal-start and touching tests.'},
    {project:'Campus Career Fair Deadline Planner',pattern:'Job sequencing with deadlines',objective:'Maximize employer-outreach benefit when each task takes one slot.',contract:'Jobs (id,deadline,profit), positive deadlines and nonnegative profit. Return scheduled jobs and total profit.',evidence:'Show the slot calendar, latest-slot invariant, deadline-one, equal-profit, zero-profit and oversized-deadline tests.'},
    {project:'Corporate Cloud Budget Allocator',pattern:'Fractional knapsack',objective:'Allocate divisible cloud capacity packages for maximum linear value.',contract:'Items (id,cost,value), cost > 0, value >= 0, budget >= 0. Return fractions and total value.',evidence:'Show budget utilization, allocation percentages, zero budget, full budget, equal ratios and fractional remainder tests.'},
    {project:'University Network Backbone',pattern:'Kruskal minimum spanning tree',objective:'Connect buildings with minimum total cable cost.',contract:'Weighted undirected edges. Return MST edges and cost, or report disconnected.',evidence:'Show selected links, cut-property reasoning, disconnected, parallel-edge, equal-weight and single-vertex tests.'},
    {project:'Corporate Service Desk Routing',pattern:'Dijkstra shortest path',objective:'Find the fastest nonnegative route for a field technician.',contract:'Weighted graph with nonnegative weights. Return shortest distance and path, or unreachable.',evidence:'Show route and travel-time summary, stale-heap handling, unreachable, zero-weight, equal-route and source=target tests.'},
    {project:'Placement Portal Data Compressor',pattern:'Huffman coding',objective:'Reduce storage for repeated placement-status symbols with prefix-free codes.',contract:'Positive symbol frequencies. Return codes and weighted bit count. One symbol uses code 0.',evidence:'Show the codebook and decode round trip, with one-symbol, tied-frequency, empty and round-trip tests.'},
    {project:'Corporate Logistics Merge Planner',pattern:'Optimal merge pattern',objective:'Merge shipment reports with minimum total processing cost.',contract:'Nonnegative file sizes. Return merge sequence and total cost.',evidence:'Show the merge tree and compare input-order merging with empty, one-file, zero-size, equal-size and large-sum tests.'},
    {project:'Campus Shuttle Dispatch',pattern:'Greedy two pointers',objective:'Minimize trips when each shuttle carries at most two students and equipment.',contract:'Positive weights, each at most the limit. Return minimum trips and pairings. Reject overweight input.',evidence:'Show the trip manifest and unused capacity for one passenger, all-fit, no-pair and exact-limit tests.'},
    {project:'Corporate Security Coverage Planner',pattern:'Minimum interval covering',objective:'Cover [0,T] with the fewest inspection windows.',contract:'Intervals (id,start,end), start < end, T >= 0. Return selected windows or impossible.',evidence:'Show the coverage frontier and uncovered gaps for gap, T=0, nested and exact-boundary tests.'},
    {project:'Consolidating Meeting Time Slots',pattern:'Interval merging',objective:'Produce a clean calendar with overlapping slots consolidated.',contract:'Start/end pairs. Touching intervals are merged.',evidence:'Show the merged timeline and test empty, nested, touching, unsorted and disjoint slots.'},
    {project:'Equal Stack Sum Game',pattern:'Greedy tallest-stack reduction',objective:'Make three stacks equal by removing from the top.',contract:'Three stacks of positive heights. Return the greatest equal sum.',evidence:'Show each reduction and test already-equal, one empty stack, repeated heights, ties and long stacks.'}
];
const CTS_PDF_PATH = 'assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf';
const handbookLinks = '<div class="handbook-links"><button type="button" class="secondary" data-handbook="activity">Download activity handbook</button><button type="button" class="secondary" data-handbook="capstone">Download capstone handbook</button><a class="button" href="#simple-coding">Open Episode 001 Interactive Guide</a><a class="button secondary" href="' + CTS_PDF_PATH + '" download="Coding_Too_Simple_With_Kapil_Episode_001.pdf">Download Episode 001 PDF</a></div>';
const handbookPanel = '<section class="report-panel handbook-panel"><div class="panel-heading"><div><p class="eyebrow">Imported learning evidence</p><h3>Greedy Algorithms command centre</h3></div><span class="report-chip">Study guides ready</span></div><div class="kpi-row"><div class="kpi"><strong>SCAN</strong><span>Sort · Compare · Accept · Next</span></div><div class="kpi"><strong>12</strong><span>Placement capstones</span></div><div class="kpi"><strong>100</strong><span>Marks per capstone</span></div><div class="kpi"><strong>6</strong><span>Activity edge cases</span></div></div><div class="handbook-grid"><article><p class="eyebrow">Activity Selection Handbook</p><h4>Seven decisions, one strategy</h4><p>Maximise compatible activities by sorting on finish time, accepting when <code>start ≥ lastEnd</code>, and updating the resource only after acceptance.</p><div class="scan-strip"><span>1 Objective</span><span>2 Sort</span><span>3 Compare</span><span>4 Accept</span><span>5 Update</span></div><p class="where">Includes the A → C → D → F dry run, exchange argument, common traps, Java revision poster and six practice cases.</p></article><article><p class="eyebrow">Placement Capstone Handbook</p><h4>From pattern to portfolio evidence</h4><p>Twelve realistic projects cover activity selection, interval partitioning, deadlines, fractional knapsack, MST, shortest paths, Huffman, optimal merge, two pointers and interval covering.</p><div class="capstone-mini-list">'+capstones.slice(0,5).map((item,i)=>'<span><b>'+String(i+1).padStart(2,'0')+'</b>'+escape(item.project)+'</span>').join('')+'</div><p class="where">Every brief includes an input/output contract, acceptance tests, AI mentor prompts and viva questions.</p></article></div>'+handbookLinks+'</section>';

async function sync() {
    if (location.hostname === 'sarlayash.github.io' && !read('jiet.apiOrigin')) {
        try {
            const probe = await fetch(publishedBackend + '/api/status', {headers:{'X-Lab-Visitor':visitorId}, cache:'no-store', signal:AbortSignal.timeout(3500)});
            if (probe.ok && probe.headers.get('content-type')?.includes('application/json')) {
                const probeData = await probe.json();
                if (Number.isFinite(probeData.now) && 'emailConfigured' in probeData) {
                    apiOrigin = publishedBackend;
                }
            }
        } catch {}
    }
    try {
        const response = await fetch(apiUrl('/api/status'), {headers:{'X-Lab-Visitor':visitorId}, cache:'no-store', signal:AbortSignal.timeout(3500)});
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
        const data = await response.json();
        if (!Number.isFinite(data.now)) return;
        runner = data.runner;
        runnerName = typeof data.runnerProvider==='string'?data.runnerProvider:'';
        serverOffset = data.now-Date.now();
        if (Number.isFinite(data.visitors)) {
            const vEl = document.querySelector('#visitors');
            if (vEl) vEl.textContent = new Intl.NumberFormat('en-IN').format(data.visitors) + ' distinct browsers';
        }
    } catch {}
}
const recentVisits = Number(read('jiet.visits') || 0) + 1;
write('jiet.visits',recentVisits);
const initialVisitorsEl = document.querySelector('#visitors');
if (initialVisitorsEl) initialVisitorsEl.textContent = recentVisits+' visits on this browser';


function bindGoogle() {
    document.querySelector('#google-action')?.addEventListener('click',event=>useGoogle(event.currentTarget));
}
function applyNotificationBadge(data) {
    const count=document.querySelector('#notification-count');
    if (!count) return;
    const unread=(data?.notifications||[]).filter(item=>!item.read_at).length;
    count.textContent=unread;
    count.hidden=!unread;
}
function refreshHeader(notificationData=null) {
    const count=document.querySelector('#notification-count'), avatar=document.querySelector('#header-avatar'), label=document.querySelector('#header-profile-name'), logout=document.querySelector('#header-logout');
    if (!count||!avatar||!label||!logout) return;
    const signed=Boolean(profile&&googleUser);
    label.textContent=signed?(profile.name||'Learner'):'Profile';
    logout.hidden=!signed;logout.onclick=()=>useGoogle(logout);
    avatar.innerHTML=signed&&profile.photo?'<img src="'+escape(profile.photo)+'" alt="" referrerpolicy="no-referrer">':'◎';
    if (!signed) {count.hidden=true;return;}
    if (notificationData) {applyNotificationBadge(notificationData);return;}
    apiData('/api/notifications').then(applyNotificationBadge).catch(()=>{count.hidden=true;});
}
function renderNotificationRows(list,senderFrom='') {
    const senderBadge=senderFrom?' <span class="mail-tag">From: '+escape(senderFrom)+'</span>':'';
    return list.length?list.map(item=>'<article class="mail-row '+(item.read_at?'read':'unread')+'" data-notice-id="'+item.id+'"><div class="mail-avatar">'+(item.kind==='welcome'?'✦':item.kind==='appreciation'?'♥':item.kind==='reminder'?'⏰':'✉')+'</div><div class="mail-copy"><div class="mail-meta"><strong>'+escape(item.title)+'</strong><time>'+new Date(item.created_at).toLocaleDateString('en-IN')+'</time></div><p>'+escape(item.body)+'</p><span class="mail-tag">'+escape(item.kind)+'</span>'+senderBadge+(item.email_status==='sent'?' <span class="mail-tag">emailed</span>':'')+'</div></article>').join(''):'<div class="empty-inbox"><strong>You’re all caught up.</strong><p>No new messages yet.</p></div>';
}
function drawNotifications() {
    if (!profile) {showGoogleGate('Notifications sign-in');return;}
    main.innerHTML='<section class="wrap section inbox-page">'+intro+'<div class="inbox-heading"><div><p class="eyebrow">Inbox</p><h2>Notifications</h2><p class="lede" id="inbox-sender-lede">Welcome notes, appreciation, reminders and custom messages from Kapil Narula (kapilnarula27july@gmail.com).</p></div><div class="toolbar"><button class="secondary" type="button" id="mark-notifications-read">Mark all as read</button><a class="button secondary" href="#profile">Open profile</a></div></div><div id="notification-status" class="status" role="status"></div><div id="notification-inbox" class="mail-list"><p>Loading messages…</p></div></section>';
    const box=document.querySelector('#notification-inbox');
    const markAllButton=document.querySelector('#mark-notifications-read');
    const renderInbox=data=>{
        const list=data.notifications||[];
        const lede=document.querySelector('#inbox-sender-lede');
        if (lede && data.senderFrom) lede.textContent='Welcome notes, appreciation, reminders and custom messages from '+data.senderFrom+'.';
        box.innerHTML=renderNotificationRows(list,data.senderFrom||'');
        markAllButton.disabled=!list.some(item=>!item.read_at);
        refreshHeader(data);
    };
    box.onclick=async event=>{
        const row=event.target.closest('.mail-row.unread[data-notice-id]');
        if (!row) return;
        const id=Number(row.dataset.noticeId);
        if (!Number.isInteger(id)) return;
        try {
            await apiData('/api/notifications/read',postJson({id}));
            const data=await apiData('/api/notifications');
            renderInbox(data);
        } catch {}
    };
    markAllButton.onclick=async()=>{
        const status=document.querySelector('#notification-status');
        markAllButton.disabled=true;
        try{
            await apiData('/api/notifications/read',postJson({all:true}));
            status.textContent='All notifications marked as read.';
            const data=await apiData('/api/notifications');
            renderInbox(data);
        }catch(error){status.textContent=error.message;markAllButton.disabled=false;}
    };
    apiData('/api/notifications').then(renderInbox).catch(()=>{box.innerHTML='<p class="where">Notifications are temporarily unavailable.</p>';});
}
const visualChallenges=[
 {image:'assets/visual-morning-real.jpg',title:'Morning Routine: Choose the Most Productive Blocks',story:'A learner chooses non-overlapping morning blocks. Finishing early leaves more room for the next useful activity.',pattern:'Activity selection',xp:60,questions:[['Which greedy rule gives the best number of compatible blocks?',['Choose the earliest finishing block','Choose the longest block','Choose the latest starting block','Choose the first listed block'],0],['What should be checked before accepting a block?',['start >= lastEnd','start <= lastEnd','end <= lastStart','duration == 0'],0],['What is the usual complexity after sorting?',['O(n log n)','O(1)','O(log n)','O(n²) always'],0]],tests:[['Input','5\n1 3\n2 5\n4 6\n6 7\n5 9','Output','3']],solutions:{Java:`import java.io.*;\nimport java.util.*;\npublic class Solution {\n  public static void main(String[] args) throws Exception {\n    BufferedReader br=new BufferedReader(new InputStreamReader(System.in));\n    int n=Integer.parseInt(br.readLine().trim()); int[][] a=new int[n][2];\n    for(int i=0;i<n;i++){String[] p=br.readLine().trim().split("\\\\s+");a[i][0]=Integer.parseInt(p[0]);a[i][1]=Integer.parseInt(p[1]);}\n    Arrays.sort(a,Comparator.comparingInt(x->x[1])); int last=Integer.MIN_VALUE,count=0;\n    for(int[] x:a) if(x[0]>=last){count++;last=x[1];}\n    System.out.println(count);\n  }\n}` ,C:`#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,e;} A;\nint cmp(const void*x,const void*y){return ((A*)x)->e-((A*)y)->e;}\nint main(){int n;scanf("%d",&n);A a[n];for(int i=0;i<n;i++)scanf("%d%d",&a[i].s,&a[i].e);qsort(a,n,sizeof(A),cmp);int last=-2147483648,c=0;for(int i=0;i<n;i++)if(a[i].s>=last){c++;last=a[i].e;}printf("%d\\n",c);}` , 'C++':`#include <bits/stdc++.h>\nusing namespace std;\nint main(){int n;cin>>n;vector<pair<int,int>> a(n);for(auto&x:a)cin>>x.first>>x.second;sort(a.begin(),a.end(),[](auto&x,auto&y){return x.second<y.second;});int last=INT_MIN,c=0;for(auto x:a)if(x.first>=last){++c;last=x.second;}cout<<c<<"\\n";}` ,Python:`import sys\ndata=list(map(int,sys.stdin.read().split())); n=data[0]; a=list(zip(data[1::2],data[2::2])); a.sort(key=lambda x:x[1]); last=-10**18; ans=0\nfor start,end in a:\n    if start>=last: ans+=1; last=end\nprint(ans)`}},
 {image:'assets/visual-shopping-real.jpg',title:'Smart Shopping: Maximise Value in a Limited Basket',story:'A shopper has limited carrying capacity. Pick the most value per kilogram first; divisible items make this greedy choice safe.',pattern:'Fractional knapsack',xp:60,questions:[['What ranking should be used for divisible items?',['Value / weight descending','Weight descending','Total weight ascending','Input order'],0],['Why may an item be split?',['The contract allows fractions','All items are free','Capacity is unlimited','Every item weighs one'],0],['When should the greedy scan stop?',['When capacity becomes zero','After the first item','When value is negative only','Never'],0]],tests:[['Input','3 10\n6 60\n4 40\n8 32','Output','100.00']],solutions:{Java:`import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{BufferedReader b=new BufferedReader(new InputStreamReader(System.in));String[]h=b.readLine().split("\\\\s+");int n=Integer.parseInt(h[0]);double cap=Double.parseDouble(h[1]);double[][]a=new double[n][2];for(int i=0;i<n;i++){String[]p=b.readLine().split("\\\\s+");a[i][0]=Double.parseDouble(p[0]);a[i][1]=Double.parseDouble(p[1]);}Arrays.sort(a,(x,y)->Double.compare(y[1]/y[0],x[1]/x[0]));double ans=0;for(double[]x:a){double take=Math.min(cap,x[0]);ans+=take*x[1]/x[0];cap-=take;if(cap==0)break;}System.out.printf("%.2f%n",ans);}}`,C:`#include <stdio.h>\nint main(){int n;double c;scanf("%d%lf",&n,&c);double w[100],v[100];for(int i=0;i<n;i++)scanf("%lf%lf",&w[i],&v[i]);for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(v[i]/w[i]<v[j]/w[j]){double t=w[i];w[i]=w[j];w[j]=t;t=v[i];v[i]=v[j];v[j]=t;}double ans=0;for(int i=0;i<n&&c>0;i++){double take=w[i]<c?w[i]:c;ans+=take*v[i]/w[i];c-=take;}printf("%.2f\\n",ans);}`,'C++':`#include <bits/stdc++.h>\nusing namespace std;struct I{double w,v;};int main(){int n;double c;cin>>n>>c;vector<I>a(n);for(auto&x:a)cin>>x.w>>x.v;sort(a.begin(),a.end(),[](I x,I y){return x.v/x.w>y.v/y.w;});double ans=0;for(auto x:a){double t=min(c,x.w);ans+=t*x.v/x.w;c-=t;if(c==0)break;}cout<<fixed<<setprecision(2)<<ans<<"\\n";}` ,Python:`import sys\nd=list(map(float,sys.stdin.read().split())); n=int(d[0]); cap=d[1]; items=[(d[i],d[i+1]) for i in range(2,2*n+2,2)]\nans=0\nfor w,v in sorted(items,key=lambda x:x[1]/x[0],reverse=True):\n    take=min(cap,w); ans+=take*v/w; cap-=take\n    if cap==0: break\nprint(f"{ans:.2f}")`}},
  {image:'assets/visual-campus-real.jpg',title:'Campus Route: Reach the Class with the Cheapest Next Step',story:'A student compares routes through campus. With non-negative edges, settling the nearest unvisited point is safe.',pattern:'Dijkstra shortest path',xp:60,questions:[['Which edge property does Dijkstra require?',['Non-negative weights','All weights negative','Equal weights only','No edges'],0],['Which structure picks the next closest vertex?',['Min-priority queue','Stack','Plain set','FIFO queue'],0],['What is the first distance from the source?',['0','Infinity','-1 always','The largest edge'],0]],tests:[['Input','4 4 0 3\n0 1 2\n0 2 5\n1 2 1\n2 3 2','Output','5']],solutions:{Java:`import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{Scanner s=new Scanner(System.in);int n=s.nextInt(),m=s.nextInt(),src=s.nextInt(),dst=s.nextInt();List<int[]>[]g=new List[n];for(int i=0;i<n;i++)g[i]=new ArrayList<>();for(int i=0;i<m;i++){int u=s.nextInt(),v=s.nextInt(),w=s.nextInt();g[u].add(new int[]{v,w});}long[]d=new long[n];Arrays.fill(d,Long.MAX_VALUE);d[src]=0;PriorityQueue<long[]>q=new PriorityQueue<>(Comparator.comparingLong(x->x[0]));q.add(new long[]{0,src});while(!q.isEmpty()){long[]x=q.poll();if(x[0]!=d[(int)x[1]])continue;for(int[]e:g[(int)x[1]])if(d[e[0]]>x[0]+e[1]){d[e[0]]=x[0]+e[1];q.add(new long[]{d[e[0]],e[0]});}}System.out.println(d[dst]==Long.MAX_VALUE?-1:d[dst]);}}`,C:`#include <stdio.h>\nint main(){int n,m,s,t;scanf("%d%d%d%d",&n,&m,&s,&t);int g[50][50],d[50],v[50]={0};for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=1000000000;for(int i=0,u,w,c;i<m;i++){scanf("%d%d%d",&u,&w,&c);g[u][w]=c;}for(int i=0;i<n;i++)d[i]=1000000000;d[s]=0;for(int k=0;k<n;k++){int x=-1;for(int i=0;i<n;i++)if(!v[i]&&(x<0||d[i]<d[x]))x=i;if(x<0||d[x]==1000000000)break;v[x]=1;for(int y=0;y<n;y++)if(d[y]>d[x]+g[x][y])d[y]=d[x]+g[x][y];}printf("%d\\n",d[t]==1000000000?-1:d[t]);}`,'C++':`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,m,s,t;cin>>n>>m>>s>>t;vector<vector<pair<int,int>>>g(n);while(m--){int u,v,w;cin>>u>>v>>w;g[u].push_back({v,w});}const long long I=1e18;vector<long long>d(n,I);d[s]=0;priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<pair<long long,int>>>q;q.push({0,s});while(!q.empty()){auto [du,u]=q.top();q.pop();if(du!=d[u])continue;for(auto [v,w]:g[u])if(d[v]>du+w)d[v]=du+w,q.push({d[v],v});}cout<<(d[t]==I?-1:d[t])<<"\\n";}` ,Python:`import sys,heapq\nd=list(map(int,sys.stdin.read().split())); n,m,s,t=d[:4]; g=[[]for _ in range(n)]; p=4\nfor _ in range(m): u,v,w=d[p:p+3];p+=3;g[u].append((v,w))\ndist=[10**18]*n;dist[s]=0;q=[(0,s)]\nwhile q:\n du,u=heapq.heappop(q)\n if du!=dist[u]: continue\n for v,w in g[u]:\n  if dist[v]>du+w: dist[v]=du+w;heapq.heappush(q,(dist[v],v))\nprint(-1 if dist[t]>=10**18 else dist[t])`}},
  {image:'assets/visual-deadlines-real.jpg',title:'Studio Deadlines: Finish High-Reward Tasks Before Cutoff',story:'A campus engineering studio schedules urgent sprint deliverables. Picking highest-reward tasks in their latest open hour leaves earlier slots free.',pattern:'Job sequencing with deadlines',xp:60,questions:[['In which order should tasks be evaluated for maximum total reward?',['Profit descending','Deadline ascending','Shortest title first','Input order'],0],['Which slot should an accepted task occupy inside [1 .. deadline]?',['Latest free slot <= deadline','Always slot 1 first','Any slot after deadline','Random empty slot'],0],['What is the maximum reward for (deadline, profit): (2,100), (1,19), (2,27), (1,25), (3,15)?',['142','127','152','100'],0]],tests:[['Input','5\n2 100\n1 19\n2 27\n1 25\n3 15','Output','142']],solutions:{Java:`import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{Scanner s=new Scanner(System.in);int n=s.nextInt(),mx=0;int[][]j=new int[n][2];for(int i=0;i<n;i++){j[i][0]=s.nextInt();j[i][1]=s.nextInt();mx=Math.max(mx,j[i][0]);}Arrays.sort(j,(a,b)->Integer.compare(b[1],a[1]));boolean[]used=new boolean[mx+1];int ans=0;for(int[]x:j)for(int d=x[0];d>=1;d--)if(!used[d]){used[d]=true;ans+=x[1];break;}System.out.println(ans);}}`,C:`#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int d,p;} J; int cmp(const void*a,const void*b){return ((J*)b)->p-((J*)a)->p;}\nint main(){int n,mx=0;scanf("%d",&n);J a[n];for(int i=0;i<n;i++){scanf("%d%d",&a[i].d,&a[i].p);if(a[i].d>mx)mx=a[i].d;}qsort(a,n,sizeof(J),cmp);int used[mx+1],ans=0;for(int i=0;i<=mx;i++)used[i]=0;for(int i=0;i<n;i++)for(int t=a[i].d;t>=1;t--)if(!used[t]){used[t]=1;ans+=a[i].p;break;}printf("%d\\n",ans);}`,'C++':`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,mx=0;cin>>n;vector<pair<int,int>>a(n);for(auto&x:a){cin>>x.second>>x.first;mx=max(mx,x.second);}sort(a.rbegin(),a.rend());vector<int>used(mx+1);int ans=0;for(auto[p,d]:a)for(int t=d;t>=1;t--)if(!used[t]){used[t]=1;ans+=p;break;}cout<<ans<<"\\n";}`,Python:`import sys\nd=list(map(int,sys.stdin.read().split())); n=d[0]; jobs=[(d[1+2*i],d[2+2*i]) for i in range(n)]\nused=[False]*(max((x[0] for x in jobs),default=0)+1); ans=0\nfor dl,pr in sorted(jobs,key=lambda x:x[1],reverse=True):\n for t in range(dl,0,-1):\n  if not used[t]: used[t]=True; ans+=pr; break\nprint(ans)`}},
  {image:'assets/visual-platforms-real.jpg',title:'Railway Junction: Allocate Minimum Platforms at Peak Hour',story:'Trains enter and leave parallel station tracks with varying stoppage durations. Sorting arrivals and departures tracks exact simultaneous occupancy.',pattern:'Minimum platforms (Two-pointer)',xp:60,questions:[['When arrival[i] equals departure[j] at the exact same minute, what is required?',['Allocate a separate platform (arrival[i] <= departure[j])','Reuse the departing platform immediately','Ignore the second train','Decrease active platforms'],0],['Why can arrival[] and departure[] be sorted independently?',['Only simultaneous occupancy counts matter, not train IDs','All trains have identical stoppage duration','Arrivals always happen at midnight','Tracks never become free'],0],['Given (arrival, stoppage duration) as (a, b), how is departure calculated?',['arrival + stoppage','stoppage - arrival','arrival * stoppage','max(arrival, stoppage)'],0]],tests:[['Input','4\n1 3\n2 4\n4 3\n8 2','Output','3']],solutions:{Java:`import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{Scanner s=new Scanner(System.in);int n=s.nextInt();if(n<=0){System.out.println(0);return;}int[]arr=new int[n],dep=new int[n];for(int i=0;i<n;i++){int a=s.nextInt(),b=s.nextInt();arr[i]=a;dep[i]=a+b;}Arrays.sort(arr);Arrays.sort(dep);int cur=0,mx=0,i=0,j=0;while(i<n&&j<n){if(arr[i]<=dep[j]){cur++;mx=Math.max(mx,cur);i++;}else{cur--;j++;}}System.out.println(mx);}}`,C:`#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(){int n;scanf("%d",&n);if(n<=0){puts("0");return 0;}int arr[n],dep[n];for(int i=0,a,b;i<n;i++){scanf("%d%d",&a,&b);arr[i]=a;dep[i]=a+b;}qsort(arr,n,sizeof(int),cmp);qsort(dep,n,sizeof(int),cmp);int cur=0,mx=0,i=0,j=0;while(i<n&&j<n){if(arr[i]<=dep[j]){if(++cur>mx)mx=cur;i++;}else{cur--;j++;}}printf("%d\\n",mx);}`,'C++':`#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;if(n<=0){cout<<0<<"\\n";return 0;}vector<int>a(n),d(n);for(int i=0,x,y;i<n;i++){cin>>x>>y;a[i]=x;d[i]=x+y;}sort(a.begin(),a.end());sort(d.begin(),d.end());int cur=0,mx=0,i=0,j=0;while(i<n&&j<n){if(a[i]<=d[j]){mx=max(mx,++cur);i++;}else{cur--;j++;}}cout<<mx<<"\\n";}`,Python:`import sys\nd=list(map(int,sys.stdin.read().split())); n=d[0] if d else 0\nif n<=0: print(0); sys.exit(0)\narr=sorted(d[1+2*i] for i in range(n)); dep=sorted(d[1+2*i]+d[2+2*i] for i in range(n))\ncur=mx=i=j=0\nwhile i<n and j<n:\n if arr[i]<=dep[j]: cur+=1; mx=max(mx,cur); i+=1\n else: cur-=1; j+=1\nprint(mx)`}},
  {image:'assets/visual-network-real.jpg',title:'Campus Fiber Ring: Link Every Lab at Lowest Cable Cost',story:'Optical fiber connects campus buildings across Rajasthan without wasting budget on redundant loops. Sorting links by cost and skipping cycles minimizes spend.',pattern:'Kruskal minimum spanning tree',xp:60,questions:[['Which greedy rule selects edges cleanly in Kruskal’s MST?',['Lowest-cost edge connecting two separate components','Highest-cost edge connecting any nodes','Edges sorted by node index only','Include cycle-forming edges for safety'],0],['Which structure quickly detects whether an edge creates a cycle?',['Disjoint Set Union (Union-Find)','Stack','LIFO Buffer','Queue only'],0],['How many edges belong to a spanning tree across V connected buildings?',['V - 1 edges','V edges','V + 1 edges','2 * V edges'],0]],tests:[['Input','4 5\n0 1 10\n0 2 6\n0 3 5\n1 3 15\n2 3 4','Output','19']],solutions:{Java:`import java.io.*;import java.util.*;\npublic class Solution{static int find(int[]p,int x){return p[x]==x?x:(p[x]=find(p,p[x]));}public static void main(String[]z)throws Exception{Scanner s=new Scanner(System.in);int n=s.nextInt(),m=s.nextInt();int[][]e=new int[m][3];for(int i=0;i<m;i++)for(int k=0;k<3;k++)e[i][k]=s.nextInt();Arrays.sort(e,Comparator.comparingInt(x->x[2]));int[]p=new int[n];for(int i=0;i<n;i++)p[i]=i;long cost=0;for(int[]x:e){int a=find(p,x[0]),b=find(p,x[1]);if(a!=b){p[a]=b;cost+=x[2];}}System.out.println(cost);}}`,C:`#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,w;}E;int cmp(const void*a,const void*b){return ((E*)a)->w-((E*)b)->w;}\nint find(int*p,int x){return p[x]==x?x:(p[x]=find(p,p[x]));}\nint main(){int n,m;scanf("%d%d",&n,&m);E e[m];for(int i=0;i<m;i++)scanf("%d%d%d",&e[i].u,&e[i].v,&e[i].w);qsort(e,m,sizeof(E),cmp);int p[n];for(int i=0;i<n;i++)p[i]=i;long long ans=0;for(int i=0;i<m;i++){int a=find(p,e[i].u),b=find(p,e[i].v);if(a!=b){p[a]=b;ans+=e[i].w;}}printf("%lld\\n",ans);}`,'C++':`#include <bits/stdc++.h>\nusing namespace std;\nint findp(vector<int>&p,int x){return p[x]==x?x:p[x]=findp(p,p[x]);}\nint main(){int n,m;cin>>n>>m;vector<array<int,3>>e(m);for(auto&x:e)cin>>x[1]>>x[2]>>x[0];sort(e.begin(),e.end());vector<int>p(n);iota(p.begin(),p.end(),0);long long ans=0;for(auto[w,u,v]:e){int a=findp(p,u),b=findp(p,v);if(a!=b){p[a]=b;ans+=w;}}cout<<ans<<"\\n";}`,Python:`import sys\nd=list(map(int,sys.stdin.read().split())); n,m=d[0],d[1]; edges=[(d[4+3*i],d[2+3*i],d[3+3*i]) for i in range(m)]\np=list(range(n))\ndef find(x):\n while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n return x\ncost=0\nfor w,u,v in sorted(edges):\n a,b=find(u),find(v)\n if a!=b: p[a]=b; cost+=w\nprint(cost)`}}
];
function visualProgress(){try{return JSON.parse(read('jiet.visual.progress')||'{}')}catch{return {}}}
function buildRecursionTrace(n) {
    const frames = [];
    const nodes = [];
    const stack = [];
    let nextId = 0;
    function run(k, parentId) {
        const id = nextId++;
        const node = {id, label: 'fib(' + k + ')', k, parentId, state: 'active', val: null};
        nodes.push(node);
        stack.push({id, label: 'fib(' + k + ')', status: 'Computing'});
        frames.push({
            stack: stack.map(x => ({...x})),
            nodes: nodes.map(x => ({...x})),
            activeId: id,
            note: 'Call fib(' + k + '): pushed onto call stack.' + (k <= 1 ? ' Base case reached!' : ' Needs fib(' + (k - 1) + ') first.')
        });
        let ans;
        if (k <= 1) {
            ans = k;
        } else {
            const a = run(k - 1, id);
            const b = run(k - 2, id);
            ans = a + b;
        }
        node.state = 'done';
        node.val = ans;
        stack[stack.length - 1].status = 'Returns ' + ans;
        frames.push({
            stack: stack.map(x => ({...x})),
            nodes: nodes.map(x => ({...x})),
            activeId: id,
            note: 'Return ' + ans + ' from fib(' + k + ')' + (k <= 1 ? ' (base case).' : ' = sum of both subcalls.') + ' Popping stack frame.'
        });
        stack.pop();
        return ans;
    }
    run(n, null);
    return frames;
}

const treeNodes = [
    {id: 0, val: 40, x: 210, y: 34, left: 1, right: 2},
    {id: 1, val: 20, x: 110, y: 102, left: 3, right: 4},
    {id: 2, val: 60, x: 310, y: 102, left: 5, right: 6},
    {id: 3, val: 10, x: 58, y: 170, left: null, right: null},
    {id: 4, val: 30, x: 162, y: 170, left: null, right: null},
    {id: 5, val: 50, x: 258, y: 170, left: null, right: null},
    {id: 6, val: 70, x: 362, y: 170, left: null, right: null}
];
function buildTreeTrace(mode) {
    const steps = [];
    const visited = [];
    if (mode === 'bfs') {
        const q = [0];
        steps.push({active: null, frontier: [...q], visited: [], label: 'Queue', note: 'Start BFS level-order: push root 40 into FIFO queue.'});
        while (q.length) {
            const id = q.shift();
            const node = treeNodes[id];
            visited.push(node.val);
            if (node.left !== null) q.push(node.left);
            if (node.right !== null) q.push(node.right);
            steps.push({active: id, frontier: [...q], visited: [...visited], label: 'Queue', note: 'Dequeue ' + node.val + ', record output, and enqueue existing children.'});
        }
    } else if (mode === 'inorder') {
        const stack = [];
        const walk = id => {
            if (id === null) return;
            const node = treeNodes[id];
            stack.push(node.val);
            steps.push({active: id, frontier: [...stack], visited: [...visited], label: 'Call Stack', note: 'Enter node ' + node.val + ': go left before visiting root.'});
            walk(node.left);
            visited.push(node.val);
            steps.push({active: id, frontier: [...stack], visited: [...visited], label: 'Call Stack', note: 'Left subtree finished → visit ' + node.val + ', then traverse right.'});
            walk(node.right);
            stack.pop();
        };
        walk(0);
    } else {
        const stack = [];
        const walk = id => {
            if (id === null) return;
            const node = treeNodes[id];
            stack.push(node.val);
            visited.push(node.val);
            steps.push({active: id, frontier: [...stack], visited: [...visited], label: 'Call Stack', note: 'Preorder: visit ' + node.val + ' immediately, then recurse left and right.'});
            walk(node.left);
            walk(node.right);
            stack.pop();
        };
        walk(0);
    }
    return steps;
}

function buildDpTrace(mode) {
    if (mode === 'robber') {
        const arr = [2, 7, 9, 3, 1];
        const dp = Array(arr.length).fill(null);
        const steps = [];
        dp[0] = arr[0];
        steps.push({arrLabel: 'House Values', arr, dp: [...dp], target: 0, deps: [], formula: 'dp[0] = nums[0] = 2', note: 'Base case: only 1 house available, best loot is 2.'});
        dp[1] = Math.max(arr[0], arr[1]);
        steps.push({arrLabel: 'House Values', arr, dp: [...dp], target: 1, deps: [0], formula: 'dp[1] = max(nums[0]=2, nums[1]=7) = 7', note: 'Base case for 2 houses: rob house 1 (7) rather than house 0 (2).'});
        for (let i = 2; i < arr.length; i++) {
            const skip = dp[i - 1], take = dp[i - 2] + arr[i];
            dp[i] = Math.max(skip, take);
            steps.push({
                arrLabel: 'House Values', arr, dp: [...dp], target: i, deps: [i - 1, i - 2],
                formula: `dp[${i}] = max(skip dp[${i - 1}]=${skip}, take dp[${i - 2}]+${arr[i]}=${take}) = ${dp[i]}`,
                note: `Compare skipping house ${i} (${skip}) vs robbing house ${i} + non-adjacent dp[${i - 2}] (${take}).`
            });
        }
        return steps;
    }
    const coins = [1, 3, 4];
    const target = 6;
    const dp = Array(target + 1).fill(Infinity);
    dp[0] = 0;
    const steps = [{
        arrLabel: 'Coins [1, 3, 4]', arr: coins, dp: dp.map(v => Number.isFinite(v) ? v : '∞'), target: 0, deps: [],
        formula: 'dp[0] = 0 coins needed for amount 0',
        note: 'Greedy picks 4+1+1 = 3 coins for 6, but optimal DP finds 3+3 = 2 coins.'
    }];
    for (let x = 1; x <= target; x++) {
        const validDeps = [];
        let best = Infinity, bestCoin = null;
        for (const c of coins) {
            if (x - c >= 0 && Number.isFinite(dp[x - c])) {
                validDeps.push(x - c);
                if (dp[x - c] + 1 < best) { best = dp[x - c] + 1; bestCoin = c; }
            }
        }
        dp[x] = best;
        steps.push({
            arrLabel: 'Coins [1, 3, 4]', arr: coins, dp: dp.map(v => Number.isFinite(v) ? v : '∞'), target: x, deps: validDeps,
            formula: `dp[${x}] = 1 + dp[${x - bestCoin}] (using coin ${bestCoin}) = ${best}`,
            note: x === 6 ? `Optimal answer at amount 6: ${best} coins (3 + 3), beating greedy (4 + 1 + 1 = 3)!` : `Check every coin <= ${x} and take minimum transition.`
        });
    }
    return steps;
}

function drawVisualLab(){
 const progress=visualProgress();
 const completedCount = visualChallenges.filter((_, idx) => Boolean(progress[idx])).length;
 const completedXp = visualChallenges.reduce((sum, ch, idx) => sum + (progress[idx] ? ch.xp : 0), 0);
 const maxVisualXp = visualChallenges.reduce((sum, ch) => sum + ch.xp, 0);
 main.innerHTML=
    '<section class="wrap section visual-lab">' +
        '<p class="eyebrow">Visual DSA Lab · 3 Step Simulators &amp; ' + visualChallenges.length + ' Greedy / Graph Challenges</p>' +
        '<h2>Step through Recursion, Binary Trees, and Dynamic Programming live.</h2>' +
        '<p class="lede">Inspect call frames, tree traversals, and DP transitions one decision at a time, then earn up to ' + maxVisualXp + ' XP across ' + visualChallenges.length + ' visual challenges below.</p>' +
        '<section class="card visual-sim-shell">' +
            '<div class="sim-header">' +
                '<div><p class="eyebrow">Interactive Algorithm Visualizer</p><h3 id="sim-title">01 · Recursion Call Stack</h3></div>' +
                '<div class="filter-bar sim-tabs" role="tablist">' +
                    '<button type="button" class="filter-tab is-active" data-sim-tab="recursion">01 · Recursion</button>' +
                    '<button type="button" class="filter-tab" data-sim-tab="tree">02 · Binary Trees</button>' +
                    '<button type="button" class="filter-tab" data-sim-tab="dp">03 · Dynamic Programming</button>' +
                '</div>' +
            '</div>' +
            '<div class="sim-subbar" id="sim-subbar"></div>' +
            '<div class="sim-workspace">' +
                '<div class="sim-stage" id="sim-stage" aria-live="polite"></div>' +
                '<div class="sim-controls-deck">' +
                    '<div class="sim-step-badge" id="sim-step-count">Step 1 / 1</div>' +
                    '<p class="sim-formula" id="sim-formula"></p>' +
                    '<p id="sim-note" class="sim-note"></p>' +
                    '<div class="sim-btn-row">' +
                        '<button type="button" class="secondary" id="sim-reset">Reset</button>' +
                        '<button type="button" class="secondary" id="sim-prev">Prev</button>' +
                        '<button type="button" id="sim-play">Play</button>' +
                        '<button type="button" class="secondary" id="sim-next">Next</button>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</section>' +
        '<div class="visual-xp card"><strong>'+completedXp+' XP</strong><span>'+completedCount+' / '+visualChallenges.length+' visual greedy &amp; graph challenges complete (up to '+maxVisualXp+' XP)</span></div>' +
        '<div class="visual-grid">'+visualChallenges.map((c,i)=>{const done=Boolean(progress[i]);return '<article class="visual-card card"><img src="'+c.image+'" alt="'+escape(c.title)+'" loading="eager" referrerpolicy="no-referrer"><div class="visual-card-body"><p class="eyebrow">Challenge '+(i+1)+' · '+escape(c.pattern)+'</p><h3>'+escape(c.title)+'</h3><p>'+escape(c.story)+'</p><div class="visual-quiz">'+c.questions.map((q,j)=>'<fieldset><legend>'+escape(q[0])+'</legend>'+q[1].map((o,k)=>'<label><input type="radio" name="visual-'+i+'-'+j+'" data-visual="'+i+'" data-question="'+j+'" value="'+k+'"> '+escape(o)+'</label>').join('')+'</fieldset>').join('')+'</div><p class="visual-status" id="visual-status-'+i+'" role="status">'+(done?'Challenge complete · +'+c.xp+' XP':'Answer all three questions correctly to earn +'+c.xp+' XP.')+'</p><details class="visual-solution"><summary>View solved programs and test</summary><div class="visual-tests">'+c.tests.map(t=>'<div><strong>'+escape(t[0])+'</strong><pre>'+escape(t[1])+'</pre><strong>'+escape(t[2])+'</strong><pre>'+escape(t[3])+'</pre></div>').join('')+'</div>'+Object.entries(c.solutions).map(([lang,code])=>'<details><summary>'+lang+' solution</summary><pre><code>'+escape(code)+'</code></pre></details>').join('')+'</details></div></article>'}).join('')+'</div>' +
    '</section>';

 let activeTab = 'recursion';
 let subOption = 'fib4';
 let frames = buildRecursionTrace(4);
 let stepIdx = 0;
 let playTimer = null;

 const stopPlay = () => {
     if (playTimer) { clearInterval(playTimer); playTimer = null; }
     const playBtn = document.querySelector('#sim-play');
     if (playBtn) playBtn.textContent = 'Play';
 };

 const renderSubControls = () => {
     const bar = document.querySelector('#sim-subbar');
     const titleEl = document.querySelector('#sim-title');
     if (activeTab === 'recursion') {
         titleEl.textContent = '01 · Recursion & Call Stack Unwinding';
         bar.innerHTML = '<button type="button" class="code-tab'+(subOption==='fib3'?' is-active':'')+'" data-sub="fib3">fib(3) · 5 calls</button><button type="button" class="code-tab'+(subOption==='fib4'?' is-active':'')+'" data-sub="fib4">fib(4) · 9 calls</button>';
     } else if (activeTab === 'tree') {
         titleEl.textContent = '02 · Binary Tree Traversals (BFS & DFS)';
         bar.innerHTML = '<button type="button" class="code-tab'+(subOption==='bfs'?' is-active':'')+'" data-sub="bfs">Level-Order (BFS Queue)</button><button type="button" class="code-tab'+(subOption==='inorder'?' is-active':'')+'" data-sub="inorder">Inorder (L · Root · R)</button><button type="button" class="code-tab'+(subOption==='preorder'?' is-active':'')+'" data-sub="preorder">Preorder (Root · L · R)</button>';
     } else {
         titleEl.textContent = '03 · Dynamic Programming State Transitions';
         bar.innerHTML = '<button type="button" class="code-tab'+(subOption==='robber'?' is-active':'')+'" data-sub="robber">House Robber 1D DP</button><button type="button" class="code-tab'+(subOption==='coins'?' is-active':'')+'" data-sub="coins">Min Coins (Target 6)</button>';
     }
     bar.querySelectorAll('[data-sub]').forEach(btn => btn.onclick = () => {
         stopPlay();
         subOption = btn.dataset.sub;
         rebuildFrames();
     });
 };

 const renderStepFrame = () => {
     const stage = document.querySelector('#sim-stage');
     const countEl = document.querySelector('#sim-step-count');
     const formulaEl = document.querySelector('#sim-formula');
     const noteEl = document.querySelector('#sim-note');
     const prevBtn = document.querySelector('#sim-prev');
     const nextBtn = document.querySelector('#sim-next');
     if (!stage || !frames.length) return;
     const f = frames[stepIdx];
     countEl.textContent = `Step ${stepIdx + 1} / ${frames.length}`;
     prevBtn.disabled = stepIdx === 0;
     nextBtn.disabled = stepIdx === frames.length - 1;

     if (activeTab === 'recursion') {
         formulaEl.textContent = 'Recurrence: fib(n) = fib(n - 1) + fib(n - 2), base fib(0)=0, fib(1)=1';
         noteEl.textContent = f.note;
         stage.innerHTML =
             '<div class="sim-recursion-grid">' +
                 '<div><p class="eyebrow">Active Call Stack (Top → Bottom)</p><div class="call-stack">' +
                     [...f.stack].reverse().map((s, idx) => '<div class="stack-frame'+(idx===0?' is-active':'')+'"><strong>'+escape(s.label)+'</strong><span>'+escape(s.status)+'</span></div>').join('') +
                 '</div></div>' +
                 '<div><p class="eyebrow">Execution Nodes Generated</p><div class="call-nodes">' +
                     f.nodes.map(nd => '<div class="call-node '+(nd.id===f.activeId?'is-active':nd.state==='done'?'is-done':'')+'"><strong>'+escape(nd.label)+'</strong><span>'+(nd.val!==null?'Returned '+nd.val:(nd.id===f.activeId?'● Active':'Pending'))+'</span></div>').join('') +
                 '</div></div>' +
             '</div>';
     } else if (activeTab === 'tree') {
         formulaEl.textContent = subOption === 'bfs' ? 'FIFO Queue explores depth by depth · O(V) space' : subOption === 'inorder' ? 'Inorder Left → Root → Right produces sorted BST order' : 'Preorder Root → Left → Right captures tree structure top-down';
         noteEl.textContent = f.note;
         const edges = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]].map(([a,b]) => `<line x1="${treeNodes[a].x}" y1="${treeNodes[a].y}" x2="${treeNodes[b].x}" y2="${treeNodes[b].y}" class="tree-edge"/>`).join('');
         const circles = treeNodes.map(nd => {
             const isAct = f.active === nd.id;
             const isVis = f.visited.includes(nd.val);
             const cls = isAct ? 'is-active' : isVis ? 'is-done' : '';
             return `<g class="tree-node ${cls}"><circle cx="${nd.x}" cy="${nd.y}" r="22"/><text x="${nd.x}" y="${nd.y + 5}" text-anchor="middle">${nd.val}</text></g>`;
         }).join('');
         stage.innerHTML =
             '<svg class="tree-svg" viewBox="0 0 420 210" role="img" aria-label="Binary tree traversal visualization">' + edges + circles + '</svg>' +
             '<div class="tree-trace-row">' +
                 '<div><strong>' + escape(f.label) + ':</strong> <span>' + (f.frontier.length ? f.frontier.map(x => subOption === 'bfs' ? treeNodes[x].val : x).join(' → ') : '(empty)') + '</span></div>' +
                 '<div><strong>Output sequence:</strong> <span>' + (f.visited.length ? f.visited.join(' · ') : '(none yet)') + '</span></div>' +
             '</div>';
     } else {
         formulaEl.textContent = f.formula;
         noteEl.textContent = f.note;
         stage.innerHTML =
             '<div class="dp-visual">' +
                 '<p class="eyebrow">' + escape(f.arrLabel) + ': [' + escape(f.arr.join(', ')) + ']</p>' +
                 '<div class="dp-cells">' +
                     f.dp.map((val, idx) => {
                         const isTgt = idx === f.target;
                         const isDep = f.deps.includes(idx);
                         const stateLabel = isTgt ? '● Target' : isDep ? '← Read' : val !== null && val !== '∞' ? '✓ Solved' : '○';
                         return `<div class="dp-cell ${isTgt ? 'is-target' : isDep ? 'is-dep' : ''}"><span class="dp-idx">dp[${idx}]</span><strong>${val === null ? '—' : escape(val)}</strong><span class="dp-state">${stateLabel}</span></div>`;
                     }).join('') +
                 '</div>' +
             '</div>';
     }
     if (stepIdx > 0) markVisualSim(activeTab);
 };

 const rebuildFrames = () => {
     renderSubControls();
     if (activeTab === 'recursion') frames = buildRecursionTrace(subOption === 'fib3' ? 3 : 4);
     else if (activeTab === 'tree') frames = buildTreeTrace(subOption);
     else frames = buildDpTrace(subOption);
     stepIdx = 0;
     renderStepFrame();
 };

 main.querySelectorAll('[data-sim-tab]').forEach(tab => tab.onclick = () => {
     stopPlay();
     activeTab = tab.dataset.simTab;
     subOption = activeTab === 'recursion' ? 'fib4' : activeTab === 'tree' ? 'bfs' : 'robber';
     main.querySelectorAll('[data-sim-tab]').forEach(t => t.classList.toggle('is-active', t === tab));
     rebuildFrames();
 });

 document.querySelector('#sim-reset').onclick = () => { stopPlay(); stepIdx = 0; renderStepFrame(); };
 document.querySelector('#sim-prev').onclick = () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); renderStepFrame(); };
 document.querySelector('#sim-next').onclick = () => { stopPlay(); stepIdx = Math.min(frames.length - 1, stepIdx + 1); renderStepFrame(); };
 document.querySelector('#sim-play').onclick = () => {
     const playBtn = document.querySelector('#sim-play');
     if (playTimer) { stopPlay(); return; }
     if (stepIdx >= frames.length - 1) stepIdx = 0;
     playBtn.textContent = 'Pause';
     playTimer = setInterval(() => {
         if (!document.querySelector('#sim-stage')) { stopPlay(); return; }
         if (stepIdx < frames.length - 1) { stepIdx++; renderStepFrame(); }
         else stopPlay();
     }, 950);
 };
 rebuildFrames();

 main.querySelectorAll('[data-visual]').forEach(input=>input.addEventListener('change',()=>{const i=Number(input.dataset.visual),answers=[...main.querySelectorAll('[data-visual="'+i+'"]')].filter(x=>x.checked);const byQuestion=new Map(answers.map(x=>[x.dataset.question,Number(x.value)]));if(byQuestion.size!==3)return;const correct=visualChallenges[i].questions.every((q,j)=>byQuestion.get(String(j))===q[2]);const status=document.querySelector('#visual-status-'+i);if(correct){const p=visualProgress();if(!p[i]){p[i]=true;write('jiet.visual.progress',JSON.stringify(p));}const count=visualChallenges.filter((_,idx)=>Boolean(p[idx])).length;const xpSum=visualChallenges.reduce((sum,ch,idx)=>sum+(p[idx]?ch.xp:0),0);const xpCap=visualChallenges.reduce((sum,ch)=>sum+ch.xp,0);document.querySelector('.visual-xp strong').textContent=xpSum+' XP';document.querySelector('.visual-xp span').textContent=count+' / '+visualChallenges.length+' visual greedy & graph challenges complete (up to '+xpCap+' XP)';status.textContent='Challenge complete · +'+visualChallenges[i].xp+' XP';}else status.textContent='Not yet — revisit the highlighted approach and try again.';}));
}
function drawHome() {
    main.innerHTML =
        '<section class="landing-hero"><div class="wrap">' +
            '<div class="landing-hero-grid">' +
                '<div class="landing-copy">' +
                    '<p class="landing-kicker">Aptitude To Algorithm · Powered by Kapil · Open to All Learners</p>' +
                    '<h1 class="landing-title">Where aptitude, communication, cyber defense &amp; AI/data science meet <em>algorithmic mastery.</em></h1>' +
                    '<p class="landing-lede">A complete engineering studio uniting a 30-Day guided roadmap, quantitative aptitude coding, communication string parsers, cyber security labs, AI &amp; data science engines, visual Recursion/Tree/DP steppers, and 4-language auto-grading.</p>' +
                    (profile ? '<p class="landing-welcome">' + greet() + ', ' + escape(name) + '. Your daily studio session is open.</p>' : '') +
                    '<div class="landing-actions"><a class="button" href="#roadmap">Start Day 1 Guided Path</a><a class="button secondary" href="#aptitude">Aptitude → Code</a><a class="button secondary" href="#ai-ds">AI &amp; Data Science</a><a class="button secondary" href="#cyber">Cyber Security</a></div>' +
                    '<div class="google-entry">' + googleButton() + '<p id="google-status" class="status" role="status">' + escape(profileError || (authenticating ? 'Checking your Google account…' : '')) + '</p></div>' +
                    '<button class="secondary install-app" hidden data-install>Install app</button>' +
                '</div>' +
                '<figure class="hero-visual-frame">' +
                    '<img src="assets/aptitude-studio.jpg" alt="Mathematical aptitude geometry transforming into binary trees and algorithm code" referrerpolicy="no-referrer">' +
                    '<figcaption class="hero-visual-caption"><span class="caption-brand"><img class="caption-logo" src="assets/icon-192.png" width="26" height="26" alt=""><strong>Aptitude To Algorithm Engine</strong></span><span>38 Solved Bridges · 6 Visual Challenges · 30-Day Path</span></figcaption>' +
                '</figure>' +
            '</div>' +
            '<div class="kpi-strip">' +
                '<div class="kpi-cell"><strong>12</strong><span>Aptitude-to-Algorithm solved samples</span></div>' +
                '<div class="kpi-cell"><strong>10</strong><span>Soft-skill-to-String coding engines</span></div>' +
                '<div class="kpi-cell"><strong>16</strong><span>Cyber Security &amp; AI/Data Science labs</span></div>' +
                '<div class="kpi-cell"><strong>30</strong><span>Guided daily mastery milestones</span></div>' +
            '</div>' +
        '</div></section>' +
        '<section class="wrap landing-section">' +
            '<div class="bridge-showcase">' +
                '<div>' +
                    '<p class="eyebrow">Signature All-in-One Bridge</p>' +
                    '<h2>Test every studio bridge live before writing code.</h2>' +
                    '<p class="where">Switch between quantitative aptitude, workplace communication parsing, cyber defense, and AI &amp; data science.</p>' +
                    '<div class="filter-bar" role="tablist">' +
                        '<button type="button" class="filter-tab is-active" data-home-mode="aptitude">Aptitude → Algorithm</button>' +
                        '<button type="button" class="filter-tab" data-home-mode="soft">Soft Skills → String</button>' +
                        '<button type="button" class="filter-tab" data-home-mode="cyber">Cyber Security → Defense</button>' +
                        '<button type="button" class="filter-tab" data-home-mode="ai">AI &amp; Data Science → Math</button>' +
                    '</div>' +
                    '<div id="home-bridge-widget" class="bridge-preview-box"></div>' +
                '</div>' +
                '<figure class="bridge-media">' +
                    '<img src="assets/communication-bridge.jpg" alt="Communication ribbons translating into string nodes and sliding window tokens" referrerpolicy="no-referrer">' +
                    '<figcaption>Communication Soft Skills, Cyber Security protocols, and AI math mapped directly to clean algorithms, vectors, and bitwise checks.</figcaption>' +
                '</figure>' +
            '</div>' +
        '</section>' +
        '<section class="wrap landing-section landing-section--flush">' +
            '<div class="section-intro"><p class="eyebrow">Studio Architecture</p><h2>Built so every placement round shares one workflow.</h2></div>' +
            '<div class="feature-grid">' +
                '<article class="feature-card"><span class="feature-index">01</span><h3>Aptitude → Algorithm</h3><p>Take classic placement problems—Time &amp; Work, Trains, Permutations, Clocks, Remainders—and turn shortcut formulas into O(1) and O(log n) code.</p></article>' +
                '<article class="feature-card"><span class="feature-index">02</span><h3>Soft Skills &amp; Cyber Security</h3><p>Map executive writing to string parsers and defend systems with OWASP password entropy, XSS sanitizers, sliding-window rate limiters, and XOR checks.</p></article>' +
                '<article class="feature-card"><span class="feature-index">03</span><h3>AI &amp; Data Science Lab</h3><p>Code 8 core ML &amp; statistical engines from scratch: Z-score outliers, LLM cosine similarity, F1 confusion matrices, temperature Softmax, KNN, OLS regression, NLP &amp; telemetry windows.</p></article>' +
                '<article class="feature-card"><span class="feature-index">04</span><h3>DSA Sessions &amp; Visual Lab</h3><p>Complete 12 interactive greedy &amp; graph lessons, Recursion/Tree/DP steppers, 6 visual challenges, 9 Simple Coding episodes, 24 company challenges, and earn verified 30-day PNG badges.</p></article>' +
            '</div>' +
        '</section>' +
        '<section class="wrap landing-split">' +
            '<div class="landing-quote"><p class="eyebrow">Kapil’s Teaching Philosophy</p><blockquote>“Never memorize a program. Understand the problem. Remember the logic. Reconstruct the code.”</blockquote><span>Kapil Narula · Coding Too Simple With Kapil</span><div class="toolbar cts-home-links"><a class="button" href="#simple-coding">Explore Foundation 01–05 &amp; Episodes 001–004</a><a class="button secondary" href="' + CTS_PDF_PATH + '" download="Coding_Too_Simple_With_Kapil_Episode_001.pdf">Download Episode 001 PDF</a></div></div>' +
            '<div class="landing-stat-card"><strong>75</strong><span>Interactive coding, AI/DS, placement &amp; DSA modules</span><strong>30 Days</strong><span>Sequential IST roadmap &amp; certificates</span><strong>100%</strong><span>Browser + cloud compiler ready</span></div>' +
        '</section>' +
        '<section class="wrap landing-section landing-bottom">' +
            (profile ? '<div id="learner-notifications" class="card landing-notifications"><h2>Your inbox</h2><p>Loading your reminders…</p></div>' : '') +
            '<div class="landing-comments"><div class="reviews-head"><div><p class="eyebrow">Cohort reviews</p><h2>Anonymous learner reviews</h2><p class="where">Unedited learner notes and varied 3–5 star feedback across tracks.</p></div><p class="reviews-summary" id="reviews-summary" aria-live="polite"></p></div><div id="daily-comments" class="reviews-grid" aria-live="polite"></div></div>' +
        '</section>';

    const widget = document.querySelector('#home-bridge-widget');
    const renderWidget = mode => {
        if (mode === 'aptitude') {
            widget.innerHTML =
                '<strong>Problem 01 · Pipes &amp; Combined Rate</strong>' +
                '<p class="where tight">Pipe A fills in <input id="hw-a" class="inline-num-input" type="number" min="1" max="100" value="12"> hrs, Pipe B in <input id="hw-b" class="inline-num-input" type="number" min="1" max="100" value="15"> hrs, Drain C empties in <input id="hw-c" class="inline-num-input" type="number" min="0" max="100" value="20"> hrs.</p>' +
                '<div class="explorer-result" id="hw-apt-res"></div>' +
                '<pre>net = (1/a) + (1/b) - (1/c if c &gt; 0 else 0)\nprint("-1" if net &lt;= 1e-12 else f"{1/net:.2f}")</pre>' +
                '<div><a class="button" href="#aptitude">Open all ' + aptitudeBridges.length + ' solved Aptitude → Code problems</a></div>';
            const updateApt = () => {
                const a = Math.max(1, Number(document.querySelector('#hw-a').value) || 12);
                const b = Math.max(1, Number(document.querySelector('#hw-b').value) || 15);
                const c = Math.max(0, Number(document.querySelector('#hw-c').value) || 0);
                const out = aptitudeBridges[0].explorer.compute({a, b, c});
                document.querySelector('#hw-apt-res').innerHTML = '<strong>' + escape(out.summary) + '</strong><span>' + escape(out.detail) + '</span>';
            };
            ['#hw-a', '#hw-b', '#hw-c'].forEach(sel => document.querySelector(sel).addEventListener('input', updateApt));
            updateApt();
        } else if (mode === 'soft') {
            const firstSkill = softSkillBridges[0];
            widget.innerHTML =
                '<strong>Skill 01 · Crisp Executive Writing (Filler Stripping)</strong>' +
                '<input id="hw-soft-in" class="sandbox-input" value="' + escape(firstSkill.sandboxDefault) + '" aria-label="Test communication sentence">' +
                '<div class="explorer-result" id="hw-soft-res"></div>' +
                '<div><a class="button" href="#soft-skills">Open all ' + softSkillBridges.length + ' Soft Skills → String labs</a></div>';
            const inputEl = document.querySelector('#hw-soft-in');
            const updateSoft = () => {
                const res = firstSkill.transformSandbox(inputEl.value);
                document.querySelector('#hw-soft-res').innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inputEl.addEventListener('input', updateSoft);
            updateSoft();
        } else if (mode === 'cyber') {
            const firstCyber = cyberSecurityBridges[0];
            widget.innerHTML =
                '<strong>Security Lab 01 · Password Strength &amp; Brute-Force Entropy Guard</strong>' +
                '<input id="hw-cyber-in" class="sandbox-input" value="' + escape(firstCyber.sandboxDefault) + '" aria-label="Test password entropy">' +
                '<div class="explorer-result" id="hw-cyber-res"></div>' +
                '<div><a class="button" href="#cyber">Open all ' + cyberSecurityBridges.length + ' Cyber Security coding labs</a></div>';
            const inputEl = document.querySelector('#hw-cyber-in');
            const updateCyber = () => {
                const res = firstCyber.transformSandbox(inputEl.value);
                document.querySelector('#hw-cyber-res').innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inputEl.addEventListener('input', updateCyber);
            updateCyber();
        } else {
            const sampleAi = aiDataScienceBridges[1];
            widget.innerHTML =
                '<strong>AI &amp; DS Lab 02 · Vector Embeddings &amp; Cosine Similarity</strong>' +
                '<input id="hw-ai-in" class="sandbox-input" value="' + escape(sampleAi.sandboxDefault) + '" aria-label="Test cosine similarity vectors">' +
                '<div class="explorer-result" id="hw-ai-res"></div>' +
                '<div><a class="button" href="#ai-ds">Open all ' + aiDataScienceBridges.length + ' AI &amp; Data Science labs</a></div>';
            const inputEl = document.querySelector('#hw-ai-in');
            const updateAi = () => {
                const res = sampleAi.transformSandbox(inputEl.value);
                document.querySelector('#hw-ai-res').innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inputEl.addEventListener('input', updateAi);
            updateAi();
        }
    };
    document.querySelectorAll('[data-home-mode]').forEach(btn => btn.onclick = () => {
        document.querySelectorAll('[data-home-mode]').forEach(b => b.classList.toggle('is-active', b === btn));
        renderWidget(btn.dataset.homeMode);
    });
    renderWidget('aptitude');

    bindGoogle();
    showDailyComments();
    if (profile) showNotifications();
    bindInstall();
}

const practiceStarters = {
    'JavaScript (Instant)': `function solve(input) {\n  // Parse stdin string ` + "`input`" + ` and return the exact output string\n  const lines = input.trim().split(/\\r?\\n/);\n  return "";\n}`,
    Python: `# Read from stdin with input() and print only the final answer\n`,
    Java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}\n`,
    'C++': `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    return 0;\n}\n`,
    C: `#include <stdio.h>\nint main(void) {\n    return 0;\n}\n`
};

function renderTestResultGrid(cases, results = []) {
    return cases.map((tc, ti) => {
        const res = results[ti];
        const stateText = res ? (res.pass ? '✓ PASS' : '× FAIL') : '○ Ready';
        const stateClass = res ? (res.pass ? 'is-pass' : 'is-fail') : '';
        return `<div class="test-case-row ${stateClass}">
            <div class="test-case-head"><strong>${escape(tc.label)}</strong><span class="test-verdict">${stateText}</span></div>
            <div class="test-case-io"><span><b>Input:</b> <code>${escape(tc.input.replace(/\n/g, ' ↵ '))}</code></span><span><b>Expected:</b> <code>${escape(tc.expected)}</code></span>${res && !res.pass ? `<span><b>Actual:</b> <code>${escape(res.actual || '(empty)')}</code></span>` : ''}</div>
        </div>`;
    }).join('');
}

function runJavaScriptCases(code, cases) {
    return new Promise((resolve, reject) => {
        const frame = document.createElement('iframe');
        frame.sandbox = 'allow-scripts';
        frame.hidden = true;
        frame.src = 'js-runner.html';
        const runId = 'js-' + Math.random().toString(36).slice(2);
        let settled = false;
        const cleanup = () => {
            removeEventListener('message', onMsg);
            clearTimeout(timer);
            frame.remove();
        };
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(new Error('JavaScript execution timed out after 2 seconds. Check for infinite loops.'));
        }, 2400);
        const onMsg = event => {
            if (event.source !== frame.contentWindow || event.data?.id !== runId || event.data?.type !== 'run-js-result') return;
            if (settled) return;
            settled = true;
            cleanup();
            if (event.data.ok) resolve(event.data.results);
            else reject(new Error(event.data.error || 'JavaScript execution failed.'));
        };
        addEventListener('message', onMsg);
        frame.onload = () => {
            try {
                frame.contentWindow.postMessage({ type: 'run-js', id: runId, code, cases }, '*');
            } catch (err) {
                if (!settled) { settled = true; cleanup(); reject(err); }
            }
        };
        frame.onerror = () => {
            if (!settled) { settled = true; cleanup(); reject(new Error('JavaScript sandbox failed to load.')); }
        };
        document.body.appendChild(frame);
    });
}

function bindStudioCodeCards(items) {
    const solvedState = studioSolvedMap();
    items.forEach((item, idx) => {
        const cardEl = document.querySelector('#studio-item-' + idx);
        if (!cardEl) return;
        const cases = item.testCases || [{label: 'Sample', input: item.sampleInput, expected: item.sampleOutput}];

        // Mode Switching: Practice Yourself vs Solved Walkthrough
        const practicePane = cardEl.querySelector('.mode-practice-pane');
        const solutionPane = cardEl.querySelector('.mode-solution-pane');
        cardEl.querySelectorAll('[data-mode]').forEach(btn => btn.onclick = () => {
            const mode = btn.dataset.mode;
            cardEl.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('is-active', b === btn));
            if (practicePane) practicePane.hidden = mode !== 'practice';
            if (solutionPane) solutionPane.hidden = mode !== 'solution';
        });

        // Practice Workspace Controls
        const pLangSel = cardEl.querySelector('.practice-lang-select');
        const pEditor = cardEl.querySelector('.practice-editor');
        const pTestSel = cardEl.querySelector('.practice-case-select');
        const pGradeBtn = cardEl.querySelector('.practice-grade-btn');
        const pResetBtn = cardEl.querySelector('.practice-reset-btn');
        const pStatus = cardEl.querySelector('.practice-status');
        const pResultsBox = cardEl.querySelector('.practice-results');
        const badgeEl = cardEl.querySelector('.studio-verified-flag');

        const draftKey = lang => 'jiet.studio.draft.' + item.id + '.' + lang;
        const syncEditorForLang = () => {
            const lang = pLangSel.value;
            pEditor.value = read(draftKey(lang)) ?? practiceStarters[lang];
            if (pTestSel) pTestSel.hidden = (lang === 'JavaScript (Instant)' || lang === 'Python');
        };
        if (pLangSel && pEditor) {
            syncEditorForLang();
            pLangSel.onchange = syncEditorForLang;
            pEditor.oninput = () => write(draftKey(pLangSel.value), pEditor.value);
            pResetBtn.onclick = () => {
                pEditor.value = practiceStarters[pLangSel.value];
                write(draftKey(pLangSel.value), pEditor.value);
                pResultsBox.innerHTML = renderTestResultGrid(cases);
                pStatus.textContent = 'Starter template restored.';
            };
            pResultsBox.innerHTML = renderTestResultGrid(cases);

            pGradeBtn.onclick = async () => {
                const lang = pLangSel.value;
                const code = pEditor.value;
                if (!code.trim()) { pStatus.textContent = 'Write your solution before grading.'; return; }

                if (lang === 'JavaScript (Instant)') {
                    pGradeBtn.disabled = true;
                    pStatus.textContent = 'Running JavaScript tests in isolated sandbox…';
                    try {
                        const results = await runJavaScriptCases(code, cases);
                        pResultsBox.innerHTML = renderTestResultGrid(cases, results);
                        const passedCount = results.filter(r => r.pass).length;
                        if (passedCount === cases.length) {
                            markStudioSolved(item.id);
                            if (badgeEl) badgeEl.textContent = '✓ Verified · 3/3 tests passed';
                            pStatus.textContent = 'All ' + cases.length + ' test cases passed! Bridge verified and synced to your Day Roadmap.';
                        } else {
                            pStatus.textContent = passedCount + ' / ' + cases.length + ' test cases passed. Check the failed case details below.';
                        }
                    } catch (err) {
                        pStatus.textContent = 'Syntax issue: ' + (err?.message || err);
                    } finally {
                        pGradeBtn.disabled = false;
                    }
                    return;
                }

                if (!googleUser || offlineMode || !runner) {
                    pStatus.textContent = 'Sign in with Google online to compile ' + lang + ' on ' + (runnerName || 'the cloud compiler') + ', or switch to JavaScript (Instant) for offline instant grading.';
                    return;
                }

                pGradeBtn.disabled = true;
                if (lang === 'Python') {
                    pStatus.textContent = 'Running all ' + cases.length + ' test cases in Python…';
                    const batchHarness =
                        'import sys, io, json\n' +
                        '_code = ' + JSON.stringify(code) + '\n' +
                        '_cases = ' + JSON.stringify(cases.map(tc => tc.input)) + '\n' +
                        '_res = []\n' +
                        'for _inp in _cases:\n' +
                        '    _buf = io.StringIO()\n' +
                        '    _oi, _oo = sys.stdin, sys.stdout\n' +
                        '    sys.stdin, sys.stdout = io.StringIO(_inp), _buf\n' +
                        '    try:\n' +
                        '        exec(compile(_code, "<solution>", "exec"), {"__name__": "__main__"})\n' +
                        '    except SystemExit:\n' +
                        '        pass\n' +
                        '    except Exception as _e:\n' +
                        '        _buf.write("ERROR: " + str(_e))\n' +
                        '    finally:\n' +
                        '        sys.stdin, sys.stdout = _oi, _oo\n' +
                        '    _res.append(_buf.getvalue().strip())\n' +
                        'print("__A2A_BATCH__" + json.dumps(_res))\n';
                    try {
                        const res = await apiRequest('/api/run', postJson({language: 'Python', code: batchHarness, input: ''}));
                        const data = await res.json();
                        const stdout = String(data.stdout || '');
                        const marker = stdout.indexOf('__A2A_BATCH__');
                        if (marker >= 0) {
                            const actuals = JSON.parse(stdout.slice(marker + 13).trim());
                            const results = cases.map((tc, i) => {
                                const actual = String(actuals[i] ?? '').trim();
                                return {pass: actual === tc.expected.trim(), actual};
                            });
                            pResultsBox.innerHTML = renderTestResultGrid(cases, results);
                            const passedCount = results.filter(r => r.pass).length;
                            if (passedCount === cases.length) {
                                markStudioSolved(item.id);
                                if (badgeEl) badgeEl.textContent = '✓ Verified · 3/3 tests passed';
                                pStatus.textContent = 'All ' + cases.length + ' Python test cases passed! Roadmap synced.';
                            } else {
                                pStatus.textContent = passedCount + ' / ' + cases.length + ' Python test cases passed.';
                            }
                        } else {
                            pStatus.textContent = data.error || data.stderr || 'Compiler error while running batch tests.';
                        }
                    } catch {
                        pStatus.textContent = 'Compiler request unavailable right now.';
                    } finally {
                        pGradeBtn.disabled = false;
                    }
                } else {
                    const tcIdx = Number(pTestSel?.value || 0);
                    const tc = cases[tcIdx] || cases[0];
                    pStatus.textContent = 'Compiling ' + lang + ' against ' + tc.label + '…';
                    try {
                        const res = await apiRequest('/api/run', postJson({language: lang, code, input: tc.input}));
                        const data = await res.json();
                        if (data.error || data.compile_output || data.stderr) {
                            pStatus.textContent = data.error || data.compile_output || data.stderr;
                        } else {
                            const actual = String(data.stdout || '').trim();
                            const pass = actual === tc.expected.trim();
                            const results = cases.map((_, i) => i === tcIdx ? {pass, actual} : null);
                            pResultsBox.innerHTML = renderTestResultGrid(cases, results);
                            if (pass) {
                                markStudioSolved(item.id);
                                if (badgeEl) badgeEl.textContent = '✓ Verified (' + lang + ')';
                            }
                            pStatus.textContent = pass ? ('✓ ' + tc.label + ' passed! Output matched: ' + actual) : ('× ' + tc.label + ' mismatch — got "' + actual + '", expected "' + tc.expected + '".');
                        }
                    } catch {
                        pStatus.textContent = 'Compiler request unavailable right now.';
                    } finally {
                        pGradeBtn.disabled = false;
                    }
                }
            };
        }

        // Solved Reference 4-Language Viewer Controls
        let activeLang = 'Python';
        const codePre = cardEl.querySelector('.studio-code-pre');
        const runBtn = cardEl.querySelector('.studio-run-btn');
        const copyBtn = cardEl.querySelector('.studio-copy-btn');
        const outPre = cardEl.querySelector('.studio-run-out');

        cardEl.querySelectorAll('[data-lang]').forEach(tab => tab.onclick = () => {
            activeLang = tab.dataset.lang;
            cardEl.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('is-active', b === tab));
            codePre.textContent = item.solutions[activeLang] || '';
        });

        copyBtn.onclick = async () => {
            try {
                await navigator.clipboard.writeText(item.solutions[activeLang] || '');
                copyBtn.textContent = 'Copied ' + activeLang;
                setTimeout(() => { copyBtn.textContent = 'Copy code'; }, 1400);
            } catch {
                copyBtn.textContent = 'Select & copy above';
            }
        };

        runBtn.onclick = async () => {
            outPre.hidden = false;
            if (!googleUser || offlineMode || !runner) {
                outPre.textContent = 'Sample input:\n' + item.sampleInput + '\n\nExpected output:\n' + item.sampleOutput +
                    (!googleUser ? '\n\n(Sign in with Google to run live against ' + (runnerName || 'the cloud compiler') + '.)' : '');
                return;
            }
            runBtn.disabled = true;
            outPre.textContent = 'Running ' + activeLang + ' on ' + (runnerName || 'compiler') + '…';
            try {
                const res = await apiRequest('/api/run', postJson({
                    language: activeLang,
                    code: item.solutions[activeLang],
                    input: item.sampleInput
                }));
                const data = await res.json();
                outPre.textContent = data.error || [data.status, data.compile_output, data.stderr, data.stdout].filter(Boolean).join('\n') || 'Finished with no output.';
            } catch {
                outPre.textContent = 'Compiler request unavailable right now. Expected output:\n' + item.sampleOutput;
            } finally {
                runBtn.disabled = false;
            }
        };

        if (solvedState[item.id] && badgeEl) badgeEl.textContent = '✓ Verified · 3/3 tests passed';
    });
}

function buildStudioChallengeBox(item, idx, promptText, edgeText = '') {
    const cases = item.testCases || [{label: 'Sample', input: item.sampleInput, expected: item.sampleOutput}];
    return '<div class="studio-box">' +
        '<div class="studio-box-head"><h4>2. Coding Challenge &amp; Verification</h4><span class="studio-verified-flag">Try solving before unlocking</span></div>' +
        '<p>' + escape(promptText) + '</p>' +
        (edgeText ? '<p class="where"><strong>Edge cases:</strong> ' + escape(edgeText) + '</p>' : '') +
        '<div class="filter-bar studio-mode-tabs">' +
            '<button type="button" class="filter-tab is-active" data-mode="practice">Practice Yourself</button>' +
            '<button type="button" class="filter-tab" data-mode="solution">Solved Walkthrough (4 Languages)</button>' +
        '</div>' +
        '<div class="mode-practice-pane">' +
            '<div class="toolbar">' +
                '<select class="practice-lang-select" aria-label="Practice language">' +
                    '<option value="JavaScript (Instant)">JavaScript (Instant Grader)</option>' +
                    '<option value="Python">Python (Batch 3-Test Grader)</option>' +
                    '<option value="Java">Java</option><option value="C++">C++</option><option value="C">C</option>' +
                '</select>' +
                '<select class="practice-case-select" hidden aria-label="Select test case">' +
                    cases.map((tc, ti) => '<option value="' + ti + '">' + escape(tc.label) + '</option>').join('') +
                '</select>' +
            '</div>' +
            '<textarea class="editor practice-editor" spellcheck="false" autocapitalize="off" aria-label="Write your solution"></textarea>' +
            '<div class="code-actions">' +
                '<button type="button" class="practice-grade-btn">Run &amp; Grade Tests</button>' +
                '<button type="button" class="secondary practice-reset-btn">Reset Starter</button>' +
            '</div>' +
            '<p class="status practice-status" role="status">Solve in browser JavaScript right away, or sign in to grade Python/Java/C++/C.</p>' +
            '<div class="practice-results" aria-live="polite"></div>' +
        '</div>' +
        '<div class="mode-solution-pane" hidden>' +
            '<div class="practice-io"><div><strong>Sample Input</strong><pre>' + escape(item.sampleInput) + '</pre></div><div><strong>Expected Output</strong><pre>' + escape(item.sampleOutput) + '</pre></div></div>' +
            '<div class="code-tabs">' + ['Python', 'Java', 'C++', 'C'].map((lang, li) => '<button type="button" class="code-tab' + (li === 0 ? ' is-active' : '') + '" data-lang="' + lang + '">' + lang + '</button>').join('') + '</div>' +
            '<pre class="studio-code-pre">' + escape(item.solutions.Python) + '</pre>' +
            '<div class="code-actions"><button type="button" class="studio-run-btn">Run Sample Live</button><button type="button" class="secondary studio-copy-btn">Copy code</button></div>' +
            '<pre class="studio-run-out" hidden></pre>' +
        '</div>' +
    '</div>';
}

function drawAptitudeStudio() {
    const categories = ['All', ...new Set(aptitudeBridges.map(item => item.category))];
    let activeCategory = 'All';
    main.innerHTML =
        '<section class="wrap section">' + intro +
            '<h2>Aptitude To Algorithm · ' + aptitudeBridges.length + ' Guided Challenges</h2>' +
            '<p class="lede">Simulate the placement math first, write and verify your own solution against sample + boundary test cases, or unlock the 4-language reference walkthrough.</p>' +
            '<div class="filter-bar" id="apt-filters">' +
                categories.map(cat => '<button type="button" class="filter-tab' + (cat === 'All' ? ' is-active' : '') + '" data-cat="' + escape(cat) + '">' + escape(cat) + (cat === 'All' ? ' (' + aptitudeBridges.length + ')' : '') + '</button>').join('') +
            '</div>' +
            '<div id="apt-list" class="studio-stack"></div>' +
        '</section>';

    const listEl = document.querySelector('#apt-list');
    const renderList = () => {
        const filtered = activeCategory === 'All' ? aptitudeBridges : aptitudeBridges.filter(b => b.category === activeCategory);
        listEl.innerHTML = filtered.map((b, idx) =>
            '<article class="studio-problem" id="studio-item-' + idx + '" data-studio-id="' + escape(b.id) + '">' +
                '<div class="studio-problem-head">' +
                    '<div><p class="eyebrow">Bridge ' + escape(b.index) + ' · ' + escape(b.category) + '</p><h3>' + escape(b.aptitudeTopic) + ' → ' + escape(b.algorithmTopic) + '</h3></div>' +
                    '<div class="studio-problem-meta"><span>' + escape(b.complexity) + '</span></div>' +
                '</div>' +
                '<div class="studio-columns">' +
                    '<div class="studio-box">' +
                        '<h4>1. Placement Aptitude Question</h4>' +
                        '<p>' + escape(b.aptitudeQuestion) + '</p>' +
                        '<p class="where"><strong>Math shortcut:</strong> ' + escape(b.shortcutFormula) + '</p>' +
                        '<h4>Interactive Formula Explorer</h4>' +
                        '<div class="explorer-inputs">' +
                            b.explorer.fields.map(f => '<label>' + escape(f.label) + '<input type="number" data-exp="' + idx + '" data-key="' + escape(f.key) + '" value="' + f.value + '" min="' + f.min + '" max="' + f.max + '"></label>').join('') +
                        '</div>' +
                        '<div class="explorer-result" id="exp-out-' + idx + '"></div>' +
                    '</div>' +
                    buildStudioChallengeBox(b, idx, b.codingPrompt, b.edgeCases) +
                '</div>' +
            '</article>'
        ).join('');

        filtered.forEach((b, idx) => {
            const updateExplorer = () => {
                const values = {};
                listEl.querySelectorAll('[data-exp="' + idx + '"]').forEach(inp => {
                    values[inp.dataset.key] = Number(inp.value);
                });
                const res = b.explorer.compute(values);
                const outBox = document.querySelector('#exp-out-' + idx);
                if (outBox) outBox.innerHTML = '<strong>' + escape(res.summary) + '</strong><span>' + escape(res.detail) + '</span>';
            };
            listEl.querySelectorAll('[data-exp="' + idx + '"]').forEach(inp => inp.addEventListener('input', updateExplorer));
            updateExplorer();
        });
        bindStudioCodeCards(filtered);
        const focusId = read('jiet.focusStudio');
        if (focusId) {
            write('jiet.focusStudio', '');
            listEl.querySelector('[data-studio-id="' + focusId + '"]')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    };

    document.querySelectorAll('#apt-filters [data-cat]').forEach(btn => btn.onclick = () => {
        activeCategory = btn.dataset.cat;
        document.querySelectorAll('#apt-filters [data-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
        renderList();
    });
    renderList();
}

function drawSoftSkillsStudio() {
    const categories = ['All', ...new Set(softSkillBridges.map(item => item.skillCategory))];
    let activeCategory = 'All';
    main.innerHTML =
        '<section class="wrap section">' + intro +
            '<h2>Communication Soft Skills → ' + softSkillBridges.length + ' String Coding Labs</h2>' +
            '<p class="lede">Practice workplace communication rules first, then write and grade your own O(n) or DP string parser before unlocking the 4-language reference solution.</p>' +
            '<div class="filter-bar" id="soft-filters">' +
                categories.map(cat => '<button type="button" class="filter-tab' + (cat === 'All' ? ' is-active' : '') + '" data-cat="' + escape(cat) + '">' + escape(cat) + (cat === 'All' ? ' (' + softSkillBridges.length + ')' : '') + '</button>').join('') +
            '</div>' +
            '<div id="soft-list" class="studio-stack"></div>' +
        '</section>';

    const listEl = document.querySelector('#soft-list');
    const renderList = () => {
        const filtered = activeCategory === 'All' ? softSkillBridges : softSkillBridges.filter(s => s.skillCategory === activeCategory);
        listEl.innerHTML = filtered.map((s, idx) =>
            '<article class="studio-problem" id="studio-item-' + idx + '" data-studio-id="' + escape(s.id) + '">' +
                '<div class="studio-problem-head">' +
                    '<div><p class="eyebrow">Module ' + escape(s.index) + ' · ' + escape(s.skillCategory) + '</p><h3>' + escape(s.softSkillTitle) + '</h3></div>' +
                    '<div class="studio-problem-meta"><span>' + escape(s.algorithmMapping) + '</span></div>' +
                '</div>' +
                '<div class="studio-columns">' +
                    '<div class="studio-box">' +
                        '<h4>1. Workplace Communication Skill</h4>' +
                        '<p>' + escape(s.communicationGoal) + '</p>' +
                        '<label><strong>' + escape(s.sandboxLabel) + '</strong>' +
                        '<input class="sandbox-input" data-soft-in="' + idx + '" value="' + escape(s.sandboxDefault) + '"></label>' +
                        '<div class="explorer-result" id="soft-out-' + idx + '"></div>' +
                    '</div>' +
                    buildStudioChallengeBox(s, idx, s.codingPrompt) +
                '</div>' +
            '</article>'
        ).join('');

        filtered.forEach((s, idx) => {
            const inp = listEl.querySelector('[data-soft-in="' + idx + '"]');
            const outBox = document.querySelector('#soft-out-' + idx);
            const updateSandbox = () => {
                const res = s.transformSandbox(inp.value);
                if (outBox) outBox.innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inp.addEventListener('input', updateSandbox);
            updateSandbox();
        });
        bindStudioCodeCards(filtered);
        const focusId = read('jiet.focusStudio');
        if (focusId) {
            write('jiet.focusStudio', '');
            listEl.querySelector('[data-studio-id="' + focusId + '"]')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    };

    document.querySelectorAll('#soft-filters [data-cat]').forEach(btn => btn.onclick = () => {
        activeCategory = btn.dataset.cat;
        document.querySelectorAll('#soft-filters [data-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
        renderList();
    });
    renderList();
}

function drawCyberStudio() {
    const categories = ['All', ...new Set(cyberSecurityBridges.map(item => item.securityCategory))];
    let activeCategory = 'All';
    main.innerHTML =
        '<section class="wrap section">' + intro +
            '<h2>Cyber Security → ' + cyberSecurityBridges.length + ' Defensive Coding &amp; Cryptography Labs</h2>' +
            '<p class="lede">Simulate attack vectors, password keyspace entropy, SQLi/XSS payloads, sliding-window rate limits, and ciphers live first, then solve and verify all 3 security test cases before unlocking the 4-language defense implementation.</p>' +
            '<div class="filter-bar" id="cyber-filters">' +
                categories.map(cat => '<button type="button" class="filter-tab' + (cat === 'All' ? ' is-active' : '') + '" data-cat="' + escape(cat) + '">' + escape(cat) + (cat === 'All' ? ' (' + cyberSecurityBridges.length + ')' : '') + '</button>').join('') +
            '</div>' +
            '<div id="cyber-list" class="studio-stack"></div>' +
        '</section>';

    const listEl = document.querySelector('#cyber-list');
    const renderList = () => {
        const filtered = activeCategory === 'All' ? cyberSecurityBridges : cyberSecurityBridges.filter(c => c.securityCategory === activeCategory);
        listEl.innerHTML = filtered.map((c, idx) =>
            '<article class="studio-problem" id="studio-item-' + idx + '" data-studio-id="' + escape(c.id) + '">' +
                '<div class="studio-problem-head">' +
                    '<div><p class="eyebrow">Security Lab ' + escape(c.index) + ' · ' + escape(c.securityCategory) + '</p><h3>' + escape(c.cyberTitle) + '</h3></div>' +
                    '<div class="studio-problem-meta"><span>' + escape(c.algorithmMapping) + '</span></div>' +
                '</div>' +
                '<div class="studio-columns">' +
                    '<div class="studio-box">' +
                        '<h4>1. Threat Vector &amp; Defense Objective</h4>' +
                        '<p>' + escape(c.threatGoal) + '</p>' +
                        '<label><strong>' + escape(c.sandboxLabel) + '</strong>' +
                        '<input class="sandbox-input" data-cyber-in="' + idx + '" value="' + escape(c.sandboxDefault) + '"></label>' +
                        '<div class="explorer-result" id="cyber-out-' + idx + '"></div>' +
                    '</div>' +
                    buildStudioChallengeBox(c, idx, c.codingPrompt, c.edgeCases) +
                '</div>' +
            '</article>'
        ).join('');

        filtered.forEach((c, idx) => {
            const inp = listEl.querySelector('[data-cyber-in="' + idx + '"]');
            const outBox = document.querySelector('#cyber-out-' + idx);
            const updateSandbox = () => {
                const res = c.transformSandbox(inp.value);
                if (outBox) outBox.innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inp.addEventListener('input', updateSandbox);
            updateSandbox();
        });
        bindStudioCodeCards(filtered);
        const focusId = read('jiet.focusStudio');
        if (focusId) {
            write('jiet.focusStudio', '');
            listEl.querySelector('[data-studio-id="' + focusId + '"]')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    };

    document.querySelectorAll('#cyber-filters [data-cat]').forEach(btn => btn.onclick = () => {
        activeCategory = btn.dataset.cat;
        document.querySelectorAll('#cyber-filters [data-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
        renderList();
    });
    renderList();
}

function drawAiDsStudio() {
    const categories = ['All', ...new Set(aiDataScienceBridges.map(item => item.aiCategory))];
    let activeCategory = 'All';
    main.innerHTML =
        '<section class="wrap section">' + intro +
            '<h2>AI &amp; Data Science → ' + aiDataScienceBridges.length + ' Machine Learning &amp; Math Labs</h2>' +
            '<p class="lede">Experiment with Z-score outliers, LLM embedding cosine similarity, F1 confusion matrices, temperature Softmax, KNN, OLS linear regression, NLP tokenization, and sliding telemetry windows before grading your code.</p>' +
            '<div class="filter-bar" id="aids-filters">' +
                categories.map(cat => '<button type="button" class="filter-tab' + (cat === 'All' ? ' is-active' : '') + '" data-cat="' + escape(cat) + '">' + escape(cat) + (cat === 'All' ? ' (' + aiDataScienceBridges.length + ')' : '') + '</button>').join('') +
            '</div>' +
            '<div id="aids-list" class="studio-stack"></div>' +
        '</section>';

    const listEl = document.querySelector('#aids-list');
    const renderList = () => {
        const filtered = activeCategory === 'All' ? aiDataScienceBridges : aiDataScienceBridges.filter(a => a.aiCategory === activeCategory);
        listEl.innerHTML = filtered.map((a, idx) =>
            '<article class="studio-problem" id="studio-item-' + idx + '" data-studio-id="' + escape(a.id) + '">' +
                '<div class="studio-problem-head">' +
                    '<div><p class="eyebrow">AI &amp; DS Lab ' + escape(a.index) + ' · ' + escape(a.aiCategory) + '</p><h3>' + escape(a.aiTitle) + '</h3></div>' +
                    '<div class="studio-problem-meta"><span>' + escape(a.algorithmMapping) + '</span></div>' +
                '</div>' +
                '<div class="studio-columns">' +
                    '<div class="studio-box">' +
                        '<h4>1. Statistical / ML Foundation</h4>' +
                        '<p>' + escape(a.conceptGoal) + '</p>' +
                        '<label><strong>' + escape(a.sandboxLabel) + '</strong>' +
                        '<input class="sandbox-input" data-aids-in="' + idx + '" value="' + escape(a.sandboxDefault) + '"></label>' +
                        '<div class="explorer-result" id="aids-out-' + idx + '"></div>' +
                    '</div>' +
                    buildStudioChallengeBox(a, idx, a.codingPrompt, a.edgeCases) +
                '</div>' +
            '</article>'
        ).join('');

        filtered.forEach((a, idx) => {
            const inp = listEl.querySelector('[data-aids-in="' + idx + '"]');
            const outBox = document.querySelector('#aids-out-' + idx);
            const updateSandbox = () => {
                const res = a.transformSandbox(inp.value);
                if (outBox) outBox.innerHTML = '<strong>' + escape(res.output) + '</strong><span>' + escape(res.metric) + '</span>';
            };
            inp.addEventListener('input', updateSandbox);
            updateSandbox();
        });
        bindStudioCodeCards(filtered);
        const focusId = read('jiet.focusStudio');
        if (focusId) {
            write('jiet.focusStudio', '');
            listEl.querySelector('[data-studio-id="' + focusId + '"]')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    };

    document.querySelectorAll('#aids-filters [data-cat]').forEach(btn => btn.onclick = () => {
        activeCategory = btn.dataset.cat;
        document.querySelectorAll('#aids-filters [data-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
        renderList();
    });
    renderList();
}

function drawRoadmap() {
    let inspectSyllabus = read('jiet.roadmap.preview') === 'yes';
    const studioIds = new Set([...aptitudeBridges, ...softSkillBridges, ...cyberSecurityBridges, ...aiDataScienceBridges].map(x => x.id));
    const renderRoadmap = () => {
        const {solvedMap, dayClaims, claimMap, claimedToday, nextDayNum, isTaskDoneForDay, dayStates} = evaluateDayCurriculum();
        const totalTasks = dayCurriculum.reduce((acc, d) => acc + d.tasks.length, 0);
        const doneTasks = dayStates.reduce((acc, s) => acc + s.doneCount, 0);
        const solvedCount = Object.keys(solvedMap).filter(id => studioIds.has(id)).length;
        const dayXp = Number(profile?.awards?.dayXp ?? dayClaims.reduce((s, c) => s + Number(c.xp || 0), 0));

        main.innerHTML =
            '<section class="wrap section">' +
                intro +
                '<div class="roadmap-head">' +
                    '<div><h2>' + dayCurriculum.length + '-Day Mastery Roadmap</h2>' +
                    '<p class="lede">Strict daily progression: earn +150 XP (+300 XP on Day ' + dayCurriculum.length + ') and a Daily Badge upon claiming each day. Maximum 1 day can be completed per IST day, during 8:00 AM – 8:00 PM IST.</p></div>' +
                    '<button type="button" class="secondary" id="toggle-preview-mode">' + (inspectSyllabus ? 'Hide Locked Syllabus' : 'Inspect Upcoming Syllabus (Read-Only)') + '</button>' +
                '</div>' +
                '<div class="reward-summary card">' +
                    '<div><strong>Day ' + Math.min(dayCurriculum.length, nextDayNum) + ' / ' + dayCurriculum.length + '</strong><span>' + (claimedToday ? 'Completed Day ' + padDay(claimedToday.day_num) + ' today' : dayClaims.length >= dayCurriculum.length ? 'All days claimed' : 'Active day today') + '</span></div>' +
                    '<div><strong>' + dayClaims.length + ' / ' + dayCurriculum.length + '</strong><span>Days claimed &amp; badged</span></div>' +
                    '<div><strong>+' + new Intl.NumberFormat('en-IN').format(dayXp) + ' XP</strong><span>Daily roadmap XP earned</span></div>' +
                    '<div><strong>' + doneTasks + ' / ' + totalTasks + ' · ' + solvedCount + '/' + studioIds.size + '</strong><span>Tasks &amp; 3/3 graded labs</span></div>' +
                '</div>' +
                (claimedToday ? '<div class="card day-limit-banner" role="status"><strong>✓ Daily limit reached (' + escape(claimedToday.ist_date) + '):</strong> You completed <b>Day ' + padDay(claimedToday.day_num) + '</b> (+' + claimedToday.xp + ' XP &amp; Daily Badge). No learner can finish multiple days in a single day — Day ' + padDay(Math.min(dayCurriculum.length, nextDayNum)) + ' unlocks tomorrow at 8:00 AM IST.</div>' : '') +
                '<div class="roadmap-grid">' +
                    dayCurriculum.map(d => {
                        const state = dayStates[d.day - 1];
                        const claim = claimMap.get(d.day);
                        const isTodayTarget = d.day === nextDayNum && !claimedToday;
                        const isWaitingTomorrow = d.day === nextDayNum && Boolean(claimedToday);
                        const isInteractive = Boolean(claim) || isTodayTarget;
                        const visible = isInteractive || isWaitingTomorrow || inspectSyllabus;
                        const rewardXp = d.day === dayCurriculum.length ? 300 : 150;
                        const statusLabel = claim
                            ? '✓ Claimed +' + claim.xp + ' XP'
                            : isWaitingTomorrow
                                ? '⏳ Unlocks Tomorrow 8 AM IST'
                                : isTodayTarget
                                    ? '● Active Day · +' + rewardXp + ' XP'
                                    : '🔒 Finish Day ' + padDay(d.day - 1) + ' first';
                        if (!visible && d.day > nextDayNum + 1) return '';
                        return '<article class="roadmap-day-card ' + (claim ? 'is-complete' : isTodayTarget ? 'is-open' : 'is-locked') + '">' +
                            '<div class="roadmap-day-top">' +
                                '<div><p class="eyebrow">' + escape(d.phase) + ' · Day ' + padDay(d.day) + '</p><h3>' + escape(d.title) + '</h3></div>' +
                                '<span class="roadmap-state-label">' + statusLabel + '</span>' +
                            '</div>' +
                            '<p class="where">' + escape(d.focus) + '</p>' +
                            '<ul class="roadmap-task-list">' +
                                d.tasks.map(task => {
                                    const checked = isTaskDoneForDay(d.day, task);
                                    const canCheck = isTodayTarget;
                                    return '<li class="' + (checked ? 'is-done' : '') + '">' +
                                        '<label class="roadmap-check"><input type="checkbox" data-rm-check="' + escape(task.id) + '"' + (checked ? ' checked' : '') + (canCheck ? '' : ' disabled') + '><span>' + escape(task.label) + '</span></label>' +
                                        (isInteractive ? '<a class="roadmap-go" href="' + escape(task.href) + '"' + (task.targetId ? ' data-focus-studio="' + escape(task.targetId) + '"' : '') + '>Open →</a>' : '<span class="flow-locked">' + (isWaitingTomorrow ? 'Tomorrow 8 AM' : 'Locked') + '</span>') +
                                    '</li>';
                                }).join('') +
                            '</ul>' +
                            '<p class="roadmap-checkpoint"><strong>Daily Gate:</strong> ' + escape(d.checkpoint) + '</p>' +
                            '<div class="roadmap-claim-bar">' +
                                (claim
                                    ? '<span class="roadmap-claim-status is-done">✓ Claimed on ' + escape(claim.ist_date) + ' · +' + claim.xp + ' XP &amp; Daily Badge</span><a class="roadmap-go" href="#rewards">View Badge →</a>'
                                    : isTodayTarget && state.complete
                                        ? (profile && !offlineMode
                                            ? '<button type="button" data-claim-day="' + d.day + '">Claim Day ' + padDay(d.day) + ' Reward (+' + rewardXp + ' XP &amp; Badge)</button><span class="status" id="claim-status-' + d.day + '" role="status"></span>'
                                            : !profile
                                                ? '<a class="button" href="#profile">Sign in with Google to claim +' + rewardXp + ' XP</a>'
                                                : '<span class="where">Go online to claim daily XP &amp; badge.</span>')
                                        : isWaitingTomorrow
                                            ? '<span class="roadmap-claim-status is-locked">⏳ Daily limit reached today (' + escape(claimedToday.ist_date) + '). Unlocks tomorrow 8 AM IST.</span>'
                                            : isTodayTarget
                                                ? '<span class="roadmap-claim-status">Complete all ' + d.tasks.length + ' steps above to claim +' + rewardXp + ' XP &amp; Day ' + padDay(d.day) + ' Badge.</span>'
                                                : '<span class="roadmap-claim-status is-locked">🔒 Sequential lock — claim Day ' + padDay(d.day - 1) + ' first.</span>') +
                            '</div>' +
                        '</article>';
                    }).join('') +
                '</div>' +
                '<section class="card roadmap-ongoing">' +
                    '<p class="eyebrow">Ongoing Curriculum Drops · Continuous Release Schedule</p>' +
                    '<h3>Built as a living track — new days unlock continuously</h3>' +
                    '<p class="where">Unlike static tutorial clones, each week introduces new aptitude-to-code problems, industry communication parsers, and algorithm visualizers inside the Day Pack registry.</p>' +
                    '<div class="upcoming-grid">' +
                        upcomingDayPacks.map(u => '<article class="upcoming-card"><span class="upcoming-day">Day ' + u.day + ' · ' + escape(u.status) + '</span><h4>' + escape(u.title) + '</h4><p>' + escape(u.note) + '</p></article>').join('') +
                    '</div>' +
                '</section>' +
            '</section>';

        document.querySelector('#toggle-preview-mode').onclick = () => {
            inspectSyllabus = !inspectSyllabus;
            write('jiet.roadmap.preview', inspectSyllabus ? 'yes' : '');
            renderRoadmap();
        };
        main.querySelectorAll('[data-rm-check]').forEach(box => box.addEventListener('change', () => {
            toggleRoadmapCheck(box.dataset.rmCheck, box.checked);
            renderRoadmap();
        }));
        main.querySelectorAll('[data-focus-studio]').forEach(link => link.addEventListener('click', () => {
            write('jiet.focusStudio', link.dataset.focusStudio);
        }));
        main.querySelectorAll('[data-claim-day]').forEach(btn => btn.onclick = () => {
            const dNum = Number(btn.dataset.claimDay);
            claimDayRewardAction(dNum, btn, document.querySelector('#claim-status-' + dNum), () => renderRoadmap());
        });
    };
    renderRoadmap();
}
function showNotifications(){
    const box=document.querySelector('#learner-notifications'); if(!box||!googleUser)return;
    apiData('/api/notifications').then(data=>{const list=data.notifications||[];box.innerHTML='<h2>Notifications</h2>'+(data.portalOpen?'':'<p class="where">Learner portal closed · opens 8:00 AM IST</p>')+(list.length?'<ul>'+list.map(item=>'<li><strong>'+escape(item.title)+'</strong><br>'+escape(item.body)+'</li>').join('')+'</ul>':'<p class="where">You are all caught up.</p>');}).catch(()=>{box.innerHTML='<h2>Notifications</h2><p class="where">Reminders are temporarily unavailable.</p>';});
}
function drawPlacements() {
    const greedyQuestions = [
        {
            q: 'Why does activity selection sort by finishing time instead of starting time?',
            a: 'Finishing earliest leaves the largest possible remaining window. By the exchange argument, replacing any optimal schedule’s first activity with the earliest finisher never reduces the number of activities that can follow.',
            tip: 'Interview tip: state the greedy rule, prove the exchange argument, then give O(n log n) sorting complexity.'
        },
        {
            q: 'When should you avoid a greedy algorithm?',
            a: 'Avoid it when a locally best choice can block a better combination later, such as 0/1 knapsack or irregular coin systems like [1, 3, 4] for target 6. Use dynamic programming or exact search when greedy-choice fails.',
            tip: 'Interview tip: always name a concrete counterexample before claiming greedy is optimal.'
        }
    ];
    let activeFilter = read('jiet.placements.filter') || 'all';

    const filterMatches = p => {
        if (activeFilter === 'recent') return p.category === 'Recent 2025–2026';
        if (activeFilter === 'classic') return p.category !== 'Recent 2025–2026';
        if (activeFilter === 'easy') return p.difficulty === 'Easy';
        if (activeFilter === 'medium') return p.difficulty === 'Medium';
        if (activeFilter === 'hard') return p.difficulty === 'Hard';
        return true;
    };

    const renderPlacementsView = () => {
        const solvedMap = studioSolvedMap();
        const filtered = placementProblems.filter(filterMatches);
        const recentCount = placementProblems.filter(p => p.category === 'Recent 2025–2026').length;
        const classicCount = placementProblems.length - recentCount;
        const verifiedCount = placementProblems.filter(p => Boolean(solvedMap[p.id])).length;

        main.innerHTML =
            '<section class="wrap section placement-library">' +
                intro +
                '<div class="placement-head">' +
                    '<div>' +
                        '<p class="eyebrow">Placement readiness · full Java + Python · 120 sample &amp; hidden tests</p>' +
                        '<h2>' + placementProblems.length + ' solved company challenges (14 Classic + ' + recentCount + ' Recent 2025–2026)</h2>' +
                        '<p class="lede">Every challenge includes exact company &amp; year-month asked metadata, standalone runnable Java &amp; Python solutions, sample I/O, and 4 boundary hidden test cases.</p>' +
                    '</div>' +
                    '<div class="placement-kpis">' +
                        '<div class="placement-kpi"><strong>' + recentCount + '</strong><span>Recent 2025–2026</span></div>' +
                        '<div class="placement-kpi"><strong>' + classicCount + '</strong><span>Refined Classics</span></div>' +
                        '<div class="placement-kpi"><strong id="plc-verified-total">' + verifiedCount + ' / ' + placementProblems.length + '</strong><span>Hidden Tests Passed</span></div>' +
                    '</div>' +
                '</div>' +
                '<section class="card greedy-questions">' +
                    '<p class="eyebrow">Greedy vs DP interview reasoning</p>' +
                    '<h3>Two oral interview prompts to master before live coding</h3>' +
                    '<div class="greedy-question-grid">' +
                        greedyQuestions.map((item, i) =>
                            '<article>' +
                                '<span class="plc-tag">Prompt ' + (i + 1) + '</span>' +
                                '<h4>' + escape(item.q) + '</h4>' +
                                '<p><strong>Answer:</strong> ' + escape(item.a) + '</p>' +
                                '<p class="where"><strong>Smart tip:</strong> ' + escape(item.tip) + '</p>' +
                            '</article>'
                        ).join('') +
                    '</div>' +
                '</section>' +
                '<div class="filter-bar placement-filters" role="tablist" aria-label="Filter Placement Challenges">' +
                    [
                        ['all', 'All Challenges (' + placementProblems.length + ')'],
                        ['recent', 'Recent 2025–2026 (' + recentCount + ')'],
                        ['classic', 'Classic Refined (' + classicCount + ')'],
                        ['easy', 'Easy'],
                        ['medium', 'Medium'],
                        ['hard', 'Hard']
                    ].map(([key, label]) =>
                        '<button type="button" class="filter-tab' + (activeFilter === key ? ' is-active' : '') + '" data-plc-filter="' + key + '">' + label + '</button>'
                    ).join('') +
                '</div>' +
                '<div class="placement-grid">' +
                    filtered.map(p => {
                        const cases = [{label: 'Sample Test Case', input: p.sampleInput, expected: p.sampleOutput}, ...(p.hiddenTests || [])];
                        const isDone = Boolean(solvedMap[p.id]);
                        return '<article class="card placement-card" id="plc-' + escape(p.id) + '">' +
                            '<div class="placement-meta">' +
                                '<span class="plc-tag plc-diff-' + p.difficulty.toLowerCase() + '">' + escape(p.difficulty) + '</span>' +
                                '<span class="plc-tag ' + (p.category === 'Recent 2025–2026' ? 'is-recent' : '') + '">' + (p.category === 'Recent 2025–2026' ? 'Recent · ' : 'Classic · ') + escape(p.asked) + '</span>' +
                            '</div>' +
                            '<h3>' + escape(p.title) + '</h3>' +
                            '<p>' + escape(p.prompt) + '</p>' +
                            '<p class="where">' +
                                '<strong>Company &amp; Asked:</strong> ' + escape(p.asked) + '<br>' +
                                '<strong>Topic:</strong> ' + escape(p.topic || 'Core DSA') + '<br>' +
                                '<strong>Pattern:</strong> ' + escape(p.pattern) + '<br>' +
                                '<strong>Complexity:</strong> ' + escape(p.complexity) +
                            '</p>' +
                            '<p class="tip"><strong>Interview tip:</strong> ' + escape(p.tip) + '</p>' +
                            '<div class="placement-io">' +
                                '<div><strong>Sample Input</strong><pre>' + escape(p.sampleInput) + '</pre></div>' +
                                '<div><strong>Expected Output</strong><pre>' + escape(p.sampleOutput) + '</pre></div>' +
                            '</div>' +
                            '<div class="placement-tests">' +
                                '<div class="studio-box-head">' +
                                    '<strong>Test Suite (Sample + 4 Hidden Cases)</strong>' +
                                    '<span class="studio-verified-flag" id="plc-flag-' + escape(p.id) + '">' + (isDone ? '✓ Verified · ' + cases.length + '/' + cases.length + ' passed' : cases.length + ' test cases ready') + '</span>' +
                                '</div>' +
                                '<div class="practice-results" id="plc-res-' + escape(p.id) + '">' + renderTestResultGrid(cases) + '</div>' +
                                '<div class="toolbar placement-test-actions">' +
                                    '<button type="button" data-plc-verify="' + escape(p.id) + '">Verify All ' + cases.length + ' Hidden Tests</button>' +
                                    '<button type="button" class="secondary" data-plc-py="' + escape(p.id) + '">Run Python (5/5 Cloud)</button>' +
                                    '<button type="button" class="secondary" data-plc-java="' + escape(p.id) + '">Run Java (Sample Cloud)</button>' +
                                '</div>' +
                                '<p class="status" id="plc-status-' + escape(p.id) + '" role="status"></p>' +
                            '</div>' +
                            '<details class="placement-solutions">' +
                                '<summary>View Full Runnable Solutions (Java + Python)</summary>' +
                                '<div class="placement-sol-head">' +
                                    '<div class="code-tabs">' +
                                        '<button type="button" class="code-tab is-active" data-plc-lang="java" data-plc-card="' + escape(p.id) + '">Java 17 (Full Solution)</button>' +
                                        '<button type="button" class="code-tab" data-plc-lang="python" data-plc-card="' + escape(p.id) + '">Python 3 (Full Solution)</button>' +
                                    '</div>' +
                                    '<button type="button" class="secondary" data-plc-copy="' + escape(p.id) + '">Copy Code</button>' +
                                '</div>' +
                                '<pre class="studio-code-pre"><code id="plc-code-' + escape(p.id) + '">' + escape(p.java) + '</code></pre>' +
                            '</details>' +
                        '</article>';
                    }).join('') +
                '</div>' +
            '</section>';

        main.querySelectorAll('[data-plc-filter]').forEach(btn => {
            btn.onclick = () => {
                activeFilter = btn.dataset.plcFilter;
                write('jiet.placements.filter', activeFilter);
                renderPlacementsView();
            };
        });

        filtered.forEach(p => {
            const cases = [{label: 'Sample Test Case', input: p.sampleInput, expected: p.sampleOutput}, ...(p.hiddenTests || [])];
            const resBox = document.querySelector('#plc-res-' + p.id);
            const flagEl = document.querySelector('#plc-flag-' + p.id);
            const statusEl = document.querySelector('#plc-status-' + p.id);
            const verifyBtn = document.querySelector('[data-plc-verify="' + p.id + '"]');
            const pyBtn = document.querySelector('[data-plc-py="' + p.id + '"]');
            const javaBtn = document.querySelector('[data-plc-java="' + p.id + '"]');
            const codeEl = document.querySelector('#plc-code-' + p.id);
            const copyBtn = document.querySelector('[data-plc-copy="' + p.id + '"]');
            let activeLang = 'java';

            const updateTotalBadge = () => {
                const sm = studioSolvedMap();
                const el = document.querySelector('#plc-verified-total');
                if (el) el.textContent = placementProblems.filter(item => Boolean(sm[item.id])).length + ' / ' + placementProblems.length;
            };

            main.querySelectorAll('[data-plc-card="' + p.id + '"]').forEach(tab => {
                tab.onclick = () => {
                    activeLang = tab.dataset.plcLang;
                    main.querySelectorAll('[data-plc-card="' + p.id + '"]').forEach(b => b.classList.toggle('is-active', b === tab));
                    if (codeEl) codeEl.textContent = p[activeLang] || '';
                };
            });

            if (copyBtn) {
                copyBtn.onclick = async () => {
                    try {
                        await navigator.clipboard.writeText(p[activeLang] || '');
                        copyBtn.textContent = 'Copied ' + (activeLang === 'java' ? 'Java' : 'Python');
                        setTimeout(() => { copyBtn.textContent = 'Copy Code'; }, 1400);
                    } catch {
                        copyBtn.textContent = 'Copy from block below';
                    }
                };
            }

            if (verifyBtn) {
                verifyBtn.onclick = async () => {
                    verifyBtn.disabled = true;
                    statusEl.textContent = 'Running all ' + cases.length + ' sample + hidden tests in sandbox…';
                    try {
                        const results = await runJavaScriptCases(p.js, cases);
                        resBox.innerHTML = renderTestResultGrid(cases, results);
                        const passed = results.filter(r => r.pass).length;
                        if (passed === cases.length) {
                            markStudioSolved(p.id);
                            flagEl.textContent = '✓ Verified · ' + cases.length + '/' + cases.length + ' passed';
                            statusEl.textContent = 'All ' + cases.length + ' test cases (Sample + 4 Hidden) passed cleanly!';
                            updateTotalBadge();
                        } else {
                            statusEl.textContent = passed + ' / ' + cases.length + ' cases passed.';
                        }
                    } catch (err) {
                        statusEl.textContent = err?.message || String(err);
                    } finally {
                        verifyBtn.disabled = false;
                    }
                };
            }

            if (pyBtn) {
                pyBtn.onclick = async () => {
                    if (!googleUser || offlineMode || !runner) {
                        statusEl.textContent = 'Sign in with Google online to execute Python on ' + (runnerName || 'the cloud compiler') + ', or click "Verify All 5 Hidden Tests" right beside it.';
                        return;
                    }
                    pyBtn.disabled = true;
                    statusEl.textContent = 'Executing full Python 3 solution against all ' + cases.length + ' tests…';
                    const harness =
                        'import sys, io, json\n' +
                        '_code = ' + JSON.stringify(p.python) + '\n' +
                        '_cases = ' + JSON.stringify(cases.map(tc => tc.input)) + '\n' +
                        '_res = []\n' +
                        'for _inp in _cases:\n' +
                        '    _buf = io.StringIO()\n' +
                        '    _oi, _oo = sys.stdin, sys.stdout\n' +
                        '    sys.stdin, sys.stdout = io.StringIO(_inp), _buf\n' +
                        '    try:\n' +
                        '        exec(compile(_code, "<solution>", "exec"), {"__name__": "__main__"})\n' +
                        '    except SystemExit:\n' +
                        '        pass\n' +
                        '    except Exception as _e:\n' +
                        '        _buf.write("ERROR: " + str(_e))\n' +
                        '    finally:\n' +
                        '        sys.stdin, sys.stdout = _oi, _oo\n' +
                        '    _res.append(_buf.getvalue().strip())\n' +
                        'print("__A2A_BATCH__" + json.dumps(_res))\n';
                    try {
                        const res = await apiRequest('/api/run', postJson({language: 'Python', code: harness, input: ''}));
                        const data = await res.json();
                        const stdout = String(data.stdout || '');
                        const marker = stdout.indexOf('__A2A_BATCH__');
                        if (marker >= 0) {
                            const actuals = JSON.parse(stdout.slice(marker + 13).trim());
                            const results = cases.map((tc, i) => ({pass: String(actuals[i] ?? '').trim() === tc.expected.trim(), actual: String(actuals[i] ?? '').trim()}));
                            resBox.innerHTML = renderTestResultGrid(cases, results);
                            const passed = results.filter(r => r.pass).length;
                            if (passed === cases.length) {
                                markStudioSolved(p.id);
                                flagEl.textContent = '✓ Verified · ' + cases.length + '/' + cases.length + ' Python passed';
                                statusEl.textContent = 'Cloud Python verified 5/5 (Sample + 4 Hidden) cleanly!';
                                updateTotalBadge();
                            } else {
                                statusEl.textContent = passed + ' / ' + cases.length + ' Python tests passed.';
                            }
                        } else {
                            statusEl.textContent = data.error || data.stderr || 'Python execution error.';
                        }
                    } catch {
                        statusEl.textContent = 'Cloud compiler request unavailable right now.';
                    } finally {
                        pyBtn.disabled = false;
                    }
                };
            }

            if (javaBtn) {
                javaBtn.onclick = async () => {
                    if (!googleUser || offlineMode || !runner) {
                        statusEl.textContent = 'Sign in with Google online to compile Java on ' + (runnerName || 'the cloud compiler') + ', or click "Verify All 5 Hidden Tests" right beside it.';
                        return;
                    }
                    javaBtn.disabled = true;
                    statusEl.textContent = 'Compiling & running full Java Solution.java on sample input…';
                    try {
                        const res = await apiRequest('/api/run', postJson({language: 'Java', code: p.java, input: p.sampleInput}));
                        const data = await res.json();
                        if (data.error || data.compile_output || data.stderr) {
                            statusEl.textContent = data.error || data.compile_output || data.stderr;
                        } else {
                            const actual = String(data.stdout || '').trim();
                            const pass = actual === p.sampleOutput.trim();
                            const results = cases.map((_, i) => i === 0 ? {pass, actual} : null);
                            resBox.innerHTML = renderTestResultGrid(cases, results);
                            statusEl.textContent = pass ? '✓ Cloud Java compiled & passed sample output cleanly!' : ('× Java output "' + actual + '" mismatched "' + p.sampleOutput + '"');
                        }
                    } catch {
                        statusEl.textContent = 'Cloud compiler request unavailable right now.';
                    } finally {
                        javaBtn.disabled = false;
                    }
                };
            }
        });
    };

    renderPlacementsView();
}
function dailyFlowPanel() {
    const days=['Day 1','Day 2','Day 3','Day 4','Day 5','Day 6'];
    const focus=['Exchange arguments','Scheduling choices','Greedy proof','Limits and counterexamples','Placement patterns','Final revision'];
    const uid=googleUser?.uid||offlineUid;
    const anyKey=(prefix,match)=>{try{return Object.keys(localStorage).some(key=>key.startsWith(prefix)&&(!match||match(key,read(key))));}catch{return false;}};
    const flowDone=i=>{
        if(!profile)return false;
        const quiz=(kind)=>anyKey('jiet.quiz.'+uid+'.'+kind+'.'+i,value=>value&&value!=='[]');
        const wheel=anyKey('jiet.quiz.'+uid+'.daily.',value=>Boolean(value)) || (profile?.awards?.dailyMedals?.length || 0) > 0;
        const feedback=anyKey('jiet.feedback.'+uid+'.',value=>value==='yes');
        return completed(i)&&quiz('pre')&&quiz('post')&&wheel&&feedback&&Boolean(read(noteKey(i))?.trim());
    };
    const link=(href,label,locked)=>locked?'<span class="flow-locked" aria-label="'+label+' locked">🔒 '+label+'</span>':'<a href="'+href+'">'+label+'</a>';
    return '<section class="card daily-flow"><p class="eyebrow">Six-day mastery flow</p><h3>One focused Greedy problem every day</h3><p class="lede">Each day unlocks after the previous day’s lesson, assessments, wheel, notes and feedback are complete.</p><div class="daily-flow-legend"><span class="pill">Required path</span><span class="pill bonus">Visual Lab + company challenges = bonus XP</span></div><div class="daily-flow-grid">'+days.map((day,i)=>{const unlocked=i===0||flowDone(i-1);const done=flowDone(i);return '<article class="daily-flow-day '+(unlocked?'is-unlocked':'is-locked')+'"><div class="flow-day-head"><span class="flow-day-number">'+(i+1)+'</span><div><p class="eyebrow">'+day+(done?' · Complete':unlocked?' · Open':' · Locked')+'</p><h4>'+focus[i]+'</h4></div></div><ol><li>'+link('#quiz/pre/'+(i+1),'Pre-assessment',!unlocked)+'<span>25 fresh, shuffled MCQs</span></li><li>'+link('#lesson/'+(i+1),'Notes + problem',!unlocked)+'<span>What · why · how · one Greedy challenge</span></li><li>'+link('#quiz/post/'+(i+1),'Post-assessment',!unlocked)+'<span>25 fresh, shuffled MCQs</span></li><li>'+link('#wheel','Spinning wheel',!unlocked)+'<span>5 daily MCQs for XP</span></li><li>'+link('#rewards','Notes + feedback',!unlocked)+'<span>Complete both to unlock the daily award</span></li></ol><p class="flow-bonus"><a href="#visual-lab">Visual Lab</a> · <a href="#placements">Company challenges</a> <span>bonus XP</span></p></article>';}).join('')+'</div><p class="where">Assessments remain learner-specific and answer choices are shuffled. Existing sessions, handbooks, visual challenges, placement problems, rewards and admin tracking remain available.</p></section>';
}
function downloadGeneratedHandbook(kind) {
    const isActivity = kind === 'activity';
    const content = isActivity
        ? '# Greedy Activity Selection Handbook (SCAN Method)\n\n## Strategy: Sort · Compare · Accept · Next\n1. Objective: Maximize non-overlapping intervals in one room.\n2. Sort: Sort all intervals ascending by finish time.\n3. Compare: Check `start >= lastEnd`.\n4. Accept: Increment selected count and include activity.\n5. Update: Set `lastEnd = end` only when accepted.\n\n## Exchange Argument\nReplacing the earliest activity in any optimal schedule with the earliest finisher leaves at least as much remaining room, guaranteeing an optimal solution of the same size in O(n log n) time.\n'
        : '# Placement Capstone Handbook (12 Briefs)\n\n' + capstones.map((c, i) => `## ${String(i + 1).padStart(2, '0')}. ${c.project}\n- **Pattern:** ${c.pattern}\n- **Objective:** ${c.objective}\n- **Contract:** ${c.contract}\n- **Evidence:** ${c.evidence}\n`).join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = isActivity ? 'Greedy-Activity-Selection-Handbook.md' : 'Greedy-Placement-Capstone-Handbook.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function drawPath() {
    main.innerHTML = '<section class="wrap section">'+intro+'<h2>Coding syllabus</h2><p class="lede">All twelve sessions are available at any time. Start with any problem and return whenever you like.</p>'+
        handbookPanel+dailyFlowPanel()+'<section class="card concept-notes"><p class="eyebrow">Before you begin</p><h3>Understanding Greedy Algorithms</h3><div class="notes-grid"><div><h4>What</h4><p>A greedy algorithm makes the best-looking choice available right now.</p></div><div><h4>Why</h4><p>Some problems let each safe local choice build an optimal final answer.</p></div><div><h4>How</h4><p>Identify the choice rule, prove why it is safe, then repeat it on the remaining work.</p></div><div><h4>Approach</h4><p>Sort or prioritize candidates, choose one, update the state, and test the next candidate.</p></div><div><h4>Limitations</h4><p>Greedy is not universal. It can fail when an early choice blocks a better combination later.</p></div><div><h4>Placement habit</h4><p>State the rule, give an exchange argument or counterexample, then give time and space complexity.</p></div></div></section><details class="offline-guide"><summary>Study offline on your phone</summary><p>While online, sign in and choose <strong>Save this lesson offline</strong> in each session you want to keep. Use your browser’s install or Add to Home Screen option to launch Aptitude To Algorithm later.</p></details><div class="grid">'+
        titles.map((title,i)=>'<article class="card"><p class="eyebrow">Session '+(i+1)+' · '+topics[i]+'</p><h3>'+escape(title)+'</h3><a class="button secondary" href="#lesson/'+(i+1)+'" aria-label="Open session '+(i+1)+'">'+(completed(i)?'Revisit session':'Open session')+'</a>'+
        (completed(i)?' <span class="pill">Complete</span>':'')+(hasOfflineLesson(i)?' <span class="pill">Saved offline</span>':'')+'</article>').join('')+'</div></section>';
    main.querySelectorAll('[data-handbook]').forEach(btn => btn.onclick = () => downloadGeneratedHandbook(btn.dataset.handbook));
}
const card = (title,body) => '<section class="card"><h3>'+title+'</h3>'+body+'</section>';
const paragraph = value => '<p>'+escape(value)+'</p>';
const languages = ['Python','Java','C','C++'];
const extension = {Python:'py',Java:'java',C:'c','C++':'cpp'};
const patterns = [
    'Intervals with equal rewards and the goal of attending as many as possible.',
    'A merge costs the sum of two weights, and merged groups can be merged again.',
    'Undirected links with costs, where all locations must connect and extra loops are unnecessary.',
    'A limited capacity, divisible items and a value earned per unit taken.',
    'One starting point and routes with nonnegative costs.',
    'Unit-time jobs, rewards and deadlines, with one job allowed in each time slot.',
    'One shared hall, fixed start and end times, and equal value for every booking.',
    'Each task takes one slot, pays a reward and has a deadline.',
    'Cargo can be split, so compare the value gained per kilogram.',
    'Small optimal answers can build larger ones. A biggest-first note choice can miss the minimum.',
    'Intervals must be combined without losing any covered time. Sort and compare neighbours.',
    'You can remove items from the top only. A tallest stack must shrink before the totals can match.'
];

function drawLesson(slot, payload) {
    const [title,goal,analogy,how,interview,tips,contract,input,expected,ordinary,best,smart,steps,trace,pseudocode,visuals] = payload.lesson;
    const cases = payload.practiceCases || [];
    const capstone = capstones[slot.index] || capstones[0];
    const moves = steps.split('|');
    const frames = trace.split('|');
    const groups = ['Ordinary','Best for general input','Smartest when conditions fit'];
    main.innerHTML = '<section class="wrap lesson-head">'+intro+'<p class="eyebrow">'+slot.topic+' · Session '+(slot.index+1)+' of '+titles.length+'</p><h1>'+escape(title)+'</h1><p class="lede">'+escape(goal)+
        '</p><p class="problem-meta"><span class="pill">'+escape(name)+'</span><span class="pill">'+fullDate.format(now())+'</span><span class="pill">'+(offlineMode?'Offline study':'Open anytime')+'</span></p>'+
        '<div class="toolbar"><a class="button secondary" href="#quiz/pre/'+(slot.index+1)+'">Pre-assessment</a><a class="button secondary" href="#quiz/post/'+(slot.index+1)+'">Post-assessment</a>'+(offlineMode?'':'<button class="secondary" type="button" id="save-offline">'+(hasOfflineLesson(slot.index)?'Saved offline':'Save this lesson offline')+'</button>')+'<span id="offline-status" role="status"></span></div></section>'+
        '<div class="wrap lesson-grid"><div class="stack">'+card('Learner notes · what, why and how',paragraph(goal)+paragraph(contract)+'<p><strong>What to remember</strong></p>'+paragraph(how)+'<p><strong>Why this matters</strong></p>'+paragraph(analogy)+'<p><strong>Placement note</strong></p>'+paragraph(interview)+'<label for="learner-notes">Your notes</label><textarea class="input" id="learner-notes" maxlength="2000" placeholder="Write the rule, one example, and one mistake to avoid.">'+escape(read(noteKey(slot.index))||'')+'</textarea><p class="where">Notes are required for the daily checklist.</p><p class="tight"><strong>Sample input</strong></p><pre>'+escape(input)+'</pre><p class="tight"><strong>Expected output</strong></p><pre>'+escape(expected)+'</pre>')+
        card('Why it matters',paragraph(analogy))+card('How to solve it',paragraph(how)+'<p><strong>How to spot the pattern</strong></p>'+paragraph(patterns[slot.index])+'<ol class="simple">'+moves.map(step=>'<li>'+escape(step)+'</li>').join('')+'</ol>')+
        card('Placement readiness',paragraph(interview)+'<p><strong>Practise saying it aloud.</strong> State the choice rule, show why it works, and give the time and space costs.</p>')+card('Capstone brief','<p class="eyebrow">'+escape(capstone.pattern)+'</p><h3>'+escape(capstone.project)+'</h3><p>'+escape(capstone.objective)+'</p><p><strong>Input and output contract</strong><br>'+escape(capstone.contract)+'</p><p><strong>Evidence to submit</strong><br>'+escape(capstone.evidence)+'</p>')+interviewCards(slot.index)+
        card('Hidden-style practice cases',practiceCaseList(cases))+
        card('Best practices and tips',paragraph(tips)+'<p>Try a tiny input by hand before coding. Use descriptive names and test the boundaries in the input contract.</p>')+'</div>'+
        '<div class="stack">'+card('Sample test case','<div class="sample-io"><div><h4>Input</h4><pre>'+escape(input)+'</pre></div><div class="io-arrow" aria-hidden="true">→</div><div><h4>Output</h4><pre>'+escape(expected)+'</pre></div></div><p class="where">This is the format used by HackerRank, LeetCode and GeeksforGeeks: read the input, apply the algorithm, and print only the output.</p>')+
        card('Input → logic → output','<div class="logic-visual" aria-label="Algorithm flow"><div class="flow-node input-node"><strong>Input</strong><span>'+escape(input.split('\\n')[0])+(input.includes('\\n')?' …':'')+'</span></div><div class="flow-line">↓</div><div class="flow-node"><strong>Choose</strong><span>'+escape(moves[0]||'Apply the rule')+'</span></div><div class="flow-line">↓</div><div class="flow-node"><strong>Update</strong><span>'+escape(moves[1]||'Update the remaining state')+'</span></div><div class="flow-line">↓</div><div class="flow-node output-node"><strong>Output</strong><span>'+escape(expected)+'</span></div></div><button type="button" class="secondary" id="play-flow">▶ Play logic animation</button><p class="where" id="flow-status" role="status">Watch the algorithm move through each decision.</p>')+
        card('Walk through the sample','<div class="stepper" aria-label="Walkthrough steps">'+frames.map((_,i)=>'<button type="button" class="secondary" data-step="'+i+'">'+(i+1)+'</button>').join('')+'</div><div class="trace" aria-live="polite"></div>')+
        card('Flowchart','<ol class="flow">'+['Start',...moves,'End'].map(step=>'<li>'+escape(step)+'</li>').join('')+'</ol>')+
        card('Pseudocode','<pre>'+escape(pseudocode)+'</pre>')+
        card('Coding workspace','<div class="toolbar"><label for="lang">Language</label><select id="lang">'+languages.map(lang=>'<option>'+escape(lang)+'</option>').join('')+
        '</select><button id="load-code" class="secondary">Load solution</button><button id="download" class="secondary">Download code</button></div><label class="sr-only" for="editor">Source code</label><textarea id="editor" class="editor" spellcheck="false" autocapitalize="off"></textarea><label for="stdin">Program input</label><textarea id="stdin" class="input" spellcheck="false">'+escape(input)+
        '</textarea><div class="toolbar"><button id="run"'+(runner&&!offlineMode?'':' disabled')+'>Run code</button><button id="sample" class="secondary">Show sample result</button></div>'+
        (offlineMode?'<p class="status where">Go online to run code.</p>':runner?'<p class="status where">Run code sends only the current source and program input to '+escape(runnerName||'the lab compiler')+'.</p>':'<p class="status where">The live compiler is temporarily unavailable. You can still edit, download and inspect the worked sample.</p>')+
        '<pre id="output" role="status">Output appears here.</pre>')+'</div>'+
        '<div class="full">'+card('Compare approaches','<div class="table-scroll"><table><thead><tr><th scope="col">Approach</th><th scope="col">Method and complexity</th></tr></thead><tbody>'+
        [ordinary,best,smart].map((item,i)=>'<tr><th scope="row">'+groups[i]+'</th><td>'+escape(item)+'</td></tr>').join('')+'</tbody></table></div>')+'</div>'+
        '<div class="full toolbar"><button id="done"'+(completed(slot.index)||offlineMode?' disabled':'')+'>'+(completed(slot.index)?'Session complete':offlineMode?'Go online to earn XP':'Mark session complete · +100 XP')+'</button>'+
        (slot.index+1<titles.length?'<a class="button secondary" href="#lesson/'+(slot.index+2)+'">Next session</a>':'')+
        '<a class="button secondary" href="#path">All sessions</a><a class="button secondary" href="#rewards">View rewards</a><span id="done-status" role="status"></span></div>'+
        '<div class="full">'+card('Daily feedback',offlineMode?'<p>Go online to send feedback.</p>':read('jiet.feedback.'+googleUser.uid+'.'+slot.date)==='yes'?'<p>Today’s feedback was recorded.</p>':feedbackForm())+'</div></div>';
    const frame = index=>{
        document.querySelector('.trace').innerHTML = '<div class="tokens">'+visuals[index].split(';').map(label=>
            '<span class="'+(label.startsWith('✓')?'selected':label.startsWith('×')?'rejected':'')+'">'+escape(label)+'</span>').join('')+
            '</div><p class="tight">'+escape(frames[index])+'</p>';
        document.querySelectorAll('[data-step]').forEach(button=>button.setAttribute('aria-current',String(Number(button.dataset.step)===index)));
    };
    document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>frame(Number(button.dataset.step)));
    frame(0);
    const play=document.querySelector('#play-flow');
    const flowStatus=document.querySelector('#flow-status');
    const logicVisual=document.querySelector('.logic-visual');
    let animationTimer;
    play.onclick=()=>{
        clearInterval(animationTimer);
        let step=0;
        play.disabled=true;
        play.textContent='⏸ Playing…';
        logicVisual?.classList.add('is-playing');
        animationTimer=setInterval(()=>{
            frame(step);
            flowStatus.textContent='Step '+(step+1)+' of '+frames.length+': '+frames[step];
            step++;
            if(step>=frames.length){clearInterval(animationTimer);logicVisual?.classList.remove('is-playing');play.disabled=false;play.textContent='↻ Play again';}
        },1100);
    };
    const select = document.querySelector('#lang');
    const editor = document.querySelector('#editor');
    const stdin = document.querySelector('#stdin');
    const output = document.querySelector('#output');
    const run = document.querySelector('#run');
    const notes=document.querySelector('#learner-notes');
    notes?.addEventListener('input',()=>write(noteKey(slot.index),notes.value));
    for (const button of main.querySelectorAll('[data-case-input]')) {
        button.onclick=()=>{
            const [label,testInput]=cases[Number(button.dataset.caseInput)];
            stdin.value=testInput;
            document.querySelector('#loaded-case').textContent='Loaded into the editor: '+label+'.';
            stdin.focus();
        };
    }
    const draft = ()=>'jiet.draft.'+('google.'+(googleUser?.uid||offlineUid)+'.')+slot.index+'.'+select.value;
    function restoreDraft() {
    editor.value = read(draft()) ?? ({Python:'# Write your solution here.\n',Java:'import java.io.*;\nimport java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) throws IOException {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n    }\n}\n',C:'#include <stdio.h>\nint main(void) {\n    return 0;\n}\n','C++':'#include <iostream>\nint main() {\n    return 0;\n}\n'}[select.value]);
    }
    select.value = languages.includes(read('jiet.lang')) ? read('jiet.lang') : 'Python';
    restoreDraft();
    select.onchange = ()=>{write('jiet.lang',select.value); restoreDraft();};
    editor.oninput = ()=>write(draft(),editor.value);
    editor.onkeydown = event=>{
        if (event.key==='Tab' && event.altKey) {
            event.preventDefault();
            editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');
            editor.oninput();
        }
    };
    document.querySelector('#load-code').onclick = ()=>{
        if (read(draft()) && editor.value !== payload.code[select.value] && !confirm('Replace your saved draft with the worked solution?')) return;
        editor.value = payload.code[select.value];
        editor.oninput();
        editor.focus();
    };
    document.querySelector('#download').onclick = ()=>{
        const url = URL.createObjectURL(new Blob([editor.value],{type:'text/plain'}));
        const a = document.createElement('a');
        a.href = url;
        a.download = (select.value === 'Java' ? 'Solution' : 'Main')+'.'+extension[select.value];
        a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    document.querySelector('#sample').onclick = ()=>{output.textContent='Worked sample result\n'+expected+'\n\n'+frames.at(-1);};
    run.onclick = async ()=>{
        if (!editor.value.trim()) {output.textContent='Enter source code before running.';editor.focus();return;}
        run.disabled = true;
        output.textContent = 'Compiling and running…';
        try {
            const response = await apiRequest('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language:select.value,code:editor.value,input:document.querySelector('#stdin').value})});
            const data = await response.json();
            output.textContent = data.error || [data.status,data.compile_output,data.stderr,data.stdout].filter(Boolean).join('\n') || 'Finished with no output.';
        } catch { output.textContent='The compiler is unavailable. Try again shortly.'; }
        finally {run.disabled = false;}
    };

    document.querySelector('#done').onclick=async event=>{
        const button=event.currentTarget,status=document.querySelector('#done-status');
        if (completed(slot.index)) return;
        button.disabled=true;status.textContent='Saving…';
        try {
            const user=googleUser;
            const saved=await apiData('/api/progress',postJson({session:slot.index}),user);
            if (googleUser!==user || !profile) return;
            profile.progress=saved.progress;syncOfflineProfile();
            button.textContent='Session complete';
            status.textContent=saved.added?'You earned 100 XP. Progress saved to your account.':'This session is already complete.';
        } catch(error) {status.textContent=error.message;button.disabled=false;}
    };
    bindFeedback(slot);
    document.querySelector('#save-offline')?.addEventListener('click',event=>saveOfflineLesson(slot.index,payload,event.currentTarget));
}



const reportNumber = new Intl.NumberFormat('en-IN');
const reportDate = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
function downloadCsv(filename,rows) {
    const cell=value=>{
        let text=String(value??'');
        if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) text="'"+text;
        return '"'+text.replaceAll('"','""')+'"';
    };
    const url=URL.createObjectURL(new Blob(['\ufeff',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download=filename;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function drawAdmin() {
    if (!profile.admin) {
        main.innerHTML='<section class="wrap section">'+intro+'<h2>Admin access</h2><p>This Google account is registered as a learner. Use the authorized administrator account to open reports.</p><div class="google-entry">'+googleButton()+'<p id="google-status" role="status"></p></div></section>';
        bindGoogle();
        return;
    }
    main.innerHTML='<section class="wrap section" id="admin-panel">'+intro+'<h2>Admin dashboard</h2>'+
        '<p class="where">Learner activity refreshes every 10 seconds while this dashboard is open.</p><div id="admin-stats" class="reward-summary card"></div><section class="card management-reports"><div class="reports-heading"><div><p class="eyebrow">Management reports</p><h3>Five ready-to-share report formats</h3><p class="where">Downloads use the current learner filter. Clear the filter for the full cohort.</p></div></div><div class="report-grid"><button class="report-card" data-report="roster"><strong>01 · Learner roster</strong><span>Sign-ups, status, last activity</span></button><button class="report-card" data-report="progress"><strong>02 · Progress &amp; XP</strong><span>Sessions, completion rate, XP</span></button><button class="report-card" data-report="assessments"><strong>03 · Assessment health</strong><span>Pre, post and wheel performance</span></button><button class="report-card" data-report="sessions"><strong>04 · Session demand</strong><span>Most and least completed topics</span></button><button class="report-card" data-report="feedback"><strong>05 · Feedback &amp; operations</strong><span>Ratings, access and activity snapshot</span></button></div><p id="report-status" class="status" role="status"></p></section>'+
        '<section class="card admin-notify"><h3>Send learner message</h3><p class="where">Choose a canned email/in-app template or write a custom message. Email delivery uses the configured provider.</p><div class="toolbar"><select id="notify-template"><option value="reminder">Task reminder</option><option value="welcome">Welcome</option><option value="appreciation">Appreciation</option><option value="custom">Custom</option></select><input id="notify-title" value="Your Aptitude To Algorithm reminder" placeholder="Subject / notification title" maxlength="120"><input id="notify-body" value="You have pending learning tasks. Complete your notes, two problems, daily wheel and feedback today." placeholder="Message body" maxlength="500"><select id="notify-target"><option value="">All active learners</option></select><button id="send-notify">Send message</button></div>'+
        '<div class="toolbar admin-tools admin-tools-gap"><span id="automation-summary" class="where">Checking daily email &amp; notification automation…</span><button class="secondary" type="button" id="trigger-daily-job">Run daily reminders now</button><button class="secondary" type="button" id="send-test-email">Send test email to me</button></div><p id="automation-status" class="status" role="status"></p>' +
        (location.hostname==='sarlayash.github.io' ? '<div class="toolbar admin-tools admin-tools-gap"><label for="custom-api-origin" class="where">Email Backend URL:</label><input id="custom-api-origin" class="admin-tools-url" type="url" value="'+escape(apiOrigin)+'" placeholder="'+escape(publishedBackend)+'"><button class="secondary" type="button" id="save-api-origin">Save backend</button></div>' : '') +
        '</section><div class="toolbar admin-tools"><label for="admin-filter">Find learners</label><input id="admin-filter" type="search" placeholder="Name or email" maxlength="160">'+
        '<button class="secondary" id="admin-refresh">Refresh</button><button id="learners-csv">Download learners CSV</button><button class="secondary" id="sessions-csv">Download session CSV</button></div>'+
        '<p id="admin-status" role="status"></p><div class="card"><h3>Learner accounts</h3><div class="table-scroll"><table><thead><tr><th scope="col">Learner</th><th scope="col">First sign-in</th><th scope="col">Last activity</th><th scope="col">Completion and XP</th><th scope="col">Access</th></tr></thead><tbody id="admin-rows"></tbody></table></div>'+
        '<div class="toolbar admin-tools"><button class="secondary" id="admin-prev">Previous</button><span id="admin-page"></span><button class="secondary" id="admin-next">Next</button></div></div>'+
        '<div class="grid admin-details"><section class="card"><h3>Session completions</h3><ol id="admin-sessions"></ol></section><section class="card"><h3>Assessment activity</h3><div id="admin-assessment-summary"></div></section>'+
        '<section class="card"><h3>Today’s feedback</h3><div id="admin-feedback"></div></section>'+
        '<section class="card"><h3>Recent account changes</h3><ul id="admin-audit"></ul></section></div></section>';
    const panel=document.querySelector('#admin-panel');
    const find=id=>panel.querySelector('#'+id);
    const filter=find('admin-filter'), status=find('admin-status');
    const reportUrl=(query,offset)=>'/api/admin/report?q='+encodeURIComponent(query)+'&offset='+offset;
    let offset=0, report, sequence=0, busy=false, delay;
    const perSession=(data,i)=>data.sessions.find(item=>item.session===i)?.completed || 0;
    const breakouts=data=>[
        ['Learners',data.totals.learners],['Active in last 15 min',data.totals.active],['Locked accounts',data.totals.locked],
        ['Session completions',data.sessions.reduce((sum,item)=>sum+item.completed,0)]
    ];
    const validSessions=value=>String(value??'').split(',').filter(s=>/^\d+$/.test(s)).map(Number).filter(i=>i>=0&&i<titles.length).sort((a,b)=>a-b);
    async function refresh(quiet=false) {
        if (!panel.isConnected || busy) return;
        const request=++sequence;
        try {
            const current=await apiData(reportUrl(filter.value,offset));
            if (!panel.isConnected || request!==sequence) return;
            report=current;
            const target=find('notify-target'); if(target && target.options.length===1) report.learners.forEach(row=>{const option=document.createElement('option');option.value=row.uid;option.textContent=row.name+' · '+row.email;target.append(option);});
            if (offset>0 && offset>=report.matching) {offset=Math.floor(Math.max(report.matching-1,0)/50)*50;return refresh(quiet);}
            find('admin-stats').innerHTML=breakouts(report).map(([label,count])=>'<div><strong>'+reportNumber.format(count)+'</strong><span>'+label+'</span></div>').join('');
            find('admin-rows').innerHTML=report.learners.length?report.learners.map((row,i)=>
                '<tr><td><strong>'+escape(row.name)+'</strong><br>'+escape(row.email)+'</td><td>'+reportDate.format(row.joined_at)+'</td><td>'+reportDate.format(row.last_seen)+'</td>'+
                '<td>'+row.completed+' / '+titles.length+' sessions · '+(row.day_count||0)+' / '+dayCurriculum.length+' days · '+(row.completed*100+(row.quiz_xp||0)+(row.day_xp||0))+' XP'+(row.completed?'<details><summary>Completed sessions</summary><ul>'+
                validSessions(row.sessions).map(index=>'<li>'+escape(titles[index])+'</li>').join('')+'</ul></details>':'')+'<details><summary>Assessments &amp; wheel</summary><ul><li>Pre: '+(row.pre_count||0)+' taken · avg '+(row.pre_avg??0)+'/25 · best '+(row.pre_best??'—')+'/25</li><li>Post: '+(row.post_count||0)+' taken · avg '+(row.post_avg??0)+'/25 · best '+(row.post_best??'—')+'/25</li><li>Wheel: '+(row.wheel_count||0)+' spins · avg '+(row.wheel_avg??0)+'/5 · best '+(row.wheel_best??'—')+'/5</li></ul></details></td>'+ 
                '<td><span class="pill">'+(row.locked?'Locked':'Active')+'</span> <button class="secondary" data-account="'+i+'">'+(row.locked?'Unlock':'Lock')+'</button></td></tr>'
            ).join(''):'<tr><td colspan="5">No learner accounts match.</td></tr>';
            find('admin-page').textContent=report.matching ? (offset+1)+'–'+Math.min(offset+50,report.matching)+' of '+report.matching : '0 results';
            find('admin-prev').disabled=offset===0;
            find('admin-next').disabled=offset+50>=report.matching;
            find('admin-sessions').innerHTML=titles.map((title,i)=>'<li>'+escape(title)+' <strong>'+perSession(report,i)+'</strong></li>').join('');
            const assessmentTotals=report.learners.reduce((totals,row)=>({pre:totals.pre+Number(row.pre_count||0),post:totals.post+Number(row.post_count||0),wheel:totals.wheel+Number(row.wheel_count||0)}),{pre:0,post:0,wheel:0});
            find('admin-assessment-summary').innerHTML='<p>Pre-assessment attempts <strong>'+assessmentTotals.pre+'</strong></p><p>Post-assessment attempts <strong>'+assessmentTotals.post+'</strong></p><p>Daily wheel spins <strong>'+assessmentTotals.wheel+'</strong></p><p class="where">Learner rows show average and best scores.</p>';
            const feedback=report.ratings;
            find('admin-feedback').innerHTML=feedback.submissions?'<p>'+feedback.submissions+' response'+(feedback.submissions===1?'':'s')+'</p><p>Content <strong>'+feedback.content+' / 5</strong></p><p>Delivery <strong>'+feedback.delivery+' / 5</strong></p>':'<p>No ratings for today yet.</p>';
            find('admin-audit').innerHTML=report.events.length?report.events.map(event=>'<li>'+escape(event.actor)+' '+(event.locked?'locked':'unlocked')+' '+escape(event.learner)+' · '+reportDate.format(event.created_at)+'</li>').join(''):'<li>No account changes.</li>';
            if (!quiet || !status.textContent) status.textContent='Updated '+reportDate.format(report.now)+'.';
        } catch(error) {if(panel.isConnected && request===sequence) status.textContent=error.message;}
    }
    panel.onclick=async event=>{
        const button=event.target.closest('[data-account]');
        if (!button || !report) return;
        const row=report.learners[Number(button.dataset.account)];
        if (!row || !confirm((row.locked?'Unlock ':'Lock ')+row.name+' in Aptitude To Algorithm?')) return;
        busy=true;++sequence;button.disabled=true;
        try {
            await apiData('/api/admin/account',postJson({uid:row.uid,locked:!row.locked}));
            status.textContent=row.name+(row.locked?' can now access the lab.':' is now locked out of the lab.');
        } catch(error) {status.textContent=error.message;}
        finally {busy=false;await refresh(true);}
    };
    filter.oninput=()=>{offset=0;++sequence;clearTimeout(delay);delay=setTimeout(()=>refresh(),250);};
    find('admin-prev').onclick=()=>{offset=Math.max(0,offset-50);refresh();};
    find('admin-next').onclick=()=>{offset+=50;refresh();};
    find('admin-refresh').onclick=()=>refresh();
    const reportStatus=find('report-status');
    const reportNames={roster:'Learner-Roster',progress:'Progress-XP',assessments:'Assessment-Health',sessions:'Session-Demand',feedback:'Feedback-Operations'};
    const reportRows=(kind)=>{
        if(!report)return [];
        if(kind==='roster') return [['Learner','Email','Status','Joined UTC','Last activity UTC'],...report.learners.map(row=>[row.name,row.email,row.locked?'Locked':'Active',row.joined_at,row.last_seen])];
        if(kind==='progress') return [['Learner','Email','Sessions completed','Days claimed','Completion %','XP'],...report.learners.map(row=>[row.name,row.email,row.completed,row.day_count||0,Math.round(row.completed/titles.length*100),row.completed*100+(row.quiz_xp||0)+(row.day_xp||0)])];
        if(kind==='assessments') return [['Learner','Pre attempts','Pre average /25','Pre best /25','Post attempts','Post average /25','Post best /25','Wheel spins','Wheel average /5','Wheel best /5'],...report.learners.map(row=>[row.name,row.pre_count||0,row.pre_avg??0,row.pre_best??'',row.post_count||0,row.post_avg??0,row.post_best??'',row.wheel_count||0,row.wheel_avg??0,row.wheel_best??''])];
        if(kind==='sessions') return [['Session','Topic','Completions'],...titles.map((title,i)=>[i+1,title,perSession(report,i)])];
        return [['Metric','Value'],['Matching learners',report.matching],['Active last 15 min',report.totals.active],['Locked accounts',report.totals.locked],['Feedback responses today',report.ratings.submissions||0],['Content rating / 5',report.ratings.content||0],['Delivery rating / 5',report.ratings.delivery||0],['Audit events',report.events.length]];
    };
    panel.querySelectorAll('[data-report]').forEach(button=>button.onclick=()=>{const kind=button.dataset.report;const rows=reportRows(kind);downloadCsv('A2A-'+reportNames[kind]+'-'+istDate(now()).date+'.csv',rows);reportStatus.textContent=reportNames[kind]+' downloaded with '+Math.max(rows.length-1,0)+' rows.';});
    const messageTemplates={
        welcome:{title:'Welcome to Aptitude To Algorithm',body:'Welcome to Aptitude To Algorithm. Start with your notes, then complete today’s learning checklist.'},
        appreciation:{title:'Great work in Aptitude To Algorithm',body:'Thank you for showing up and practising today. Your consistency is building placement-ready confidence.'},
        reminder:{title:'Your Aptitude To Algorithm reminder',body:'You have pending learning tasks. Complete your notes, two problems, daily wheel and feedback today.'},
        custom:{title:'',body:''}
    };
    const template=find('notify-template'),titleField=find('notify-title'),bodyField=find('notify-body');
    const fillTemplate=()=>{const preset=messageTemplates[template.value]||messageTemplates.custom;titleField.value=preset.title;bodyField.value=preset.body;titleField.placeholder=preset.title||'Subject / notification title';bodyField.placeholder=preset.body||'Message body';};
    template.addEventListener('change',fillTemplate);fillTemplate();
    find('send-notify').onclick=async()=>{const button=find('send-notify');button.disabled=true;try{const result=await apiData('/api/admin/notify',postJson({template:template.value,title:titleField.value,body:bodyField.value,uid:find('notify-target').value}));const emailNote=result.emailConfigured?(' '+result.emailsSent+'/'+result.sent+' email(s) sent via '+(result.emailProvider||'email provider')+'.'):' In-app only: configure JIET_EMAIL_WEBHOOK, RESEND_API_KEY, or SMTP credentials.';status.textContent=(result.template||'custom')+' message sent to '+result.sent+' learner(s).'+emailNote;titleField.value='';bodyField.value='';refreshAutomation();}catch(error){status.textContent=error.message;}finally{button.disabled=false;}};
    const explainLegacyError = msg => (msg && /page not found/i.test(msg))
        ? 'Connected backend ('+(apiOrigin||'local')+') is the legacy worker without email automation routes. Open your published AI Studio app URL or click Publish in AI Studio so Gmail SMTP (kapilnarula27july@gmail.com) triggers emails.'
        : msg;
    async function refreshAutomation() {
        const box=find('automation-summary');
        if (!box || !panel.isConnected) return;
        try {
            const info=await apiData('/api/admin/automation');
            const stats=info.todayStats||{};
            const senderLabel='Sender: '+(info.senderFrom||'Kapil Narula · Aptitude To Algorithm <kapilnarula27july@gmail.com>');
            const providerText=info.emailConfigured?('Email: '+info.emailProvider):('Email: not configured (set GMAIL_APP_PASSWORD for '+(info.senderEmail||'kapilnarula27july@gmail.com')+' or webhook/Resend)');
            const triggerText='Daily auto-trigger: '+String(info.dailyReminderHour).padStart(2,'0')+':00 IST';
            const todayText='Today ('+info.currentIstDate+'): '+(stats.total||0)+' daily notice(s), '+(stats.emails_sent||0)+' email(s) sent';
            const lastText=info.lastRun?.ranAt?(' · Last run '+reportDate.format(info.lastRun.ranAt)):'';
            box.textContent=senderLabel+' · '+providerText+' · '+triggerText+' · '+todayText+lastText;
        } catch (error) {
            box.textContent = explainLegacyError(error?.message || 'Automation status unavailable.');
        }
    }
    find('save-api-origin')?.addEventListener('click', () => {
        const raw = find('custom-api-origin').value.trim().replace(/\/+$/, '');
        const autoStatus = find('automation-status');
        try {
            if (raw) {
                const parsed = new URL(raw);
                if (parsed.protocol !== 'https:') throw new Error('Use an https:// URL.');
                apiOrigin = parsed.origin;
                write('jiet.apiOrigin', apiOrigin);
            } else {
                apiOrigin = legacyBackend;
                write('jiet.apiOrigin', '');
            }
            autoStatus.textContent = 'Backend switched to ' + apiOrigin + '. Refreshing…';
            refreshAutomation();
            refresh();
        } catch (error) {
            autoStatus.textContent = error.message || 'Enter a valid https:// backend URL.';
        }
    });
    find('trigger-daily-job').onclick=async()=>{
        const button=find('trigger-daily-job'), autoStatus=find('automation-status');
        button.disabled=true;autoStatus.textContent='Running daily reminders…';
        try {
            const res=await apiData('/api/admin/daily-trigger',postJson({}));
            autoStatus.textContent='Daily job checked '+res.learnersChecked+' learner(s): '+res.notificationsCreated+' new notice(s), '+res.emailsSent+' email(s) sent'+(res.emailFailed?(', '+res.emailFailed+' failed'):'')+'.';
            refreshAutomation();
            refreshHeader();
        } catch(error) {autoStatus.textContent=explainLegacyError(error.message);}
        finally {button.disabled=false;}
    };
    find('send-test-email').onclick=async()=>{
        const button=find('send-test-email'), autoStatus=find('automation-status');
        button.disabled=true;autoStatus.textContent='Sending test email…';
        try {
            const res=await apiData('/api/admin/test-email',postJson({}));
            autoStatus.textContent='Test email sent to '+res.to+' via '+(res.provider||'email provider')+'.';
        } catch(error) {autoStatus.textContent=explainLegacyError(error.message);}
        finally {button.disabled=false;}
    };
    refreshAutomation();
    find('learners-csv').onclick=async event=>{
        const button=event.currentTarget,query=filter.value;
        button.disabled=true;
        try {
            const rows=[['Name','Google email','First sign-in (UTC)','Last activity (UTC)','Status','Sessions completed','Days claimed','XP','Total assessments','Pre attempts','Pre average /25','Pre best /25','Post attempts','Post average /25','Post best /25','Wheel spins','Wheel average /5','Wheel best /5','Completed sessions']];
            let cursor=0,batch;
            do {
                batch=await apiData(reportUrl(query,cursor));
                rows.push(...batch.learners.map(row=>[row.name,row.email,new Date(row.joined_at).toISOString(),new Date(row.last_seen).toISOString(),
                    row.locked?'Locked':'Active',row.completed,row.day_count||0,row.completed*100+(row.quiz_xp||0)+(row.day_xp||0),row.assessments,row.pre_count||0,row.pre_avg??0,row.pre_best??'',row.post_count||0,row.post_avg??0,row.post_best??'',row.wheel_count||0,row.wheel_avg??0,row.wheel_best??'',validSessions(row.sessions).map(index=>titles[index]).join(' | ')]));
                cursor+=batch.learners.length;
            } while(batch.learners.length && cursor<batch.matching);
            downloadCsv('AptitudeToAlgorithm-learners-'+istDate(now()).date+'.csv',rows);
        } catch(error) {status.textContent=error.message;}
        finally {button.disabled=false;}
    };
    find('sessions-csv').onclick=()=>{if(report)downloadCsv('AptitudeToAlgorithm-sessions-'+istDate(now()).date+'.csv',
        [['Session','Title','Completions'],...titles.map((title,i)=>[i+1,title,perSession(report,i)])]);};
    const interval=setInterval(()=>{
        if (!panel.isConnected) {clearInterval(interval);return;}
        if (!document.hidden && !panel.contains(document.activeElement)) refresh(true);
    },10000);
    refresh();
}



let installPrompt;
const offlineKey=(uid,index)=>'jiet.offline.lesson.'+uid+'.'+index;
const offlineSnapshot=uid=>'jiet.offline.profile.'+uid;
const offlineIdentity=()=>googleUser?.uid || offlineUid;
function offlineLesson(index) {
    const uid=offlineIdentity();
    if(!uid)return null;
    try {return JSON.parse(read(offlineKey(uid,index))||'null');} catch {return null;}
}
const hasOfflineLesson=index=>Boolean(offlineLesson(index));
function syncOfflineProfile() {
    if (!profile||!googleUser||offlineMode) return;
    const uid=googleUser.uid;
    if (read('jiet.offline.active')!==uid && !read(offlineSnapshot(uid))) return;
    const snapshot={name:profile.name,photo:profile.photo,admin:false,progress:profile.progress,awards:profile.awards,student:profile.student};
    write(offlineSnapshot(uid),JSON.stringify(snapshot));
    write('jiet.offline.active',uid);
}
function saveOfflineLesson(index,payload,button) {
    const status=document.querySelector('#offline-status');
    if (!('serviceWorker' in navigator)) {status.textContent='Offline installation is unavailable in this browser.';return;}
    const uid=googleUser.uid;
    write(offlineKey(uid,index),JSON.stringify(payload));
    if (!offlineLesson(index)) {status.textContent='Your browser could not save this lesson.';return;}
    write('jiet.offline.active',uid);syncOfflineProfile();
    button.textContent='Saved offline';status.textContent='This lesson is saved on this device.';
}
function enterOffline() {
    const uid=read('jiet.offline.active');
    if (!uid) return;
    try {
        const saved=JSON.parse(read(offlineSnapshot(uid))||'null');
        if (saved?.name && Array.isArray(saved.progress)) {offlineMode=true;offlineUid=uid;profile=saved;name=saved.name;}
    } catch {}
}
function disableOffline() {
    write('jiet.offline.active','');
    write('jiet.pendingSignOut','yes');
    offlineMode=false;offlineUid='';profile=null;googleUser=null;name='';
    if(googleClientPromise)googleClientPromise.then(({auth,authSdk})=>authSdk.signOut(auth)).catch(()=>{});
}
function bindInstall() {
    const button=document.querySelector('[data-install]');
    if(!button)return;
    const isStandalone=matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
    const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isStandalone) {button.hidden=true;return;}
    if (installPrompt) {
        button.hidden=false;
        button.textContent='Install mobile app';
        button.onclick=async()=>{
            if(!installPrompt)return;
            const event=installPrompt;installPrompt=undefined;button.hidden=true;
            await event.prompt();
        };
    } else if (isIOS) {
        button.hidden=false;
        button.textContent='Install on iPhone / iPad';
        button.onclick=()=>{
            const status=document.querySelector('#google-status');
            if(status) status.textContent='In Safari, tap Share then Add to Home Screen to install the mobile app.';
        };
    } else {
        button.hidden=true;
    }
}
function initializeOffline() {
    if(!navigator.onLine)enterOffline();
    if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
    addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;bindInstall();});
    addEventListener('appinstalled',()=>{installPrompt=undefined;bindInstall();});
    addEventListener('offline',()=>{enterOffline();render();});
    addEventListener('online',async()=>{
        if (!googleHere) return;
        offlineMode=false;offlineUid='';
        try {
            const {auth,authSdk}=await googleClient();
            if(read('jiet.pendingSignOut')==='yes') {await authSdk.signOut(auth);write('jiet.pendingSignOut','');}
            await auth.authStateReady();
            await syncGoogleUser(auth.currentUser);
        } catch {render();}
    });
}

const greetingClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'numeric',hourCycle:'h23'});
function greet() {
    const hour=Number(greetingClock.format(now()));
    return hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
}
function drawProfile() {
    const student=profile.student||{}, disabled=offlineMode?' disabled':'';
    const input=(key,label,limit)=>'<label for="'+key+'">'+label+'</label><input id="'+key+'" name="'+key+'" maxlength="'+limit+'" value="'+escape(student[key]||'')+'"'+disabled+'>';
    main.innerHTML='<section class="wrap section simple">'+intro+'<h2>Learner profile</h2><div class="card profile-head">'+
        (profile.photo?'<img src="'+escape(profile.photo)+'" alt="Google profile picture" referrerpolicy="no-referrer" width="72" height="72">':'')+
        '<div><h3>'+escape(name)+'</h3><p class="where tight">'+greet()+', '+escape(name)+'.'+(profile.photo?' Picture synced from Google.':'')+'</p></div></div>'+
        '<form class="card profile-form" id="student-profile">'+input('awardName','Name on certificates and badges',80)+
        input('linkedin','LinkedIn handle or profile URL',200)+input('hackerrank','HackerRank handle or profile URL',200)+
        '<p class="where">Leave the award name blank to use your Google display name.</p><button'+disabled+'>Save profile</button><p id="profile-status" role="status">'+
        (offlineMode?'Go online to edit profile settings.':'')+'</p></form><div class="google-entry">'+googleButton()+'<p id="google-status" class="status" role="status"></p></div></section>';
    bindGoogle();
    document.querySelector('#student-profile').onsubmit=async event=>{
        event.preventDefault();
        const form=event.currentTarget,button=form.querySelector('button'),status=document.querySelector('#profile-status');
        button.disabled=true;status.textContent='Saving…';
        try {
            const data=await apiData('/api/profile',postJson(Object.fromEntries(new FormData(form))));
            profile.student=data.student;
            Object.entries(data.student).forEach(([field,value])=>{form.elements[field].value=value;});
            syncOfflineProfile();status.textContent='Profile saved.';
        } catch(error) {status.textContent=error.message;}
        finally {button.disabled=false;}
    };
}
const quizTitles={daily:'Daily MCQ wheel',pre:'Pre-assessment',post:'Post-assessment'};
function drawQuiz(kind,index) {
    const daily=kind==='daily';
    const detail=daily?'Spin to reveal five questions. Earn 20 XP per correct answer.':
        kind==='pre'?'Answer 25 unique questions to see what to focus on before studying.':'Answer 25 unique questions to check what you learned. Earn 10 XP per correct answer.';
    main.innerHTML='<section class="wrap section simple">'+intro+'<h2>'+quizTitles[kind]+(daily?'':' · Session '+(index+1))+'</h2><p class="lede">'+detail+
        '</p><p><a href="'+(daily?'#path':'#lesson/'+(index+1))+'">Back to '+(daily?'sessions':'session')+'</a></p>'+
        '<div id="quiz-panel" class="card" aria-live="polite">'+(offlineMode?'Go online to take scored assessments.':'Loading questions…')+'</div></section>';
    const panel=document.querySelector('#quiz-panel');
    if (offlineMode) return;
    const path='/api/quiz?kind='+kind+(daily?'':'&session='+index);
    apiData(path).then(data=>{if (panel.isConnected) renderQuiz(panel,kind,path,data);})
        .catch(error=>{if(panel.isConnected)panel.textContent=error.message;});
}
function renderQuiz(panel,kind,path,data) {
    const daily=kind==='daily', key='jiet.quiz.'+googleUser.uid+'.'+kind+'.'+data.scope;
    let answers=[];
    try {answers=JSON.parse(read(key)||'[]');} catch {}
    if (!Array.isArray(answers)||answers.length>data.questions.length||answers.some(a=>!Number.isInteger(a)||a<0||a>3)) answers=[];
    if (data.result) {
        const result=data.result;
        if (data.awards&&profile) {profile.awards=data.awards;syncOfflineProfile();}
        panel.innerHTML='<h3>'+result.score+' / '+data.questions.length+' correct</h3><p>'+result.xp+' XP earned</p>'+
            (daily&&result.score>=4?'<p class="pill">This result counts toward your Daily Wheel badges.</p>':'')+
            data.questions.map((q,i)=>{
                const review=result.review[i];
                return '<section class="quiz-review"><h3>'+escape(q.prompt)+'</h3><p>Your answer <strong>'+escape(q.options[result.answers[i]])+
                    '</strong> · Correct answer <strong>'+escape(q.options[review.correct])+'</strong></p><p>'+escape(review.why)+'</p></section>';
            }).join('')+'<a class="button secondary" href="#rewards">View rewards</a>';
        return;
    }
    function choices(q,i) {
        return '<fieldset class="quiz-item"><legend>'+escape(q.prompt)+'</legend>'+q.options.map((option,j)=>
            '<label><input type="radio" name="q'+i+'" value="'+j+'" required'+(answers[i]===j?' checked':'')+'> '+escape(option)+'</label>').join('')+'</fieldset>';
    }
    async function submit(button,status) {
        button.disabled=true;status.textContent='Scoring…';
        try {const result=await apiData(path,postJson({scope:data.scope,answers}));if(panel.isConnected)renderQuiz(panel,kind,path,result);}
        catch(error) {if(panel.isConnected){status.textContent=error.message;button.disabled=false;}}
    }
    if (!daily) {
        panel.innerHTML='<form>'+data.questions.map(choices).join('')+'<button>Submit assessment</button><p role="status"></p></form>';
        const form=panel.firstElementChild;
        form.onsubmit=event=>{
            event.preventDefault();
            const values=new FormData(form);
            answers=data.questions.map((_,i)=>Number(values.get('q'+i)));write(key,JSON.stringify(answers));
            submit(form.querySelector('button'),form.querySelector('[role=status]'));
        };
        return;
    }
    panel.innerHTML='<div class="wheel-wrap" aria-hidden="true"><div class="wheel-pointer"></div><div class="daily-wheel">'+
        [1,2,3,4,5].map((n,i)=>'<span style="--turn:'+(i*72+36)+'deg">'+n+'</span>').join('')+
        '</div></div><p id="wheel-progress"></p><div id="wheel-stage"></div><p id="wheel-status" role="status"></p>';
    const stage=panel.querySelector('#wheel-stage'),status=panel.querySelector('#wheel-status'),label=panel.querySelector('#wheel-progress');
    const disk=panel.querySelector('.daily-wheel');
    let rotation=0;
    function next() {
        const i=answers.length;
        label.textContent=i+' of 5 answered';
        if (i===5) {
            stage.innerHTML='<button>Submit five answers</button>';
            stage.firstElementChild.onclick=event=>submit(event.currentTarget,status);
            return;
        }
        stage.innerHTML='<button>Spin for question '+(i+1)+'</button>';
        stage.firstElementChild.onclick=event=>{
            event.currentTarget.disabled=true;
            rotation=rotation-(rotation%360)+1080+(360-(i*72+36));
            disk.style.transform='rotate('+rotation+'deg)';
            setTimeout(()=>{
                if(!panel.isConnected)return;
                stage.innerHTML='<form>'+choices(data.questions[i],i)+'<button>Save answer</button></form>';
                const form=stage.firstElementChild;
                form.onsubmit=event=>{
                    event.preventDefault();
                    answers.push(Number(new FormData(form).get('q'+i)));write(key,JSON.stringify(answers));next();
                    stage.querySelector('button')?.focus();
                };
                form.querySelector('input')?.focus();
            },matchMedia('(prefers-reduced-motion: reduce)').matches?0:560);
        };
    }
    next();
}
const judgeCases = [
    'Empty input, adjacent meetings, and a long meeting that blocks shorter meetings.',
    'One symbol, equal frequencies, and a merge total requiring a wide integer.',
    'Disconnected graphs, parallel edges, tied weights, and cycles.',
    'Zero capacity, exact fit, and fractional value rounded to two decimals.',
    'Unreachable vertices, zero-cost edges, and duplicate edges.',
    'Repeated deadlines, deadlines larger than n, and zero reward.',
    'Adjacent talks, ties in end times, and no proposals.',
    'Competing tasks with the same deadline and high-profit late tasks.',
    'Zero capacity, fractional loading, and equal value density.',
    'Zero amount, an unreachable amount, and denominations where greedy fails.',
    'Empty input, nested intervals, duplicate intervals, and touching endpoints.',
    'An empty stack, zero-height crates, and stacks already equal.'
];
const whyMethod = [
    'Finishing first gives every remaining talk at least as much room as any later first choice.',
    'The two lightest weights can be siblings at the deepest level of an optimal Huffman tree.',
    'A cheapest crossing edge can safely join two separate components.',
    'Because cargo is divisible, swapping equal weights for higher-value cargo improves the result.',
    'Nonnegative edges ensure no later path can improve the nearest distance you have settled.',
    'Schedule high rewards in the latest available slot to preserve earlier slots for tighter deadlines.',
    'Finishing a talk early preserves every option available after a later finish.',
    'Booking flexible work as late as possible protects earlier slots.',
    'A higher-value kilogram can replace a lower-value one without changing the load.',
    'Largest-note-first can fail. Dynamic programming compares all possible final notes for each exact amount.',
    'Sorting puts potential overlaps next to each other, so a single scan can track the furthest end.',
    'A tallest stack must lose height before all three can have the same total.'
];
function interviewCards(index) {
    return card(index===9||index===10?'Why this approach?':'Why greedy?',paragraph(whyMethod[index])+
        '<p><strong>Why DSA?</strong> Choose a structure that keeps the information you need and an algorithm that uses it without repeating work.</p>'+
        '<p><strong>Relevance to placements</strong> State your rule, explain why it works, test an edge case, then give time and space complexity.</p>')+
        card('HackerRank-style submission','<p>Read from standard input and print only the result in the format shown. If the test provides a starter function, keep its signature and adapt the logic to it.</p><p><strong>Hidden-case practice</strong></p>'+paragraph(judgeCases[index]));
}
function practiceCaseList(cases) {
    if (!cases.length) return '<p>Open this session online to load its practice cases. Save the lesson again to keep them offline.</p>';
    return '<p>Try these edge cases in your editor before you submit to a judge.</p>'+
        cases.map(([title,input,expected,why],i)=>'<details class="practice-case"><summary>'+escape(title)+'</summary>'+
            '<p>'+escape(why)+'</p><div class="practice-io"><div><strong>Input</strong><pre>'+escape(input)+'</pre></div>'+
            '<div><strong>Expected output</strong><pre>'+escape(expected)+'</pre></div></div>'+
            '<button type="button" class="secondary" data-case-input="'+i+'">Load input in editor</button></details>').join('')+
        '<p class="status where" id="loaded-case" role="status"></p>';
}

function drawPortalClosed() {
    const time=now(), hour=istHourNow();
    const closedMsg=profileError && /8:00 AM to 8:00 PM IST/i.test(profileError)
        ? profileError
        : 'Aptitude To Algorithm operates daily from 8:00 AM to 8:00 PM IST only.';
    main.innerHTML='<section class="wrap section simple"><div class="card portal-closed-card">'+
        '<p class="eyebrow">Portal Operating Hours · 8:00 AM – 8:00 PM IST</p>'+
        '<h2>Studio is currently closed</h2>'+
        '<p class="lede">'+escape(closedMsg)+'</p>'+
        '<div class="reward-summary card portal-hours-grid">'+
            '<div><strong>'+escape(clock.format(time))+' IST</strong><span>Current India Standard Time</span></div>'+
            '<div><strong>8:00 AM – 8:00 PM</strong><span>Daily live IST portal hours</span></div>'+
            '<div><strong>1 Day / IST Day</strong><span>Sequential daily XP &amp; badge rule</span></div>'+
        '</div>'+
        '<p class="where">'+(hour<8?'Opening this morning at 8:00 AM IST.':'Closed for tonight — returns tomorrow at 8:00 AM IST.')+'</p>'+
        '<div class="google-entry">'+googleButton()+'<p id="google-status" class="status" role="status">'+escape(profileError||(authenticating?'Checking your Google account…':'Authorized administrator sign-in remains active outside learner hours.'))+'</p></div>'+
    '</div></section>';
    bindGoogle();
}
function showGoogleGate(title) {
    main.innerHTML='<section class="wrap section simple">'+intro+'<h2>'+title+'</h2><p>'+escape(profileError || (authenticating?'Checking your Google account…':'Use your Google account to continue.'))+'</p>'+
        '<div class="google-entry">'+googleButton()+'<p id="google-status" class="status" role="status"></p></div></section>';
    bindGoogle();
}

function setDrawerOpen(open) {
    const drawer = document.querySelector('#mobile-drawer');
    const backdrop = document.querySelector('#mobile-drawer-backdrop');
    const toggle = document.querySelector('#mobile-nav-toggle');
    if (!drawer || !backdrop) return;
    drawer.hidden = !open;
    backdrop.hidden = !open;
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function syncDeviceChrome(navRoute) {
    const signed = Boolean(profile && googleUser);
    document.querySelectorAll('#mobile-tabbar a[data-tab-route]').forEach(a => {
        if (a.dataset.tabRoute === navRoute) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    const drawerLinks = document.querySelector('#mobile-drawer-links');
    if (drawerLinks) {
        const links = [...document.querySelectorAll('#primary-nav a')].filter(a => !a.hidden);
        drawerLinks.innerHTML = links.map(a =>
            '<a href="' + escape(a.getAttribute('href')) + '"' + (a.hash === navRoute ? ' aria-current="page"' : '') + '>' + escape(a.textContent) + '</a>'
        ).join('') + '<a href="#notifications"' + (navRoute === '#notifications' ? ' aria-current="page"' : '') + '>Inbox</a>';
        drawerLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDrawerOpen(false)));
    }
    const drawerLogout = document.querySelector('#drawer-logout-btn');
    if (drawerLogout) {
        drawerLogout.hidden = !signed;
        drawerLogout.onclick = () => { setDrawerOpen(false); useGoogle(drawerLogout); };
    }
    const modeLabel = deviceMode === 'mobile' ? 'Mobile Mode' : deviceMode === 'laptop' ? 'Laptop Mode' : 'Device & QR';
    const openGateBtn = document.querySelector('#open-device-gate');
    const drawerDeviceBtn = document.querySelector('#drawer-device-btn');
    const footerDeviceBtn = document.querySelector('#footer-device-btn');
    [openGateBtn, drawerDeviceBtn, footerDeviceBtn].forEach(btn => {
        if (!btn) return;
        if (btn === openGateBtn) btn.textContent = 'QR · ' + modeLabel;
        else if (btn === drawerDeviceBtn) btn.textContent = 'Switch Mobile / Laptop · QR (' + modeLabel + ')';
        else btn.textContent = modeLabel + ' · Switch / Scan QR';
        btn.onclick = () => {
            setDrawerOpen(false);
            forceDeviceGate = true;
            render();
        };
    });
}

(function bindMobileDrawerEvents() {
    document.querySelector('#mobile-nav-toggle')?.addEventListener('click', () => {
        const drawer = document.querySelector('#mobile-drawer');
        setDrawerOpen(Boolean(drawer?.hidden));
    });
    document.querySelector('#mobile-tab-more')?.addEventListener('click', () => {
        const drawer = document.querySelector('#mobile-drawer');
        setDrawerOpen(Boolean(drawer?.hidden));
    });
    document.querySelector('#mobile-drawer-close')?.addEventListener('click', () => setDrawerOpen(false));
    document.querySelector('#mobile-drawer-backdrop')?.addEventListener('click', () => setDrawerOpen(false));
})();

function drawOnboardingGate() {
    document.body.classList.add('is-onboarding');
    setDrawerOpen(false);
    const qrUrl = mobileScanUrl();
    const step = !deviceMode ? 1 : 2;
    const isAuthed = Boolean(profile || offlineMode);
    const portalOpen = isPortalOpen();
    const modeTitle = deviceMode === 'mobile' ? 'Mobile Touch Workspace' : 'Laptop / Desktop Workspace';
    main.innerHTML =
        '<section class="gate-section"><div class="gate-shell">' +
            '<div class="gate-brand-bar">' +
                '<div class="brand"><img class="mark-logo" src="assets/icon-192.png" width="40" height="40" alt="Aptitude To Algorithm logo"><span class="brand-copy">Aptitude To Algorithm<small>Powered by Kapil</small></span></div>' +
                '<span class="gate-step-label">Step ' + step + ' of 2 · ' + (step === 1 ? 'Scan QR & Select Device' : 'Log In to Launch') + '</span>' +
            '</div>' +
            '<div class="gate-grid">' +
                '<article class="gate-qr-card">' +
                    '<p class="eyebrow">Mobile Instant Access</p>' +
                    '<h2>Scan QR from your mobile</h2>' +
                    '<p class="where">Point your phone camera at this QR code to open the mobile touch-optimized studio directly.</p>' +
                    '<div class="qr-frame">' + (() => { try { return renderQrSvg(qrUrl, {label: 'Scan to open Aptitude To Algorithm Mobile interface'}); } catch { return ''; } })() + '</div>' +
                    '<div class="qr-url-box" id="gate-qr-url">' + escape(qrUrl) + '</div>' +
                    '<button type="button" class="secondary" id="gate-copy-qr">Copy Mobile Scan Link</button>' +
                '</article>' +
                '<article class="gate-auth-card">' +
                    (step === 1
                        ? '<p class="eyebrow">Step 1 · Device Setup</p>' +
                          '<h1 class="gate-headline">Are you on <em>Mobile</em> or <em>Laptop?</em></h1>' +
                          '<p class="lede">Where aptitude, communication, cyber defense &amp; AI/data science meet algorithmic mastery. Pick your screen so navigation and interactive coding fit without friction.</p>' +
                          '<div class="device-choices">' +
                              '<button type="button" class="device-choice-card" data-pick-device="mobile">' +
                                  '<span class="device-choice-kicker">TOUCH FIRST</span>' +
                                  '<strong>I’m on Mobile</strong>' +
                                  '<span>Bottom thumb bar, single-column studios, full-width code runners &amp; 44px+ tap buttons.</span>' +
                              '</button>' +
                              '<button type="button" class="device-choice-card" data-pick-device="laptop">' +
                                  '<span class="device-choice-kicker">FULL WORKSPACE</span>' +
                                  '<strong>I’m on Laptop</strong>' +
                                  '<span>Left navigation rail, side-by-side code editors, dry-run traces &amp; multi-column test grids.</span>' +
                              '</button>' +
                          '</div>' +
                          '<p class="where">You can switch between Mobile and Laptop views anytime from the studio menu.</p>'
                        : '<p class="eyebrow">Step 2 · Log In &amp; Load App</p>' +
                          '<h1 class="gate-headline">Where aptitude, communication, cyber defense &amp; AI/data science meet <em>algorithmic mastery.</em></h1>' +
                          '<div class="gate-meta-strip">' +
                              '<strong>Interface configured: ' + escape(modeTitle) + '</strong>' +
                              '<button type="button" class="secondary" id="gate-change-device">Change Mobile / Laptop</button>' +
                          '</div>' +
                          (!portalOpen && !profile?.admin
                              ? '<p class="where">Daily portal hours run 8:00 AM to 8:00 PM IST. Authorized administrators may sign in anytime below.</p>'
                              : '<p class="lede">' + (isAuthed ? 'Signed in as ' + escape(name || 'Learner') + '. Launch the full workspace whenever you are ready.' : 'Log in with Google to sync your 30-Day XP, Daily Badges, and cloud compilers—or enter in Open Study Preview.') + '</p>') +
                          '<div class="gate-actions">' +
                              (isAuthed
                                  ? '<button type="button" id="gate-launch-authed">Load Whole App (' + (deviceMode === 'mobile' ? 'Mobile' : 'Laptop') + ')</button>'
                                  : '<button type="button" id="gate-google-login">Log in with Google &amp; Load App</button>' +
                                    '<button type="button" class="secondary" id="gate-guest-continue">Continue in Open Study Mode (No Sign-In)</button>') +
                          '</div>' +
                          '<p id="google-status" class="status" role="status">' + escape(profileError || (authenticating ? 'Checking your Google account…' : '')) + '</p>'
                    ) +
                '</article>' +
            '</div>' +
        '</div></section>';

    document.querySelector('#gate-copy-qr')?.addEventListener('click', async e => {
        const btn = e.currentTarget;
        try {
            await navigator.clipboard.writeText(qrUrl);
            btn.textContent = 'Copied Mobile Link';
            setTimeout(() => { btn.textContent = 'Copy Mobile Scan Link'; }, 1600);
        } catch {
            btn.textContent = 'Copy link from box above';
        }
    });
    main.querySelectorAll('[data-pick-device]').forEach(btn => {
        btn.addEventListener('click', () => {
            applyDeviceMode(btn.dataset.pickDevice);
            forceDeviceGate = true;
            render();
        });
    });
    document.querySelector('#gate-change-device')?.addEventListener('click', () => {
        deviceMode = '';
        write(DEVICE_KEY, '');
        forceDeviceGate = true;
        render();
    });
    document.querySelector('#gate-google-login')?.addEventListener('click', event => useGoogle(event.currentTarget));
    document.querySelector('#gate-guest-continue')?.addEventListener('click', () => {
        guestUnlocked = true;
        write(GATE_KEY, 'yes');
        forceDeviceGate = false;
        render();
    });
    document.querySelector('#gate-launch-authed')?.addEventListener('click', () => {
        guestUnlocked = true;
        write(GATE_KEY, 'yes');
        forceDeviceGate = false;
        render();
    });
}
function renderCodingTooSimple({main, intro, escape, read, write, runJavaScriptCases, renderTestResultGrid}) {
    const episodes = [
        {
            id: 'f01',
            tabLabel: 'Foundation 01 · Vote Eligibility',
            eyebrow: 'Coding Too Simple With Kapil · Foundation 01',
            title: 'Eligibility to Vote in India',
            lede: 'Before loops and greedy sorting, master multi-condition Boolean logic. Combine lower age cutoff, upper sanity check, and Indian citizenship verification cleanly.',
            analogyEyebrow: '1. Forget the code · Understand the polling booth',
            analogySub: 'Min age 18 · Max bound 125 · Citizen check',
            analogyDesc: 'Picture an Election Commission officer at a Jaipur polling booth. Every voter must satisfy three checks in sequence: realistic age (>0 and <=125), minimum voting age (>=18), and Indian citizenship (YES).',
            fiveWords: [
                {num: '01', word: 'READ', detail: 'Read integer age and citizenship string.', stepHint: 0},
                {num: '02', word: 'LOWER', detail: 'Verify applicant has reached 18 (age >= 18).', stepHint: 1},
                {num: '03', word: 'UPPER', detail: 'Reject invalid negative or >125 ages cleanly.', stepHint: 1},
                {num: '04', word: 'CITIZEN', detail: 'Match citizenship flag ignoring letter case.', stepHint: 2},
                {num: '05', word: 'PRINT', detail: 'Output ELIGIBLE if all conditions pass, else NOT ELIGIBLE.', stepHint: 3}
            ],
            dryRunTitle: 'Become the polling officer (Verify 4 applicants step-by-step)',
            metric1Label: 'Last decision',
            metric2Label: 'Applicant check',
            items: [
                {id: 'P1', start: 0, end: 9, rangeLabel: '18 YES', barLabel: 'Age 18 · Indian'},
                {id: 'P2', start: 0, end: 5, rangeLabel: '17 YES', barLabel: 'Age 17 · Under 18'},
                {id: 'P3', start: 0, end: 8, rangeLabel: '24 NO', barLabel: 'Age 24 · Non-citizen'},
                {id: 'P4', start: 0, end: 10, rangeLabel: '35 yes', barLabel: 'Age 35 · lowercase yes'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: 'Ready', metric2: 'Rule: 18..125 & YES', endNumeric: 5, wordIndex: 0, statuses: ['Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Condition checklist: age >= 18 AND age <= 125 AND citizen.equalsIgnoreCase("YES"). Step Next to inspect each applicant.'},
                {idx: 0, metric1: 'ELIGIBLE', metric2: '18>=18 & YES', endNumeric: 9, wordIndex: 1, statuses: ['✓ ELIGIBLE', 'Waiting', 'Waiting', 'Waiting'], note: 'P1 (18, YES): 18 >= 18 (exact boundary passes!), 18 <= 125, and YES matches. Result: ELIGIBLE.'},
                {idx: 1, metric1: 'NOT ELIGIBLE', metric2: '17 < 18 cutoff', endNumeric: 5, wordIndex: 2, statuses: ['✓ ELIGIBLE', '× Minor (17)', 'Waiting', 'Waiting'], note: 'P2 (17, YES): Even though Indian citizen is YES, age 17 fails age >= 18. Result: NOT ELIGIBLE.'},
                {idx: 2, metric1: 'NOT ELIGIBLE', metric2: 'citizen == NO', endNumeric: 8, wordIndex: 3, statuses: ['✓ ELIGIBLE', '× Minor (17)', '× Non-citizen', 'Waiting'], note: 'P3 (24, NO): Age 24 passes bounds, but citizenship is NO. Result: NOT ELIGIBLE.'},
                {idx: 3, metric1: 'ELIGIBLE', metric2: 'equalsIgnoreCase', endNumeric: 10, wordIndex: 4, statuses: ['✓ ELIGIBLE', '× Minor (17)', '× Non-citizen', '✓ ELIGIBLE'], note: 'P4 (35, yes): Case-insensitive check accepts "yes" as Indian citizen. Result: ELIGIBLE.'}
            ],
            coreTitle: 'Core Eligibility Gate',
            coreCaption: 'Core Intelligence (3-part Boolean guard)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'BufferedReader Competitive Java',
            complexity: 'Complexity: O(1) time · O(1) space',
            defaultDictIdx: 4,
            syntaxRows: [
                {syntax: 'int age = sc.nextInt();', human: 'Read integer applicant age', coreMatch: 'age'},
                {syntax: 'String citizen = sc.next().trim();', human: 'Read YES or NO citizenship token', coreMatch: 'citizen'},
                {syntax: 'age >= 18', human: 'Reached Indian minimum voting age', coreMatch: 'age >= 18'},
                {syntax: 'age <= 125', human: 'Guard against unrealistic age values', coreMatch: 'age <= 125'},
                {syntax: 'citizen.equalsIgnoreCase("YES")', human: 'Accept YES, yes, or Yes safely', coreMatch: 'equalsIgnoreCase'},
                {syntax: '? "ELIGIBLE" : "NOT ELIGIBLE"', human: 'Print final voting eligibility status', coreMatch: 'ELIGIBLE'}
            ],
            coreJavaLines: [
                'boolean isEligible = age >= 18',
                '    && age <= 125',
                '    && citizen.equalsIgnoreCase("YES");',
                'System.out.println(isEligible ? "ELIGIBLE" : "NOT ELIGIBLE");'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        int age = sc.nextInt();',
                '        String citizen = sc.next().trim();',
                '        boolean isEligible = age >= 18 && age <= 125 && citizen.equalsIgnoreCase("YES");',
                '        System.out.println(isEligible ? "ELIGIBLE" : "NOT ELIGIBLE");',
                '    }',
                '}'
            ],
            productionJavaLines: [
                'import java.io.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) throws IOException {',
                '        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
                '        String[] parts = br.readLine().trim().split("\\\\s+");',
                '        int age = Integer.parseInt(parts[0]);',
                '        String citizen = parts[1].trim();',
                '        boolean ok = age >= 18 && age <= 125 && citizen.equalsIgnoreCase("YES");',
                '        System.out.println(ok ? "ELIGIBLE" : "NOT ELIGIBLE");',
                '    }',
                '}'
            ],
            accuracyChecklist: [
                'I used >= 18 instead of > 18 so 18-year-olds can vote.',
                'I rejected negative ages and unrealistic ages (> 125).',
                'I trimmed whitespace around the citizenship token.',
                'I compared strings using equalsIgnoreCase("YES") rather than ==.',
                'I joined all conditions with logical AND (&&), not OR (||).',
                'I printed exact uppercase strings ELIGIBLE / NOT ELIGIBLE.',
                'I tested both boundary 17 and boundary 18.'
            ],
            testScenarios: [
                {scenario: 'Exact 18th birthday with YES', expectedText: 'ELIGIBLE', label: 'Age 18 + Indian citizen (YES)', input: '18 YES', expected: 'ELIGIBLE'},
                {scenario: 'Just underage (17 + YES)', expectedText: 'NOT ELIGIBLE', label: 'Age 17 + Indian citizen', input: '17 YES', expected: 'NOT ELIGIBLE'},
                {scenario: 'Adult foreign citizen (24 + NO)', expectedText: 'NOT ELIGIBLE', label: 'Age 24 + non-citizen (NO)', input: '24 NO', expected: 'NOT ELIGIBLE'},
                {scenario: 'Lowercase citizen flag (yes)', expectedText: 'ELIGIBLE', label: 'Age 35 + lowercase yes', input: '35 yes', expected: 'ELIGIBLE'},
                {scenario: 'Senior citizen (82 + YES)', expectedText: 'ELIGIBLE', label: 'Senior voter age 82 + YES', input: '82 YES', expected: 'ELIGIBLE'},
                {scenario: 'Negative invalid age (-5)', expectedText: 'NOT ELIGIBLE', label: 'Negative age guard (-5 YES)', input: '-5 YES', expected: 'NOT ELIGIBLE'},
                {scenario: 'Unrealistic age > 125 (140)', expectedText: 'NOT ELIGIBLE', label: 'Unrealistic age guard (140 YES)', input: '140 YES', expected: 'NOT ELIGIBLE'}
            ],
            reconstructHint: 'Input format: "<age> <YES|NO>". Return "ELIGIBLE" if 18 <= age <= 125 and citizenship is "YES" (case-insensitive), otherwise "NOT ELIGIBLE".',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Vote Eligibility: READ · LOWER (>=18) · UPPER (<=125) · CITIZEN (YES) · PRINT\n  const [ageRaw, citizen = ""] = input.trim().split(/\\s+/);\n  const age = Number(ageRaw);\n  // Return "ELIGIBLE" or "NOT ELIGIBLE":\n  return "NOT ELIGIBLE";\n}'
        },
        {
            id: 'f02',
            tabLabel: 'Foundation 02 · Valid IP Address',
            eyebrow: 'Coding Too Simple With Kapil · Foundation 02',
            title: 'Valid IPv4 Address Validator',
            lede: 'Never trust simple regex alone when learning string parsing. Split carefully with -1, guard leading zeros, check ASCII digits, and bound each octet between 0 and 255.',
            analogyEyebrow: '1. Forget the code · Understand the 4 house numbers',
            analogySub: '4 parts · Digits only · No leading zero · 0–255',
            analogyDesc: 'An IPv4 address is like a 4-part digital street address separated by dots. Every part must be clean digits (no "01", no signs, no empty ends like "10.0.0.") and sit between 0 and 255.',
            fiveWords: [
                {num: '01', word: 'SPLIT', detail: 'Split by "\\\\." with limit -1 to catch trailing dots.', stepHint: 0},
                {num: '02', word: 'COUNT', detail: 'Ensure exactly 4 segments exist (parts.length == 4).', stepHint: 1},
                {num: '03', word: 'DIGITS', detail: 'Reject empty parts, signs, letters, or leading zeros.', stepHint: 2},
                {num: '04', word: 'RANGE', detail: 'Parse number and verify 0 <= val && val <= 255.', stepHint: 3},
                {num: '05', word: 'PRINT', detail: 'Print VALID only when all 4 segments succeed.', stepHint: 4}
            ],
            dryRunTitle: 'Become the network router (Inspect each octet token)',
            metric1Label: 'Verdict',
            metric2Label: 'Inspecting segment',
            items: [
                {id: 'O1', start: 0, end: 8, rangeLabel: '192', barLabel: '192 (0..255)'},
                {id: 'O2', start: 0, end: 7, rangeLabel: '168', barLabel: '168 (0..255)'},
                {id: 'O3', start: 0, end: 4, rangeLabel: '01', barLabel: '01 -> leading 0'},
                {id: 'O4', start: 0, end: 10, rangeLabel: '256', barLabel: '256 (> 255)'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: 'Ready', metric2: 'split("\\\\.", -1)', endNumeric: null, wordIndex: 0, statuses: ['Check digits', 'Check digits', 'Check leading 0', 'Check <= 255'], note: 'Before inspecting numbers, split with -1 so "1.2.3.4." becomes 5 parts instead of silently dropping empty ends.'},
                {idx: 0, metric1: 'OK so far', metric2: 'Octet "192"', endNumeric: 8, wordIndex: 3, statuses: ['✓ 192 valid', 'Pending', 'Pending', 'Pending'], note: 'Segment "192": length 3, starts with 1 (no leading zero), numeric 192 <= 255. Safe!'},
                {idx: 1, metric1: 'OK so far', metric2: 'Octet "168"', endNumeric: 7, wordIndex: 3, statuses: ['✓ 192 valid', '✓ 168 valid', 'Pending', 'Pending'], note: 'Segment "168": all digits, numeric 168 in [0, 255]. Safe!'},
                {idx: 2, metric1: 'INVALID', metric2: 'Octet "01"', endNumeric: 4, wordIndex: 2, statuses: ['✓ 192 valid', '✓ 168 valid', '× Leading zero!', 'Pending'], note: 'Trap! "01" has length > 1 and starts with \'0\'. IPv4 forbids leading zeros ("0" alone is OK; "01" or "00" is INVALID).'},
                {idx: 3, metric1: 'INVALID', metric2: 'Octet "256"', endNumeric: 10, wordIndex: 4, statuses: ['✓ 192 valid', '✓ 168 valid', '× Leading zero!', '× > 255 limit'], note: 'And "256" overflows 8-bit unsigned limit 255. Fails range check -> INVALID.'}
            ],
            coreTitle: 'Core Octet Validator',
            coreCaption: 'Core Intelligence (Leading-zero & 0..255 guard)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'BufferedReader Competitive Java',
            complexity: 'Complexity: O(L) time · O(1) extra space',
            defaultDictIdx: 3,
            syntaxRows: [
                {syntax: 'ip.split("\\\\.", -1)', human: 'Split on dot & keep empty trailing parts', coreMatch: 'split("\\\\.", -1)'},
                {syntax: 'parts.length != 4', human: 'IPv4 must have exact 4 octets', coreMatch: 'parts.length != 4'},
                {syntax: 'p.length() > 1 && p.charAt(0) == \'0\'', human: 'Reject leading zeros like 01 or 00', coreMatch: "p.charAt(0) == '0'"},
                {syntax: 'Character.isDigit(ch)', human: 'Block signs (+ / -) and letters', coreMatch: 'Character.isDigit'},
                {syntax: 'Integer.parseInt(p)', human: 'Convert clean digit token to int', coreMatch: 'parseInt'},
                {syntax: 'val < 0 || val > 255', human: 'Enforce 8-bit unsigned byte limit', coreMatch: 'val > 255'}
            ],
            coreJavaLines: [
                'String[] parts = ip.split("\\\\.", -1);',
                'if (parts.length != 4) return false;',
                'for (String p : parts) {',
                '    if (p.isEmpty() || p.length() > 3) return false;',
                '    if (p.length() > 1 && p.charAt(0) == \'0\') return false;',
                '    for (char ch : p.toCharArray()) if (!Character.isDigit(ch)) return false;',
                '    int val = Integer.parseInt(p);',
                '    if (val < 0 || val > 255) return false;',
                '}',
                'return true;'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    static boolean isValidIP(String ip) {',
                '        String[] parts = ip.split("\\\\.", -1);',
                '        if (parts.length != 4) return false;',
                '        for (String p : parts) {',
                '            if (p.isEmpty() || p.length() > 3) return false;',
                '            if (p.length() > 1 && p.charAt(0) == \'0\') return false;',
                '            for (char ch : p.toCharArray()) if (!Character.isDigit(ch)) return false;',
                '            int val = Integer.parseInt(p);',
                '            if (val < 0 || val > 255) return false;',
                '        }',
                '        return true;',
                '    }',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        String ip = sc.hasNext() ? sc.next().trim() : "";',
                '        System.out.println(isValidIP(ip) ? "VALID" : "INVALID");',
                '    }',
                '}'
            ],
            productionJavaLines: [
                'import java.io.*;',
                '',
                'public class Solution {',
                '    static boolean isValidIP(String ip) {',
                '        String[] parts = ip.split("\\\\.", -1);',
                '        if (parts.length != 4) return false;',
                '        for (String p : parts) {',
                '            if (p.isEmpty() || p.length() > 3) return false;',
                '            if (p.length() > 1 && p.charAt(0) == \'0\') return false;',
                '            for (int i = 0; i < p.length(); i++) {',
                '                if (!Character.isDigit(p.charAt(i))) return false;',
                '            }',
                '            if (Integer.parseInt(p) > 255) return false;',
                '        }',
                '        return true;',
                '    }',
                '    public static void main(String[] args) throws IOException {',
                '        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
                '        String line = br.readLine();',
                '        String ip = line == null ? "" : line.trim();',
                '        System.out.println(isValidIP(ip) ? "VALID" : "INVALID");',
                '    }',
                '}'
            ],
            accuracyChecklist: [
                'I escaped the dot in Java split("\\\\.", -1) instead of split(".").',
                'I passed -1 as second argument to keep trailing empty tokens.',
                'I checked parts.length == 4 before inspecting octets.',
                'I blocked leading zeros while still allowing single digit "0".',
                'I checked every character is a digit so "-1" or "+5" fails.',
                'I guarded p.length() <= 3 so huge digit strings never overflow int.',
                'I verified upper limit val <= 255 cleanly.'
            ],
            testScenarios: [
                {scenario: 'Standard private IPv4', expectedText: 'VALID', label: 'Private LAN (192.168.1.1)', input: '192.168.1.1', expected: 'VALID'},
                {scenario: 'All zeros default route', expectedText: 'VALID', label: 'Lower boundary (0.0.0.0)', input: '0.0.0.0', expected: 'VALID'},
                {scenario: 'All 255 broadcast mask', expectedText: 'VALID', label: 'Upper boundary (255.255.255.255)', input: '255.255.255.255', expected: 'VALID'},
                {scenario: 'Octet exceeds 255', expectedText: 'INVALID', label: 'Out of range (192.168.256.1)', input: '192.168.256.1', expected: 'INVALID'},
                {scenario: 'Leading zero trap (01)', expectedText: 'INVALID', label: 'Leading zero octet (192.168.01.1)', input: '192.168.01.1', expected: 'INVALID'},
                {scenario: 'Trailing dot / empty segment', expectedText: 'INVALID', label: 'Trailing dot (10.0.0.)', input: '10.0.0.', expected: 'INVALID'},
                {scenario: 'Negative / non-digit token', expectedText: 'INVALID', label: 'Negative octet (10.-1.0.5)', input: '10.-1.0.5', expected: 'INVALID'}
            ],
            reconstructHint: 'Input format: one string token representing a candidate IPv4 address. Print "VALID" if valid IPv4 (no leading zeros, 4 octets in 0..255), otherwise "INVALID".',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Valid IPv4: SPLIT (keep trailing) · COUNT (4) · DIGITS (no leading 0) · RANGE (0..255) · PRINT\n  const ip = input.trim();\n  const parts = ip.split(".");\n  // Validate length, digits-only, no leading zero, and 0..255 range:\n  return "INVALID";\n}'
        },
        {
            id: 'f03',
            tabLabel: 'Foundation 03 · Valid Email ID',
            eyebrow: 'Coding Too Simple With Kapil · Foundation 03',
            title: 'Valid Email ID Structural Check',
            lede: 'Break email verification into clean, readable structural rules instead of memorizing brittle regexes: single @ divider, clean local name, valid domain dots, and a real top-level domain.',
            analogyEyebrow: '1. Forget the code · Understand the postal envelope',
            analogySub: '1 @ divider · Clean username · Domain + TLD',
            analogyDesc: 'Think of an email as Username @ PostOffice.Domain. You cannot have zero or two @ signs, spaces in the address, double dots (".."), or a town name missing its extension (like "localhost").',
            fiveWords: [
                {num: '01', word: 'TRIM', detail: 'Ensure non-empty string with zero spaces anywhere.', stepHint: 0},
                {num: '02', word: 'AT', detail: 'Split by "@" (-1) and require exact 2 non-empty halves.', stepHint: 1},
                {num: '03', word: 'LOCAL', detail: 'Verify valid username chars & no leading/trailing/double dots.', stepHint: 2},
                {num: '04', word: 'DOMAIN', detail: 'Require dot inside domain, no "..", and 2+ letter TLD.', stepHint: 3},
                {num: '05', word: 'PRINT', detail: 'Print VALID when every zone passes, else INVALID.', stepHint: 4}
            ],
            dryRunTitle: 'Become the mail parser (Inspect structural zones)',
            metric1Label: 'Zone status',
            metric2Label: 'Checking part',
            items: [
                {id: 'Z1', start: 0, end: 8, rangeLabel: 'local', barLabel: 'kapil.narula (clean)'},
                {id: 'Z2', start: 4, end: 6, rangeLabel: '1 @', barLabel: 'Single @ split'},
                {id: 'Z3', start: 0, end: 9, rangeLabel: 'domain', barLabel: 'jiet.ac.in (dots OK)'},
                {id: 'Z4', start: 7, end: 10, rangeLabel: 'TLD .in', barLabel: 'TLD length >= 2 letters'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: 'Ready', metric2: 'Zone check', endNumeric: null, wordIndex: 0, statuses: ['Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Test candidate "kapil.narula@jiet.ac.in" step by step without any hidden regex magic.'},
                {idx: 0, metric1: 'PASS', metric2: 'Username part', endNumeric: 8, wordIndex: 2, statuses: ['✓ Local valid', 'Waiting', 'Waiting', 'Waiting'], note: 'Local "kapil.narula": only letters/digits/._%+- allowed, no leading/trailing ".", and no ".." consecutive dots.'},
                {idx: 1, metric1: 'PASS', metric2: 'Exact 1 @ sign', endNumeric: 6, wordIndex: 1, statuses: ['✓ Local valid', '✓ Single @ OK', 'Waiting', 'Waiting'], note: 'Split on "@": produces exact length 2 ("kapil.narula" & "jiet.ac.in"). Strings like "a@b@c.com" fail here cleanly.'},
                {idx: 2, metric1: 'PASS', metric2: 'Domain jiet.ac.in', endNumeric: 9, wordIndex: 3, statuses: ['✓ Local valid', '✓ Single @ OK', '✓ Domain OK', 'Waiting'], note: 'Domain "jiet.ac.in": contains ".", no leading/trailing "." or "-", no "..", and valid host labels.'},
                {idx: 3, metric1: 'VALID', metric2: 'TLD "in" (len 2)', endNumeric: 10, wordIndex: 4, statuses: ['✓ Local valid', '✓ Single @ OK', '✓ Domain OK', '✓ TLD valid'], note: 'Final label after last dot is "in": length >= 2 and all letters! Prints VALID.'}
            ],
            coreTitle: 'Core Structural Rules',
            coreCaption: 'Core Intelligence (Local + @ + Domain + TLD)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'BufferedReader Competitive Java',
            complexity: 'Complexity: O(n) time · O(n) space',
            defaultDictIdx: 2,
            syntaxRows: [
                {syntax: 'email.split("@", -1)', human: 'Verify exactly one @ separates local & domain', coreMatch: 'split("@", -1)'},
                {syntax: 'local.contains("..")', human: 'Reject consecutive dots anywhere', coreMatch: '..'},
                {syntax: 'local.startsWith(".")', human: 'Disallow leading or trailing dot', coreMatch: 'startsWith(".")'},
                {syntax: 'domain.lastIndexOf(\'.\')', human: 'Locate TLD segment after final dot', coreMatch: 'lastIndexOf'},
                {syntax: 'tld.length() < 2', human: 'Require 2+ alphabetic letters in TLD', coreMatch: 'tld.length() < 2'},
                {syntax: 'Character.isLetter(c)', human: 'TLD must contain letters only', coreMatch: 'isLetter'}
            ],
            coreJavaLines: [
                'String[] parts = email.split("@", -1);',
                'if (parts.length != 2 || parts[0].isEmpty() || parts[1].isEmpty()) return false;',
                'String local = parts[0], domain = parts[1];',
                'if (local.startsWith(".") || local.endsWith(".") || local.contains("..")) return false;',
                'int lastDot = domain.lastIndexOf(\'.\');',
                'if (lastDot <= 0 || domain.contains("..")) return false;',
                'String tld = domain.substring(lastDot + 1);',
                'if (tld.length() < 2) return false;'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    static boolean isValidEmail(String s) {',
                '        if (s.isEmpty() || s.contains(" ")) return false;',
                '        String[] parts = s.split("@", -1);',
                '        if (parts.length != 2 || parts[0].isEmpty() || parts[1].isEmpty()) return false;',
                '        String local = parts[0], domain = parts[1];',
                '        if (local.startsWith(".") || local.endsWith(".") || local.contains("..")) return false;',
                '        for (char c : local.toCharArray()) {',
                '            if (!Character.isLetterOrDigit(c) && "._%+-".indexOf(c) < 0) return false;',
                '        }',
                '        int lastDot = domain.lastIndexOf(\'.\');',
                '        if (lastDot <= 0 || domain.startsWith("-") || domain.endsWith("-") || domain.contains("..")) return false;',
                '        for (char c : domain.toCharArray()) {',
                '            if (!Character.isLetterOrDigit(c) && c != \'.\' && c != \'-\') return false;',
                '        }',
                '        String tld = domain.substring(lastDot + 1);',
                '        if (tld.length() < 2) return false;',
                '        for (char c : tld.toCharArray()) if (!Character.isLetter(c)) return false;',
                '        return true;',
                '    }',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        String email = sc.hasNextLine() ? sc.nextLine().trim() : "";',
                '        System.out.println(isValidEmail(email) ? "VALID" : "INVALID");',
                '    }',
                '}'
            ],
            productionJavaLines: null,
            accuracyChecklist: [
                'I rejected empty strings and whitespace inside the email.',
                'I verified exact count == 1 for the @ separator.',
                'I ensured neither local nor domain segment is empty.',
                'I blocked leading/trailing dots and consecutive dots (..).',
                'I verified domain contains at least one dot after a non-empty host.',
                'I rejected invalid symbols in local and domain segments.',
                'I enforced at least 2 alphabetic letters in the final TLD.'
            ],
            testScenarios: [
                {scenario: 'Standard academic email', expectedText: 'VALID', label: 'Academic domain (kapil.narula@jiet.ac.in)', input: 'kapil.narula@jiet.ac.in', expected: 'VALID'},
                {scenario: 'Plus tag & underscore', expectedText: 'VALID', label: 'Tagged alias (student_2026+dsa@example.org)', input: 'student_2026+dsa@example.org', expected: 'VALID'},
                {scenario: 'Missing @ character', expectedText: 'INVALID', label: 'Missing @ sign (kapil.jiet.ac.in)', input: 'kapil.jiet.ac.in', expected: 'INVALID'},
                {scenario: 'Multiple @ characters', expectedText: 'INVALID', label: 'Duplicate @ sign (a@b@c.com)', input: 'a@b@c.com', expected: 'INVALID'},
                {scenario: 'Consecutive dots (..)', expectedText: 'INVALID', label: 'Consecutive dots (user..name@domain.com)', input: 'user..name@domain.com', expected: 'INVALID'},
                {scenario: 'Domain lacks TLD dot', expectedText: 'INVALID', label: 'Missing domain dot (admin@localhost)', input: 'admin@localhost', expected: 'INVALID'},
                {scenario: 'Leading dot / 1-char TLD', expectedText: 'INVALID', label: 'Leading dot & 1-char TLD (.hello@site.c)', input: '.hello@site.c', expected: 'INVALID'}
            ],
            reconstructHint: 'Input format: single line email string. Validate structural email rules (one @, valid local & domain, no "..", TLD >= 2 letters) and return "VALID" or "INVALID".',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Valid Email: TRIM · AT (1x @) · LOCAL (valid chars, no ..) · DOMAIN (dot + 2+ letter TLD) · PRINT\n  const email = input.trim();\n  // Check structural validity and return "VALID" or "INVALID":\n  return "INVALID";\n}'
        },
        {
            id: 'f04',
            tabLabel: 'Foundation 04 · Encrypt Password',
            eyebrow: 'Coding Too Simple With Kapil · Foundation 04',
            title: 'Encrypt a Password (Shift Cipher)',
            lede: 'Understand ASCII character arithmetic instead of memorizing magic formulas. Subtract base (\'A\', \'a\', or \'0\'), rotate safely with modulo normalization, and leave symbols untouched.',
            analogyEyebrow: '1. Forget the code · Understand the alphabet dial',
            analogySub: '0..25 letters · 0..9 digits · Symbols fixed',
            analogyDesc: 'Imagine three dials glued together: Uppercase A–Z (26 ticks), Lowercase a–z (26 ticks), and Digits 0–9 (10 ticks). Shifting forward +k or backward -k wraps around smoothly via modulo, while @ or # stays untouched.',
            fiveWords: [
                {num: '01', word: 'READ', detail: 'Read plaintext password string and integer shift key k.', stepHint: 0},
                {num: '02', word: 'NORMALIZE', detail: 'Wrap key into [0..25] and [0..9] handling negatives cleanly.', stepHint: 0},
                {num: '03', word: 'CLASSIFY', detail: 'Detect Uppercase, Lowercase, Digit, or Symbol per char.', stepHint: 1},
                {num: '04', word: 'SHIFT', detail: 'Convert char -> offset, add shift mod 26/10, convert back.', stepHint: 3},
                {num: '05', word: 'PRINT', detail: 'Append transformed character and output encrypted password.', stepHint: 4}
            ],
            dryRunTitle: 'Become the cipher wheel (Encrypt "Kapil@2026" with key = +3)',
            metric1Label: 'Encrypted output',
            metric2Label: 'Current token shift',
            items: [
                {id: 'K', start: 1, end: 4, rangeLabel: '+3 -> N', barLabel: 'Upper (K+3=N)'},
                {id: 'ap', start: 0, end: 4, rangeLabel: '+3 -> ds', barLabel: 'Lower wrap mod 26'},
                {id: '@', start: 4, end: 6, rangeLabel: 'fixed', barLabel: 'Symbol preserved'},
                {id: '20', start: 2, end: 5, rangeLabel: '+3 -> 53', barLabel: 'Digits mod 10'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: 'Ready', metric2: 'shiftAlpha=3, Dig=3', endNumeric: null, wordIndex: 1, statuses: ['Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Normalize key +3: letterShift = ((3 % 26) + 26) % 26 = 3, digitShift = ((3 % 10) + 10) % 10 = 3.'},
                {idx: 0, metric1: 'N', metric2: "'K' -> 'N'", endNumeric: 4, wordIndex: 2, statuses: ['✓ N (75->78)', 'Waiting', 'Waiting', 'Waiting'], note: "Char 'K' is uppercase: base='A', ('K'-'A'+3)%26 = (10+3)%26 = 13 -> 'A'+13 = 'N'."},
                {idx: 1, metric1: 'Ndslo', metric2: "apil -> dslo", endNumeric: 4, wordIndex: 3, statuses: ['✓ N', '✓ dslo', 'Waiting', 'Waiting'], note: "Lowercase 'a','p','i','l' shift on the a..z wheel (mod 26) -> 'd','s','l','o'."},
                {idx: 2, metric1: 'Ndslo@', metric2: "'@' unchanged", endNumeric: 6, wordIndex: 2, statuses: ['✓ N', '✓ dslo', '✓ Kept @', 'Waiting'], note: "Char '@' is neither letter nor digit -> keep '@' untouched so password special-symbol policy remains intact."},
                {idx: 3, metric1: 'Ndslo@5359', metric2: "2026 -> 5359", endNumeric: 5, wordIndex: 4, statuses: ['✓ N', '✓ dslo', '✓ Kept @', '✓ 5359 (Done)'], note: "Digits '2','0','2','6' rotate mod 10 (+3) -> '5','3','5','9'. Final encrypted result: Ndslo@5359!"}
            ],
            coreTitle: 'Core ASCII Shift Loop',
            coreCaption: 'Core Intelligence (Safe Modulo Dial Rotation)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'BufferedReader Competitive Java',
            complexity: 'Complexity: O(n) time · O(n) space',
            defaultDictIdx: 3,
            syntaxRows: [
                {syntax: '((k % 26) + 26) % 26', human: 'Normalize positive & negative shifts cleanly', coreMatch: '% 26'},
                {syntax: '((k % 10) + 10) % 10', human: 'Normalize 0–9 decimal dial shift', coreMatch: '% 10'},
                {syntax: 'ch >= \'A\' && ch <= \'Z\'', human: 'Detect uppercase letter wheel', coreMatch: "'A'"},
                {syntax: "(char) ('A' + (ch - 'A' + sa) % 26)", human: 'Rotate & wrap Z back into A', coreMatch: "(ch - 'A'"},
                {syntax: "(char) ('0' + (ch - '0' + sd) % 10)", human: 'Rotate & wrap 9 back into 0', coreMatch: "(ch - '0'"},
                {syntax: 'out.append(ch)', human: 'Keep special symbols untouched', coreMatch: 'out.append(ch)'}
            ],
            coreJavaLines: [
                'int sa = ((k % 26) + 26) % 26, sd = ((k % 10) + 10) % 10;',
                'StringBuilder out = new StringBuilder();',
                'for (char ch : pwd.toCharArray()) {',
                '    if (ch >= \'A\' && ch <= \'Z\') out.append((char) (\'A\' + (ch - \'A\' + sa) % 26));',
                '    else if (ch >= \'a\' && ch <= \'z\') out.append((char) (\'a\' + (ch - \'a\' + sa) % 26));',
                '    else if (ch >= \'0\' && ch <= \'9\') out.append((char) (\'0\' + (ch - \'0\' + sd) % 10));',
                '    else out.append(ch);',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        String pwd = sc.nextLine();',
                '        int k = sc.nextInt();',
                '        int sa = ((k % 26) + 26) % 26, sd = ((k % 10) + 10) % 10;',
                '        StringBuilder out = new StringBuilder();',
                '        for (char ch : pwd.toCharArray()) {',
                '            if (ch >= \'A\' && ch <= \'Z\') out.append((char) (\'A\' + (ch - \'A\' + sa) % 26));',
                '            else if (ch >= \'a\' && ch <= \'z\') out.append((char) (\'a\' + (ch - \'a\' + sa) % 26));',
                '            else if (ch >= \'0\' && ch <= \'9\') out.append((char) (\'0\' + (ch - \'0\' + sd) % 10));',
                '            else out.append(ch);',
                '        }',
                '        System.out.println(out.toString());',
                '    }',
                '}'
            ],
            productionJavaLines: null,
            accuracyChecklist: [
                'I handled shifts larger than 26 or 10 via modulo before shifting.',
                'I normalized negative keys via ((k % m) + m) % m so decryption works too.',
                'I kept uppercase letters uppercase and lowercase letters lowercase.',
                'I rotated digits 0–9 modulo 10 rather than mod 26.',
                'I preserved special symbols like @, #, $, % unchanged.',
                'I used StringBuilder instead of repeated string concatenation in loops.',
                'I tested wrap-around cases like Z -> B and 9 -> 1.'
            ],
            testScenarios: [
                {scenario: 'Mixed case + symbol + digits (+3)', expectedText: 'Ndslo@5359', label: 'Mixed password (Kapil@2026 shift 3)', input: 'Kapil@2026\n3', expected: 'Ndslo@5359'},
                {scenario: 'Alphabet & digit wrap-around (+2)', expectedText: 'Bgdtc1', label: 'Wrap Z->B and 9->1 (Zebra9 shift 2)', input: 'Zebra9\n2', expected: 'Bgdtc1'},
                {scenario: 'Key larger than 26 (29)', expectedText: 'Def7', label: 'Modulo key reduction (Abc8 shift 29)', input: 'Abc8\n29', expected: 'Def7'},
                {scenario: 'Zero shift identity', expectedText: 'Pass#123', label: 'Zero shift (Pass#123 shift 0)', input: 'Pass#123\n0', expected: 'Pass#123'},
                {scenario: 'Negative reverse shift (-3)', expectedText: 'Kapil@2026', label: 'Decrypt shift (Ndslo@5359 shift -3)', input: 'Ndslo@5359\n-3', expected: 'Kapil@2026'},
                {scenario: 'Symbols preserved unchanged', expectedText: '!@#$%', label: 'Symbols untouched (!@#$% shift 5)', input: '!@#$%\n5', expected: '!@#$%'},
                {scenario: 'Wrap both lowercase y and digit 8', expectedText: 'c2', label: 'Dual wrap (y8 shift 4)', input: 'y8\n4', expected: 'c2'}
            ],
            reconstructHint: 'Input format: line 1 is plaintext password, line 2 is integer shift k. Rotate A-Z & a-z mod 26, digits 0-9 mod 10, keep symbols fixed.',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Password Cipher: READ · NORMALIZE (mod 26 & 10) · CLASSIFY · SHIFT · PRINT\n  const lines = input.split(/\\r?\\n/);\n  const pwd = lines[0] ?? "", k = Number((lines[1] ?? "0").trim());\n  const sa = ((k % 26) + 26) % 26, sd = ((k % 10) + 10) % 10;\n  // Transform each character and return encrypted password:\n  return pwd;\n}'
        },
        {
            id: 'f05',
            tabLabel: 'Foundation 05 · Decimal Base Converter',
            eyebrow: 'Coding Too Simple With Kapil · Foundation 05',
            title: 'Decimal to Hexa, Octa and Binary',
            lede: 'Instead of calling three separate library shortcuts, see the universal remainder-division pattern: one 6-line function handles base 16, base 8, and base 2 cleanly—even for zero.',
            analogyEyebrow: '1. Forget the code · Understand repeated division',
            analogySub: 'Divide by base · Collect remainder · Reverse order',
            analogyDesc: 'Converting decimal 42 into Hex (base 16), Octal (base 8), or Binary (base 2) follows one exact loop: repeatedly divide by base, grab the remainder from "0123456789ABCDEF", and read your remainders bottom-to-top.',
            fiveWords: [
                {num: '01', word: 'GUARD', detail: 'Return "0" for zero and "INVALID" for negatives.', stepHint: 0},
                {num: '02', word: 'MODULO', detail: 'Grab remainder rem = n % base before dividing.', stepHint: 1},
                {num: '03', word: 'LOOKUP', detail: 'Pick digit character via "0123456789ABCDEF"[rem].', stepHint: 2},
                {num: '04', word: 'DIVIDE', detail: 'Shrink n = n / base until quotient hits zero.', stepHint: 3},
                {num: '05', word: 'REVERSE', detail: 'Reverse collected digits & print HEX | OCT | BIN.', stepHint: 4}
            ],
            dryRunTitle: 'Become the number converter (Convert decimal 42 across all 3 bases)',
            metric1Label: 'Formatted output',
            metric2Label: 'Active base conversion',
            items: [
                {id: '00', start: 0, end: 2, rangeLabel: 'Guard 0', barLabel: 'n == 0 -> "0"'},
                {id: '16', start: 0, end: 6, rangeLabel: 'Base 16', barLabel: '42 -> 2A (Hex)'},
                {id: '08', start: 0, end: 7, rangeLabel: 'Base 8', barLabel: '42 -> 52 (Octal)'},
                {id: '02', start: 0, end: 10, rangeLabel: 'Base 2', barLabel: '42 -> 101010 (Bin)'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: 'Ready', metric2: 'n = 42 decimal', endNumeric: null, wordIndex: 0, statuses: ['Check >= 0', 'Base 16', 'Base 8', 'Base 2'], note: 'Input n = 42. Check non-negative guard first, then call the exact same toBase(42, base) helper for 16, 8, and 2.'},
                {idx: 0, metric1: 'Valid (>0)', metric2: '42 >= 0 safe', endNumeric: 2, wordIndex: 0, statuses: ['✓ n >= 0', 'Pending', 'Pending', 'Pending'], note: 'Guard passes (42 >= 0). Remember: if n were 0, our loop wouldn\'t execute unless we explicitly return "0".'},
                {idx: 1, metric1: '2A | ? | ?', metric2: 'Hex: 42%16=10(A), 2', endNumeric: 6, wordIndex: 2, statuses: ['✓ n >= 0', '✓ 2A (Hex)', 'Pending', 'Pending'], note: 'Base 16: 42 % 16 = 10 -> DIGITS[10]=\'A\', n=2; 2 % 16 = 2 -> \'2\', n=0. Reversed remainders: "2A".'},
                {idx: 2, metric1: '2A | 52 | ?', metric2: 'Oct: 42%8=2, 5%8=5', endNumeric: 7, wordIndex: 3, statuses: ['✓ n >= 0', '✓ 2A (Hex)', '✓ 52 (Oct)', 'Pending'], note: 'Base 8: 42 % 8 = 2, n=5; 5 % 8 = 5, n=0. Reversed remainders: "52".'},
                {idx: 3, metric1: '2A | 52 | 101010', metric2: 'Bin: 6 divisions', endNumeric: 10, wordIndex: 4, statuses: ['✓ n >= 0', '✓ 2A (Hex)', '✓ 52 (Oct)', '✓ 101010 (Bin)'], note: 'Base 2: remainders 0,1,0,1,0,1 reversed -> "101010". Combined output: "2A | 52 | 101010".'}
            ],
            coreTitle: 'Universal toBase(n, base)',
            coreCaption: 'Core Intelligence (Single loop for Hex, Oct, Bin)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'BufferedReader Competitive Java',
            complexity: 'Complexity: O(log n) time · O(log n) space',
            defaultDictIdx: 2,
            syntaxRows: [
                {syntax: 'if (n == 0) return "0";', human: 'Handle zero explicitly before loop', coreMatch: 'n == 0'},
                {syntax: '"0123456789ABCDEF"', human: 'Map remainder 10..15 to A..F', coreMatch: '0123456789ABCDEF'},
                {syntax: 'sb.append(DIGITS.charAt((int) (n % base)))', human: 'Append current remainder digit', coreMatch: 'n % base'},
                {syntax: 'n /= base;', human: 'Reduce number by integer division', coreMatch: 'n /= base'},
                {syntax: 'sb.reverse().toString()', human: 'Flip bottom-to-top remainder order', coreMatch: 'reverse()'},
                {syntax: 'toBase(n, 16) + " | " + ...', human: 'Format HEX | OCT | BIN cleanly', coreMatch: 'toBase(n, 16)'}
            ],
            coreJavaLines: [
                'static String toBase(long n, int base) {',
                '    if (n == 0) return "0";',
                '    final String DIGITS = "0123456789ABCDEF";',
                '    StringBuilder sb = new StringBuilder();',
                '    while (n > 0) {',
                '        sb.append(DIGITS.charAt((int) (n % base)));',
                '        n /= base;',
                '    }',
                '    return sb.reverse().toString();',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    static String toBase(long n, int base) {',
                '        if (n == 0) return "0";',
                '        final String DIGITS = "0123456789ABCDEF";',
                '        StringBuilder sb = new StringBuilder();',
                '        while (n > 0) {',
                '            sb.append(DIGITS.charAt((int) (n % base)));',
                '            n /= base;',
                '        }',
                '        return sb.reverse().toString();',
                '    }',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        long n = sc.nextLong();',
                '        if (n < 0) { System.out.println("INVALID"); return; }',
                '        System.out.println(toBase(n, 16) + " | " + toBase(n, 8) + " | " + toBase(n, 2));',
                '    }',
                '}'
            ],
            productionJavaLines: null,
            accuracyChecklist: [
                'I handled n == 0 explicitly so it outputs "0 | 0 | 0" instead of empty.',
                'I guarded negative inputs (n < 0) to print INVALID.',
                'I used uppercase A–F for hexadecimal remainders 10–15.',
                'I used integer division (Math.floor in JS / long div in Java).',
                'I reversed the collected remainder digits before returning.',
                'I formatted output strictly as "HEX | OCT | BIN".',
                'I tested both 0 and 16 / 255 / 4095 boundaries.'
            ],
            testScenarios: [
                {scenario: 'Zero boundary (0)', expectedText: '0 | 0 | 0', label: 'Zero input (0)', input: '0', expected: '0 | 0 | 0'},
                {scenario: 'Byte max (255)', expectedText: 'FF | 377 | 11111111', label: 'Full byte (255)', input: '255', expected: 'FF | 377 | 11111111'},
                {scenario: 'Dry-run sample (42)', expectedText: '2A | 52 | 101010', label: 'Standard trace (42)', input: '42', expected: '2A | 52 | 101010'},
                {scenario: 'Power of 16 boundary (16)', expectedText: '10 | 20 | 10000', label: 'Base carry (16)', input: '16', expected: '10 | 20 | 10000'},
                {scenario: 'Hex letter start (10)', expectedText: 'A | 12 | 1010', label: 'First hex letter (10)', input: '10', expected: 'A | 12 | 1010'},
                {scenario: 'Triple F (4095)', expectedText: 'FFF | 7777 | 111111111111', label: '12-bit max (4095)', input: '4095', expected: 'FFF | 7777 | 111111111111'},
                {scenario: 'Negative guard (-7)', expectedText: 'INVALID', label: 'Negative number (-7)', input: '-7', expected: 'INVALID'}
            ],
            reconstructHint: 'Input format: single integer n. Return "INVALID" if n < 0, otherwise return "<HEX> | <OCT> | <BIN>" with uppercase A–F.',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Base Converter: GUARD (>=0) · MODULO (% base) · LOOKUP · DIVIDE · REVERSE\n  const n = Number(input.trim());\n  if (!Number.isInteger(n) || n < 0) return "INVALID";\n  const DIGITS = "0123456789ABCDEF";\n  // Write toBase(val, base) using repeated division and return HEX | OCT | BIN:\n  return "0 | 0 | 0";\n}'
        },
        {
            id: 'ep001',
            tabLabel: 'Episode 001 · Activity Selection',
            eyebrow: 'Coding Too Simple With Kapil · Episode 001',
            title: 'Activity Selection – Greedy Approach',
            lede: 'Understand More. Memorize Less. Code With Confidence. Develop the ability to write logically correct, syntactically correct, and test-case-ready programs independently.',
            analogyEyebrow: '1. Forget the code · Understand the situation',
            analogySub: 'Five meetings · Finish early · Free up time',
            analogyDesc: 'Imagine attending five meetings in one day without overlap. Always prefer the activity that finishes earliest among available compatible activities.',
            fiveWords: [
                {num: '01', word: 'READ', detail: 'Read all activities (start and finishing times).', stepHint: 0},
                {num: '02', word: 'SORT', detail: 'Arrange them by finishing time ascending.', stepHint: 0},
                {num: '03', word: 'CHECK', detail: 'Ask: Can I attend this activity? (start >= end)', stepHint: 1},
                {num: '04', word: 'UPDATE', detail: 'Increase count and update your next free time (end = finish).', stepHint: 2},
                {num: '05', word: 'PRINT', detail: 'Display the total compatible count.', stepHint: 5}
            ],
            dryRunTitle: 'Become the compiler yourself (Step through 5 meetings)',
            metric1Label: 'Activities selected',
            metric2Label: 'Available from',
            items: [
                {id: 'A', start: 1, end: 3},
                {id: 'C', start: 3, end: 4},
                {id: 'B', start: 2, end: 5},
                {id: 'D', start: 4, end: 7},
                {id: 'E', start: 6, end: 9}
            ],
            dryRunSteps: [
                {idx: -1, metric1: '0', metric2: 'Any time', endNumeric: null, wordIndex: 1, statuses: ['Waiting', 'Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Sorted by finishing time: A(1–3), C(3–4), B(2–5), D(4–7), E(6–9). Press Next to trace the 5-line greedy loop.'},
                {idx: 0, metric1: '1', metric2: '3', endNumeric: 3, wordIndex: 3, statuses: ['✓ Selected', 'Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Check A [1, 3]: start (1) >= -∞ -> Yes! Attend A, set count = 1, and update next free time to 3.'},
                {idx: 1, metric1: '2', metric2: '4', endNumeric: 4, wordIndex: 3, statuses: ['✓ Selected', '✓ Selected', 'Waiting', 'Waiting', 'Waiting'], note: 'Check C [3, 4]: start (3) >= 3 -> Yes! Touching boundary is valid. Set count = 2 and free time = 4.'},
                {idx: 2, metric1: '2', metric2: '4', endNumeric: 4, wordIndex: 2, statuses: ['✓ Selected', '✓ Selected', '× Conflict', 'Waiting', 'Waiting'], note: 'Check B [2, 5]: start (2) < 4 -> Conflict! B started before C ended at 4, so skip B cleanly.'},
                {idx: 3, metric1: '3', metric2: '7', endNumeric: 7, wordIndex: 3, statuses: ['✓ Selected', '✓ Selected', '× Conflict', '✓ Selected', 'Waiting'], note: 'Check D [4, 7]: start (4) >= 4 -> Yes! Attend D, set count = 3, and update free time to 7.'},
                {idx: 4, metric1: '3', metric2: '7', endNumeric: 7, wordIndex: 4, statuses: ['✓ Selected', '✓ Selected', '× Conflict', '✓ Selected', '× Conflict'], note: 'Check E [6, 9]: start (6) < 7 -> Conflict! Loop completes and prints 3 meetings selected.'}
            ],
            coreTitle: '5-Line Core Intelligence',
            coreCaption: 'Core Intelligence (5 decision lines)',
            fullCaption: 'Simplified Beginner Scanner Java (21 lines)',
            complexity: 'Complexity: O(n log n) time · O(n) space',
            defaultDictIdx: 5,
            syntaxRows: [
                {syntax: 'sc.nextInt()', human: 'Read a number', coreMatch: 'sc.nextInt()'},
                {syntax: 'a[i][0]', human: 'Starting time', coreMatch: 'a[i][0]'},
                {syntax: 'a[i][1]', human: 'Finishing time', coreMatch: 'a[i][1]'},
                {syntax: 'Arrays.sort()', human: 'Arrange activities', coreMatch: 'Arrays.sort'},
                {syntax: 'count = 0', human: 'Nothing selected yet', coreMatch: 'int count = 0'},
                {syntax: 'activity[0] >= end', human: 'Am I available?', coreMatch: 'if (activity[0] >= end)'},
                {syntax: 'count++', human: 'Select one more', coreMatch: 'count++'},
                {syntax: 'end = activity[1]', human: 'When will I be free?', coreMatch: 'end = activity[1]'},
                {syntax: 'System.out.println(count)', human: 'Tell me the result', coreMatch: 'System.out.println(count)'}
            ],
            coreJavaLines: [
                'for (int[] activity : a) {',
                '    if (activity[0] >= end) {',
                '        count++;',
                '        end = activity[1];',
                '    }',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        int n = sc.nextInt();',
                '        int[][] a = new int[n][2];',
                '        for (int i = 0; i < n; i++) {',
                '            a[i][0] = sc.nextInt();',
                '            a[i][1] = sc.nextInt();',
                '        }',
                '        Arrays.sort(a, (x, y) -> x[1] == y[1]',
                '            ? Integer.compare(y[0], x[0])',
                '            : Integer.compare(x[1], y[1]));',
                '        int count = 0;',
                '        int end = Integer.MIN_VALUE;',
                '        for (int[] activity : a) {',
                '            if (activity[0] >= end) {',
                '                count++;',
                '                end = activity[1];',
                '            }',
                '        }',
                '        System.out.println(count);',
                '    }',
                '}'
            ],
            productionJavaLines: null,
            accuracyChecklist: [
                'I understood the expected input.',
                'I understood the expected output.',
                'I selected the correct sorting criterion.',
                'I initialized all variables correctly.',
                'I checked the comparison operator >=.',
                'I updated both count and finishing time.',
                'I checked syntax, brackets and edge cases.'
            ],
            testScenarios: [
                {scenario: 'No activities', expectedText: '0', label: 'Empty schedule (0 activities)', input: '0', expected: '0'},
                {scenario: 'One activity', expectedText: '1', label: 'Single activity', input: '1\n4 8', expected: '1'},
                {scenario: 'Five identical positive-duration activities', expectedText: '1', label: 'Five identical [2, 5] slots', input: '5\n2 5\n2 5\n2 5\n2 5\n2 5', expected: '1'},
                {scenario: 'Five non-overlapping activities', expectedText: '5', label: 'Five disjoint meetings', input: '5\n1 2\n3 4\n5 6\n7 8\n9 10', expected: '5'},
                {scenario: 'Activities touching at their boundaries', expectedText: 'All compatible activities', label: 'Touching boundaries [1,3] [3,5] [5,8]', input: '3\n1 3\n3 5\n5 8', expected: '3'},
                {scenario: 'Negative starting times', expectedText: 'Correct compatible count', label: 'Negative timestamps [-5,-2] [-2,1] [0,4]', input: '3\n-5 -2\n-2 1\n0 4', expected: '2'},
                {scenario: 'Unsorted input (Episode 001 trace)', expectedText: '3 (unsorted A, B, C, D, E)', label: 'Unsorted A, B, C, D, E', input: '5\n1 3\n2 5\n3 4\n4 7\n6 9', expected: '3'}
            ],
            reconstructHint: 'Input format: integer n followed by n pairs start end. Return the maximum compatible activity count as a string.',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Activity Selection from the 5 words: READ · SORT · CHECK · UPDATE · PRINT\n  const nums = input.trim().split(/\\s+/).map(Number);\n  if (!nums.length || !nums[0]) return "0";\n  const n = nums[0];\n  const a = [];\n  for (let i = 0; i < n; i++) a.push([nums[1 + 2 * i], nums[2 + 2 * i]]);\n  // Complete sorting & the 5-line core greedy check below:\n  return "0";\n}'
        },
        {
            id: 'ep002',
            tabLabel: 'Episode 002 · Minimum Platforms',
            eyebrow: 'Coding Too Simple With Kapil · Episode 002',
            title: 'Smart Railway Station – Minimum Platforms for Train Scheduling',
            lede: 'Stoppage duration instead of departure time catches most first-time submissions. Learn the station-gate secret so two sorted timelines tell you the exact peak platform count.',
            analogyEyebrow: '1. Forget the code · Understand the station gate',
            analogySub: 'Gate events · Same-minute rule · Peak count',
            analogyDesc: 'Stand at a railway station junction box. Count +1 whenever a train enters before the earliest waiting train leaves (arrival <= departure), and -1 when one departs. The highest reading on your counter is your answer.',
            fiveWords: [
                {num: '01', word: 'READ', detail: 'Read arrivals a and stoppage durations b; set departure = a + b.', stepHint: 0},
                {num: '02', word: 'SORT', detail: 'Sort arrival[] and departure[] arrays independently.', stepHint: 0},
                {num: '03', word: 'COMPARE', detail: 'Check if arrival[i] <= departure[j] (same minute needs a platform).', stepHint: 1},
                {num: '04', word: 'UPDATE', detail: 'Add platform & save maxPlatforms peak, or free a platform on departure.', stepHint: 3},
                {num: '05', word: 'PRINT', detail: 'Display the peak maxPlatforms recorded across the day.', stepHint: 7}
            ],
            dryRunTitle: 'Become the station master (Trace 4 trains across two pointers)',
            metric1Label: 'Occupied / Peak platforms',
            metric2Label: 'Event clock & pointers',
            items: [
                {id: 'T1', start: 1, end: 4},
                {id: 'T2', start: 2, end: 6},
                {id: 'T3', start: 4, end: 7},
                {id: 'T4', start: 8, end: 10}
            ],
            dryRunSteps: [
                {idx: -1, metric1: '0 / 0 peak', metric2: 'arr[0]=1 · dep[0]=4', endNumeric: null, wordIndex: 1, statuses: ['Stoppage 3m', 'Stoppage 4m', 'Stoppage 3m', 'Stoppage 2m'], note: 'Compute departure = arrival + stoppage: [1,4], [2,6], [4,7], [8,10]. Sort arrivals [1,2,4,8] and departures [4,6,7,10].'},
                {idx: 0, metric1: '1 / 1 peak', metric2: 't=1 (i=1, j=0)', endNumeric: 1, wordIndex: 2, statuses: ['✓ Platform 1', 'Waiting', 'Waiting', 'Waiting'], note: 'Compare arrival[0]=1 <= departure[0]=4 -> T1 arrives! platformsNeeded = 1, maxPlatforms = 1, advance i to 1.'},
                {idx: 1, metric1: '2 / 2 peak', metric2: 't=2 (i=2, j=0)', endNumeric: 2, wordIndex: 3, statuses: ['Occupied', '✓ Platform 2', 'Waiting', 'Waiting'], note: 'Compare arrival[1]=2 <= departure[0]=4 -> T2 arrives before T1 leaves! platformsNeeded = 2, maxPlatforms = 2, advance i to 2.'},
                {idx: 2, metric1: '3 / 3 peak', metric2: 't=4 (i=3, j=0)', endNumeric: 4, wordIndex: 2, statuses: ['Occupied', 'Occupied', '✓ Platform 3', 'Waiting'], note: 'Boundary rule! T3 arrives at t=4 as T1 departs at t=4 (4 <= 4 is true). Needs a 3rd platform! maxPlatforms = 3, i -> 3.'},
                {idx: 0, metric1: '2 / 3 peak', metric2: 't=4 (i=3, j=1)', endNumeric: 4, wordIndex: 3, statuses: ['× Departed', 'Occupied', 'Occupied', 'Waiting'], note: 'Compare arrival[3]=8 > departure[0]=4 -> T1 has cleared! Free a platform: platformsNeeded = 2, advance j to 1.'},
                {idx: 1, metric1: '1 / 3 peak', metric2: 't=6 (i=3, j=2)', endNumeric: 6, wordIndex: 3, statuses: ['× Departed', '× Departed', 'Occupied', 'Waiting'], note: 'Compare arrival[3]=8 > departure[1]=6 -> T2 clears! platformsNeeded = 1, advance j to 2.'},
                {idx: 2, metric1: '0 / 3 peak', metric2: 't=7 (i=3, j=3)', endNumeric: 7, wordIndex: 3, statuses: ['× Departed', '× Departed', '× Departed', 'Waiting'], note: 'Compare arrival[3]=8 > departure[2]=7 -> T3 clears! Station empty (0 occupied), advance j to 3.'},
                {idx: 3, metric1: '1 / 3 peak', metric2: 't=8 (i=4 Done)', endNumeric: 8, wordIndex: 4, statuses: ['× Departed', '× Departed', '× Departed', '✓ Platform 1'], note: 'Compare arrival[3]=8 <= departure[3]=10 -> T4 takes Platform 1. Loop finishes and prints peak maxPlatforms = 3.'}
            ],
            coreTitle: 'Core Two-Pointer Loop',
            coreCaption: 'Core Intelligence (10-line two-pointer sweep)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'Original BufferedReader Java Solution',
            complexity: 'Complexity: O(n log n) time · O(n) space',
            defaultDictIdx: 5,
            syntaxRows: [
                {syntax: 'if (n <= 0)', human: 'Zero trains need 0 platforms', coreMatch: 'if (n <= 0)'},
                {syntax: 'a + b', human: 'Departure = arrival + stoppage', coreMatch: 'a + b'},
                {syntax: 'Arrays.sort(arrival)', human: 'Order every train arrival', coreMatch: 'Arrays.sort(arrival)'},
                {syntax: 'Arrays.sort(departure)', human: 'Order every train departure', coreMatch: 'Arrays.sort(departure)'},
                {syntax: 'while (i < n && j < n)', human: 'Sweep arrivals & departures together', coreMatch: 'while (i < n && j < n)'},
                {syntax: 'arrival[i] <= departure[j]', human: 'Same-minute tie still needs platform', coreMatch: 'arrival[i] <= departure[j]'},
                {syntax: 'platformsNeeded++', human: 'Allocate 1 more platform', coreMatch: 'platformsNeeded++'},
                {syntax: 'Math.max(maxPlatforms, ...)', human: 'Save highest platform peak', coreMatch: 'Math.max'},
                {syntax: 'platformsNeeded--; j++', human: 'Train departed, free platform', coreMatch: 'platformsNeeded--'}
            ],
            coreJavaLines: [
                'while (i < n && j < n) {',
                '    if (arrival[i] <= departure[j]) {',
                '        platformsNeeded++;',
                '        maxPlatforms = Math.max(maxPlatforms, platformsNeeded);',
                '        i++;',
                '    } else {',
                '        platformsNeeded--;',
                '        j++;',
                '    }',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        int n = sc.nextInt();',
                '        if (n <= 0) {',
                '            System.out.println(0);',
                '            return;',
                '        }',
                '        int[] arrival = new int[n];',
                '        int[] departure = new int[n];',
                '        for (int i = 0; i < n; i++) {',
                '            int a = sc.nextInt();',
                '            int b = sc.nextInt();',
                '            arrival[i] = a;',
                '            departure[i] = a + b;',
                '        }',
                '        Arrays.sort(arrival);',
                '        Arrays.sort(departure);',
                '        int platformsNeeded = 0, maxPlatforms = 0;',
                '        int i = 0, j = 0;',
                '        while (i < n && j < n) {',
                '            if (arrival[i] <= departure[j]) {',
                '                platformsNeeded++;',
                '                maxPlatforms = Math.max(maxPlatforms, platformsNeeded);',
                '                i++;',
                '            } else {',
                '                platformsNeeded--;',
                '                j++;',
                '            }',
                '        }',
                '        System.out.println(maxPlatforms);',
                '    }',
                '}'
            ],
            productionJavaLines: [
                'import java.io.*;',
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) throws IOException {',
                '        BufferedReader br = new BufferedReader(',
                '            new InputStreamReader(System.in)',
                '        );',
                '        int n = Integer.parseInt(br.readLine().trim());',
                '        if (n <= 0) {',
                '            System.out.println(0);',
                '            return;',
                '        }',
                '        int[] arrival = new int[n];',
                '        int[] departure = new int[n];',
                '        for (int i = 0; i < n; i++) {',
                '            String[] parts = br.readLine().trim().split("\\\\s+");',
                '            int a = Integer.parseInt(parts[0]);',
                '            int b = Integer.parseInt(parts[1]);',
                '            arrival[i] = a;',
                '            departure[i] = a + b; // stoppage duration -> departure',
                '        }',
                '        Arrays.sort(arrival);',
                '        Arrays.sort(departure);',
                '        int platformsNeeded = 0, maxPlatforms = 0, i = 0, j = 0;',
                '        while (i < n && j < n) {',
                '            if (arrival[i] <= departure[j]) {',
                '                platformsNeeded++;',
                '                maxPlatforms = Math.max(maxPlatforms, platformsNeeded);',
                '                i++;',
                '            } else {',
                '                platformsNeeded--;',
                '                j++;',
                '            }',
                '        }',
                '        System.out.println(maxPlatforms);',
                '    }',
                '}'
            ],
            accuracyChecklist: [
                'I read the second number as stoppage duration b, not departure time.',
                'I computed departure[i] = arrival[i] + b before sorting.',
                'I guarded n <= 0 cleanly to print 0 and return.',
                'I sorted arrival[] and departure[] independently.',
                'I used <= in arrival[i] <= departure[j] for same-minute ties.',
                'I updated maxPlatforms immediately inside the arrival branch.',
                'I only decremented platformsNeeded inside the departure else branch.'
            ],
            testScenarios: [
                {scenario: 'Zero trains (n <= 0)', expectedText: '0', label: 'Empty railway schedule (n = 0)', input: '0', expected: '0'},
                {scenario: 'Single train (arr=900, stop=30)', expectedText: '1', label: 'Single train', input: '1\n900 30', expected: '1'},
                {scenario: 'Arrival equals previous departure (10+5 == 15)', expectedText: '2 (<= boundary rule)', label: 'Same-minute turnover (10,5 and 15,5)', input: '2\n10 5\n15 5', expected: '2'},
                {scenario: 'Non-overlapping trains with clear gaps', expectedText: '1', label: 'Three disjoint trains', input: '3\n1 2\n4 2\n7 2', expected: '1'},
                {scenario: 'Peak 3 overlap (Episode 002 trace)', expectedText: '3', label: 'Four trains with peak 3 at t=4', input: '4\n1 3\n2 4\n4 3\n8 2', expected: '3'},
                {scenario: 'Four trains arriving simultaneously', expectedText: '4', label: 'Four simultaneous arrivals at t=5', input: '4\n5 10\n5 2\n5 1\n5 8', expected: '4'},
                {scenario: 'Unsorted train rows (stoppage trap)', expectedText: '2', label: 'Unsorted 5-train schedule', input: '5\n200 10\n50 40\n95 5\n10 50\n150 20', expected: '2'}
            ],
            reconstructHint: 'Input format: integer n followed by n pairs (arrival, stoppageDuration). Compute departure = arrival + stoppage, sort both arrays, and return maxPlatforms as a string.',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Minimum Platforms: READ (dep = a + b) · SORT · COMPARE (arr <= dep) · UPDATE · PRINT\n  const nums = input.trim().split(/\\s+/).map(Number);\n  if (!nums.length || nums[0] <= 0) return "0";\n  const n = nums[0];\n  const arrival = [], departure = [];\n  for (let k = 0; k < n; k++) {\n    const a = nums[1 + 2 * k], b = nums[2 + 2 * k];\n    arrival.push(a);\n    departure.push(a + b);\n  }\n  // Complete sorting & the two-pointer sweep below:\n  return "0";\n}'
        },
        {
            id: 'ep003',
            tabLabel: 'Episode 003 · Max Digit Swap',
            eyebrow: 'Coding Too Simple With Kapil · Episode 003',
            title: 'Maximize Number by Swapping Two Digits Once',
            lede: 'With only one swap allowed, greedily upgrade the leftmost possible digit using the largest digit located strictly to its right—always choosing its rightmost occurrence.',
            analogyEyebrow: '1. Forget the code · Understand the digit upgrade',
            analogySub: 'Last occurrence · Leftmost upgrade · Single swap',
            analogyDesc: 'Read a number from left to right. Every position wants the biggest digit (9 down to d+1) that still sits farther right—and picking the rightmost copy ensures the smaller digit lands as far right as possible.',
            fiveWords: [
                {num: '01', word: 'RECORD', detail: 'Save the last index last[d] where each digit 0–9 appears.', stepHint: 0},
                {num: '02', word: 'SCAN', detail: 'Walk digits left-to-right from i = 0 to length - 1.', stepHint: 1},
                {num: '03', word: 'SEARCH', detail: 'Try candidate digits d from 9 down to currentDigit + 1.', stepHint: 2},
                {num: '04', word: 'SWAP', detail: 'When last[d] > i, swap digits[i] with digits[last[d]] and exit.', stepHint: 3},
                {num: '05', word: 'PRINT', detail: 'Print the swapped number—or original num if already optimal.', stepHint: 4}
            ],
            dryRunTitle: 'Become the digit optimizer (Trace 98368 with one swap)',
            metric1Label: 'Number state',
            metric2Label: 'Cursor & target digit',
            items: [
                {id: 'i=0', start: 0, end: 9, rangeLabel: 'digit 9', barLabel: '9 (last=0)'},
                {id: 'i=1', start: 0, end: 8, rangeLabel: 'digit 8', barLabel: '8'},
                {id: 'i=2', start: 0, end: 3, rangeLabel: 'digit 3', barLabel: '3 (last=2)'},
                {id: 'i=3', start: 0, end: 6, rangeLabel: 'digit 6', barLabel: '6 (last=3)'},
                {id: 'i=4', start: 0, end: 8, rangeLabel: 'digit 8', barLabel: '8 (last=4)'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: '98368', metric2: 'Build last[10]', endNumeric: null, wordIndex: 0, statuses: ['last[9]=0', 'Wait', 'last[3]=2', 'last[6]=3', 'last[8]=4'], note: 'Record the last index of each digit: last[9]=0, last[3]=2, last[6]=3, last[8]=4. Now scan from the leftmost index i = 0.'},
                {idx: 0, metric1: '98368', metric2: 'i=0 · digit 9', endNumeric: 9, wordIndex: 1, statuses: ['✓ Already max', 'Waiting', 'Waiting', 'Waiting', 'Waiting'], note: 'Inspect i=0 (digit 9): loop for d = 9; d > 9 stops immediately—9 cannot be improved. Move to i = 1.'},
                {idx: 1, metric1: '98368', metric2: 'i=1 · try d=9', endNumeric: 8, wordIndex: 2, statuses: ['× last[9]=0<=1', '✓ Keep 8', 'Waiting', 'Waiting', 'Waiting'], note: 'Inspect i=1 (digit 8): only d = 9 > 8, but last[9] = 0 is NOT > 1 (lies to the left!). Skip swap and move to i = 2.'},
                {idx: 2, metric1: '98368', metric2: 'i=2 · d=8 (>3)', endNumeric: 3, wordIndex: 3, statuses: ['× last[9]=0<=2', 'Keep 8', '✓ Swap i=2', '6', '✓ j=last[8]=4'], note: 'Inspect i=2 (digit 3): d=9 skips (last[9]=0<=2), d=8 matches because last[8]=4 > 2! Rightmost 8 wins over index 1.'},
                {idx: 4, metric1: '98863', metric2: 'Swapped & Return', endNumeric: 8, wordIndex: 4, statuses: ['9', '8', '✓ Now 8', '6', '✓ Now 3'], note: 'Swap digits[2] (3) and digits[4] (8) -> print 98863 and return immediately! Only 1 swap performed.'}
            ],
            coreTitle: 'Greedy Swap Core',
            coreCaption: 'Core Intelligence (Earliest Upgrade + Last Occurrence)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'Original BufferedReader Java Solution',
            complexity: 'Complexity: O(n) time · O(1) space (10 digits)',
            defaultDictIdx: 5,
            syntaxRows: [
                {syntax: 'num.toCharArray()', human: 'Split number string into editable digits', coreMatch: 'toCharArray'},
                {syntax: 'int[] last = new int[10];', human: 'Track last position of digits 0–9', coreMatch: 'int[] last'},
                {syntax: "last[digits[i] - '0'] = i;", human: 'Save rightmost occurrence index', coreMatch: "last[digits[i] - '0']"},
                {syntax: "int currentDigit = digits[i] - '0';", human: 'Read left-to-right digit value', coreMatch: 'currentDigit'},
                {syntax: 'for (int d = 9; d > currentDigit; d--)', human: 'Check largest upgrade digit first', coreMatch: 'int d = 9'},
                {syntax: 'if (last[d] > i)', human: 'Ensure larger digit sits to the right', coreMatch: 'last[d] > i'},
                {syntax: 'int j = last[d];', human: 'Pick rightmost copy to push small digit far right', coreMatch: 'int j = last[d]'},
                {syntax: 'digits[i] = digits[j]; ... return;', human: 'Perform exactly one swap and stop', coreMatch: 'digits[i] = digits[j]'},
                {syntax: 'System.out.println(num);', human: 'Already optimal; return original number', coreMatch: 'System.out.println(num)'}
            ],
            coreJavaLines: [
                'for (int i = 0; i < digits.length; i++) {',
                "    int currentDigit = digits[i] - '0';",
                '    for (int d = 9; d > currentDigit; d--) {',
                '        if (last[d] > i) {',
                '            int j = last[d];',
                '            char temp = digits[i];',
                '            digits[i] = digits[j];',
                '            digits[j] = temp;',
                '            System.out.println(new String(digits));',
                '            return;',
                '        }',
                '    }',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        String num = sc.next().trim();',
                '        char[] digits = num.toCharArray();',
                '        int[] last = new int[10];',
                '        Arrays.fill(last, -1);',
                '        for (int i = 0; i < digits.length; i++) {',
                "            last[digits[i] - '0'] = i;",
                '        }',
                '        for (int i = 0; i < digits.length; i++) {',
                "            int currentDigit = digits[i] - '0';",
                '            for (int d = 9; d > currentDigit; d--) {',
                '                if (last[d] > i) {',
                '                    int j = last[d];',
                '                    char temp = digits[i];',
                '                    digits[i] = digits[j];',
                '                    digits[j] = temp;',
                '                    System.out.println(new String(digits));',
                '                    return;',
                '                }',
                '            }',
                '        }',
                '        System.out.println(num);',
                '    }',
                '}'
            ],
            productionJavaLines: [
                'import java.io.*;',
                'import java.util.*;',
                '',
                'public class Solution {',
                '    public static void main(String[] args) throws IOException {',
                '        BufferedReader br = new BufferedReader(',
                '            new InputStreamReader(System.in)',
                '        );',
                '        String num = br.readLine().trim();',
                '        char[] digits = num.toCharArray();',
                '        int[] last = new int[10];',
                '        Arrays.fill(last, -1);',
                '        for (int i = 0; i < digits.length; i++) {',
                "            last[digits[i] - '0'] = i;",
                '        }',
                '        for (int i = 0; i < digits.length; i++) {',
                "            int currentDigit = digits[i] - '0';",
                '            for (int d = 9; d > currentDigit; d--) {',
                '                if (last[d] > i) {',
                '                    int j = last[d];',
                '                    char temp = digits[i];',
                '                    digits[i] = digits[j];',
                '                    digits[j] = temp;',
                '                    System.out.println(new String(digits));',
                '                    return;',
                '                }',
                '            }',
                '        }',
                '        System.out.println(num);',
                '    }',
                '}'
            ],
            accuracyChecklist: [
                'I read the number as a String/char[] instead of overflow-prone int.',
                'I initialized last[0..9] to -1 before recording digit indices.',
                'I recorded the LAST (rightmost) index of each digit, never the first.',
                'I scanned position i from 0 onward so the earliest place upgrades first.',
                'I tested candidate digits d downward from 9 down to currentDigit + 1.',
                'I checked last[d] > i strictly before performing the swap.',
                'I returned immediately after one swap and handled no-swap optimal numbers.'
            ],
            testScenarios: [
                {scenario: 'Already descending (9876)', expectedText: '9876 (no swap needed)', label: 'Optimal descending digits (9876)', input: '9876', expected: '9876'},
                {scenario: 'Duplicate max digit trap (1993)', expectedText: '9913 (not 9193)', label: 'Duplicate best digit trap (1993)', input: '1993', expected: '9913'},
                {scenario: 'Standard upgrade at index 0 (2736)', expectedText: '7236', label: 'Simple swap (2736)', input: '2736', expected: '7236'},
                {scenario: 'Episode 003 dry-run trace (98368)', expectedText: '98863', label: 'Mid-string swap (98368)', input: '98368', expected: '98863'},
                {scenario: 'Single digit (7)', expectedText: '7', label: 'Single digit (7)', input: '7', expected: '7'},
                {scenario: 'All identical digits (5555)', expectedText: '5555', label: 'Repeated identical digits (5555)', input: '5555', expected: '5555'},
                {scenario: 'Trailing peak across zeros (100009)', expectedText: '900001', label: 'Large span swap across zeros (100009)', input: '100009', expected: '900001'}
            ],
            reconstructHint: 'Input format: a non-negative integer string num. Perform at most one digit swap to maximize the value and return the resulting numeric string.',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Max Digit Swap: RECORD (last[0..9]) · SCAN (left->right) · SEARCH (9->d+1) · SWAP · PRINT\n  const num = input.trim();\n  const digits = num.split("");\n  const last = Array(10).fill(-1);\n  for (let i = 0; i < digits.length; i++) last[Number(digits[i])] = i;\n  // Scan earliest position i and swap with largest rightmost digit d > digits[i]:\n  return num;\n}'
        },
        {
            id: 'ep004',
            tabLabel: 'Episode 004 · Emergency Supply Drone',
            eyebrow: 'Coding Too Simple With Kapil · Episode 004',
            title: 'Emergency Supply Drone – Maximizing Resource Value Delivery',
            lede: 'An emergency supply drone has a strict payload capacity. Prioritize supplies with the highest value per kilogram, skip non-positive items, and split the final crate fractionally.',
            analogyEyebrow: '1. Forget the code · Understand the drone payload choice',
            analogySub: 'Value-to-weight density · Take highest ratio first · Split last crate',
            analogyDesc: 'Imagine loading gold dust, medicine kits, and water bottles into a weight-limited drone. You always load the crate worth the most per kilogram first—and if the next crate is too heavy, scoop whatever fraction fits!',
            fiveWords: [
                {num: '01', word: 'READ', detail: 'Read n, drone capacity, and every crate’s (value, weight) pair.', stepHint: 0},
                {num: '02', word: 'RATIO', detail: 'Compute value / weight density (guard weight == 0 safely).', stepHint: 0},
                {num: '03', word: 'SORT', detail: 'Rank crates by value-to-weight ratio in descending order.', stepHint: 0},
                {num: '04', word: 'LOAD', detail: 'Skip value <= 0; load full crate if it fits, else fractional slice.', stepHint: 2},
                {num: '05', word: 'PRINT', detail: 'Stop when capacity reaches 0 and print totalValue to 2 decimals.', stepHint: 4}
            ],
            dryRunTitle: 'Become the drone dispatcher (Capacity = 10 kg, 4 sorted crates)',
            metric1Label: 'Loaded value',
            metric2Label: 'Remaining capacity',
            items: [
                {id: 'C1', start: 0, end: 2, rangeLabel: 'v=60, w=2', barLabel: '30.0/kg · 2 kg'},
                {id: 'C2', start: 0, end: 5, rangeLabel: 'v=100, w=5', barLabel: '20.0/kg · 5 kg'},
                {id: 'C3', start: 0, end: 6, rangeLabel: 'v=90, w=6', barLabel: '15.0/kg · 6 kg'},
                {id: 'C4', start: 0, end: 4, rangeLabel: 'v=40, w=4', barLabel: '10.0/kg · 4 kg'}
            ],
            dryRunSteps: [
                {idx: -1, metric1: '0.00', metric2: '10 kg open', endNumeric: 10, wordIndex: 2, statuses: ['Ratio 30.0', 'Ratio 20.0', 'Ratio 15.0', 'Ratio 10.0'], note: 'Compute ratio = value / weight for all 4 crates and sort descending: C1 (30.0), C2 (20.0), C3 (15.0), C4 (10.0). Drone capacity starts at 10 kg.'},
                {idx: 0, metric1: '60.00', metric2: '8 kg left', endNumeric: 8, wordIndex: 3, statuses: ['✓ Full (+60.00)', 'Waiting', 'Waiting', 'Waiting'], note: 'Inspect C1 (weight 2 <= 10): fits completely! Add full value 60.00 -> totalValue = 60.00, remaining capacity = 8 kg.'},
                {idx: 1, metric1: '160.00', metric2: '3 kg left', endNumeric: 3, wordIndex: 3, statuses: ['✓ Full (+60.00)', '✓ Full (+100.00)', 'Waiting', 'Waiting'], note: 'Inspect C2 (weight 5 <= 8): fits completely! Add full value 100.00 -> totalValue = 160.00, remaining capacity = 3 kg.'},
                {idx: 2, metric1: '205.00', metric2: '0 kg left', endNumeric: 0, wordIndex: 3, statuses: ['✓ Full (+60.00)', '✓ Full (+100.00)', '✓ Split 3/6 (+45.00)', 'Waiting'], note: 'Inspect C3 (weight 6 > 3): exceeds capacity! Take fractional slice: ratio 15.0 × 3 kg = +45.00 -> totalValue = 205.00, capacity = 0.'},
                {idx: 3, metric1: '205.00', metric2: 'Full · Stop', endNumeric: 0, wordIndex: 4, statuses: ['✓ Full (+60.00)', '✓ Full (+100.00)', '✓ Split 3/6 (+45.00)', '× Skipped (Cap=0)'], note: 'Next check: capacity <= 0 -> break immediately! Ignore C4 and print 205.00.'}
            ],
            coreTitle: 'Greedy Payload Loop',
            coreCaption: 'Core Intelligence (Ratio Sort + Fractional Loading)',
            fullCaption: 'Simplified Beginner Scanner Java',
            productionCaption: 'Original BufferedReader Java Solution',
            complexity: 'Complexity: O(n log n) time · O(n) space',
            defaultDictIdx: 5,
            syntaxRows: [
                {syntax: 'weight == 0 ? ... : value / weight', human: 'Compute density & guard zero-weight crates', coreMatch: 'weight == 0'},
                {syntax: 'Arrays.sort(items, (a, b) -> Double.compare(b.ratio, a.ratio))', human: 'Highest value-per-kg first', coreMatch: 'Double.compare'},
                {syntax: 'if (capacity <= 0) break;', human: 'Stop as soon as drone bay is full', coreMatch: 'capacity <= 0'},
                {syntax: 'if (item.value <= 0) continue;', human: 'Skip worthless or negative-value items', coreMatch: 'item.value <= 0'},
                {syntax: 'if (item.weight <= capacity)', human: 'Check if entire crate fits', coreMatch: 'item.weight <= capacity'},
                {syntax: 'totalValue += item.value; capacity -= item.weight;', human: 'Load full crate and shrink spare capacity', coreMatch: 'totalValue += item.value'},
                {syntax: 'totalValue += item.ratio * capacity; capacity = 0;', human: 'Load partial slice using density × remaining kg', coreMatch: 'item.ratio * capacity'},
                {syntax: 'StringTokenizer st = new StringTokenizer(...)', human: 'Fast parse n and capacity on one line', coreMatch: 'StringTokenizer'},
                {syntax: 'System.out.printf(Locale.US, "%.2f%n", totalValue);', human: 'Print rounded value with dot decimal separator', coreMatch: '%.2f%n'}
            ],
            coreJavaLines: [
                'Arrays.sort(items, (a, b) -> Double.compare(b.ratio, a.ratio));',
                'double totalValue = 0.0;',
                'for (int i = 0; i < n; i++) {',
                '    if (capacity <= 0) break;',
                '    Item item = items[i];',
                '    if (item.value <= 0) continue;',
                '    if (item.weight <= capacity) {',
                '        totalValue += item.value;',
                '        capacity -= item.weight;',
                '    } else {',
                '        totalValue += item.ratio * capacity;',
                '        capacity = 0;',
                '    }',
                '}'
            ],
            fullJavaLines: [
                'import java.util.*;',
                '',
                'public class Solution {',
                '    static class Item {',
                '        double value, weight, ratio;',
                '        Item(double value, double weight) {',
                '            this.value = value;',
                '            this.weight = weight;',
                '            ratio = weight == 0 ? (value > 0 ? Double.POSITIVE_INFINITY : 0) : value / weight;',
                '        }',
                '    }',
                '    public static void main(String[] args) {',
                '        Scanner sc = new Scanner(System.in);',
                '        int n = sc.nextInt();',
                '        double capacity = sc.nextDouble();',
                '        Item[] items = new Item[n];',
                '        for (int i = 0; i < n; i++) {',
                '            items[i] = new Item(sc.nextDouble(), sc.nextDouble());',
                '        }',
                '        Arrays.sort(items, (a, b) -> Double.compare(b.ratio, a.ratio));',
                '        double totalValue = 0.0;',
                '        for (int i = 0; i < n; i++) {',
                '            if (capacity <= 0) break;',
                '            Item item = items[i];',
                '            if (item.value <= 0) continue;',
                '            if (item.weight <= capacity) {',
                '                totalValue += item.value;',
                '                capacity -= item.weight;',
                '            } else {',
                '                totalValue += item.ratio * capacity;',
                '                capacity = 0;',
                '            }',
                '        }',
                '        System.out.printf(Locale.US, "%.2f%n", totalValue);',
                '    }',
                '}'
            ],
            productionJavaLines: [
                'import java.io.*;',
                'import java.util.*;',
                '',
                'public class Solution {',
                '    static class Item {',
                '        double value;',
                '        double weight;',
                '        double ratio;',
                '',
                '        Item(double value, double weight) {',
                '            this.value = value;',
                '            this.weight = weight;',
                '            if (weight == 0) {',
                '                ratio = value > 0 ? Double.POSITIVE_INFINITY : 0;',
                '            } else {',
                '                ratio = value / weight;',
                '            }',
                '        }',
                '    }',
                '',
                '    public static void main(String[] args) throws IOException {',
                '        BufferedReader br = new BufferedReader(',
                '            new InputStreamReader(System.in)',
                '        );',
                '        StringTokenizer st = new StringTokenizer(br.readLine());',
                '        int n = Integer.parseInt(st.nextToken());',
                '        double capacity = Double.parseDouble(st.nextToken());',
                '        Item[] items = new Item[n];',
                '        for (int i = 0; i < n; i++) {',
                '            st = new StringTokenizer(br.readLine());',
                '            double value = Double.parseDouble(st.nextToken());',
                '            double weight = Double.parseDouble(st.nextToken());',
                '            items[i] = new Item(value, weight);',
                '        }',
                '        // Sort by value-to-weight ratio in descending order.',
                '        Arrays.sort(items, (a, b) -> Double.compare(b.ratio, a.ratio));',
                '        double totalValue = 0.0;',
                '        for (int i = 0; i < n; i++) {',
                '            if (capacity <= 0) {',
                '                break;',
                '            }',
                '            Item item = items[i];',
                '            // Ignore items that add no positive value.',
                '            if (item.value <= 0) {',
                '                continue;',
                '            }',
                '            // Take the complete item if it fits.',
                '            if (item.weight <= capacity) {',
                '                totalValue += item.value;',
                '                capacity -= item.weight;',
                '            } else {',
                '                // Take only the fraction that fits.',
                '                totalValue += item.ratio * capacity;',
                '                capacity = 0;',
                '            }',
                '        }',
                '        System.out.printf(Locale.US, "%.2f%n", totalValue);',
                '    }',
                '}'
            ],
            accuracyChecklist: [
                'I parsed n as int and capacity, value, weight as floating-point doubles.',
                'I handled weight == 0 cleanly (Infinity for value > 0, else 0) to avoid NaN.',
                'I used Double.compare(b.ratio, a.ratio) instead of subtraction in the comparator.',
                'I broke out of the loading loop as soon as capacity <= 0.',
                'I skipped items with item.value <= 0 before loading.',
                'I added item.ratio * capacity for partial crates and set capacity = 0.',
                'I printed totalValue formatted to two decimal places using Locale.US.'
            ],
            testScenarios: [
                {scenario: 'Zero drone capacity (cap = 0)', expectedText: '0.00', label: 'Zero capacity (3 items, cap=0)', input: '3 0\n60 2\n100 5\n90 6', expected: '0.00'},
                {scenario: 'Exact full load without split', expectedText: '100.00', label: 'Exact capacity fit (cap=10)', input: '3 10\n60 6\n40 4\n32 8', expected: '100.00'},
                {scenario: 'Unsorted Episode 004 dry-run (fractional split)', expectedText: '205.00', label: 'Dry-run trace unsorted (4 items, cap=10)', input: '4 10\n40 4\n90 6\n60 2\n100 5', expected: '205.00'},
                {scenario: 'Zero-weight positive value boost', expectedText: '90.00 (no div-by-zero NaN)', label: 'Zero-weight bonus crate (v=50, w=0)', input: '3 5\n50 0\n30 5\n40 5', expected: '90.00'},
                {scenario: 'Zero & negative value crates skipped', expectedText: '24.00 (ignore <= 0 values)', label: 'Non-positive value filter (cap=10)', input: '4 10\n0 0\n-40 2\n-10 0\n24 4', expected: '24.00'},
                {scenario: 'Excess capacity with decimals', expectedText: '48.25', label: 'Total weight lighter than capacity (cap=50)', input: '3 50\n12.5 3\n20 4\n15.75 5', expected: '48.25'},
                {scenario: 'Repeating fractional split rounding', expectedText: '23.33', label: 'Repeating decimal ratio (10/3 split)', input: '3 5\n10 3\n20 4\n15 6', expected: '23.33'}
            ],
            reconstructHint: 'Input format: first line "n capacity", followed by n lines of "value weight". Sort by descending value/weight ratio (with weight==0 safety), skip value <= 0, load full or fractional crates, and return totalValue formatted to 2 decimal places (.toFixed(2)).',
            reconstructionStarter: 'function solve(input) {\n  // Reconstruct Emergency Supply Drone: READ · RATIO (w==0 guard) · SORT desc · LOAD (skip v<=0) · PRINT (.2f)\n  const tokens = input.trim().split(/\\s+/).map(Number);\n  const n = tokens[0] || 0;\n  let capacity = tokens[1] || 0;\n  const items = [];\n  for (let i = 0; i < n; i++) {\n    const value = tokens[2 + 2 * i];\n    const weight = tokens[3 + 2 * i];\n    const ratio = weight === 0 ? (value > 0 ? Infinity : 0) : value / weight;\n    items.push({value, weight, ratio});\n  }\n  // Sort descending by ratio and accumulate fractional load below:\n  return (0).toFixed(2);\n}'
        }
    ];

    const seriesStages = [
        ['01', 'Real-life analogy', 'Understand the problem without programming.'],
        ['02', 'Visual thinking', 'See how the solution works.'],
        ['03', 'English algorithm', 'Reduce the solution to simple instructions.'],
        ['04', 'Syntax dictionary', 'Translate human language into code.'],
        ['05', 'Minimum viable code', 'Remove unnecessary complexity.'],
        ['06', 'Core intelligence', 'Isolate the most important lines.'],
        ['07', 'Interactive dry run', 'Become the compiler yourself.'],
        ['08', 'Zero-error checklist', 'Prevent common programming mistakes.'],
        ['09', 'Test-case thinking', 'Think beyond sample inputs.'],
        ['10', 'Independent reconstruction', 'Close the reference and write it yourself.']
    ];
    const initiatives = [
        ['Aptitude to Algorithm', 'Develop logical thinking'],
        ['DSA Unfiltered With Kapil', 'Understand algorithms through real life'],
        ['DSA Journey With Kapil', 'Solve competitive programming problems'],
        ['Coding Too Simple With Kapil', 'Write code independently without cramming'],
        ['Speak Less, Do More', 'Build practical solutions using AI']
    ];

    const epPrefKey = 'jiet.cts.episode';
    let activeEpisodeId = episodes.some(e => e.id === read(epPrefKey)) ? read(epPrefKey) : 'f01';

    const drawEpisode = () => {
        const ep = episodes.find(e => e.id === activeEpisodeId) || episodes[0];
        const checkKey = 'jiet.cts.' + ep.id + '.checks';
        const draftKey = 'jiet.cts.' + ep.id + '.draft';
        const readChecks = () => { try { return JSON.parse(read(checkKey) || '{}'); } catch { return {}; } };

        main.innerHTML =
            '<section class="wrap section cts-page">' +
                intro +
                '<div class="cts-hero card">' +
                    '<div class="cts-hero-copy">' +
                        '<div class="filter-bar" role="tablist" aria-label="Select Coding Too Simple Episode">' +
                            episodes.map(item =>
                                '<button type="button" class="filter-tab' + (item.id === ep.id ? ' is-active' : '') + '" data-cts-ep="' + item.id + '">' + escape(item.tabLabel) + '</button>'
                            ).join('') +
                        '</div>' +
                        '<p class="eyebrow">' + escape(ep.eyebrow) + '</p>' +
                        '<h2>' + escape(ep.title) + '</h2>' +
                        '<p class="lede">' + escape(ep.lede) + '</p>' +
                        '<blockquote class="cts-philosophy">“Never memorize a program. Understand the problem. Remember the logic. Reconstruct the code.”</blockquote>' +
                    '</div>' +
                '</div>' +
                '<section class="card cts-section">' +
                    '<div class="studio-box-head">' +
                        '<div><p class="eyebrow">' + escape(ep.analogyEyebrow) + '</p><h3>Remember just five English words</h3></div>' +
                        '<span class="where">' + escape(ep.analogySub) + '</span>' +
                    '</div>' +
                    '<p class="where">' + escape(ep.analogyDesc) + '</p>' +
                    '<div class="cts-words-grid" id="cts-words">' +
                        ep.fiveWords.map((w, wi) =>
                            '<button type="button" class="cts-word-card' + (wi === 0 ? ' is-active' : '') + '" data-cts-word="' + wi + '">' +
                                '<span class="cts-word-num">' + w.num + '</span>' +
                                '<strong>' + w.word + '</strong>' +
                                '<span>' + escape(w.detail) + '</span>' +
                            '</button>'
                        ).join('') +
                    '</div>' +
                '</section>' +
                '<section class="card cts-section">' +
                    '<div class="studio-box-head">' +
                        '<div><p class="eyebrow">2. Interactive Dry Run</p><h3>' + escape(ep.dryRunTitle) + '</h3></div>' +
                        '<div class="sim-step-badge" id="cts-step-label">Step 1 / ' + ep.dryRunSteps.length + '</div>' +
                    '</div>' +
                    '<div class="sim-workspace cts-dry-workspace">' +
                        '<div class="sim-stage cts-timeline-stage">' +
                            '<div class="cts-timeline-axis">' + Array.from({length: 10}, (_, t) => '<span>' + t + '</span>').join('') + '</div>' +
                            '<div id="cts-activity-rows" class="cts-activity-rows" aria-live="polite"></div>' +
                        '</div>' +
                        '<div class="sim-controls-deck">' +
                            '<div class="cts-metrics-pair">' +
                                '<div><span class="where">' + escape(ep.metric1Label) + '</span><strong id="cts-sel-count">0</strong></div>' +
                                '<div><span class="where">' + escape(ep.metric2Label) + '</span><strong id="cts-avail-from">Ready</strong></div>' +
                            '</div>' +
                            '<p class="sim-note" id="cts-step-note"></p>' +
                            '<div class="sim-btn-row">' +
                                '<button type="button" class="secondary" id="cts-prev">Previous</button>' +
                                '<button type="button" id="cts-next">Next</button>' +
                                '<button type="button" class="secondary" id="cts-reset">Reset</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</section>' +
                '<section class="card cts-section">' +
                    '<div class="studio-box-head">' +
                        '<div><p class="eyebrow">3 &amp; 4. Simplify Java &amp; Separate Syntax from Intelligence</p><h3>Isolate the decision logic from boilerplate</h3></div>' +
                        '<div class="filter-bar" role="tablist">' +
                            '<button type="button" class="filter-tab is-active" data-code-view="core">' + escape(ep.coreTitle) + '</button>' +
                            '<button type="button" class="filter-tab" data-code-view="full">Simplified Scanner Java</button>' +
                            (ep.productionJavaLines ? '<button type="button" class="filter-tab" data-code-view="prod">BufferedReader Java</button>' : '') +
                        '</div>' +
                    '</div>' +
                    '<div class="cts-syntax-grid">' +
                        '<div>' +
                            '<p class="where">Click any row to highlight how plain English maps directly into Java syntax:</p>' +
                            '<div class="cts-dict-list" id="cts-dict">' +
                                ep.syntaxRows.map((row, ri) =>
                                    '<button type="button" class="cts-dict-row' + (ri === ep.defaultDictIdx ? ' is-active' : '') + '" data-dict-idx="' + ri + '">' +
                                        '<code>' + escape(row.syntax) + '</code>' +
                                        '<span>' + escape(row.human) + '</span>' +
                                    '</button>'
                                ).join('') +
                            '</div>' +
                        '</div>' +
                        '<div class="cts-code-box">' +
                            '<div class="studio-box-head"><strong id="cts-code-caption">' + escape(ep.coreCaption) + '</strong><span class="where">' + escape(ep.complexity) + '</span></div>' +
                            '<div class="cts-code-lines" id="cts-code-lines"></div>' +
                        '</div>' +
                    '</div>' +
                '</section>' +
                '<section class="cts-split-two">' +
                    '<section class="card">' +
                        '<div class="studio-box-head">' +
                            '<div><p class="eyebrow">5. First-Attempt Accuracy Checklist</p><h3>Pre-submission HackerRank validation</h3></div>' +
                            '<strong class="sim-step-badge" id="cts-check-count">0/7</strong>' +
                        '</div>' +
                        '<div class="cts-checklist" id="cts-checklist"></div>' +
                        '<div class="toolbar"><button type="button" class="secondary" id="cts-check-reset">Reset Checklist</button></div>' +
                    '</section>' +
                    '<section class="card">' +
                        '<p class="eyebrow">6. Test Before Submitting</p>' +
                        '<h3>Seven edge-case &amp; trap scenarios</h3>' +
                        '<div class="table-scroll"><table><thead><tr><th scope="col">Scenario</th><th scope="col">Expected output</th></tr></thead><tbody>' +
                            ep.testScenarios.map(s => '<tr><td>' + escape(s.scenario) + '</td><td><strong>' + escape(s.expectedText) + '</strong></td></tr>').join('') +
                        '</tbody></table></div>' +
                        '<p class="where">Zero errors on the first attempt is our training target—always verify problem constraints and hidden boundary inputs.</p>' +
                    '</section>' +
                '</section>' +
                '<section class="card cts-section">' +
                    '<div class="studio-box-head">' +
                        '<div><p class="eyebrow">Stage 10 · Independent Reconstruction</p><h3>Close the reference and write it yourself</h3></div>' +
                        '<span class="studio-verified-flag" id="cts-reconstruct-flag">Test against 7 boundary cases</span>' +
                    '</div>' +
                    '<p class="where">' + escape(ep.reconstructHint) + '</p>' +
                    '<textarea class="editor" id="cts-editor" spellcheck="false" autocapitalize="off" aria-label="Independent reconstruction code editor"></textarea>' +
                    '<div class="code-actions">' +
                        '<button type="button" id="cts-grade-btn">Run &amp; Grade 7 Boundary Cases</button>' +
                        '<button type="button" class="secondary" id="cts-reset-code">Reset Starter</button>' +
                    '</div>' +
                    '<p class="status" id="cts-grade-status" role="status">Runs inside our isolated Web Worker sandbox with instant feedback across all 7 scenarios.</p>' +
                    '<div class="practice-results" id="cts-grade-results" aria-live="polite"></div>' +
                '</section>' +
                '<section class="card cts-section">' +
                    '<p class="eyebrow">Permanent 10-Stage Series Framework</p>' +
                    '<h3>Every episode of Coding Too Simple With Kapil follows this exact blueprint</h3>' +
                    '<div class="cts-stages-grid">' +
                        seriesStages.map(([num, title, desc]) =>
                            '<article class="cts-stage-item"><span class="cts-word-num">' + num + '</span><strong>' + escape(title) + '</strong><p>' + escape(desc) + '</p></article>'
                        ).join('') +
                    '</div>' +
                    '<h3 class="reward-subhead">How this complements Kapil’s ecosystem</h3>' +
                    '<div class="table-scroll"><table><thead><tr><th scope="col">Initiative</th><th scope="col">Learning objective</th></tr></thead><tbody>' +
                        initiatives.map(([init, obj]) => '<tr><td><strong>' + escape(init) + '</strong></td><td>' + escape(obj) + '</td></tr>').join('') +
                    '</tbody></table></div>' +
                '</section>' +
            '</section>';

        document.querySelectorAll('[data-cts-ep]').forEach(btn => {
            btn.onclick = () => {
                activeEpisodeId = btn.dataset.ctsEp;
                write(epPrefKey, activeEpisodeId);
                drawEpisode();
            };
        });

        let stepIdx = 0, activeWord = 0;
        const renderWords = () => document.querySelectorAll('[data-cts-word]').forEach((btn, i) => btn.classList.toggle('is-active', i === activeWord));
        const renderDryRun = () => {
            const st = ep.dryRunSteps[stepIdx];
            document.querySelector('#cts-step-label').textContent = 'Step ' + (stepIdx + 1) + ' / ' + ep.dryRunSteps.length;
            document.querySelector('#cts-sel-count').textContent = String(st.metric1);
            document.querySelector('#cts-avail-from').textContent = st.metric2;
            document.querySelector('#cts-step-note').textContent = st.note;
            document.querySelector('#cts-prev').disabled = stepIdx === 0;
            document.querySelector('#cts-next').disabled = stepIdx === ep.dryRunSteps.length - 1;
            activeWord = st.wordIndex;
            renderWords();
            document.querySelector('#cts-activity-rows').innerHTML = ep.items.map((act, i) => {
                const status = st.statuses[i], isCur = st.idx === i;
                const cls = status.startsWith('✓') ? 'is-selected' : status.startsWith('×') ? 'is-conflict' : '';
                const rangeText = act.rangeLabel || ('[' + act.start + ', ' + act.end + ']');
                const barText = act.barLabel || (act.start + '–' + act.end);
                return '<div class="cts-act-row ' + cls + (isCur ? ' is-current' : '') + '">' +
                    '<span class="cts-act-id">' + act.id + '</span>' +
                    '<span class="cts-act-range">' + escape(rangeText) + '</span>' +
                    '<div class="cts-act-track">' +
                        (st.endNumeric !== null ? '<div class="cts-avail-line" style="left:' + (st.endNumeric / 10) * 100 + '%"></div>' : '') +
                        '<div class="cts-act-bar" style="left:' + (act.start / 10) * 100 + '%;width:' + ((act.end - act.start) / 10) * 100 + '%">' + escape(barText) + '</div>' +
                    '</div>' +
                    '<span class="cts-act-decision">' + escape(status) + '</span>' +
                '</div>';
            }).join('');
        };
        document.querySelector('#cts-prev').onclick = () => { stepIdx = Math.max(0, stepIdx - 1); renderDryRun(); };
        document.querySelector('#cts-next').onclick = () => { stepIdx = Math.min(ep.dryRunSteps.length - 1, stepIdx + 1); renderDryRun(); };
        document.querySelector('#cts-reset').onclick = () => { stepIdx = 0; renderDryRun(); };
        document.querySelectorAll('[data-cts-word]').forEach(btn => btn.onclick = () => { activeWord = Number(btn.dataset.ctsWord); renderWords(); });
        renderDryRun();

        let codeView = 'core', activeDictIdx = ep.defaultDictIdx;
        const renderCodeView = () => {
            const lines = codeView === 'core' ? ep.coreJavaLines : (codeView === 'prod' && ep.productionJavaLines ? ep.productionJavaLines : ep.fullJavaLines);
            const caption = codeView === 'core' ? ep.coreCaption : (codeView === 'prod' && ep.productionCaption ? ep.productionCaption : ep.fullCaption);
            const token = ep.syntaxRows[activeDictIdx]?.coreMatch || '';
            document.querySelector('#cts-code-caption').textContent = caption;
            document.querySelector('#cts-code-lines').innerHTML = lines.map((line, li) => '<div class="cts-code-line' + (token && line.includes(token) ? ' is-highlighted' : '') + '"><span>' + String(li + 1).padStart(2, '0') + '</span><code>' + escape(line || ' ') + '</code></div>').join('');
            document.querySelectorAll('[data-dict-idx]').forEach(btn => btn.classList.toggle('is-active', Number(btn.dataset.dictIdx) === activeDictIdx));
            document.querySelectorAll('[data-code-view]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.codeView === codeView));
        };
        document.querySelectorAll('[data-dict-idx]').forEach(btn => btn.onclick = () => {
            activeDictIdx = Number(btn.dataset.dictIdx);
            const tok = ep.syntaxRows[activeDictIdx].coreMatch;
            if (codeView === 'core' && !ep.coreJavaLines.some(l => l.includes(tok))) codeView = 'full';
            if (codeView === 'prod' && ep.productionJavaLines && !ep.productionJavaLines.some(l => l.includes(tok))) codeView = 'full';
            renderCodeView();
        });
        document.querySelectorAll('[data-code-view]').forEach(btn => btn.onclick = () => { codeView = btn.dataset.codeView; renderCodeView(); });
        renderCodeView();

        const checklistEl = document.querySelector('#cts-checklist'), checkCountEl = document.querySelector('#cts-check-count');
        const renderChecklist = () => {
            const map = readChecks(), count = ep.accuracyChecklist.filter((_, i) => map[i]).length;
            checkCountEl.textContent = count + '/7';
            checklistEl.innerHTML = ep.accuracyChecklist.map((label, i) => '<label class="cts-check-item' + (map[i] ? ' is-done' : '') + '"><input type="checkbox" data-cts-check="' + i + '"' + (map[i] ? ' checked' : '') + '><span>' + escape(label) + '</span></label>').join('');
            checklistEl.querySelectorAll('[data-cts-check]').forEach(cb => cb.onchange = () => {
                const nextMap = readChecks();
                if (cb.checked) nextMap[cb.dataset.ctsCheck] = true; else delete nextMap[cb.dataset.ctsCheck];
                write(checkKey, JSON.stringify(nextMap));
                renderChecklist();
            });
        };
        document.querySelector('#cts-check-reset').onclick = () => { write(checkKey, '{}'); renderChecklist(); };
        renderChecklist();

        const editor = document.querySelector('#cts-editor'), statusEl = document.querySelector('#cts-grade-status'), resultsEl = document.querySelector('#cts-grade-results'), flagEl = document.querySelector('#cts-reconstruct-flag');
        const cases = ep.testScenarios.map(s => ({label: s.label, input: s.input, expected: s.expected}));
        editor.value = read(draftKey) ?? ep.reconstructionStarter;
        editor.oninput = () => write(draftKey, editor.value);
        resultsEl.innerHTML = renderTestResultGrid(cases);
        document.querySelector('#cts-reset-code').onclick = () => { editor.value = ep.reconstructionStarter; write(draftKey, editor.value); resultsEl.innerHTML = renderTestResultGrid(cases); statusEl.textContent = 'Starter template restored.'; };
        const gradeBtn = document.querySelector('#cts-grade-btn');
        gradeBtn.onclick = async () => {
            const code = editor.value;
            if (!code.trim()) { statusEl.textContent = 'Write your solution before grading.'; return; }
            gradeBtn.disabled = true;
            statusEl.textContent = 'Running all 7 ' + ep.id.toUpperCase() + ' boundary scenarios…';
            try {
                const results = await runJavaScriptCases(code, cases);
                resultsEl.innerHTML = renderTestResultGrid(cases, results);
                const passed = results.filter(r => r.pass).length;
                if (passed === cases.length) {
                    markStudioSolved('cts-' + ep.id);
                    flagEl.textContent = '✓ Verified · 7/7 boundary tests passed';
                    statusEl.textContent = 'All 7 boundary test cases passed! Independent reconstruction complete.';
                } else {
                    statusEl.textContent = passed + ' / ' + cases.length + ' boundary scenarios passed. Inspect failed details below.';
                }
            } catch (err) { statusEl.textContent = err?.message || String(err); }
            finally { gradeBtn.disabled = false; }
        };
    };

    drawEpisode();
}

async function render() {
    const version=++renderVersion;
    const current=route();
    const date=istDate(now()).date;
    const portalOpen=isPortalOpen();
    const needsGate = forceDeviceGate || !deviceMode || (!profile && !offlineMode && !guestUnlocked);
    activeKey=current+date+':'+(portalOpen?'1':'0')+':'+(profile?.admin?'A':profile?'L':'G')+':'+(deviceMode||'u')+(guestUnlocked?'1':'0')+(forceDeviceGate?'F':'0');
    const navRoute=current.startsWith('#lesson')?'#path':current;
    document.querySelectorAll('nav a').forEach(a=>a.hash===navRoute ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    const adminLinkEl = document.querySelector('#admin-link');
    if (adminLinkEl) adminLinkEl.hidden = !profile?.admin;
    refreshHeader();
    syncDeviceChrome(navRoute);
    try {
        if (needsGate) {
            drawOnboardingGate();
            return;
        }
        document.body.classList.remove('is-onboarding');
        if (!profile?.admin && (!portalOpen || (profileError && /8:00 AM to 8:00 PM IST/i.test(profileError)))) {
            if (current==='#admin' && !profile) { showGoogleGate('Admin sign-in'); return; }
            drawPortalClosed();
            return;
        }
        if (current==='#home') { drawHome(); return; }
        if (current==='#roadmap') { drawRoadmap(); return; }
        if (current==='#simple-coding') { renderCodingTooSimple({main, intro, escape, read, write, runJavaScriptCases, renderTestResultGrid}); return; }
        if (current==='#aptitude') { drawAptitudeStudio(); return; }
        if (current==='#soft-skills') { drawSoftSkillsStudio(); return; }
        if (current==='#cyber') { drawCyberStudio(); return; }
        if (current==='#ai-ds') { drawAiDsStudio(); return; }
        if (current==='#path') { drawPath(); return; }
        if (current==='#placements') { drawPlacements(); return; }
        if (current==='#visual-lab') { drawVisualLab(); return; }
        if (!profile) {showGoogleGate(current==='#admin'?'Admin sign-in':'Sign in with Google');return;}
        if (current==='#rewards') {drawRewards();return;}
        if (current==='#profile') {drawProfile();return;}
        if (current==='#notifications') {drawNotifications();return;}
        if (current==='#wheel') {drawQuiz('daily');return;}
        if (current.startsWith('#quiz/')) {
            const [,kind,session]=current.split('/');const index=Number(session)-1;
            if(index<0||index>=titles.length){drawPath();return;}
            drawQuiz(kind,index);return;
        }
        if (current==='#admin') {drawAdmin();return;}
        const index=current==='#lesson' ? Math.max(0,titles.findIndex((_,i)=>!completed(i))) : Number(current.split('/')[1])-1;
        if (!Number.isInteger(index)||index<0||index>=titles.length) {drawPath();return;}
        main.innerHTML='<section class="wrap section" role="status">Loading session…</section>';
        try {
            const payload=offlineMode?offlineLesson(index):await apiData('/api/lesson?session='+index);
            if(!payload) throw new Error('Save this session while online before opening it offline.');
            if (version===renderVersion) drawLesson({index,date,topic:payload.topic},payload);
        } catch(error) {
            if (version===renderVersion) main.innerHTML='<section class="wrap section"><h2>Session unavailable</h2><p>'+escape(error.message)+'</p><a href="#path">Back to sessions</a></section>';
        }
    } catch (error) {
        document.body.classList.remove('is-onboarding');
        main.innerHTML='<section class="wrap section simple"><div class="card"><h2>Studio view recovered</h2><p>'+escape(error?.message||'Could not render this section cleanly.')+'</p><a class="button" href="#home">Return Home</a></div></section>';
    }
}
function tick() {
    const time=now();
    const portalOpen=isPortalOpen();
    const clockEl = document.querySelector('#clock');
    const dateEl = document.querySelector('#date');
    if (clockEl) clockEl.textContent=clock.format(time)+' IST';
    if (dateEl) dateEl.textContent=fullDate.format(time)+(portalOpen?' · Open 8 AM–8 PM IST':' · Closed (Opens 8 AM IST)');
    const expectedKey=route()+istDate(time).date+':'+(portalOpen?'1':'0')+':'+(profile?.admin?'A':profile?'L':'G')+':'+(deviceMode||'u')+(guestUnlocked?'1':'0')+(forceDeviceGate?'F':'0');
    if (activeKey!==expectedKey) render();
}
initializeOffline();
tick();
if (navigator.onLine) sync().then(()=>tick()).catch(()=>{});
if (googleHere && navigator.onLine) googleClient().catch(()=>{});
setInterval(tick,1000);
setInterval(async()=>{
    if (!profile || !googleUser || document.hidden) return;
    apiData('/api/profile',{},googleUser).catch(()=>{});
    try {
        const data=await apiData('/api/notifications',{},googleUser);
        refreshHeader(data);
        showNotifications();
        const inbox=document.querySelector('#notification-inbox');
        if (inbox && route()==='#notifications') {
            const list=data.notifications||[];
            inbox.innerHTML=renderNotificationRows(list,data.senderFrom||'');
            const markBtn=document.querySelector('#mark-notifications-read');
            if (markBtn) markBtn.disabled=!list.some(item=>!item.read_at);
        }
    } catch {}
},60000);
addEventListener('hashchange',()=>{render();scrollTo(0,0);});
document.addEventListener('visibilitychange',()=>{if (!document.hidden) tick();});

