export const CTS_PDF_PATH = 'assets/aistudio/Coding_Too_Simple_With_Kapil_a3b768cc.pdf';

const fiveWords = [
    {num: '01', word: 'READ', detail: 'Read all activities (start and finishing times).', stepHint: 0},
    {num: '02', word: 'SORT', detail: 'Arrange them by finishing time ascending.', stepHint: 0},
    {num: '03', word: 'CHECK', detail: 'Ask: Can I attend this activity? (start >= end)', stepHint: 1},
    {num: '04', word: 'UPDATE', detail: 'Increase count and update your next free time (end = finish).', stepHint: 2},
    {num: '05', word: 'PRINT', detail: 'Display the total compatible count.', stepHint: 5}
];

const activities = [
    {id: 'A', start: 1, end: 3},
    {id: 'C', start: 3, end: 4},
    {id: 'B', start: 2, end: 5},
    {id: 'D', start: 4, end: 7},
    {id: 'E', start: 6, end: 9}
];

const dryRunSteps = [
    {
        idx: -1,
        selected: 0,
        availableFrom: 'Any time',
        endNumeric: null,
        wordIndex: 1,
        statuses: ['Waiting', 'Waiting', 'Waiting', 'Waiting', 'Waiting'],
        note: 'Sorted by finishing time: A(1–3), C(3–4), B(2–5), D(4–7), E(6–9). Press Next to trace the 5-line greedy loop.'
    },
    {
        idx: 0,
        selected: 1,
        availableFrom: '3',
        endNumeric: 3,
        wordIndex: 3,
        statuses: ['✓ Selected', 'Waiting', 'Waiting', 'Waiting', 'Waiting'],
        note: 'Check A [1, 3]: start (1) >= -∞ -> Yes! Attend A, set count = 1, and update next free time to 3.'
    },
    {
        idx: 1,
        selected: 2,
        availableFrom: '4',
        endNumeric: 4,
        wordIndex: 3,
        statuses: ['✓ Selected', '✓ Selected', 'Waiting', 'Waiting', 'Waiting'],
        note: 'Check C [3, 4]: start (3) >= 3 -> Yes! Touching boundary is valid. Set count = 2 and free time = 4.'
    },
    {
        idx: 2,
        selected: 2,
        availableFrom: '4',
        endNumeric: 4,
        wordIndex: 2,
        statuses: ['✓ Selected', '✓ Selected', '× Conflict', 'Waiting', 'Waiting'],
        note: 'Check B [2, 5]: start (2) < 4 -> Conflict! B started before C ended at 4, so skip B cleanly.'
    },
    {
        idx: 3,
        selected: 3,
        availableFrom: '7',
        endNumeric: 7,
        wordIndex: 3,
        statuses: ['✓ Selected', '✓ Selected', '× Conflict', '✓ Selected', 'Waiting'],
        note: 'Check D [4, 7]: start (4) >= 4 -> Yes! Attend D, set count = 3, and update free time to 7.'
    },
    {
        idx: 4,
        selected: 3,
        availableFrom: '7',
        endNumeric: 7,
        wordIndex: 4,
        statuses: ['✓ Selected', '✓ Selected', '× Conflict', '✓ Selected', '× Conflict'],
        note: 'Check E [6, 9]: start (6) < 7 -> Conflict! Loop completes and prints 3 meetings selected.'
    }
];

const syntaxRows = [
    {syntax: 'sc.nextInt()', human: 'Read a number', coreMatch: 'sc.nextInt()'},
    {syntax: 'a[i][0]', human: 'Starting time', coreMatch: 'a[i][0]'},
    {syntax: 'a[i][1]', human: 'Finishing time', coreMatch: 'a[i][1]'},
    {syntax: 'Arrays.sort()', human: 'Arrange activities', coreMatch: 'Arrays.sort'},
    {syntax: 'count = 0', human: 'Nothing selected yet', coreMatch: 'int count = 0'},
    {syntax: 'activity[0] >= end', human: 'Am I available?', coreMatch: 'if (activity[0] >= end)'},
    {syntax: 'count++', human: 'Select one more', coreMatch: 'count++'},
    {syntax: 'end = activity[1]', human: 'When will I be free?', coreMatch: 'end = activity[1]'},
    {syntax: 'System.out.println(count)', human: 'Tell me the result', coreMatch: 'System.out.println(count)'}
];

