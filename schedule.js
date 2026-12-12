
export const titles = [
    'Activity Selection', 'Huffman Coding', 'Minimum Spanning Tree',
    'Fractional Knapsack', 'Dijkstra’s Algorithm', 'Job Sequencing',
    'Conference Hall Manager: Optimal Activity Scheduling',
    'Freelancer Task Scheduler: Maximizing Profit with Deadlines',
    'Emergency Supply Drone: Maximizing Resource Value Delivery',
    'ATM Cash Dispenser Optimization: Minimum Notes for a Given Amount',
    'Consolidating Meeting Time Slots',
    'Equal Stack Sum Game'
];
export const topics = ['Greedy Algorithms', 'Greedy Algorithms', 'Greedy Algorithms', 'Greedy Algorithms',
    'Greedy Algorithms', 'Greedy Algorithms', 'Interval Scheduling', 'Job Sequencing',
    'Fractional Knapsack', 'Dynamic Programming', 'Interval Merging', 'Greedy Algorithms'];
const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
export function istDate(time) {
    const values = Object.fromEntries(parts.formatToParts(time).map(({type,value})=>[type,value]));
    return {date:[values.year,values.month,values.day].join('-')};
}

/*
 * Extensible Day-by-Day Mastery Registry
 * Kapil can append Day 11, Day 12, ... objects here without changing any UI code.
 */
