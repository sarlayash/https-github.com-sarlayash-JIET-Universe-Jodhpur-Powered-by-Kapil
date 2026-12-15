// Zero-dependency ISO/IEC 18004 QR Code (Versions 1-10, Byte Mode, Level M ECC)
const ALIGNMENT_CENTERS = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
];

// [totalCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW] for Level M (Versions 1..10)
const VERSION_M_SPECS = [
    null,
    [26, 10, 1, 16, 0, 0],
    [44, 16, 1, 28, 0, 0],
    [70, 26, 1, 44, 0, 0],
    [100, 18, 2, 32, 0, 0],
    [134, 24, 2, 43, 0, 0],
    [172, 16, 4, 27, 0, 0],
    [196, 18, 4, 31, 0, 0],
    [242, 22, 2, 38, 2, 39],
    [292, 22, 3, 36, 2, 37],
    [346, 26, 4, 43, 1, 44]
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
            next[j] ^= poly[j];
            next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
    }
    return poly;
}

function rsComputeEcc(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const work = new Uint8Array(data.length + ecCount);
    work.set(data);
    for (let i = 0; i < data.length; i++) {
        const factor = work[i];
        if (factor === 0) continue;
        for (let j = 0; j < gen.length; j++) {
            work[i + j] ^= gfMul(gen[j], factor);
        }
    }
    return work.slice(data.length);
}

function chooseVersionAndEncode(bytes) {
    let version = 0;
    for (let v = 1; v < VERSION_M_SPECS.length; v++) {
        const [, , b1, c1, b2, c2] = VERSION_M_SPECS[v];
        const capBits = (b1 * c1 + b2 * c2) * 8;
        const headerBits = 4 + (v >= 10 ? 16 : 8);
        if (headerBits + bytes.length * 8 <= capBits) {
            version = v;
            break;
        }
    }
    if (!version) throw new Error('QR payload exceeds supported Version 10 capacity.');

    const [, ecPerBlock, b1, c1, b2, c2] = VERSION_M_SPECS[version];
    const totalDataCW = b1 * c1 + b2 * c2;

    const bits = [];
    const pushBits = (val, len) => {
        for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, version >= 10 ? 16 : 8);
    for (const byte of bytes) pushBits(byte, 8);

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
    while (dataCWs.length < totalDataCW) {
        dataCWs.push(padBytes[padIdx % 2]);
        padIdx++;
    }

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < b1; i++) {
        const blk = dataCWs.slice(offset, offset + c1);
        offset += c1;
        dataBlocks.push(blk);
        ecBlocks.push(rsComputeEcc(blk, ecPerBlock));
    }
    for (let i = 0; i < b2; i++) {
        const blk = dataCWs.slice(offset, offset + c2);
        offset += c2;
        dataBlocks.push(blk);
        ecBlocks.push(rsComputeEcc(blk, ecPerBlock));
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

function makeBaseMatrix(version) {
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

    const centers = ALIGNMENT_CENTERS[version];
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

    // Format info reserved slots + dark module
    for (let i = 0; i < 9; i++) {
        if (i !== 6) {
            setFixed(8, i, 0);
            setFixed(i, 8, 0);
        }
    }
    for (let i = size - 8; i < size; i++) setFixed(8, i, 0);
    for (let i = size - 7; i < size; i++) setFixed(i, 8, 0);
    setFixed(size - 8, 8, 1);

    // Version info for >= 7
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

function drawFormatBits(mod, size, maskId) {
    // Error correction level M = 00 -> 5-bit data = (0b00 << 3) | maskId
    const data = maskId;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    const format = ((data << 10) | rem) ^ 0x5412;

    for (let i = 0; i < 15; i++) {
        const bit = (format >> i) & 1;
        // First copy
        if (i < 6) mod[i][8] = bit;
        else if (i < 8) mod[i + 1][8] = bit;
        else mod[size - 15 + i][8] = bit;
        // Second copy
        if (i < 8) mod[8][size - i - 1] = bit;
        else if (i < 9) mod[8][15 - i] = bit;
        else mod[8][14 - i] = bit;
    }
}

const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
];

function scoreMatrix(mod, size) {
    let penalty = 0;
    const countRuns = (isRow) => {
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
    const matchFinder = (line) => {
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

export function encodeQrMatrix(text) {
    const bytes = new TextEncoder().encode(String(text));
    const {version, bits} = chooseVersionAndEncode(bytes);
    const {size, mod, fixed} = makeBaseMatrix(version);

    let bitIdx = 0;
    let dirUp = true;
    for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let i = 0; i < size; i++) {
            const r = dirUp ? size - 1 - i : i;
            for (let dx = 0; dx < 2; dx++) {
                const c = col - dx;
                if (!fixed[r][c]) {
                    mod[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
                }
            }
        }
        dirUp = !dirUp;
    }

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMatrix = null;

    for (let m = 0; m < 8; m++) {
        const candidate = mod.map(row => Int8Array.from(row));
        const fn = MASKS[m];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (!fixed[r][c] && fn(r, c)) candidate[r][c] ^= 1;
            }
        }
        drawFormatBits(candidate, size, m);
        const s = scoreMatrix(candidate, size);
        if (s < bestScore) {
            bestScore = s;
            bestMask = m;
            bestMatrix = candidate;
        }
    }

    return {version, size, mask: bestMask, matrix: bestMatrix};
}

export function renderQrSvg(text, {label = 'QR Code to open mobile workspace'} = {}) {
    const {size, matrix} = encodeQrMatrix(text);
    const quiet = 4;
    const total = size + quiet * 2;
    const parts = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (matrix[r][c]) parts.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
        }
    }
    return (
        `<svg class="qr-svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="${label.replace(/"/g, '&quot;')}" shape-rendering="crispEdges">` +
            `<rect width="${total}" height="${total}" fill="#ffffff" rx="2"/>` +
            `<path d="${parts.join('')}" fill="#0f172a"/>` +
        `</svg>`
    );
}