const coreJavaLines = [
    'for (int[] activity : a) {',
    '    if (activity[0] >= end) {',
    '        count++;',
    '        end = activity[1];',
    '    }',
    '}'
];

const fullJavaLines = [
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
];

const accuracyChecklist = [
    'I understood the expected input.',
    'I understood the expected output.',
    'I selected the correct sorting criterion.',
    'I initialized all variables correctly.',
    'I checked the comparison operator >=.',
    'I updated both count and finishing time.',
    'I checked syntax, brackets and edge cases.'
];

const testScenarios = [
    {scenario: 'No activities', expectedText: '0', label: 'Empty schedule (0 activities)', input: '0', expected: '0'},
    {scenario: 'One activity', expectedText: '1', label: 'Single activity', input: '1\n4 8', expected: '1'},
    {scenario: 'Five identical positive-duration activities', expectedText: '1', label: 'Five identical [2, 5] slots', input: '5\n2 5\n2 5\n2 5\n2 5\n2 5', expected: '1'},
    {scenario: 'Five non-overlapping activities', expectedText: '5', label: 'Five disjoint meetings', input: '5\n1 2\n3 4\n5 6\n7 8\n9 10', expected: '5'},
    {scenario: 'Activities touching at their boundaries', expectedText: 'All compatible activities', label: 'Touching boundaries [1,3] [3,5] [5,8]', input: '3\n1 3\n3 5\n5 8', expected: '3'},
    {scenario: 'Negative starting times', expectedText: 'Correct compatible count', label: 'Negative timestamps [-5,-2] [-2,1] [0,4]', input: '3\n-5 -2\n-2 1\n0 4', expected: '2'},
    {scenario: 'Unsorted input (Episode 001 trace)', expectedText: '3 (unsorted A, B, C, D, E)', label: 'Unsorted A, B, C, D, E', input: '5\n1 3\n2 5\n3 4\n4 7\n6 9', expected: '3'}
];

const reconstructionStarter = `function solve(input) {
  // Reconstruct Activity Selection from the 5 words: READ · SORT · CHECK · UPDATE · PRINT
  const nums = input.trim().split(/\\s+/).map(Number);
  if (!nums.length || !nums[0]) return "0";
  const n = nums[0];
  const a = [];
  for (let i = 0; i < n; i++) a.push([nums[1 + 2 * i], nums[2 + 2 * i]]);
  // Complete sorting & the 5-line core greedy check below:
  return "0";
}`;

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