export const dayCurriculum = [
    {
        day: 1,
        phase: 'Phase 1 · Foundations',
        title: 'Quantitative Rates & Crisp Executive Writing',
        focus: 'Convert combined work-rate ratios into guarded O(1) formulas and strip filler words in one string pass.',
        tasks: [
            {id: 'd1-apt', type: 'aptitude', targetId: 'time-work-pipes', label: 'Solve Aptitude 01 · Pipes & Combined Rate', href: '#aptitude'},
            {id: 'd1-soft', type: 'soft', targetId: 'executive-conciseness', label: 'Solve Soft Skill 01 · Crisp Executive Writing', href: '#soft-skills'},
            {id: 'd1-dsa', type: 'lesson', sessionIndex: 0, label: 'Complete DSA Session 01 · Activity Selection', href: '#lesson/1'}
        ],
        checkpoint: 'Pass all 3 test cases for Bridge 01 + Soft Skill 01 and record Session 01 notes.'
    },
    {
        day: 2,
        phase: 'Phase 1 · Foundations',
        title: 'Relative Motion & Active Listening Alignment',
        focus: 'Model physics scaling cleanly in integer/float bounds and measure requirement fidelity using word-level LCS.',
        tasks: [
            {id: 'd2-apt', type: 'aptitude', targetId: 'trains-relative-speed', label: 'Solve Aptitude 02 · Trains & Relative Speed', href: '#aptitude'},
            {id: 'd2-soft', type: 'soft', targetId: 'active-listening-lcs', label: 'Solve Soft Skill 02 · Paraphrase Fidelity (LCS)', href: '#soft-skills'},
            {id: 'd2-dsa', type: 'lesson', sessionIndex: 1, label: 'Complete DSA Session 02 · Huffman Coding', href: '#lesson/2'}
        ],
        checkpoint: 'Verify relative speed zero-division guards and complete Session 02.'
    },
    {
        day: 3,
        phase: 'Phase 1 · Foundations',
        title: 'Monotonic Binary Search & STAR Storytelling',
        focus: 'Solve velocity round-trip equations via binary search and locate tightest STAR story windows in O(n).',
        tasks: [
            {id: 'd3-apt', type: 'aptitude', targetId: 'boats-streams-search', label: 'Solve Aptitude 03 · Boats & Streams Search', href: '#aptitude'},
            {id: 'd3-soft', type: 'soft', targetId: 'star-story-window', label: 'Solve Soft Skill 03 · STAR Framework Window', href: '#soft-skills'},
            {id: 'd3-dsa', type: 'lesson', sessionIndex: 2, label: 'Complete DSA Session 03 · Minimum Spanning Tree', href: '#lesson/3'}
        ],
        checkpoint: 'Solve both Bridge 03 and Soft Skill 03 against hidden boundary inputs.'
    },
    {
        day: 4,
        phase: 'Phase 2 · Core Algorithms',
        title: 'Modular Combinatorics & Diplomatic Code Review',
        focus: 'Compute circular block permutations under 10^9+7 and rewrite blunt review phrases using rule maps.',
        tasks: [
            {id: 'd4-apt', type: 'aptitude', targetId: 'circular-seating-vowels', label: 'Solve Aptitude 04 · Circular Arrangements', href: '#aptitude'},
            {id: 'd4-soft', type: 'soft', targetId: 'diplomatic-tone-neutralizer', label: 'Solve Soft Skill 04 · Diplomatic Tone Neutralizer', href: '#soft-skills'},
            {id: 'd4-dsa', type: 'lesson', sessionIndex: 3, label: 'Complete DSA Session 04 · Fractional Knapsack', href: '#lesson/4'}
        ],
        checkpoint: 'Pass modular factorial overflow guards and complete Session 04.'
    },
    {
        day: 5,
        phase: 'Phase 2 · Core Algorithms',
        title: 'Compound Multipliers & Verbal Stack Fluency',
        focus: 'Accumulate successive percentage multipliers accurately and collapse consecutive spoken duplicates with a stack.',
        tasks: [
            {id: 'd5-apt', type: 'aptitude', targetId: 'successive-discount-chain', label: 'Solve Aptitude 05 · Successive Discounts', href: '#aptitude'},
            {id: 'd5-soft', type: 'soft', targetId: 'stutter-stack-fluency', label: 'Solve Soft Skill 05 · Stutter Stack Collapse', href: '#soft-skills'},
            {id: 'd5-dsa', type: 'lesson', sessionIndex: 4, label: 'Complete DSA Session 05 · Dijkstra’s Algorithm', href: '#lesson/5'}
        ],
        checkpoint: 'Verify discount edge cases (0 discounts, 100%) and complete Dijkstra’s session.'
    },
    {
        day: 6,
        phase: 'Phase 2 · Core Algorithms',
        title: 'Concentration Decay & Email State Validation',
        focus: 'Apply repeated-replacement power formulas and enforce strict finite-state email syntax checks.',
        tasks: [
            {id: 'd6-apt', type: 'aptitude', targetId: 'mixture-replacement', label: 'Solve Aptitude 06 · Mixture Replacement', href: '#aptitude'},
            {id: 'd6-soft', type: 'soft', targetId: 'email-format-dfa', label: 'Solve Soft Skill 06 · Email Format DFA', href: '#soft-skills'},
            {id: 'd6-dsa', type: 'lesson', sessionIndex: 5, label: 'Complete DSA Session 06 · Job Sequencing', href: '#lesson/6'}
        ],
        checkpoint: 'Pass all DFA invalid-dot and TLD checks and complete Job Sequencing.'
    },
    {
        day: 7,
        phase: 'Phase 2 · Core Algorithms',
        title: 'Clock Geometry, Pitch Compression & Recursion Trace',
        focus: 'Normalize reflex clock angles modulo 360, truncate pitches on whole words, and inspect call-stack recursion.',
        tasks: [
            {id: 'd7-apt', type: 'aptitude', targetId: 'clock-hand-angle', label: 'Solve Aptitude 07 · Clock Hand Angle', href: '#aptitude'},
            {id: 'd7-soft', type: 'soft', targetId: 'elevator-pitch-rle', label: 'Solve Soft Skill 07 · Budgeted Summary Packing', href: '#soft-skills'},
            {id: 'd7-vis', type: 'visual-step', label: 'Step through Recursion Call Stack in Visual Lab', href: '#visual-lab'}
        ],
        checkpoint: 'Trace recursion stack unwind frames and verify clock angle precision.'
    },
    {
        day: 8,
        phase: 'Phase 3 · Interview Mastery',
        title: 'Probability DP, Name Canonicalization & Tree Traversals',
        focus: 'Aggregate dice outcome ways with 2D DP + GCD, normalize acronyms cleanly, and trace BFS/DFS on binary trees.',
        tasks: [
            {id: 'd8-apt', type: 'aptitude', targetId: 'dice-sum-probability', label: 'Solve Aptitude 08 · Dice Sum Probability DP', href: '#aptitude'},
            {id: 'd8-soft', type: 'soft', targetId: 'title-canonicalizer', label: 'Solve Soft Skill 08 · Honorific & Acronym Polish', href: '#soft-skills'},
            {id: 'd8-vis', type: 'visual-step', label: 'Step through Binary Tree Traversals in Visual Lab', href: '#visual-lab'}
        ],
        checkpoint: 'Pass impossible-target probability edge cases and inspect BFS vs Inorder trace.'
    },
    {
        day: 9,
        phase: 'Phase 3 · Interview Mastery',
        title: 'Fast Modular Exponentiation & DP Table Transitions',
        focus: 'Eliminate manual power cycles with O(log E) binary squaring and step through House Robber / Coin DP tables.',
        tasks: [
            {id: 'd9-apt', type: 'aptitude', targetId: 'remainder-power-cyclicity', label: 'Solve Aptitude 09 · Binary Modular Power', href: '#aptitude'},
            {id: 'd9-dsa', type: 'lesson', sessionIndex: 9, label: 'Complete DSA Session 10 · ATM Cash DP', href: '#lesson/10'},
            {id: 'd9-vis', type: 'visual-step', label: 'Step through 1D Dynamic Programming Table', href: '#visual-lab'}
        ],
        checkpoint: 'Test E=0 / M=1 modular edge cases and finish ATM Coin DP.'
    },
    {
        day: 10,
        phase: 'Phase 3 · Interview Mastery',
        title: 'Topological Contradictions & Placement Synthesis',
        focus: 'Turn logical ranking clues into Kahn’s DAG cycle detector and prove readiness on 14 company patterns + Wheel.',
        tasks: [
            {id: 'd10-apt', type: 'aptitude', targetId: 'logical-ranking-topo', label: 'Solve Aptitude 10 · Kahn’s Topological Sort', href: '#aptitude'},
            {id: 'd10-dsa', type: 'lesson', sessionIndex: 10, label: 'Complete DSA Session 11 · Consolidating Slots', href: '#lesson/11'},
            {id: 'd10-place', type: 'placements', label: 'Review 14 Company Patterns & Spin Daily Wheel', href: '#placements'}
        ],
        checkpoint: 'Detect cyclic ranking contradictions and reach Day 10 DSA synthesis.'
    },
    {
        day: 11,
        phase: 'Phase 4 · Cyber Security',
        title: 'Credential Entropy, XSS Defense & Timing Guards',
        focus: 'Analyze password brute-force keyspaces, sanitize HTML injection vectors, and build branchless XOR token checks.',
        tasks: [
            {id: 'd11-cyb1', type: 'cyber', targetId: 'password-entropy-guard', label: 'Solve Cyber 01 · Password Strength & Entropy Guard', href: '#cyber'},
            {id: 'd11-cyb3', type: 'cyber', targetId: 'xss-html-sanitizer', label: 'Solve Cyber 03 · XSS & HTML Injection Sanitizer', href: '#cyber'},
            {id: 'd11-cyb5', type: 'cyber', targetId: 'constant-time-hmac', label: 'Solve Cyber 05 · Constant-Time Token Compare', href: '#cyber'}
        ],
        checkpoint: 'Pass all 3 boundary cases on Entropy, XSS Escaping, and Timing-Safe XOR verification.'
    },
    {
        day: 12,
        phase: 'Phase 4 · Cyber Security',
        title: 'DDoS Rate Limiting, Cipher Math & Threat Log Detection',
        focus: 'Build sliding-window HTTP 429 rate shields, Z_26 modular ciphers, and 60s SSH brute-force IP detectors.',
        tasks: [
            {id: 'd12-cyb2', type: 'cyber', targetId: 'api-rate-limiter', label: 'Solve Cyber 02 · Sliding-Window API Rate Limiter', href: '#cyber'},
            {id: 'd12-cyb4', type: 'cyber', targetId: 'caesar-cipher-mod', label: 'Solve Cyber 04 · Rotating Cipher Cryptanalysis', href: '#cyber'},
            {id: 'd12-cyb6', type: 'cyber', targetId: 'bruteforce-log-detector', label: 'Solve Cyber 06 · Auth Log Brute-Force Detector', href: '#cyber'}
        ],
        checkpoint: 'Complete all 6 Cyber Security modules and unlock Full Stack Studio Mastery.'
    }
];

export const upcomingDayPacks = [
    {
        day: 13,
        status: 'Next Cohort Drop',
        title: 'Sliding Window Anagrams & Resume ATS Keyword Matcher',
        note: 'Convert quantitative permutation frequency counts into O(n) character-window matching for ATS keyword parsing.'
    },
    {
        day: 14,
        status: 'Scheduled Expansion',
        title: 'HMAC Payload Signing & Weighted Interval Scheduling',
        note: 'Verify API webhook tampering signatures alongside binary-search DP scheduling intervals.'
    },
    {
        day: 15,
        status: 'Scheduled Expansion',
        title: 'Merkle Audit Log Hashing & Trie Prefix Autocomplete',
        note: 'Combine SHA audit tree tamper verification with Trie dictionaries for secure log indexing.'
    }
];