export function renderCodingTooSimple({main, intro, escape, read, write, runJavaScriptCases, renderTestResultGrid}) {
    const checkKey = 'jiet.cts.ep001.checks';
    const draftKey = 'jiet.cts.ep001.draft';
    const readChecks = () => {
        try { return JSON.parse(read(checkKey) || '{}'); } catch { return {}; }
    };

    main.innerHTML =
        '<section class="wrap section cts-page">' +
            intro +
            '<div class="cts-hero card">' +
                '<div class="cts-hero-copy">' +
                    '<p class="eyebrow">Coding Too Simple With Kapil · Episode 001</p>' +
                    '<h2>Activity Selection – Greedy Approach</h2>' +
                    '<p class="lede">Understand More. Memorize Less. Code With Confidence. Develop the ability to write logically correct, syntactically correct, and test-case-ready programs independently.</p>' +
                    '<blockquote class="cts-philosophy">“Never memorize a program. Understand the problem. Remember the logic. Reconstruct the code.”</blockquote>' +
                '</div>' +
                '<div class="cts-pdf-actions">' +
                    '<p class="eyebrow">Official Series Guide (8 Pages)</p>' +
                    '<p class="where">Keep the full Episode 001 visual handbook open beside your workspace or download a local copy.</p>' +
                    '<div class="toolbar">' +
                        '<a class="button" href="' + CTS_PDF_PATH + '" download="Coding_Too_Simple_With_Kapil_Episode_001.pdf">Download Episode 001 PDF</a>' +
                        '<a class="button secondary" href="' + CTS_PDF_PATH + '" target="_blank" rel="noopener">Open PDF in New Tab</a>' +
                        '<button type="button" class="secondary" id="cts-toggle-pdf">View PDF Inline</button>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<section class="card cts-pdf-viewer" id="cts-pdf-viewer" hidden>' +
                '<div class="studio-box-head">' +
                    '<h3>Coding Too Simple With Kapil · Embedded PDF Guide</h3>' +
                    '<button type="button" class="secondary" id="cts-close-pdf">Hide PDF Viewer</button>' +
                '</div>' +
                '<div id="cts-pdf-mount"></div>' +
            '</section>' +
            '<section class="card cts-section">' +
                '<div class="studio-box-head">' +
                    '<div><p class="eyebrow">1. Forget the code · Understand the situation</p><h3>Remember just five English words</h3></div>' +
                    '<span class="where">Five meetings · Finish early · Free up time</span>' +
                '</div>' +
                '<p class="where">Imagine attending five meetings in one day without overlap. Always prefer the activity that finishes earliest among available compatible activities.</p>' +
                '<div class="cts-words-grid" id="cts-words">' +
                    fiveWords.map((w, wi) =>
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
                    '<div><p class="eyebrow">2. Interactive Dry Run</p><h3>Become the compiler yourself (Step through 5 meetings)</h3></div>' +
                    '<div class="sim-step-badge" id="cts-step-label">Step 1 / 6</div>' +
                '</div>' +
                '<div class="sim-workspace cts-dry-workspace">' +
                    '<div class="sim-stage cts-timeline-stage">' +
                        '<div class="cts-timeline-axis">' +
                            Array.from({length: 10}, (_, t) => '<span>' + t + '</span>').join('') +
                        '</div>' +
                        '<div id="cts-activity-rows" class="cts-activity-rows" aria-live="polite"></div>' +
                    '</div>' +
                    '<div class="sim-controls-deck">' +
                        '<div class="cts-metrics-pair">' +
                            '<div><span class="where">Activities selected</span><strong id="cts-sel-count">0</strong></div>' +
                            '<div><span class="where">Available from</span><strong id="cts-avail-from">Any time</strong></div>' +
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
                    '<div><p class="eyebrow">3 &amp; 4. Simplify Java &amp; Separate Syntax from Intelligence</p><h3>The heart of the program is just 5 lines</h3></div>' +
                    '<div class="filter-bar" role="tablist">' +
                        '<button type="button" class="filter-tab is-active" data-code-view="core">5-Line Core Intelligence</button>' +
                        '<button type="button" class="filter-tab" data-code-view="full">Simplified Scanner Java</button>' +
                    '</div>' +
                '</div>' +
                '<div class="cts-syntax-grid">' +
                    '<div>' +
                        '<p class="where">Click any row to highlight how plain English maps directly into Java syntax:</p>' +
                        '<div class="cts-dict-list" id="cts-dict">' +
                            syntaxRows.map((row, ri) =>
                                '<button type="button" class="cts-dict-row' + (ri === 5 ? ' is-active' : '') + '" data-dict-idx="' + ri + '">' +
                                    '<code>' + escape(row.syntax) + '</code>' +
                                    '<span>' + escape(row.human) + '</span>' +
                                '</button>'
                            ).join('') +
                        '</div>' +
                    '</div>' +
                    '<div class="cts-code-box">' +
                        '<div class="studio-box-head"><strong id="cts-code-caption">Core Intelligence (5 decision lines)</strong><span class="where">Complexity: O(n log n) time · O(n) space</span></div>' +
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
                        testScenarios.map(s => '<tr><td>' + escape(s.scenario) + '</td><td><strong>' + escape(s.expectedText) + '</strong></td></tr>').join('') +
                    '</tbody></table></div>' +
                    '<p class="where">Zero errors on the first attempt is our training target—always verify problem constraints and hidden boundary inputs.</p>' +
                '</section>' +
            '</section>' +
            '<section class="card cts-section">' +
                '<div class="studio-box-head">' +
                    '<div><p class="eyebrow">Stage 10 · Independent Reconstruction</p><h3>Close the reference and write it yourself</h3></div>' +
                    '<span class="studio-verified-flag" id="cts-reconstruct-flag">Test against 7 boundary cases</span>' +
                '</div>' +
                '<p class="where">Input format: integer <code>n</code> followed by <code>n</code> pairs <code>start end</code>. Return the maximum compatible activity count as a string.</p>' +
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

    // 1. PDF Inline Viewer Toggle (avoids downloading full PDF iframe until clicked)
    const pdfViewer = document.querySelector('#cts-pdf-viewer');
    const pdfMount = document.querySelector('#cts-pdf-mount');
    const togglePdfBtn = document.querySelector('#cts-toggle-pdf');
    const openPdfViewer = show => {
        if (!pdfViewer || !pdfMount) return;
        pdfViewer.hidden = !show;
        if (show && !pdfMount.firstElementChild) {
            pdfMount.innerHTML = '<iframe class="cts-pdf-frame" src="' + CTS_PDF_PATH + '" title="Coding Too Simple With Kapil Episode 001 PDF"></iframe>';
        }
        if (togglePdfBtn) togglePdfBtn.textContent = show ? 'Hide Inline PDF' : 'View PDF Inline';
    };
    togglePdfBtn?.addEventListener('click', () => openPdfViewer(pdfViewer.hidden));
    document.querySelector('#cts-close-pdf')?.addEventListener('click', () => openPdfViewer(false));

    // 2. Interactive Dry Run State
    let stepIdx = 0;
    let activeWord = 0;
    const renderWords = () => {
        document.querySelectorAll('[data-cts-word]').forEach((btn, i) => btn.classList.toggle('is-active', i === activeWord));
    };
    const renderDryRun = () => {
        const st = dryRunSteps[stepIdx];
        document.querySelector('#cts-step-label').textContent = 'Step ' + (stepIdx + 1) + ' / ' + dryRunSteps.length;
        document.querySelector('#cts-sel-count').textContent = String(st.selected);
        document.querySelector('#cts-avail-from').textContent = st.availableFrom;
        document.querySelector('#cts-step-note').textContent = st.note;
        document.querySelector('#cts-prev').disabled = stepIdx === 0;
        document.querySelector('#cts-next').disabled = stepIdx === dryRunSteps.length - 1;
        activeWord = st.wordIndex;
        renderWords();

        const rowsEl = document.querySelector('#cts-activity-rows');
        rowsEl.innerHTML = activities.map((act, i) => {
            const status = st.statuses[i];
            const isCur = st.idx === i;
            const cls = status.startsWith('✓') ? 'is-selected' : status.startsWith('×') ? 'is-conflict' : '';
            const leftPct = (act.start / 10) * 100;
            const widthPct = ((act.end - act.start) / 10) * 100;
            return '<div class="cts-act-row ' + cls + (isCur ? ' is-current' : '') + '">' +
                '<span class="cts-act-id">' + act.id + '</span>' +
                '<span class="cts-act-range">[' + act.start + ', ' + act.end + ']</span>' +
                '<div class="cts-act-track">' +
                    (st.endNumeric !== null ? '<div class="cts-avail-line" style="left:' + (st.endNumeric / 10) * 100 + '%"></div>' : '') +
                    '<div class="cts-act-bar" style="left:' + leftPct + '%;width:' + widthPct + '%">' + act.start + '–' + act.end + '</div>' +
                '</div>' +
                '<span class="cts-act-decision">' + escape(status) + '</span>' +
            '</div>';
        }).join('');
    };
    document.querySelector('#cts-prev').onclick = () => { stepIdx = Math.max(0, stepIdx - 1); renderDryRun(); };
    document.querySelector('#cts-next').onclick = () => { stepIdx = Math.min(dryRunSteps.length - 1, stepIdx + 1); renderDryRun(); };
    document.querySelector('#cts-reset').onclick = () => { stepIdx = 0; renderDryRun(); };
    document.querySelectorAll('[data-cts-word]').forEach(btn => btn.onclick = () => {
        activeWord = Number(btn.dataset.ctsWord);
        renderWords();
    });
    renderDryRun();

    // 3. Syntax Dictionary + Code View Highlighting
    let codeView = 'core';
    let activeDictIdx = 5;
    const renderCodeView = () => {
        const lines = codeView === 'core' ? coreJavaLines : fullJavaLines;
        const token = syntaxRows[activeDictIdx]?.coreMatch || '';
        document.querySelector('#cts-code-caption').textContent = codeView === 'core'
            ? 'Core Intelligence (5 decision lines)'
            : 'Simplified Beginner Scanner Java (21 lines)';
        document.querySelector('#cts-code-lines').innerHTML = lines.map((line, li) => {
            const matched = token && line.includes(token);
            return '<div class="cts-code-line' + (matched ? ' is-highlighted' : '') + '"><span>' + String(li + 1).padStart(2, '0') + '</span><code>' + escape(line || ' ') + '</code></div>';
        }).join('');
        document.querySelectorAll('[data-dict-idx]').forEach(btn => btn.classList.toggle('is-active', Number(btn.dataset.dictIdx) === activeDictIdx));
        document.querySelectorAll('[data-code-view]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.codeView === codeView));
    };
    document.querySelectorAll('[data-dict-idx]').forEach(btn => btn.onclick = () => {
        activeDictIdx = Number(btn.dataset.dictIdx);
        if (codeView === 'core' && !coreJavaLines.some(l => l.includes(syntaxRows[activeDictIdx].coreMatch))) {
            codeView = 'full';
        }
        renderCodeView();
    });
    document.querySelectorAll('[data-code-view]').forEach(btn => btn.onclick = () => {
        codeView = btn.dataset.codeView;
        renderCodeView();
    });
    renderCodeView();

    // 4. First-Attempt Checklist
    const checklistEl = document.querySelector('#cts-checklist');
    const checkCountEl = document.querySelector('#cts-check-count');
    const renderChecklist = () => {
        const map = readChecks();
        const count = accuracyChecklist.filter((_, i) => map[i]).length;
        checkCountEl.textContent = count + '/7';
        checklistEl.innerHTML = accuracyChecklist.map((label, i) =>
            '<label class="cts-check-item' + (map[i] ? ' is-done' : '') + '">' +
                '<input type="checkbox" data-cts-check="' + i + '"' + (map[i] ? ' checked' : '') + '>' +
                '<span>' + escape(label) + '</span>' +
            '</label>'
        ).join('');
        checklistEl.querySelectorAll('[data-cts-check]').forEach(cb => cb.onchange = () => {
            const nextMap = readChecks();
            if (cb.checked) nextMap[cb.dataset.ctsCheck] = true;
            else delete nextMap[cb.dataset.ctsCheck];
            write(checkKey, JSON.stringify(nextMap));
            renderChecklist();
        });
    };
    document.querySelector('#cts-check-reset').onclick = () => { write(checkKey, '{}'); renderChecklist(); };
    renderChecklist();

    // 5. Independent Reconstruction Grader (7 boundary scenarios via sandboxed Web Worker)
    const editor = document.querySelector('#cts-editor');
    const statusEl = document.querySelector('#cts-grade-status');
    const resultsEl = document.querySelector('#cts-grade-results');
    const flagEl = document.querySelector('#cts-reconstruct-flag');
    const cases = testScenarios.map(s => ({label: s.label, input: s.input, expected: s.expected}));
    editor.value = read(draftKey) ?? reconstructionStarter;
    editor.oninput = () => write(draftKey, editor.value);
    resultsEl.innerHTML = renderTestResultGrid(cases);

    document.querySelector('#cts-reset-code').onclick = () => {
        editor.value = reconstructionStarter;
        write(draftKey, editor.value);
        resultsEl.innerHTML = renderTestResultGrid(cases);
        statusEl.textContent = 'Starter template restored.';
    };

    const gradeBtn = document.querySelector('#cts-grade-btn');
    gradeBtn.onclick = async () => {
        const code = editor.value;
        if (!code.trim()) { statusEl.textContent = 'Write your solution before grading.'; return; }
        gradeBtn.disabled = true;
        statusEl.textContent = 'Running all 7 Episode 001 boundary scenarios…';
        try {
            const results = await runJavaScriptCases(code, cases);
            resultsEl.innerHTML = renderTestResultGrid(cases, results);
            const passed = results.filter(r => r.pass).length;
            if (passed === cases.length) {
                flagEl.textContent = '✓ Verified · 7/7 boundary tests passed';
                statusEl.textContent = 'All 7 boundary test cases passed! Independent reconstruction complete.';
            } else {
                statusEl.textContent = passed + ' / ' + cases.length + ' boundary scenarios passed. Inspect failed details below.';
            }
        } catch (err) {
            statusEl.textContent = err?.message || String(err);
        } finally {
            gradeBtn.disabled = false;
        }
    };
}
