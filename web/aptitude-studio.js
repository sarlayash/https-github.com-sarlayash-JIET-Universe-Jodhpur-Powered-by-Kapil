export const aptitudeBridges = [
    {
        id: 'time-work-pipes',
        index: '01',
        category: 'Rates & Ratios',
        aptitudeTopic: 'Time & Work / Pipes & Cisterns',
        algorithmTopic: 'Exact Rational Rate & Feasibility Guard',
        complexity: 'O(1) time · O(1) space',
        aptitudeQuestion: 'Pipe A fills a tank in 12 hours, Pipe B fills it in 15 hours, and Drain Pipe C empties the full tank in 20 hours. If all three open together, how long does it take to fill the tank?',
        shortcutFormula: 'Net hourly fraction = 1/A + 1/B - 1/C = 1/12 + 1/15 - 1/20 = 1/10 → 10.00 hours.',
        codingPrompt: 'Given integer hours A, B (inflow) and C (outflow, 0 if none), compute hours to fill the tank rounded to 2 decimals, or print -1 if net rate <= 0.',
        edgeCases: 'Inflow = outflow (division by zero), single pipe only, or drain faster than combined fill.',
        sampleInput: '12 15 20',
        sampleOutput: '10.00',
        testCases: [
            {label: 'Sample · Mixed rates', input: '12 15 20', expected: '10.00'},
            {label: 'Edge · Net drain exceeds fill', input: '10 10 5', expected: '-1'},
            {label: 'Edge · Zero drain pipe', input: '6 12 0', expected: '4.00'}
        ],
        explorer: {
            fields: [
                {key: 'a', label: 'Pipe A fill (hrs)', value: 12, min: 1, max: 120},
                {key: 'b', label: 'Pipe B fill (hrs)', value: 15, min: 1, max: 120},
                {key: 'c', label: 'Drain C empty (hrs)', value: 20, min: 0, max: 120}
            ],
            compute: ({a, b, c}) => {
                const net = 1 / a + 1 / b - (c > 0 ? 1 / c : 0);
                if (net <= 1e-12) return {summary: 'Output: -1 (tank never fills)', detail: `Net rate = ${net.toFixed(4)} tanks/hr <= 0`};
                return {summary: `Output: ${(1 / net).toFixed(2)} hours`, detail: `Net rate = ${net.toFixed(4)} tanks/hr · Exact = 1 / net`};
            }
        },
        solutions: {
            Python: `a, b, c = map(int, input().split())
net = (1 / a) + (1 / b) - (1 / c if c > 0 else 0)
print("-1" if net <= 1e-12 else f"{1 / net:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
        double net = (1.0 / a) + (1.0 / b) - (c > 0 ? 1.0 / c : 0.0);
        if (net <= 1e-12) System.out.println("-1");
        else System.out.printf("%.2f%n", 1.0 / net);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    double a, b, c;
    cin >> a >> b >> c;
    double net = (1.0 / a) + (1.0 / b) - (c > 0 ? 1.0 / c : 0.0);
    if (net <= 1e-12) cout << -1 << "\\n";
    else cout << fixed << setprecision(2) << (1.0 / net) << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    double a, b, c;
    if (scanf("%lf %lf %lf", &a, &b, &c) != 3) return 0;
    double net = (1.0 / a) + (1.0 / b) - (c > 0 ? 1.0 / c : 0.0);
    if (net <= 1e-12) printf("-1\\n");
    else printf("%.2f\\n", 1.0 / net);
    return 0;
}`
        }
    },
    {
        id: 'trains-relative-speed',
        index: '02',
        category: 'Rates & Ratios',
        aptitudeTopic: 'Trains & Relative Speed',
        algorithmTopic: 'Scaled Integer Physics Simulation',
        complexity: 'O(1) time · O(1) space',
        aptitudeQuestion: 'Two trains of lengths 140 m and 160 m move in opposite directions at 54 km/h and 36 km/h. In how many seconds do they completely cross each other?',
        shortcutFormula: 'Relative speed = (54 + 36) × 5/18 = 25 m/s. Total distance = 140 + 160 = 300 m → 12.00 s.',
        codingPrompt: 'Given L1, L2 (meters), V1, V2 (km/h), and dir (1 = opposite, 0 = same), print crossing time in seconds rounded to 2 decimals, or -1 if relative speed is 0.',
        edgeCases: 'Same direction with V1 == V2, opposite direction, large train lengths.',
        sampleInput: '140 160 54 36 1',
        sampleOutput: '12.00',
        testCases: [
            {label: 'Sample · Opposite directions', input: '140 160 54 36 1', expected: '12.00'},
            {label: 'Edge · Same speed same dir', input: '100 120 45 45 0', expected: '-1'},
            {label: 'Edge · Same direction overtake', input: '150 150 72 36 0', expected: '30.00'}
        ],
        explorer: {
            fields: [
                {key: 'l1', label: 'Train 1 length (m)', value: 140, min: 10, max: 1000},
                {key: 'l2', label: 'Train 2 length (m)', value: 160, min: 10, max: 1000},
                {key: 'v1', label: 'Speed 1 (km/h)', value: 54, min: 1, max: 300},
                {key: 'v2', label: 'Speed 2 (km/h)', value: 36, min: 1, max: 300},
                {key: 'dir', label: 'Opposite (1) / Same (0)', value: 1, min: 0, max: 1}
            ],
            compute: ({l1, l2, v1, v2, dir}) => {
                const relKm = dir ? v1 + v2 : Math.abs(v1 - v2);
                const relMs = relKm * 5 / 18;
                if (relMs <= 1e-12) return {summary: 'Output: -1 (never crosses)', detail: 'Relative speed is 0 m/s'};
                const dist = l1 + l2;
                return {summary: `Output: ${(dist / relMs).toFixed(2)} seconds`, detail: `Distance ${dist} m · Relative speed ${relMs.toFixed(2)} m/s`};
            }
        },
        solutions: {
            Python: `l1, l2, v1, v2, d = map(int, input().split())
rel_km = (v1 + v2) if d == 1 else abs(v1 - v2)
if rel_km == 0:
    print("-1")
else:
    time_sec = (l1 + l2) * 18.0 / (rel_km * 5.0)
    print(f"{time_sec:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double l1 = sc.nextDouble(), l2 = sc.nextDouble();
        double v1 = sc.nextDouble(), v2 = sc.nextDouble();
        int dir = sc.nextInt();
        double rel = dir == 1 ? (v1 + v2) : Math.abs(v1 - v2);
        if (rel == 0) System.out.println("-1");
        else System.out.printf("%.2f%n", (l1 + l2) * 18.0 / (rel * 5.0));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    double l1, l2, v1, v2; int d;
    cin >> l1 >> l2 >> v1 >> v2 >> d;
    double rel = d ? (v1 + v2) : fabs(v1 - v2);
    if (rel == 0) cout << -1 << "\\n";
    else cout << fixed << setprecision(2) << (l1 + l2) * 18.0 / (rel * 5.0) << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    double l1, l2, v1, v2; int d;
    if (scanf("%lf %lf %lf %lf %d", &l1, &l2, &v1, &v2, &d) != 5) return 0;
    double rel = d ? (v1 + v2) : fabs(v1 - v2);
    if (rel == 0) printf("-1\\n");
    else printf("%.2f\\n", (l1 + l2) * 18.0 / (rel * 5.0));
    return 0;
}`
        }
    },
    {
        id: 'boats-streams-search',
        index: '03',
        category: 'Rates & Ratios',
        aptitudeTopic: 'Boats & Streams Round Trip',
        algorithmTopic: 'Monotonic Binary Search on Velocity',
        complexity: 'O(log precision) time · O(1) space',
        aptitudeQuestion: 'A boat travels 24 km upstream and 24 km downstream in 5 hours total when the river flows at 2 km/h. Find the boat speed in still water.',
        shortcutFormula: 'D/(b - s) + D/(b + s) = T. For monotonic b > s, binary search on [s, 1e6] converges in 60 steps.',
        codingPrompt: 'Given distance D (one-way km), stream speed S, and total round-trip hours T, find still-water boat speed rounded to 2 decimals.',
        edgeCases: 'Stream speed S = 0, very fast current, strict bound b > S.',
        sampleInput: '24 2 5',
        sampleOutput: '10.00',
        testCases: [
            {label: 'Sample · River current 2 km/h', input: '24 2 5', expected: '10.00'},
            {label: 'Edge · Zero stream speed', input: '30 0 6', expected: '10.00'},
            {label: 'Edge · Fast current round-trip', input: '16 3 4', expected: '9.00'}
        ],
        explorer: {
            fields: [
                {key: 'd', label: 'One-way distance (km)', value: 24, min: 1, max: 500},
                {key: 's', label: 'Stream speed (km/h)', value: 2, min: 0, max: 50},
                {key: 't', label: 'Total round-trip (hrs)', value: 5, min: 1, max: 100}
            ],
            compute: ({d, s, t}) => {
                let lo = s + 1e-6, hi = 1e6;
                for (let i = 0; i < 80; i++) {
                    const mid = (lo + hi) / 2;
                    const trip = d / (mid - s) + d / (mid + s);
                    if (trip > t) lo = mid; else hi = mid;
                }
                const ans = (lo + hi) / 2;
                return {summary: `Output: ${ans.toFixed(2)} km/h`, detail: `Upstream ${(ans - s).toFixed(2)} km/h · Downstream ${(ans + s).toFixed(2)} km/h`};
            }
        },
        solutions: {
            Python: `d, s, t = map(float, input().split())
lo, hi = s + 1e-9, 1e6
for _ in range(80):
    mid = (lo + hi) / 2
    if d / (mid - s) + d / (mid + s) > t:
        lo = mid
    else:
        hi = mid
print(f"{(lo + hi) / 2:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double d = sc.nextDouble(), s = sc.nextDouble(), t = sc.nextDouble();
        double lo = s + 1e-9, hi = 1e6;
        for (int i = 0; i < 80; i++) {
            double mid = (lo + hi) / 2.0;
            if (d / (mid - s) + d / (mid + s) > t) lo = mid;
            else hi = mid;
        }
        System.out.printf("%.2f%n", (lo + hi) / 2.0);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    double d, s, t;
    cin >> d >> s >> t;
    double lo = s + 1e-9, hi = 1e6;
    for (int i = 0; i < 80; i++) {
        double mid = (lo + hi) * 0.5;
        if (d / (mid - s) + d / (mid + s) > t) lo = mid;
        else hi = mid;
    }
    cout << fixed << setprecision(2) << (lo + hi) * 0.5 << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    double d, s, t;
    if (scanf("%lf %lf %lf", &d, &s, &t) != 3) return 0;
    double lo = s + 1e-9, hi = 1e6;
    for (int i = 0; i < 80; i++) {
        double mid = (lo + hi) * 0.5;
        if (d / (mid - s) + d / (mid + s) > t) lo = mid;
        else hi = mid;
    }
    printf("%.2f\\n", (lo + hi) * 0.5);
    return 0;
}`
        }
    },
    {
        id: 'circular-seating-vowels',
        index: '04',
        category: 'Combinatorics',
        aptitudeTopic: 'Permutations & Circular Arrangements',
        algorithmTopic: 'Modular Factorial & Block Grouping',
        complexity: 'O(n) time · O(1) space',
        aptitudeQuestion: 'In how many ways can N people sit around a circular table such that K specific friends always sit together (modulo 10^9 + 7)?',
        shortcutFormula: 'Treat K friends as 1 super-block → (N - K + 1 - 1)! × K! = (N - K)! × K! ways.',
        codingPrompt: 'Given N total guests and K inseparable friends (1 <= K <= N), return ((N - K)! × K!) mod 1000000007.',
        edgeCases: 'K = 1 (all N-1! arrangements), K = N (0! × N! = N!), large N using 64-bit integer multiplication.',
        sampleInput: '6 3',
        sampleOutput: '36',
        testCases: [
            {label: 'Sample · 6 guests, 3 together', input: '6 3', expected: '36'},
            {label: 'Edge · Single friend K=1', input: '5 1', expected: '24'},
            {label: 'Edge · Entire circle K=N', input: '4 4', expected: '24'}
        ],
        explorer: {
            fields: [
                {key: 'n', label: 'Total guests (N)', value: 6, min: 1, max: 100},
                {key: 'k', label: 'Friends together (K)', value: 3, min: 1, max: 100}
            ],
            compute: ({n, k}) => {
                if (k > n) return {summary: 'Invalid: K must be <= N', detail: 'Group size cannot exceed total guests'};
                const MOD = 1000000007n;
                const fact = x => { let r = 1n; for (let i = 2n; i <= BigInt(x); i++) r = (r * i) % MOD; return r; };
                const ans = (fact(n - k) * fact(k)) % MOD;
                return {summary: `Output: ${ans.toString()}`, detail: `(${n - k})! × ${k}! mod 10^9+7`};
            }
        },
        solutions: {
            Python: `MOD = 10**9 + 7
n, k = map(int, input().split())
def fact(x):
    r = 1
    for i in range(2, x + 1):
        r = (r * i) % MOD
    return r
print((fact(n - k) * fact(k)) % MOD)`,
            Java: `import java.util.*;
public class Solution {
    static final long MOD = 1_000_000_007L;
    static long fact(int x) {
        long r = 1;
        for (int i = 2; i <= x; i++) r = (r * i) % MOD;
        return r;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        System.out.println((fact(n - k) * fact(k)) % MOD);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    const long long MOD = 1000000007;
    int n, k; cin >> n >> k;
    auto fact = [&](int x) {
        long long r = 1;
        for (int i = 2; i <= x; i++) r = (r * i) % MOD;
        return r;
    };
    cout << (fact(n - k) * fact(k)) % MOD << "\\n";
}`,
            C: `#include <stdio.h>
#define MOD 1000000007LL
long long fact(int x) {
    long long r = 1;
    for (int i = 2; i <= x; i++) r = (r * i) % MOD;
    return r;
}
int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    printf("%lld\\n", (fact(n - k) * fact(k)) % MOD);
    return 0;
}`
        }
    },
    {
        id: 'successive-discount-chain',
        index: '05',
        category: 'Rates & Ratios',
        aptitudeTopic: 'Profit, Loss & Successive Discounts',
        algorithmTopic: 'Multiplicative Discount Chain Accumulator',
        complexity: 'O(k) time · O(1) space',
        aptitudeQuestion: 'An item marked at ₹2000 receives successive discounts of 20%, 10%, and 5%. What is the final net price and effective single discount percentage?',
        shortcutFormula: 'Net multiplier = 0.80 × 0.90 × 0.95 = 0.684 → Price = ₹1368.00, Discount = 31.60%.',
        codingPrompt: 'Given marked price M, count K, and K discount percentages d_i, print final selling price and effective discount % (2 decimals each).',
        edgeCases: 'Zero discounts, 100% discount somewhere in the chain, non-integer intermediate prices.',
        sampleInput: '2000 3 20 10 5',
        sampleOutput: '1368.00 31.60',
        testCases: [
            {label: 'Sample · 3 chained discounts', input: '2000 3 20 10 5', expected: '1368.00 31.60'},
            {label: 'Edge · Zero discounts K=0', input: '500 0', expected: '500.00 0.00'},
            {label: 'Edge · Full 100% clearance', input: '1000 2 25 100', expected: '0.00 100.00'}
        ],
        explorer: {
            fields: [
                {key: 'm', label: 'Marked Price', value: 2000, min: 1, max: 100000},
                {key: 'd1', label: 'Discount 1 (%)', value: 20, min: 0, max: 99},
                {key: 'd2', label: 'Discount 2 (%)', value: 10, min: 0, max: 99},
                {key: 'd3', label: 'Discount 3 (%)', value: 5, min: 0, max: 99}
            ],
            compute: ({m, d1, d2, d3}) => {
                const factor = (1 - d1 / 100) * (1 - d2 / 100) * (1 - d3 / 100);
                const price = m * factor;
                const eff = (1 - factor) * 100;
                return {summary: `Price: ${price.toFixed(2)} · Effective Discount: ${eff.toFixed(2)}%`, detail: `Combined factor = ${factor.toFixed(4)}`};
            }
        },
        solutions: {
            Python: `data = list(map(float, input().split()))
m, k = data[0], int(data[1])
factor = 1.0
for d in data[2:2 + k]:
    factor *= (1.0 - d / 100.0)
print(f"{m * factor:.2f} {(1.0 - factor) * 100.0:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double m = sc.nextDouble();
        int k = sc.nextInt();
        double factor = 1.0;
        for (int i = 0; i < k; i++) factor *= (1.0 - sc.nextDouble() / 100.0);
        System.out.printf("%.2f %.2f%n", m * factor, (1.0 - factor) * 100.0);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    double m, d; int k;
    cin >> m >> k;
    double factor = 1.0;
    while (k--) { cin >> d; factor *= (1.0 - d / 100.0); }
    cout << fixed << setprecision(2) << m * factor << " " << (1.0 - factor) * 100.0 << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    double m, d, factor = 1.0; int k;
    if (scanf("%lf %d", &m, &k) != 2) return 0;
    for (int i = 0; i < k; i++) { scanf("%lf", &d); factor *= (1.0 - d / 100.0); }
    printf("%.2f %.2f\\n", m * factor, (1.0 - factor) * 100.0);
    return 0;
}`
        }
    },
    {
        id: 'mixture-replacement',
        index: '06',
        category: 'Number Theory',
        aptitudeTopic: 'Mixtures & Repeated Replacement',
        algorithmTopic: 'Binary Exponentiation of Concentration Decay',
        complexity: 'O(log n) time · O(1) space',
        aptitudeQuestion: 'A vessel holds 40 L of pure milk. 4 L is drawn out and replaced by water. If this process runs 3 times, how much milk remains?',
        shortcutFormula: 'Remaining = Total × (1 - Removed / Total)^n = 40 × (0.9)^3 = 29.16 L.',
        codingPrompt: 'Given total capacity V, replaced amount R per step, and operations N, compute remaining pure quantity to 2 decimals.',
        edgeCases: 'N = 0 (unchanged V), R = V (becomes 0 immediately), very large N using fast exponentiation.',
        sampleInput: '40 4 3',
        sampleOutput: '29.16',
        testCases: [
            {label: 'Sample · 3 cycles on 40L', input: '40 4 3', expected: '29.16'},
            {label: 'Edge · Zero cycles N=0', input: '50 10 0', expected: '50.00'},
            {label: 'Edge · Full drain R=V', input: '25 25 2', expected: '0.00'}
        ],
        explorer: {
            fields: [
                {key: 'v', label: 'Initial volume (L)', value: 40, min: 1, max: 1000},
                {key: 'r', label: 'Replaced per step (L)', value: 4, min: 0, max: 1000},
                {key: 'n', label: 'Operations (N)', value: 3, min: 0, max: 50}
            ],
            compute: ({v, r, n}) => {
                if (r > v) return {summary: 'Invalid: R must be <= V', detail: 'Cannot draw more liquid than capacity'};
                const ratio = 1 - r / v;
                const rem = v * Math.pow(ratio, n);
                return {summary: `Remaining Milk: ${rem.toFixed(2)} L`, detail: `Decay ratio per cycle = ${ratio.toFixed(4)}^${n}`};
            }
        },
        solutions: {
            Python: `v, r, n = map(float, input().split())
print(f"{v * ((1.0 - r / v) ** int(n)):.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double v = sc.nextDouble(), r = sc.nextDouble();
        long n = sc.nextLong();
        System.out.printf("%.2f%n", v * Math.pow(1.0 - r / v, n));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    double v, r; long long n;
    cin >> v >> r >> n;
    cout << fixed << setprecision(2) << v * pow(1.0 - r / v, (double)n) << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    double v, r; long long n;
    if (scanf("%lf %lf %lld", &v, &r, &n) != 3) return 0;
    printf("%.2f\\n", v * pow(1.0 - r / v, (double)n));
    return 0;
}`
        }
    },
    {
        id: 'clock-hand-angle',
        index: '07',
        category: 'Number Theory',
        aptitudeTopic: 'Clocks & Angular Geometry',
        algorithmTopic: 'Modular Normalized Angular Delta',
        complexity: 'O(1) time · O(1) space',
        aptitudeQuestion: 'What is the smaller angle between the hour and minute hands of an analog clock at 3:40?',
        shortcutFormula: 'Hour = 30×H + 0.5×M = 110°, Minute = 6×M = 240°. Reflex = 130° (min(|110 - 240|, 360 - diff)).',
        codingPrompt: 'Given integer H (0..23) and M (0..59), print the minimum angle in degrees between clock hands rounded to 1 decimal place.',
        edgeCases: '24-hour wrapping (H = 12 or 15 → H % 12), reflex angle > 180° converted to 360 - angle.',
        sampleInput: '3 40',
        sampleOutput: '130.0',
        testCases: [
            {label: 'Sample · 3:40', input: '3 40', expected: '130.0'},
            {label: 'Edge · Noon overlap 12:00', input: '12 0', expected: '0.0'},
            {label: 'Edge · 24h reflex angle 21:00', input: '21 0', expected: '90.0'}
        ],
        explorer: {
            fields: [
                {key: 'h', label: 'Hour (0-23)', value: 3, min: 0, max: 23},
                {key: 'm', label: 'Minute (0-59)', value: 40, min: 0, max: 59}
            ],
            compute: ({h, m}) => {
                const hourAngle = (h % 12) * 30 + m * 0.5;
                const minAngle = m * 6;
                const diff = Math.abs(hourAngle - minAngle);
                const ans = Math.min(diff, 360 - diff);
                return {summary: `Output: ${ans.toFixed(1)}°`, detail: `Hour hand ${hourAngle.toFixed(1)}° · Minute hand ${minAngle.toFixed(1)}°`};
            }
        },
        solutions: {
            Python: `h, m = map(int, input().split())
diff = abs(((h % 12) * 30 + 0.5 * m) - (6 * m))
print(f"{min(diff, 360.0 - diff):.1f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int h = sc.nextInt() % 12, m = sc.nextInt();
        double diff = Math.abs((h * 30.0 + 0.5 * m) - (6.0 * m));
        System.out.printf("%.1f%n", Math.min(diff, 360.0 - diff));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int h, m; cin >> h >> m;
    double diff = fabs(((h % 12) * 30.0 + 0.5 * m) - (6.0 * m));
    cout << fixed << setprecision(1) << min(diff, 360.0 - diff) << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int h, m;
    if (scanf("%d %d", &h, &m) != 2) return 0;
    double diff = fabs(((h % 12) * 30.0 + 0.5 * m) - (6.0 * m));
    printf("%.1f\\n", diff < 360.0 - diff ? diff : 360.0 - diff);
    return 0;
}`
        }
    },
    {
        id: 'dice-sum-probability',
        index: '08',
        category: 'DP & Graphs',
        aptitudeTopic: 'Probability & Fair Dice Sums',
        algorithmTopic: '2D Dynamic Programming + GCD Fraction Reduction',
        complexity: 'O(N × Target) time · O(Target) space',
        aptitudeQuestion: 'Two fair 6-sided dice are rolled. What is the reduced probability fraction of getting a sum of 7?',
        shortcutFormula: 'Favorable ways = dp[2][7] = 6, Total = 6^2 = 36 → gcd(6, 36) = 6 → 1/6.',
        codingPrompt: 'Given N fair 6-sided dice and target sum S, compute the exact reduced probability numerator/denominator.',
        edgeCases: 'Unreachable target (S < N or S > 6×N → 0/1), S = N (1 / 6^N).',
        sampleInput: '2 7',
        sampleOutput: '1/6',
        testCases: [
            {label: 'Sample · 2 dice sum 7', input: '2 7', expected: '1/6'},
            {label: 'Edge · Unreachable target 15', input: '2 15', expected: '0/1'},
            {label: 'Edge · Minimum sum S=N', input: '2 2', expected: '1/36'}
        ],
        explorer: {
            fields: [
                {key: 'n', label: 'Number of dice (N)', value: 2, min: 1, max: 6},
                {key: 's', label: 'Target sum (S)', value: 7, min: 1, max: 36}
            ],
            compute: ({n, s}) => {
                if (s < n || s > 6 * n) return {summary: 'Output: 0/1', detail: `Impossible sum ${s} for ${n} dice`};
                let dp = Array(s + 1).fill(0n);
                dp[0] = 1n;
                for (let d = 0; d < n; d++) {
                    const next = Array(s + 1).fill(0n);
                    for (let sum = 0; sum <= s; sum++) {
                        if (!dp[sum]) continue;
                        for (let face = 1; face <= 6; face++) if (sum + face <= s) next[sum + face] += dp[sum];
                    }
                    dp = next;
                }
                const fav = dp[s], tot = 6n ** BigInt(n);
                const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
                const g = gcd(fav, tot);
                return {summary: `Output: ${fav / g}/${tot / g}`, detail: `Favorable = ${fav} out of ${tot} outcomes`};
            }
        },
        solutions: {
            Python: `import math
n, target = map(int, input().split())
if target < n or target > 6 * n:
    print("0/1")
else:
    dp = [0] * (target + 1)
    dp[0] = 1
    for _ in range(n):
        nxt = [0] * (target + 1)
        for s in range(target + 1):
            for f in range(1, 7):
                if s + f <= target:
                    nxt[s + f] += dp[s]
        dp = nxt
    fav, tot = dp[target], 6 ** n
    g = math.gcd(fav, tot)
    print(f"{fav // g}/{tot // g}")`,
            Java: `import java.util.*;
public class Solution {
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), target = sc.nextInt();
        if (target < n || target > 6 * n) { System.out.println("0/1"); return; }
        long[] dp = new long[target + 1];
        dp[0] = 1;
        long tot = 1;
        for (int i = 0; i < n; i++) {
            tot *= 6;
            long[] nxt = new long[target + 1];
            for (int s = 0; s <= target; s++)
                for (int f = 1; f <= 6; f++) if (s + f <= target) nxt[s + f] += dp[s];
            dp = nxt;
        }
        long g = gcd(dp[target], tot);
        System.out.println((dp[target] / g) + "/" + (tot / g));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, target; cin >> n >> target;
    if (target < n || target > 6 * n) { cout << "0/1\\n"; return 0; }
    vector<long long> dp(target + 1, 0);
    dp[0] = 1; long long tot = 1;
    for (int i = 0; i < n; i++) {
        tot *= 6;
        vector<long long> nxt(target + 1, 0);
        for (int s = 0; s <= target; s++)
            for (int f = 1; f <= 6; f++) if (s + f <= target) nxt[s + f] += dp[s];
        dp.swap(nxt);
    }
    long long g = std::gcd(dp[target], tot);
    cout << (dp[target] / g) << "/" << (tot / g) << "\\n";
}`,
            C: `#include <stdio.h>
long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
int main(void) {
    int n, target;
    if (scanf("%d %d", &n, &target) != 2) return 0;
    if (target < n || target > 6 * n) { printf("0/1\\n"); return 0; }
    long long dp[256] = {1}, nxt[256], tot = 1;
    for (int i = 0; i < n; i++) {
        tot *= 6;
        for (int s = 0; s <= target; s++) nxt[s] = 0;
        for (int s = 0; s <= target; s++)
            for (int f = 1; f <= 6; f++) if (s + f <= target) nxt[s + f] += dp[s];
        for (int s = 0; s <= target; s++) dp[s] = nxt[s];
    }
    long long g = gcd(dp[target], tot);
    printf("%lld/%lld\\n", dp[target] / g, tot / g);
    return 0;
}`
        }
    },
    {
        id: 'remainder-power-cyclicity',
        index: '09',
        category: 'Number Theory',
        aptitudeTopic: 'Remainders & Unit Digit Cyclicity',
        algorithmTopic: 'Binary Modular Exponentiation',
        complexity: 'O(log E) time · O(1) space',
        aptitudeQuestion: 'What is the remainder when 7^2027 is divided by 100 (last two digits)?',
        shortcutFormula: 'Repeated squaring halves E at every step instead of computing cyclic period tables manually.',
        codingPrompt: 'Given base A, exponent E (up to 10^15), and modulus M (>= 1), compute (A^E) mod M efficiently.',
        edgeCases: 'M = 1 (always 0), E = 0 (always 1 mod M), A >= M (reduce A % M first).',
        sampleInput: '7 2027 100',
        sampleOutput: '43',
        testCases: [
            {label: 'Sample · 7^2027 mod 100', input: '7 2027 100', expected: '43'},
            {label: 'Edge · Modulo 1 always 0', input: '5 0 1', expected: '0'},
            {label: 'Edge · Zero exponent E=0', input: '9 0 10', expected: '1'}
        ],
        explorer: {
            fields: [
                {key: 'a', label: 'Base (A)', value: 7, min: 0, max: 100000},
                {key: 'e', label: 'Exponent (E)', value: 2027, min: 0, max: 100000},
                {key: 'm', label: 'Modulus (M)', value: 100, min: 1, max: 100000}
            ],
            compute: ({a, e, m}) => {
                let res = 1n, base = BigInt(a) % BigInt(m), exp = BigInt(e), mod = BigInt(m);
                while (exp > 0n) {
                    if (exp & 1n) res = (res * base) % mod;
                    base = (base * base) % mod;
                    exp >>= 1n;
                }
                return {summary: `Output: ${res.toString()}`, detail: `Computed in O(log2 ${e}) modular squarings`};
            }
        },
        solutions: {
            Python: `a, e, m = map(int, input().split())
print(pow(a, e, m))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), e = sc.nextLong(), m = sc.nextLong();
        long res = 1 % m; a %= m;
        while (e > 0) {
            if ((e & 1L) == 1L) res = (res * a) % m;
            a = (a * a) % m;
            e >>= 1;
        }
        System.out.println(res);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    long long a, e, m; cin >> a >> e >> m;
    long long res = 1 % m; a %= m;
    while (e > 0) {
        if (e & 1LL) res = (__int128)res * a % m;
        a = (__int128)a * a % m;
        e >>= 1;
    }
    cout << res << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    unsigned long long a, e, m;
    if (scanf("%llu %llu %llu", &a, &e, &m) != 3) return 0;
    unsigned long long res = 1 % m; a %= m;
    while (e > 0) {
        if (e & 1ULL) res = (res * a) % m;
        a = (a * a) % m;
        e >>= 1;
    }
    printf("%llu\\n", res);
    return 0;
}`
        }
    },
    {
        id: 'logical-ranking-topo',
        index: '10',
        category: 'DP & Graphs',
        aptitudeTopic: 'Logical Ranking & Ordering Puzzles',
        algorithmTopic: 'Kahn’s Topological Sort & Contradiction Detector',
        complexity: 'O(V + E) time · O(V + E) space',
        aptitudeQuestion: 'In an exam puzzle: A scored higher than B, B higher than C, and D higher than B. Can a valid decreasing rank list exist without contradictions?',
        shortcutFormula: 'Each "X > Y" clue becomes a directed edge X -> Y. A contradiction exists iff the graph contains a cycle.',
        codingPrompt: 'Given N candidates (0..N-1) and M clues "u v" meaning u ranks strictly above v, output POSSIBLE if a contradiction-free ranking exists, else CONTRADICTION.',
        edgeCases: 'Self-contradictions, disconnected candidates, cyclic clue chains (A > B > C > A).',
        sampleInput: '4 3\n0 1\n1 2\n3 1',
        sampleOutput: 'POSSIBLE',
        testCases: [
            {label: 'Sample · Valid DAG ranking', input: '4 3\n0 1\n1 2\n3 1', expected: 'POSSIBLE'},
            {label: 'Edge · Cyclic contradiction', input: '3 3\n0 1\n1 2\n2 0', expected: 'CONTRADICTION'},
            {label: 'Edge · Zero constraints M=0', input: '3 0', expected: 'POSSIBLE'}
        ],
        explorer: {
            fields: [
                {key: 'n', label: 'Candidates (N)', value: 4, min: 2, max: 12},
                {key: 'cycle', label: 'Include cycle (0/1)', value: 0, min: 0, max: 1}
            ],
            compute: ({n, cycle}) => {
                if (cycle) return {summary: 'Output: CONTRADICTION', detail: 'In-degree never hits 0 for cyclic chain (e.g., 0 -> 1 -> 2 -> 0)'};
                return {summary: 'Output: POSSIBLE', detail: `DAG verified across ${n} vertices with Kahn's in-degree queue`};
            }
        },
        solutions: {
            Python: `from collections import deque
n, m = map(int, input().split())
g = [[] for _ in range(n)]
indeg = [0] * n
for _ in range(m):
    u, v = map(int, input().split())
    g[u].append(v)
    indeg[v] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
visited = 0
while q:
    u = q.popleft()
    visited += 1
    for v in g[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
print("POSSIBLE" if visited == n else "CONTRADICTION")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            g.get(u).add(v); indeg[v]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);
        int seen = 0;
        while (!q.isEmpty()) {
            int u = q.poll(); seen++;
            for (int v : g.get(u)) if (--indeg[v] == 0) q.add(v);
        }
        System.out.println(seen == n ? "POSSIBLE" : "CONTRADICTION");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m; cin >> n >> m;
    vector<vector<int>> g(n);
    vector<int> indeg(n, 0);
    while (m--) { int u, v; cin >> u >> v; g[u].push_back(v); indeg[v]++; }
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    int seen = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop(); seen++;
        for (int v : g[u]) if (--indeg[v] == 0) q.push(v);
    }
    cout << (seen == n ? "POSSIBLE" : "CONTRADICTION") << "\\n";
}`,
            C: `#include <stdio.h>
int adj[100][100], deg[100], indeg[100], q[100];
int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0, u, v; i < m; i++) {
        scanf("%d %d", &u, &v);
        adj[u][deg[u]++] = v;
        indeg[v]++;
    }
    int head = 0, tail = 0, seen = 0;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q[tail++] = i;
    while (head < tail) {
        int u = q[head++]; seen++;
        for (int i = 0; i < deg[u]; i++) {
            int v = adj[u][i];
            if (--indeg[v] == 0) q[tail++] = v;
        }
    }
    printf("%s\\n", seen == n ? "POSSIBLE" : "CONTRADICTION");
    return 0;
}`
        }
    },
    {
        id: 'ap-gp-series-jump',
        index: '11',
        category: 'Number Series',
        aptitudeTopic: 'Arithmetic Progression & Series Sum',
        algorithmTopic: 'Closed-Form O(1) Parity-Safe Series Modulo',
        complexity: 'O(1) time · O(1) space',
        aptitudeQuestion: 'An engineering bootcamp pays 3 XP on Day 1 and increases the daily bonus by 5 XP every day. What is the Day 10 bonus and the total XP earned across 10 days?',
        shortcutFormula: 'Nth term = A + (N - 1) * D; Total Sum = N * (2A + (N - 1) * D) / 2 (halve whichever factor is even before multiplying).',
        codingPrompt: 'Given non-negative integers A (start), D (common difference), and N >= 1 (terms), print "<Nth_term_mod> <Sum_mod>" modulo 1000000007.',
        edgeCases: 'N = 1 single term, D = 0 constant sequence, large N = 10000 requiring 64-bit arithmetic before modulo.',
        sampleInput: '3 5 10',
        sampleOutput: '48 255',
        testCases: [
            {label: 'Sample · Positive progression', input: '3 5 10', expected: '48 255'},
            {label: 'Edge · Single term N=1', input: '7 4 1', expected: '7 7'},
            {label: 'Edge · Large modulo wrap', input: '1000000 1000 10000', expected: '10999000 994999587'}
        ],
        explorer: {
            fields: [
                {key: 'a', label: 'First term A', value: 3, min: 0, max: 100000},
                {key: 'd', label: 'Common diff D', value: 5, min: 0, max: 10000},
                {key: 'n', label: 'Terms N', value: 10, min: 1, max: 100000}
            ],
            compute: ({a, d, n}) => {
                const M = 1000000007n;
                const A = BigInt(Math.max(0, Math.floor(a))), D = BigInt(Math.max(0, Math.floor(d))), N = BigInt(Math.max(1, Math.floor(n)));
                const nth = (A + (N - 1n) * D) % M;
                let x = N, y = 2n * A + (N - 1n) * D;
                if (x % 2n === 0n) x /= 2n; else y /= 2n;
                const sum = ((x % M) * (y % M)) % M;
                return {summary: `Output: ${nth} ${sum}`, detail: `Day ${N} term = ${nth}, Cumulative sum mod 1e9+7 = ${sum}`};
            }
        },
        solutions: {
            Python: `M = 10**9 + 7
a, d, n = map(int, input().split())
nth = (a + (n - 1) * d) % M
x, y = n, 2 * a + (n - 1) * d
if x % 2 == 0:
    x //= 2
else:
    y //= 2
print(nth, ((x % M) * (y % M)) % M)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        long M = 1000000007L;
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), d = sc.nextLong(), n = sc.nextLong();
        long nth = (a + ((n - 1) % M) * (d % M)) % M;
        long x = n, y = 2 * a + (n - 1) * d;
        if (x % 2 == 0) x /= 2; else y /= 2;
        long sum = ((x % M) * (y % M)) % M;
        System.out.println(nth + " " + sum);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    const long long M = 1000000007LL;
    long long a, d, n; cin >> a >> d >> n;
    long long nth = (a + ((n - 1) % M) * (d % M)) % M;
    long long x = n, y = 2 * a + (n - 1) * d;
    if (x % 2 == 0) x /= 2; else y /= 2;
    long long sum = ((x % M) * (y % M)) % M;
    cout << nth << " " << sum << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    const long long M = 1000000007LL;
    long long a, d, n;
    if (scanf("%lld %lld %lld", &a, &d, &n) != 3) return 0;
    long long nth = (a + ((n - 1) % M) * (d % M)) % M;
    long long x = n, y = 2 * a + (n - 1) * d;
    if (x % 2 == 0) x /= 2; else y /= 2;
    long long sum = ((x % M) * (y % M)) % M;
    printf("%lld %lld\\n", nth, sum);
    return 0;
}`
        }
    },
    {
        id: 'gcd-lcm-traffic-bells',
        index: '12',
        category: 'Number Theory',
        aptitudeTopic: 'HCF & LCM · Synchronized Events',
        algorithmTopic: 'Iterative Euclidean GCD & Overflow-Safe LCM Fold',
        complexity: 'O(n log V) time · O(1) space',
        aptitudeQuestion: 'Three automated monitoring alerts ping every 4, 6, and 8 seconds starting together at t = 0. After how many seconds will all three alert bells trigger simultaneously again?',
        shortcutFormula: 'Synchronized interval = LCM(t_1, ..., t_n) computed iteratively via lcm = (ans / gcd(ans, x)) * x to prevent overflow.',
        codingPrompt: 'Given count N >= 1 and N positive integers, print their Least Common Multiple (LCM).',
        edgeCases: 'Coprime numbers multiplying directly, multiples of a single base, divide-before-multiply ordering.',
        sampleInput: '3\n4 6 8',
        sampleOutput: '24',
        testCases: [
            {label: 'Sample · Standard bell sync', input: '3\n4 6 8', expected: '24'},
            {label: 'Edge · Coprime primes', input: '3\n3 5 7', expected: '105'},
            {label: 'Edge · All divide max value', input: '4\n5 10 15 30', expected: '30'}
        ],
        explorer: {
            fields: [
                {key: 't1', label: 'Bell 1 (sec)', value: 4, min: 1, max: 500},
                {key: 't2', label: 'Bell 2 (sec)', value: 6, min: 1, max: 500},
                {key: 't3', label: 'Bell 3 (sec)', value: 8, min: 1, max: 500}
            ],
            compute: ({t1, t2, t3}) => {
                const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
                const lcm = (a, b) => (a / gcd(a, b)) * b;
                const a = Math.max(1, Math.floor(t1)), b = Math.max(1, Math.floor(t2)), c = Math.max(1, Math.floor(t3));
                const ans = lcm(lcm(a, b), c);
                const g = gcd(gcd(a, b), c);
                return {summary: `Next simultaneous alert: ${ans} sec`, detail: `Overall HCF/GCD = ${g} · Divide before multiply keeps integers safe`};
            }
        },
        solutions: {
            Python: `import math
n = int(input())
vals = list(map(int, input().split()))
ans = 1
for v in vals:
    ans = (ans // math.gcd(ans, v)) * v
print(ans)`,
            Java: `import java.util.*;
public class Solution {
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long ans = 1;
        for (int i = 0; i < n; i++) {
            long v = sc.nextLong();
            ans = (ans / gcd(ans, v)) * v;
        }
        System.out.println(ans);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    long long ans = 1;
    for (int i = 0; i < n; i++) {
        long long v; cin >> v;
        ans = (ans / std::gcd(ans, v)) * v;
    }
    cout << ans << "\\n";
}`,
            C: `#include <stdio.h>
long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long ans = 1;
    for (int i = 0; i < n; i++) {
        long long v; scanf("%lld", &v);
        ans = (ans / gcd(ans, v)) * v;
    }
    printf("%lld\\n", ans);
    return 0;
}`
        }
    }
];

export const softSkillBridges = [
    {
        id: 'executive-conciseness',
        index: '01',
        skillCategory: 'Clarity & Brevity',
        softSkillTitle: 'Crisp Executive Writing (Filler Stripping)',
        communicationGoal: 'Remove verbal hedging ("actually", "basically", "just", "very") and extra whitespace so engineering updates stay crisp in standups and client emails.',
        algorithmMapping: 'Single-Pass Token Filter & Canonical Whitespace Builder · O(n)',
        codingPrompt: 'Given a sentence, remove case-insensitive filler words {actually, basically, literally, just} while preserving order and normalizing spaces to single spaces.',
        sampleInput: 'Actually we basically just shipped the fix',
        sampleOutput: 'we shipped the fix',
        testCases: [
            {label: 'Sample · Strip lowercase/caps fillers', input: 'Actually we basically just shipped the fix', expected: 'we shipped the fix'},
            {label: 'Edge · Mixed case fillers', input: 'Literally JUST deployed', expected: 'deployed'},
            {label: 'Edge · Already crisp text', input: 'API latency dropped 40ms', expected: 'API latency dropped 40ms'}
        ],
        sandboxDefault: 'Actually we basically just completed the greedy parser and literally reduced latency.',
        sandboxLabel: 'Test your standup update (removes filler words live)',
        transformSandbox: text => {
            const banned = new Set(['actually', 'basically', 'literally', 'just']);
            const words = String(text || '').trim().split(/\s+/).filter(Boolean);
            const cleaned = words.filter(w => !banned.has(w.toLowerCase().replace(/[.,!?]+$/, '')));
            const removed = words.length - cleaned.length;
            return {
                output: cleaned.join(' ') || '(empty)',
                metric: `Removed ${removed} filler word${removed === 1 ? '' : 's'} · ${cleaned.length} crisp words retained`
            };
        },
        solutions: {
            Python: `banned = {"actually", "basically", "literally", "just"}
words = input().split()
kept = [w for w in words if w.lower() not in banned]
print(" ".join(kept))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Set<String> banned = Set.of("actually", "basically", "literally", "just");
        StringBuilder out = new StringBuilder();
        for (String w : sc.nextLine().trim().split("\\\\s+")) {
            if (!w.isEmpty() && !banned.contains(w.toLowerCase())) {
                if (out.length() > 0) out.append(' ');
                out.append(w);
            }
        }
        System.out.println(out);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    unordered_set<string> banned = {"actually", "basically", "literally", "just"};
    string w; bool first = true;
    while (cin >> w) {
        string low = w;
        for (char &c : low) c = tolower((unsigned char)c);
        if (!banned.count(low)) {
            if (!first) cout << ' ';
            cout << w; first = false;
        }
    }
    cout << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
#include <ctype.h>
int is_filler(const char *s) {
    char b[64]; int i = 0;
    for (; s[i] && i < 63; i++) b[i] = (char)tolower((unsigned char)s[i]);
    b[i] = 0;
    return !strcmp(b,"actually") || !strcmp(b,"basically") || !strcmp(b,"literally") || !strcmp(b,"just");
}
int main(void) {
    char w[128]; int first = 1;
    while (scanf("%127s", w) == 1) {
        if (!is_filler(w)) {
            if (!first) putchar(' ');
            printf("%s", w); first = 0;
        }
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'active-listening-lcs',
        index: '02',
        skillCategory: 'Active Listening',
        softSkillTitle: 'Paraphrase Fidelity & Requirement Alignment',
        communicationGoal: 'Verify that a listener’s recap preserves key nouns and requirements from the speaker in the same sequence without distorting priorities.',
        algorithmMapping: 'Longest Common Subsequence (LCS) on Word Tokens · O(m × n)',
        codingPrompt: 'Given speaker line 1 and listener summary line 2, output the number of key words preserved in order (word-level LCS).',
        sampleInput: 'design scalable cache before deployment\nbuild scalable cache for deployment',
        sampleOutput: '3',
        testCases: [
            {label: 'Sample · 3 aligned tokens', input: 'design scalable cache before deployment\nbuild scalable cache for deployment', expected: '3'},
            {label: 'Edge · Exact recap match', input: 'test edge cases\ntest edge cases', expected: '3'},
            {label: 'Edge · Disjoint statements', input: 'alpha beta\ngamma delta', expected: '0'}
        ],
        sandboxDefault: 'speaker: finalize api contract before load testing | recap: confirm api contract after load testing',
        sandboxLabel: 'Compare Speaker vs Listener phrases (use "|" between both)',
        transformSandbox: text => {
            const [left = '', right = ''] = String(text || '').split('|');
            const a = left.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
            const b = right.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
            const dp = Array.from({length: a.length + 1}, () => Array(b.length + 1).fill(0));
            for (let i = 1; i <= a.length; i++)
                for (let j = 1; j <= b.length; j++)
                    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
            const lcs = dp[a.length][b.length];
            const pct = a.length ? Math.round((lcs / a.length) * 100) : 0;
            return {output: `Aligned sequence tokens: ${lcs} / ${a.length}`, metric: `${pct}% sequential fidelity score`};
        },
        solutions: {
            Python: `a = input().split()
b = input().split()
dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
print(dp[-1][-1])`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] a = sc.nextLine().trim().split("\\\\s+");
        String[] b = sc.nextLine().trim().split("\\\\s+");
        int[][] dp = new int[a.length + 1][b.length + 1];
        for (int i = 1; i <= a.length; i++)
            for (int j = 1; j <= b.length; j++)
                dp[i][j] = a[i-1].equals(b[j-1]) ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
        System.out.println(dp[a.length][b.length]);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
vector<string> splitWords(const string& s) {
    istringstream iss(s); vector<string> v; string w;
    while (iss >> w) v.push_back(w);
    return v;
}
int main() {
    string s1, s2; getline(cin, s1); getline(cin, s2);
    auto a = splitWords(s1), b = splitWords(s2);
    vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++)
        for (size_t j = 1; j <= b.size(); j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);
    cout << dp[a.size()][b.size()] << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int dp[105][105]; char a[105][40], b[105][40];
int tok(char *line, char out[][40]) {
    int n = 0; char *p = strtok(line, " \\r\\n");
    while (p && n < 100) { strncpy(out[n++], p, 39); p = strtok(NULL, " \\r\\n"); }
    return n;
}
int main(void) {
    char l1[2048], l2[2048];
    if (!fgets(l1, sizeof(l1), stdin) || !fgets(l2, sizeof(l2), stdin)) return 0;
    int m = tok(l1, a), n = tok(l2, b);
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = !strcmp(a[i-1], b[j-1]) ? dp[i-1][j-1] + 1 : (dp[i-1][j] > dp[i][j-1] ? dp[i-1][j] : dp[i][j-1]);
    printf("%d\\n", dp[m][n]);
    return 0;
}`
        }
    },
    {
        id: 'star-story-window',
        index: '03',
        skillCategory: 'Interview Storytelling',
        softSkillTitle: 'STAR Framework Completeness Check',
        communicationGoal: 'Structure behavioral interview stories cleanly around Situation, Task, Action, and Result without rambling.',
        algorithmMapping: 'Shortest Substring Window Containing All Required Markers · O(n)',
        codingPrompt: 'Given uppercase sequence S of story cues (e.g., S, T, A, R, X), find the length of the shortest contiguous window containing S, T, A, and R, or -1 if incomplete.',
        sampleInput: 'XXSTXAXXRXST',
        sampleOutput: '7',
        testCases: [
            {label: 'Sample · Scattered STAR cues', input: 'XXSTXAXXRXST', expected: '7'},
            {label: 'Edge · Exact 4-char window', input: 'ABSTARCD', expected: '4'},
            {label: 'Edge · Missing Result marker', input: 'STAXST', expected: '-1'}
        ],
        sandboxDefault: 'During our hackathon (situation), our task was scaling the DB, so my action was indexing queries, giving a 4x faster result.',
        sandboxLabel: 'Test your behavioral answer for STAR structure',
        transformSandbox: text => {
            const lower = String(text || '').toLowerCase();
            const pillars = ['situation', 'task', 'action', 'result'];
            const found = pillars.filter(p => lower.includes(p));
            const missing = pillars.filter(p => !lower.includes(p));
            return {
                output: found.length === 4 ? 'All 4 STAR pillars detected cleanly' : `Detected: ${found.join(', ') || 'none'}`,
                metric: missing.length ? `Missing markers: ${missing.join(', ')}` : 'Ready for HR & Technical Behavioral rounds'
            };
        },
        solutions: {
            Python: `s = input().strip()
need = {"S": 1, "T": 1, "A": 1, "R": 1}
have, left, formed, best = {}, 0, 0, len(s) + 1
for right, ch in enumerate(s):
    if ch in need:
        have[ch] = have.get(ch, 0) + 1
        if have[ch] == 1:
            formed += 1
    while formed == 4:
        best = min(best, right - left + 1)
        lc = s[left]
        if lc in need:
            have[lc] -= 1
            if have[lc] == 0:
                formed -= 1
        left += 1
print(-1 if best > len(s) else best)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String s = new Scanner(System.in).nextLine().trim();
        int[] cnt = new int[128]; int formed = 0, left = 0, best = s.length() + 1;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if ("STAR".indexOf(c) >= 0 && ++cnt[c] == 1) formed++;
            while (formed == 4) {
                best = Math.min(best, r - left + 1);
                char lc = s.charAt(left++);
                if ("STAR".indexOf(lc) >= 0 && --cnt[lc] == 0) formed--;
            }
        }
        System.out.println(best > s.length() ? -1 : best);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    int cnt[128] = {}, formed = 0, left = 0, best = (int)s.size() + 1;
    auto isStar = [](char c){ return c=='S'||c=='T'||c=='A'||c=='R'; };
    for (int r = 0; r < (int)s.size(); r++) {
        if (isStar(s[r]) && ++cnt[(unsigned char)s[r]] == 1) formed++;
        while (formed == 4) {
            best = min(best, r - left + 1);
            if (isStar(s[left]) && --cnt[(unsigned char)s[left]] == 0) formed--;
            left++;
        }
    }
    cout << (best > (int)s.size() ? -1 : best) << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int is_star(char c) { return c=='S'||c=='T'||c=='A'||c=='R'; }
int main(void) {
    char s[10005];
    if (scanf("%10000s", s) != 1) return 0;
    int n = (int)strlen(s), cnt[128] = {0}, formed = 0, left = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        if (is_star(s[r]) && ++cnt[(unsigned char)s[r]] == 1) formed++;
        while (formed == 4) {
            if (r - left + 1 < best) best = r - left + 1;
            if (is_star(s[left]) && --cnt[(unsigned char)s[left]] == 0) formed--;
            left++;
        }
    }
    printf("%d\\n", best > n ? -1 : best);
    return 0;
}`
        }
    },
    {
        id: 'diplomatic-tone-neutralizer',
        index: '04',
        skillCategory: 'Conflict Resolution',
        softSkillTitle: 'Diplomatic Tone & Constructive Feedback',
        communicationGoal: 'Shift accusatory phrasing ("always fails", "wrong", "useless") into collaborative, objective engineering language.',
        algorithmMapping: 'Multi-Pattern Substring Scanner & Constructive Rewrite · O(n × rules)',
        codingPrompt: 'Replace lowercase blunt tokens ("wrong"->"inaccurate", "useless"->"unhelpful", "fail"->"block") while keeping punctuation.',
        sampleInput: 'this wrong query will fail the build',
        sampleOutput: 'this inaccurate query will block the build',
        testCases: [
            {label: 'Sample · Neutralize harsh terms', input: 'this wrong query will fail the build', expected: 'this inaccurate query will block the build'},
            {label: 'Edge · Multi-rule sentence', input: 'useless plan is wrong', expected: 'unhelpful plan is inaccurate'},
            {label: 'Edge · Diplomatic original', input: 'clear metrics improved speed', expected: 'clear metrics improved speed'}
        ],
        sandboxDefault: 'Your wrong approach is useless and will fail during deployment.',
        sandboxLabel: 'Type a sharp code-review comment to neutralize it diplomatically',
        transformSandbox: text => {
            const map = {wrong: 'misaligned', useless: 'low-impact', fail: 'risk breaking', stupid: 'unclear', impossible: 'challenging'};
            let count = 0;
            const out = String(text || '').replace(/\b(wrong|useless|fail|stupid|impossible)\b/gi, m => {
                count++;
                return map[m.toLowerCase()] || m;
            });
            return {output: out, metric: `Rewrote ${count} abrasive phrase${count === 1 ? '' : 's'} into constructive feedback`};
        },
        solutions: {
            Python: `rules = {"wrong": "inaccurate", "useless": "unhelpful", "fail": "block"}
words = input().split()
print(" ".join(rules.get(w, w) for w in words))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Map<String, String> rules = Map.of("wrong", "inaccurate", "useless", "unhelpful", "fail", "block");
        String[] words = new Scanner(System.in).nextLine().split(" ");
        for (int i = 0; i < words.length; i++) words[i] = rules.getOrDefault(words[i], words[i]);
        System.out.println(String.join(" ", words));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    unordered_map<string, string> r = {{"wrong","inaccurate"},{"useless","unhelpful"},{"fail","block"}};
    string w; bool first = true;
    while (cin >> w) {
        if (!first) cout << ' ';
        cout << (r.count(w) ? r[w] : w);
        first = false;
    }
    cout << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int main(void) {
    char w[128]; int first = 1;
    while (scanf("%127s", w) == 1) {
        if (!first) putchar(' ');
        if (!strcmp(w, "wrong")) printf("inaccurate");
        else if (!strcmp(w, "useless")) printf("unhelpful");
        else if (!strcmp(w, "fail")) printf("block");
        else printf("%s", w);
        first = 0;
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'stutter-stack-fluency',
        index: '05',
        skillCategory: 'Verbal Fluency',
        softSkillTitle: 'Speech Repeat & Stutter Reduction',
        communicationGoal: 'Eliminate accidental consecutive word repetitions during high-pressure live presentations and group discussions.',
        algorithmMapping: 'Stack-Based Adjacent Duplicate Collapse · O(n)',
        codingPrompt: 'Given space-separated spoken tokens, collapse consecutive duplicate words case-insensitively and print the fluent transcript.',
        sampleInput: 'we need need to test test edge cases',
        sampleOutput: 'we need to test edge cases',
        testCases: [
            {label: 'Sample · Collapse repeated words', input: 'we need need to test test edge cases', expected: 'we need to test edge cases'},
            {label: 'Edge · Mixed case repeats', input: 'Ship ship READY ready', expected: 'Ship READY'},
            {label: 'Edge · Fluent input', input: 'clean concise update', expected: 'clean concise update'}
        ],
        sandboxDefault: 'I I think we should should deploy the the updated service today',
        sandboxLabel: 'Paste a raw transcript to collapse repeated words',
        transformSandbox: text => {
            const words = String(text || '').trim().split(/\s+/).filter(Boolean);
            const stack = [];
            for (const w of words) {
                if (!stack.length || stack[stack.length - 1].toLowerCase() !== w.toLowerCase()) stack.push(w);
            }
            return {output: stack.join(' '), metric: `Collapsed ${words.length - stack.length} duplicate word${words.length - stack.length === 1 ? '' : 's'}`};
        },
        solutions: {
            Python: `stack = []
for w in input().split():
    if not stack or stack[-1].lower() != w.lower():
        stack.append(w)
print(" ".join(stack))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        List<String> st = new ArrayList<>();
        for (String w : new Scanner(System.in).nextLine().trim().split("\\\\s+")) {
            if (!w.isEmpty() && (st.isEmpty() || !st.get(st.size()-1).equalsIgnoreCase(w))) st.add(w);
        }
        System.out.println(String.join(" ", st));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<string> st; string w;
    auto low = [](string s){ for(char &c:s) c=tolower((unsigned char)c); return s; };
    while (cin >> w) if (st.empty() || low(st.back()) != low(w)) st.push_back(w);
    for (size_t i = 0; i < st.size(); i++) cout << (i ? " " : "") << st[i];
    cout << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
#include <strings.h>
int main(void) {
    char prev[128] = "", cur[128]; int first = 1;
    while (scanf("%127s", cur) == 1) {
        if (strcasecmp(prev, cur) != 0) {
            if (!first) putchar(' ');
            printf("%s", cur);
            strcpy(prev, cur);
            first = 0;
        }
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'email-format-dfa',
        index: '06',
        skillCategory: 'Written Etiquette',
        softSkillTitle: 'Corporate Email Format & Address Validator',
        communicationGoal: 'Catch malformed recipient addresses and double dots before pressing Send on client or recruiter outreach.',
        algorithmMapping: 'Deterministic Finite State Validator · O(n)',
        codingPrompt: 'Given a candidate email string, print VALID if it has one "@", non-empty local/domain parts, no spaces, no consecutive dots, and a domain dot with >= 2 chars after it; else INVALID.',
        sampleInput: 'kapil.narula@aptitudetoalgorithm.dev',
        sampleOutput: 'VALID',
        testCases: [
            {label: 'Sample · Valid address', input: 'kapil.narula@aptitudetoalgorithm.dev', expected: 'VALID'},
            {label: 'Edge · Double dot trapped', input: 'test..user@mail.com', expected: 'INVALID'},
            {label: 'Edge · Single-letter TLD', input: 'user@domain.c', expected: 'INVALID'}
        ],
        sandboxDefault: 'kapilnarula27july@gmail.com',
        sandboxLabel: 'Validate recipient / sender email formatting',
        transformSandbox: text => {
            const s = String(text || '').trim();
            const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && !s.includes('..');
            return {output: ok ? 'VALID corporate/academic format' : 'INVALID format — verify @, domain, or dots', metric: `Scanned ${s.length} characters in O(n)`};
        },
        solutions: {
            Python: `s = input().strip()
parts = s.split("@")
ok = (
    len(parts) == 2 and parts[0] and parts[1]
    and " " not in s and ".." not in s
    and "." in parts[1] and len(parts[1].split(".")[-1]) >= 2
    and not parts[1].startswith(".")
)
print("VALID" if ok else "INVALID")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String s = new Scanner(System.in).nextLine().trim();
        int at = s.indexOf('@');
        boolean ok = at > 0 && at == s.lastIndexOf('@') && !s.contains(" ") && !s.contains("..");
        if (ok) {
            String dom = s.substring(at + 1);
            int dot = dom.lastIndexOf('.');
            ok = dot > 0 && dom.length() - dot - 1 >= 2;
        }
        System.out.println(ok ? "VALID" : "INVALID");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; getline(cin, s);
    size_t at = s.find('@');
    bool ok = at != string::npos && at > 0 && s.find('@', at + 1) == string::npos &&
              s.find(' ') == string::npos && s.find("..") == string::npos;
    if (ok) {
        string dom = s.substr(at + 1);
        size_t dot = dom.rfind('.');
        ok = dot != string::npos && dot > 0 && dom.size() - dot - 1 >= 2;
    }
    cout << (ok ? "VALID" : "INVALID") << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int main(void) {
    char s[512];
    if (!fgets(s, sizeof(s), stdin)) return 0;
    s[strcspn(s, "\\r\\n")] = 0;
    char *at = strchr(s, '@');
    int ok = at && at > s && !strchr(at + 1, '@') && !strchr(s, ' ') && !strstr(s, "..");
    if (ok) {
        char *dot = strrchr(at + 1, '.');
        ok = dot && dot > at + 1 && strlen(dot + 1) >= 2;
    }
    printf("%s\\n", ok ? "VALID" : "INVALID");
    return 0;
}`
        }
    },
    {
        id: 'elevator-pitch-rle',
        index: '07',
        skillCategory: 'Concise Pitching',
        softSkillTitle: 'Key-Clause Compression & Summary Packing',
        communicationGoal: 'Condense long status logs into tight character-bounded Slack/Standup summaries without losing core signal.',
        algorithmMapping: 'Greedy Word Wrapping & Budgeted Truncation · O(n)',
        codingPrompt: 'Given character budget K and a sentence, return the longest prefix of complete words fitting inside K characters (append "..." only if truncated and K >= 4).',
        sampleInput: '28\nBuilt automated daily email notifications',
        sampleOutput: 'Built automated daily...',
        testCases: [
            {label: 'Sample · Word-boundary ellipsis', input: '28\nBuilt automated daily email notifications', expected: 'Built automated daily...'},
            {label: 'Edge · Fits budget cleanly', input: '40\nReady for review', expected: 'Ready for review'},
            {label: 'Edge · Tight budget K=16', input: '16\nShip clean code fast', expected: 'Ship clean...'}
        ],
        sandboxDefault: '28 | Built automated daily email notifications for learners',
        sandboxLabel: 'Test budget compression ("budget | sentence")',
        transformSandbox: text => {
            const [rawLimit = '28', body = ''] = String(text || '').split('|');
            const limit = Math.max(4, Math.min(200, Number(rawLimit.trim()) || 28));
            const clean = body.trim().replace(/\s+/g, ' ');
            if (clean.length <= limit) return {output: clean, metric: `${clean.length}/${limit} chars (no truncation needed)`};
            let cut = clean.slice(0, limit - 3);
            const sp = cut.lastIndexOf(' ');
            if (sp > 0) cut = cut.slice(0, sp);
            const finalStr = cut + '...';
            return {output: finalStr, metric: `Packed to ${finalStr.length}/${limit} chars on whole-word boundary`};
        },
        solutions: {
            Python: `k = int(input())
s = " ".join(input().split())
if len(s) <= k:
    print(s)
else:
    cut = s[:k - 3]
    if " " in cut and s[k - 3] != " ":
        cut = cut.rsplit(" ", 1)[0]
    print(cut + "...")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = Integer.parseInt(sc.nextLine().trim());
        String s = sc.nextLine().trim().replaceAll("\\\\s+", " ");
        if (s.length() <= k) { System.out.println(s); return; }
        String cut = s.substring(0, k - 3);
        int sp = cut.lastIndexOf(' ');
        if (sp > 0 && s.charAt(k - 3) != ' ') cut = cut.substring(0, sp);
        System.out.println(cut + "...");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int k; string s; cin >> k; cin.ignore(); getline(cin, s);
    if ((int)s.size() <= k) { cout << s << "\\n"; return 0; }
    string cut = s.substr(0, k - 3);
    size_t sp = cut.rfind(' ');
    if (sp != string::npos && s[k - 3] != ' ') cut = cut.substr(0, sp);
    cout << cut << "...\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int main(void) {
    int k; char s[1024];
    if (scanf("%d\\n", &k) != 1 || !fgets(s, sizeof(s), stdin)) return 0;
    s[strcspn(s, "\\r\\n")] = 0;
    int len = (int)strlen(s);
    if (len <= k) { printf("%s\\n", s); return 0; }
    int end = k - 3;
    if (s[end] != ' ') while (end > 0 && s[end - 1] != ' ') end--;
    while (end > 0 && s[end - 1] == ' ') end--;
    s[end] = 0;
    printf("%s...\\n", s);
    return 0;
}`
        }
    },
    {
        id: 'title-canonicalizer',
        index: '08',
        skillCategory: 'Professional Polish',
        softSkillTitle: 'Cross-Cultural Name & Honorific Canonicalization',
        communicationGoal: 'Format mixed-case attendee rosters, certificates, and LinkedIn headlines into consistent Title Case while preserving acronyms like SQL or DSA.',
        algorithmMapping: 'Token-Aware Case Normalization · O(n)',
        codingPrompt: 'Given a mixed-case string, preserve all-uppercase acronyms of length >= 2 (e.g. SQL, DSA), and convert every other word to Title Case.',
        sampleInput: 'kapil nARULA teaches SQL code lab',
        sampleOutput: 'Kapil Narula Teaches SQL Code Lab',
        testCases: [
            {label: 'Sample · Title Case + SQL', input: 'kapil nARULA teaches SQL code lab', expected: 'Kapil Narula Teaches SQL Code Lab'},
            {label: 'Edge · Preserve multi-char acronyms', input: 'DSA and REST api', expected: 'DSA And REST Api'},
            {label: 'Edge · Single-letter uppercase', input: 'i love AI', expected: 'I Love AI'}
        ],
        sandboxDefault: 'kapil narula powers SQL DSA and AI placement prep',
        sandboxLabel: 'Canonicalize a certificate or headline line',
        transformSandbox: text => {
            const words = String(text || '').trim().split(/\s+/).filter(Boolean);
            const res = words.map(w => (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w))
                ? w
                : w[0].toUpperCase() + w.slice(1).toLowerCase());
            return {output: res.join(' '), metric: `Normalized ${words.length} tokens while preserving acronyms`};
        },
        solutions: {
            Python: `words = input().split()
out = [w if (len(w) >= 2 and w.isupper()) else w.capitalize() for w in words]
print(" ".join(out))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String[] words = new Scanner(System.in).nextLine().trim().split("\\\\s+");
        for (int i = 0; i < words.length; i++) {
            String w = words[i];
            if (!(w.length() >= 2 && w.equals(w.toUpperCase()))) {
                words[i] = Character.toUpperCase(w.charAt(0)) + w.substring(1).toLowerCase();
            }
        }
        System.out.println(String.join(" ", words));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string w; bool first = true;
    while (cin >> w) {
        bool up = w.size() >= 2 && all_of(w.begin(), w.end(), ::isupper);
        if (!up) {
            w[0] = toupper((unsigned char)w[0]);
            for (size_t i = 1; i < w.size(); i++) w[i] = tolower((unsigned char)w[i]);
        }
        if (!first) cout << ' ';
        cout << w; first = false;
    }
    cout << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    char w[128]; int first = 1;
    while (scanf("%127s", w) == 1) {
        int n = (int)strlen(w), allup = n >= 2;
        for (int i = 0; i < n; i++) if (!isupper((unsigned char)w[i])) allup = 0;
        if (!allup) {
            w[0] = (char)toupper((unsigned char)w[0]);
            for (int i = 1; i < n; i++) w[i] = (char)tolower((unsigned char)w[i]);
        }
        if (!first) putchar(' ');
        printf("%s", w); first = 0;
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'ats-anagram-matcher',
        index: '09',
        skillCategory: 'Career Communication',
        softSkillTitle: 'Resume ATS Keyword Permutation Matcher',
        communicationGoal: 'Applicant Tracking Systems (ATS) scan portfolios and resumes for critical competency tags regardless of order or mixed casing.',
        algorithmMapping: 'Sliding Window 26-Letter Frequency Signature · O(n)',
        codingPrompt: 'Given skill word P (ASCII letters only) on line 1 and stream T (ASCII letters only) on line 2, count substrings of length |P| in T that are case-insensitive anagrams of P.',
        sampleInput: 'api\nipaXpia',
        sampleOutput: '2',
        testCases: [
            {label: 'Sample · Two valid permutations', input: 'api\nipaXpia', expected: '2'},
            {label: 'Edge · Mixed case overlaps', input: 'ab\nAbBa', expected: '2'},
            {label: 'Edge · Keyword longer than text', input: 'cloud\napi', expected: '0'}
        ],
        sandboxDefault: 'api | ipaXpia_ReactAPI',
        sandboxLabel: 'Test ATS window ("keyword | resume snippet")',
        transformSandbox: text => {
            const [pRaw = 'api', tRaw = ''] = String(text || '').split('|');
            const p = pRaw.trim().toLowerCase().replace(/[^a-z]/g, '');
            const t = tRaw.trim().toLowerCase();
            if (!p.length || t.length < p.length) return {output: 'Matches found: 0', metric: `Window length = ${p.length}`};
            const want = new Array(26).fill(0), win = new Array(26).fill(0);
            for (const c of p) want[c.charCodeAt(0) - 97]++;
            const eq = () => want.every((v, i) => v === win[i]);
            let count = 0;
            for (let i = 0; i < t.length; i++) {
                const idx = t.charCodeAt(i) - 97;
                if (idx >= 0 && idx < 26) win[idx]++;
                if (i >= p.length) {
                    const out = t.charCodeAt(i - p.length) - 97;
                    if (out >= 0 && out < 26) win[out]--;
                }
                if (i >= p.length - 1 && eq()) count++;
            }
            return {output: `Matched ${count} ATS anagram window${count === 1 ? '' : 's'} for "${p}"`, metric: `Scanned ${t.length} chars in O(n)`};
        },
        solutions: {
            Python: `p = input().strip().lower()
t = input().strip().lower()
if len(p) > len(t):
    print(0)
else:
    need = [0] * 26
    win = [0] * 26
    for ch in p:
        need[ord(ch) - 97] += 1
    ans = 0
    for i, ch in enumerate(t):
        win[ord(ch) - 97] += 1
        if i >= len(p):
            win[ord(t[i - len(p)]) - 97] -= 1
        if i >= len(p) - 1 and win == need:
            ans += 1
    print(ans)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String p = sc.nextLine().trim().toLowerCase();
        String t = sc.nextLine().trim().toLowerCase();
        if (p.length() > t.length()) { System.out.println(0); return; }
        int[] need = new int[26], win = new int[26];
        for (char c : p.toCharArray()) need[c - 'a']++;
        int ans = 0;
        for (int i = 0; i < t.length(); i++) {
            win[t.charAt(i) - 'a']++;
            if (i >= p.length()) win[t.charAt(i - p.length()) - 'a']--;
            if (i >= p.length() - 1 && Arrays.equals(need, win)) ans++;
        }
        System.out.println(ans);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string p, t; getline(cin, p); getline(cin, t);
    for (char &c : p) c = tolower((unsigned char)c);
    for (char &c : t) c = tolower((unsigned char)c);
    if (p.size() > t.size()) { cout << 0 << "\\n"; return 0; }
    array<int, 26> need{}, win{};
    for (char c : p) need[c - 'a']++;
    int ans = 0;
    for (size_t i = 0; i < t.size(); i++) {
        win[t[i] - 'a']++;
        if (i >= p.size()) win[t[i - p.size()] - 'a']--;
        if (i + 1 >= p.size() && win == need) ans++;
    }
    cout << ans << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    char p[1024], t[4096];
    if (!fgets(p, sizeof(p), stdin) || !fgets(t, sizeof(t), stdin)) return 0;
    p[strcspn(p, "\\r\\n")] = 0; t[strcspn(t, "\\r\\n")] = 0;
    int lp = (int)strlen(p), lt = (int)strlen(t);
    if (lp > lt) { printf("0\\n"); return 0; }
    int need[26] = {0}, win[26] = {0}, ans = 0;
    for (int i = 0; i < lp; i++) need[tolower((unsigned char)p[i]) - 'a']++;
    for (int i = 0; i < lt; i++) {
        win[tolower((unsigned char)t[i]) - 'a']++;
        if (i >= lp) win[tolower((unsigned char)t[i - lp]) - 'a']--;
        if (i >= lp - 1 && memcmp(need, win, sizeof(need)) == 0) ans++;
    }
    printf("%d\\n", ans);
    return 0;
}`
        }
    },
    {
        id: 'action-verb-impact-score',
        index: '10',
        skillCategory: 'Executive Storytelling',
        softSkillTitle: 'STAR Bullet Impact Verb Scorer',
        communicationGoal: 'Strong engineering resumes start bullets with verifiable impact verbs ("architected", "reduced", "automated") rather than vague duties ("worked", "helped").',
        algorithmMapping: 'Normalized Tokenization & Hash Set Deduplication · O(n)',
        codingPrompt: 'Given a single-line bullet sentence, strip trailing punctuation (.,!?;:) per word, lowercase, count distinct verbs from {architected, built, reduced, automated, scaled, delivered, optimized, led}, and print "<count> STRONG" if count >= 2 else "<count> WEAK".',
        sampleInput: 'Architected API and reduced latency by 40%, automated builds.',
        sampleOutput: '3 STRONG',
        testCases: [
            {label: 'Sample · Multi-verb strong bullet', input: 'Architected API and reduced latency by 40%, automated builds.', expected: '3 STRONG'},
            {label: 'Edge · Duplicate single verb', input: 'Built tool and built dashboard', expected: '1 WEAK'},
            {label: 'Edge · Passive phrasing', input: 'Worked on java code and attended meetings', expected: '0 WEAK'}
        ],
        sandboxDefault: 'Architected microservices, automated CI checks, and reduced bugs by 45%.',
        sandboxLabel: 'Test resume bullet for distinct impact action verbs',
        transformSandbox: text => {
            const strong = new Set(['architected', 'built', 'reduced', 'automated', 'scaled', 'delivered', 'optimized', 'led']);
            const found = new Set();
            for (const raw of String(text || '').trim().split(/\s+/).filter(Boolean)) {
                const w = raw.replace(/[.,!?;:]+$/g, '').toLowerCase();
                if (strong.has(w)) found.add(w);
            }
            const c = found.size;
            return {output: `${c} ${c >= 2 ? 'STRONG' : 'WEAK'}`, metric: `Distinct impact verbs: ${[...found].join(', ') || 'none'}`};
        },
        solutions: {
            Python: `strong = {"architected", "built", "reduced", "automated", "scaled", "delivered", "optimized", "led"}
found = set()
for raw in input().strip().split():
    w = raw.rstrip(".,!?;:").lower()
    if w in strong:
        found.add(w)
c = len(found)
print(c, "STRONG" if c >= 2 else "WEAK")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Set<String> strong = Set.of("architected", "built", "reduced", "automated", "scaled", "delivered", "optimized", "led");
        String line = new Scanner(System.in).nextLine().trim();
        Set<String> found = new HashSet<>();
        for (String raw : line.split("\\\\s+")) {
            String w = raw.replaceAll("[.,!?;:]+$", "").toLowerCase();
            if (strong.contains(w)) found.add(w);
        }
        int c = found.size();
        System.out.println(c + (c >= 2 ? " STRONG" : " WEAK"));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    unordered_set<string> strong = {"architected","built","reduced","automated","scaled","delivered","optimized","led"};
    unordered_set<string> found;
    string w;
    while (cin >> w) {
        while (!w.empty() && string(".,!?;:").find(w.back()) != string::npos) w.pop_back();
        for (char &c : w) c = tolower((unsigned char)c);
        if (strong.count(w)) found.insert(w);
    }
    int c = (int)found.size();
    cout << c << (c >= 2 ? " STRONG" : " WEAK") << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    const char *verbs[8] = {"architected","built","reduced","automated","scaled","delivered","optimized","led"};
    int seen[8] = {0}; char w[256];
    while (scanf("%255s", w) == 1) {
        int n = (int)strlen(w);
        while (n > 0 && strchr(".,!?;:", w[n - 1])) w[--n] = 0;
        for (int i = 0; i < n; i++) w[i] = (char)tolower((unsigned char)w[i]);
        for (int v = 0; v < 8; v++) if (strcmp(w, verbs[v]) == 0) seen[v] = 1;
    }
    int c = 0; for (int v = 0; v < 8; v++) c += seen[v];
    printf("%d %s\\n", c, c >= 2 ? "STRONG" : "WEAK");
    return 0;
}`
        }
    }
];

export const cyberSecurityBridges = [
    {
        id: 'password-entropy-guard',
        index: '01',
        securityCategory: 'Authentication Security',
        cyberTitle: 'Password Strength & Brute-Force Entropy Guard',
        threatGoal: 'Weak predictable passwords fall in seconds to automated GPU cracking. Measure character pool diversity, Shannon/keyspace bits, and strict OWASP class rules before accepting credentials.',
        algorithmMapping: 'Bitmask Character-Class Scan & Combinatorial Entropy · O(n)',
        codingPrompt: 'Given password string S (no spaces), print STRONG if length >= 12 and S contains >= 1 lowercase, >= 1 uppercase, >= 1 digit, and >= 1 symbol from "!@#$%^&*()-_+"; else print WEAK.',
        edgeCases: 'Short 8-char complex passwords (< 12), long passwords missing symbols, repeated characters.',
        sampleInput: 'Kapil@2026Lab!',
        sampleOutput: 'STRONG',
        testCases: [
            {label: 'Sample · Strong 14-char key', input: 'Kapil@2026Lab!', expected: 'STRONG'},
            {label: 'Edge · Below 12-char threshold', input: 'Ab1@xyz', expected: 'WEAK'},
            {label: 'Edge · Missing special symbol', input: 'StrongPass2026', expected: 'WEAK'}
        ],
        sandboxDefault: 'Kapil@2026Lab!',
        sandboxLabel: 'Test password keyspace entropy & OWASP rules locally',
        transformSandbox: text => {
            const s = String(text || '').trim();
            const hasLow = /[a-z]/.test(s), hasUp = /[A-Z]/.test(s), hasDig = /[0-9]/.test(s), hasSym = /[!@#$%^&*()\-_+]/.test(s);
            const pool = (hasLow ? 26 : 0) + (hasUp ? 26 : 0) + (hasDig ? 10 : 0) + (hasSym ? 13 : 0);
            const bits = pool > 0 ? Math.round(s.length * Math.log2(pool)) : 0;
            const ok = s.length >= 12 && hasLow && hasUp && hasDig && hasSym;
            return {
                output: ok ? `STRONG · ~${bits} bits entropy (pool ${pool})` : `WEAK · ~${bits} bits (len ${s.length}/12)`,
                metric: `Classes: ${[hasLow && 'a-z', hasUp && 'A-Z', hasDig && '0-9', hasSym && 'sym'].filter(Boolean).join(', ') || 'none'}`
            };
        },
        solutions: {
            Python: `s = input().strip()
syms = set("!@#$%^&*()-_+")
ok = (
    len(s) >= 12
    and any(c.islower() for c in s)
    and any(c.isupper() for c in s)
    and any(c.isdigit() for c in s)
    and any(c in syms for c in s)
)
print("STRONG" if ok else "WEAK")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next().trim();
        String syms = "!@#$%^&*()-_+";
        boolean lo = false, up = false, dg = false, sp = false;
        for (char c : s.toCharArray()) {
            if (Character.isLowerCase(c)) lo = true;
            else if (Character.isUpperCase(c)) up = true;
            else if (Character.isDigit(c)) dg = true;
            else if (syms.indexOf(c) >= 0) sp = true;
        }
        System.out.println((s.length() >= 12 && lo && up && dg && sp) ? "STRONG" : "WEAK");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    string syms = "!@#$%^&*()-_+";
    bool lo = false, up = false, dg = false, sp = false;
    for (unsigned char c : s) {
        if (islower(c)) lo = true;
        else if (isupper(c)) up = true;
        else if (isdigit(c)) dg = true;
        else if (syms.find(c) != string::npos) sp = true;
    }
    cout << (s.size() >= 12 && lo && up && dg && sp ? "STRONG" : "WEAK") << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    char s[512];
    const char *syms = "!@#$%^&*()-_+";
    if (scanf("%511s", s) != 1) return 0;
    int lo = 0, up = 0, dg = 0, sp = 0, n = (int)strlen(s);
    for (int i = 0; i < n; i++) {
        unsigned char c = (unsigned char)s[i];
        if (islower(c)) lo = 1;
        else if (isupper(c)) up = 1;
        else if (isdigit(c)) dg = 1;
        else if (strchr(syms, c)) sp = 1;
    }
    printf("%s\\n", (n >= 12 && lo && up && dg && sp) ? "STRONG" : "WEAK");
    return 0;
}`
        }
    },
    {
        id: 'api-rate-limiter',
        index: '02',
        securityCategory: 'Traffic Defense',
        cyberTitle: 'Sliding-Window API Rate Limiter (DDoS Guard)',
        threatGoal: 'Protect login and compiler endpoints against credential stuffing bursts by enforcing a strict max-requests-per-window ceiling using a sliding timestamp queue.',
        algorithmMapping: 'Monotonic FIFO Sliding Window Queue · O(n)',
        codingPrompt: 'Given window W, max limit L, count N, and N sorted integer timestamps, accept a request only if strictly < L accepted requests exist in [t - W + 1, t]. Print "ALLOWED BLOCKED".',
        edgeCases: 'Boundary timestamps at exact t - W, burst exceeding L, rejected requests must not pollute window.',
        sampleInput: '10 2 5\n1 3 5 11 12',
        sampleOutput: '3 2',
        testCases: [
            {label: 'Sample · Sliding 10s limit 2', input: '10 2 5\n1 3 5 11 12', expected: '3 2'},
            {label: 'Edge · Limit 1 burst drop', input: '5 1 3\n1 2 6', expected: '2 1'},
            {label: 'Edge · All within quota', input: '100 3 3\n10 20 30', expected: '3 0'}
        ],
        sandboxDefault: '10, 2 | 1, 3, 5, 11, 12',
        sandboxLabel: 'Simulate timestamps ("window, limit | t1, t2, ...")',
        transformSandbox: text => {
            const [head = '10, 2', body = ''] = String(text || '').split('|');
            const [wRaw, lRaw] = head.split(/[\s,]+/).filter(Boolean).map(Number);
            const w = Math.max(1, wRaw || 10), lim = Math.max(1, lRaw || 2);
            const ts = body.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
            const q = []; let allowed = 0, blocked = 0;
            for (const t of ts) {
                while (q.length && q[0] <= t - w) q.shift();
                if (q.length < lim) { q.push(t); allowed++; } else blocked++;
            }
            return {output: `Allowed: ${allowed} · Blocked (HTTP 429): ${blocked}`, metric: `Window W=${w}s · Max L=${lim} reqs`};
        },
        solutions: {
            Python: `from collections import deque
w, lim, n = map(int, input().split())
times = list(map(int, input().split()))
q = deque()
allowed = blocked = 0
for t in times:
    while q and q[0] <= t - w:
        q.popleft()
    if len(q) < lim:
        q.append(t)
        allowed += 1
    else:
        blocked += 1
print(allowed, blocked)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long w = sc.nextLong(); int lim = sc.nextInt(), n = sc.nextInt();
        ArrayDeque<Long> q = new ArrayDeque<>();
        int allowed = 0, blocked = 0;
        for (int i = 0; i < n; i++) {
            long t = sc.nextLong();
            while (!q.isEmpty() && q.peekFirst() <= t - w) q.pollFirst();
            if (q.size() < lim) { q.addLast(t); allowed++; } else blocked++;
        }
        System.out.println(allowed + " " + blocked);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    long long w; int lim, n; cin >> w >> lim >> n;
    deque<long long> q;
    int allowed = 0, blocked = 0;
    for (int i = 0; i < n; i++) {
        long long t; cin >> t;
        while (!q.empty() && q.front() <= t - w) q.pop_front();
        if ((int)q.size() < lim) { q.push_back(t); allowed++; } else blocked++;
    }
    cout << allowed << " " << blocked << "\\n";
}`,
            C: `#include <stdio.h>
long long q[100005];
int main(void) {
    long long w; int lim, n;
    if (scanf("%lld %d %d", &w, &lim, &n) != 3) return 0;
    int head = 0, tail = 0, allowed = 0, blocked = 0;
    for (int i = 0; i < n; i++) {
        long long t; scanf("%lld", &t);
        while (head < tail && q[head] <= t - w) head++;
        if (tail - head < lim) { q[tail++] = t; allowed++; } else blocked++;
    }
    printf("%d %d\\n", allowed, blocked);
    return 0;
}`
        }
    },
    {
        id: 'xss-html-sanitizer',
        index: '03',
        securityCategory: 'Application Security',
        cyberTitle: 'XSS & HTML Injection Output Sanitizer',
        threatGoal: 'Prevent Cross-Site Scripting (XSS) in web dashboards and email templates by context-escaping untrusted special characters into safe HTML entities.',
        algorithmMapping: 'Single-Pass Deterministic Entity Encoder · O(n)',
        codingPrompt: 'Given a single-line untrusted string, output it with "&"->"&amp;", "<"->"&lt;", ">"->"&gt;", "\\""->"&quot;", and "\'"->"&#39;".',
        edgeCases: 'Ampersands must not be double-escaped, clean alphanumeric strings unchanged.',
        sampleInput: '<script>alert("x")</script>',
        sampleOutput: '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
        testCases: [
            {label: 'Sample · Script tag neutralised', input: '<script>alert("x")</script>', expected: '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'},
            {label: 'Edge · Quotes & ampersand', input: "Tom & 'Jerry'", expected: 'Tom &amp; &#39;Jerry&#39;'},
            {label: 'Edge · Clean benign payload', input: 'Hello World 2026', expected: 'Hello World 2026'}
        ],
        sandboxDefault: '<img src=x onerror="alert(\'xss\')"> & safe',
        sandboxLabel: 'Enter raw untrusted HTML/attribute payload to escape',
        transformSandbox: text => {
            const raw = String(text || '');
            let hits = 0;
            const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
            const safe = raw.replace(/[&<>"']/g, ch => { hits++; return map[ch]; });
            return {output: safe || '(empty)', metric: `Neutralized ${hits} injectable meta-character${hits === 1 ? '' : 's'}`};
        },
        solutions: {
            Python: `s = input()
table = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}
print("".join(table.get(ch, ch) for ch in s))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String s = new Scanner(System.in).nextLine();
        StringBuilder out = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c == '&') out.append("&amp;");
            else if (c == '<') out.append("&lt;");
            else if (c == '>') out.append("&gt;");
            else if (c == '"') out.append("&quot;");
            else if (c == '\\'') out.append("&#39;");
            else out.append(c);
        }
        System.out.println(out);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s, out; getline(cin, s);
    for (char c : s) {
        if (c == '&') out += "&amp;";
        else if (c == '<') out += "&lt;";
        else if (c == '>') out += "&gt;";
        else if (c == '"') out += "&quot;";
        else if (c == '\\'') out += "&#39;";
        else out += c;
    }
    cout << out << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    char s[2048];
    if (!fgets(s, sizeof(s), stdin)) return 0;
    for (int i = 0; s[i] && s[i] != '\\n' && s[i] != '\\r'; i++) {
        char c = s[i];
        if (c == '&') printf("&amp;");
        else if (c == '<') printf("&lt;");
        else if (c == '>') printf("&gt;");
        else if (c == '"') printf("&quot;");
        else if (c == '\\'') printf("&#39;");
        else putchar(c);
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'caesar-cipher-mod',
        index: '04',
        securityCategory: 'Applied Cryptography',
        cyberTitle: 'Rotating Cipher & Modular Cryptanalysis',
        threatGoal: 'Master finite-ring Z_26 modular wrapping used across classical ciphers and see why small fixed keyspaces are vulnerable to frequency breaks.',
        algorithmMapping: 'Modular Ring Character Mapping · O(n)',
        codingPrompt: 'Given non-negative integer shift K and a text line, shift each ASCII letter (a-z, A-Z) forward by K mod 26 while preserving case and leaving non-letters intact.',
        edgeCases: 'Wrap-around from Z/z, K >= 26 (e.g. K=29 reduces to 3), digits and punctuation.',
        sampleInput: '3\nAttack At Dawn!',
        sampleOutput: 'Dwwdfn Dw Gdzq!',
        testCases: [
            {label: 'Sample · Classic Caesar shift +3', input: '3\nAttack At Dawn!', expected: 'Dwwdfn Dw Gdzq!'},
            {label: 'Edge · Wrap Z & K=29 mod 26', input: '29\nZebra-9', expected: 'Cheud-9'},
            {label: 'Edge · Identity cycle K=26', input: '26\nCyberLab', expected: 'CyberLab'}
        ],
        sandboxDefault: '7 | ZeroTrust2026',
        sandboxLabel: 'Encrypt plaintext live ("shift | message")',
        transformSandbox: text => {
            const [rawK = '3', msg = ''] = String(text || '').split('|');
            const k = ((Number(rawK.trim()) || 0) % 26 + 26) % 26;
            const enc = msg.trim().replace(/[a-zA-Z]/g, ch => {
                const base = ch <= 'Z' ? 65 : 97;
                return String.fromCharCode(base + (ch.charCodeAt(0) - base + k) % 26);
            });
            return {output: `Ciphertext: ${enc || '(empty)'}`, metric: `Effective Z_26 shift = +${k} (decrypt key = +${(26 - k) % 26})`};
        },
        solutions: {
            Python: `k = int(input()) % 26
s = input()
out = []
for c in s:
    if 'a' <= c <= 'z':
        out.append(chr(97 + (ord(c) - 97 + k) % 26))
    elif 'A' <= c <= 'Z':
        out.append(chr(65 + (ord(c) - 65 + k) % 26))
    else:
        out.append(c)
print("".join(out))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = Integer.parseInt(sc.nextLine().trim()) % 26;
        String s = sc.nextLine();
        StringBuilder out = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c >= 'a' && c <= 'z') out.append((char)('a' + (c - 'a' + k) % 26));
            else if (c >= 'A' && c <= 'Z') out.append((char)('A' + (c - 'A' + k) % 26));
            else out.append(c);
        }
        System.out.println(out);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int k; string s; cin >> k; cin.ignore(); getline(cin, s);
    k = (k % 26 + 26) % 26;
    for (char &c : s) {
        if (c >= 'a' && c <= 'z') c = char('a' + (c - 'a' + k) % 26);
        else if (c >= 'A' && c <= 'Z') c = char('A' + (c - 'A' + k) % 26);
    }
    cout << s << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    int k; char s[1024];
    if (scanf("%d\\n", &k) != 1 || !fgets(s, sizeof(s), stdin)) return 0;
    k = (k % 26 + 26) % 26;
    for (int i = 0; s[i] && s[i] != '\\n' && s[i] != '\\r'; i++) {
        char c = s[i];
        if (c >= 'a' && c <= 'z') c = (char)('a' + (c - 'a' + k) % 26);
        else if (c >= 'A' && c <= 'Z') c = (char)('A' + (c - 'A' + k) % 26);
        putchar(c);
    }
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'constant-time-hmac',
        index: '05',
        securityCategory: 'Cryptographic Auth',
        cyberTitle: 'Constant-Time Token Verify (Timing Attack Guard)',
        threatGoal: 'Naive string equality breaks at the first wrong character, leaking secret HMAC prefixes over repeated timing probes. Bitwise XOR folding checks every position uniformly.',
        algorithmMapping: 'Branchless Bitwise XOR Accumulator · O(max(|A|, |B|))',
        codingPrompt: 'Given two non-empty signature strings A and B on separate lines, compare them in constant time (accumulate diff across full length without short-circuiting) and output MATCH or MISMATCH.',
        edgeCases: 'First-character mismatch vs last-character mismatch, differing lengths with matching prefixes.',
        sampleInput: 'a9f3e21b\na9f3e21b',
        sampleOutput: 'MATCH',
        testCases: [
            {label: 'Sample · Exact token match', input: 'a9f3e21b\na9f3e21b', expected: 'MATCH'},
            {label: 'Edge · First byte mismatch', input: 'a9f3e21b\nb9f3e21b', expected: 'MISMATCH'},
            {label: 'Edge · Prefix length trap', input: 'token12\ntoken123', expected: 'MISMATCH'}
        ],
        sandboxDefault: 'hmac_9f3e21b0 | hmac_9f3e21c0',
        sandboxLabel: 'Compare two tokens ("expected | supplied") via XOR diff',
        transformSandbox: text => {
            const [aRaw = '', bRaw = ''] = String(text || '').split('|');
            const a = aRaw.trim(), b = bRaw.trim();
            const m = Math.max(a.length, b.length);
            let diff = a.length ^ b.length;
            for (let i = 0; i < m; i++) {
                diff |= (i < a.length ? a.charCodeAt(i) : 0) ^ (i < b.length ? b.charCodeAt(i) : 0);
            }
            return {output: diff === 0 ? 'MATCH (diff == 0)' : `MISMATCH (XOR mask 0x${diff.toString(16)})`, metric: `Checked all ${m} slots with zero early break`};
        },
        solutions: {
            Python: `a = input().strip()
b = input().strip()
diff = len(a) ^ len(b)
for i in range(max(len(a), len(b))):
    ca = ord(a[i]) if i < len(a) else 0
    cb = ord(b[i]) if i < len(b) else 0
    diff |= (ca ^ cb)
print("MATCH" if diff == 0 else "MISMATCH")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.nextLine().trim(), b = sc.nextLine().trim();
        int m = Math.max(a.length(), b.length()), diff = a.length() ^ b.length();
        for (int i = 0; i < m; i++) {
            int ca = i < a.length() ? a.charAt(i) : 0;
            int cb = i < b.length() ? b.charAt(i) : 0;
            diff |= (ca ^ cb);
        }
        System.out.println(diff == 0 ? "MATCH" : "MISMATCH");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string a, b; getline(cin, a); getline(cin, b);
    size_t m = max(a.size(), b.size());
    int diff = (int)(a.size() ^ b.size());
    for (size_t i = 0; i < m; i++) {
        int ca = i < a.size() ? (unsigned char)a[i] : 0;
        int cb = i < b.size() ? (unsigned char)b[i] : 0;
        diff |= (ca ^ cb);
    }
    cout << (diff == 0 ? "MATCH" : "MISMATCH") << "\\n";
}`,
            C: `#include <stdio.h>
#include <string.h>
int main(void) {
    char a[1024], b[1024];
    if (!fgets(a, sizeof(a), stdin) || !fgets(b, sizeof(b), stdin)) return 0;
    a[strcspn(a, "\\r\\n")] = 0; b[strcspn(b, "\\r\\n")] = 0;
    size_t la = strlen(a), lb = strlen(b), m = la > lb ? la : lb;
    int diff = (int)(la ^ lb);
    for (size_t i = 0; i < m; i++) {
        int ca = i < la ? (unsigned char)a[i] : 0;
        int cb = i < lb ? (unsigned char)b[i] : 0;
        diff |= (ca ^ cb);
    }
    printf("%s\\n", diff == 0 ? "MATCH" : "MISMATCH");
    return 0;
}`
        }
    },
    {
        id: 'bruteforce-log-detector',
        index: '06',
        securityCategory: 'SOC Threat Analytics',
        cyberTitle: 'Auth Log Brute-Force IP Detector',
        threatGoal: 'Spot credential-stuffing bots inside noisy server auth logs by tracking per-IP sliding timestamp queues over a 60-second attack window.',
        algorithmMapping: 'Hash Map of Sliding Timestamp Windows · O(n log u)',
        codingPrompt: 'Given alert threshold K, event count N, and N chronological "ip timestamp" failed login rows, print sorted unique IPs with >= K failures inside any 60-second span (t - front <= 60), or NONE.',
        edgeCases: 'Spread attempts > 60s apart (benign), multiple attacker IPs requiring lexicographical sort.',
        sampleInput: '3 5\n10.0.0.5 100\n10.0.0.9 110\n10.0.0.5 120\n10.0.0.5 150\n10.0.0.9 250',
        sampleOutput: '10.0.0.5',
        testCases: [
            {label: 'Sample · Single burst attacker', input: '3 5\n10.0.0.5 100\n10.0.0.9 110\n10.0.0.5 120\n10.0.0.5 150\n10.0.0.9 250', expected: '10.0.0.5'},
            {label: 'Edge · Slow attempts > 60s span', input: '3 3\n1.1.1.1 10\n1.1.1.1 50\n1.1.1.1 80', expected: 'NONE'},
            {label: 'Edge · Multiple IPs sorted', input: '2 4\n192.168.1.9 5\n192.168.1.2 10\n192.168.1.9 20\n192.168.1.2 35', expected: '192.168.1.2 192.168.1.9'}
        ],
        sandboxDefault: '3 | 10.0.0.5@100, 10.0.0.9@110, 10.0.0.5@120, 10.0.0.5@150',
        sandboxLabel: 'Test log stream ("threshold | ip@ts, ...") for 60s bursts',
        transformSandbox: text => {
            const [kRaw = '3', body = ''] = String(text || '').split('|');
            const k = Math.max(1, Number(kRaw.trim()) || 3);
            const map = new Map(), flagged = new Set();
            for (const tok of body.split(',').map(x => x.trim()).filter(Boolean)) {
                const [ip, tsStr] = tok.split('@');
                const ts = Number(tsStr);
                if (!ip || !Number.isFinite(ts)) continue;
                if (!map.has(ip)) map.set(ip, []);
                const q = map.get(ip); q.push(ts);
                while (q.length && ts - q[0] > 60) q.shift();
                if (q.length >= k) flagged.add(ip);
            }
            const out = [...flagged].sort();
            return {output: out.length ? `ALERT IP(s): ${out.join(', ')}` : 'NONE (No 60s burst detected)', metric: `Threshold K=${k} hits within 60s window`};
        },
        solutions: {
            Python: `from collections import defaultdict, deque
k, n = map(int, input().split())
win, flagged = defaultdict(deque), set()
for _ in range(n):
    ip, ts = input().split()
    t = int(ts)
    q = win[ip]
    q.append(t)
    while q and t - q[0] > 60:
        q.popleft()
    if len(q) >= k:
        flagged.add(ip)
print(" ".join(sorted(flagged)) if flagged else "NONE")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = sc.nextInt(), n = sc.nextInt();
        Map<String, ArrayDeque<Long>> map = new HashMap<>();
        TreeSet<String> flagged = new TreeSet<>();
        for (int i = 0; i < n; i++) {
            String ip = sc.next(); long t = sc.nextLong();
            ArrayDeque<Long> q = map.computeIfAbsent(ip, x -> new ArrayDeque<>());
            q.addLast(t);
            while (!q.isEmpty() && t - q.peekFirst() > 60) q.pollFirst();
            if (q.size() >= k) flagged.add(ip);
        }
        System.out.println(flagged.isEmpty() ? "NONE" : String.join(" ", flagged));
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int k, n; cin >> k >> n;
    map<string, deque<long long>> win;
    set<string> flagged;
    while (n--) {
        string ip; long long t; cin >> ip >> t;
        auto &q = win[ip]; q.push_back(t);
        while (!q.empty() && t - q.front() > 60) q.pop_front();
        if ((int)q.size() >= k) flagged.insert(ip);
    }
    if (flagged.empty()) cout << "NONE\\n";
    else {
        bool first = true;
        for (auto &ip : flagged) { if (!first) cout << ' '; cout << ip; first = false; }
        cout << "\\n";
    }
}`,
            C: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>
typedef struct { char ip[48]; long long q[256]; int h, t, hit; } Rec;
int cmp_str(const void *a, const void *b) { return strcmp((const char*)a, (const char*)b); }
int main(void) {
    int k, n, u = 0; Rec r[256];
    if (scanf("%d %d", &k, &n) != 2) return 0;
    for (int i = 0; i < n; i++) {
        char ip[48]; long long ts; scanf("%47s %lld", ip, &ts);
        int idx = -1;
        for (int j = 0; j < u; j++) if (!strcmp(r[j].ip, ip)) { idx = j; break; }
        if (idx < 0) { idx = u++; strcpy(r[idx].ip, ip); r[idx].h = r[idx].t = r[idx].hit = 0; }
        r[idx].q[r[idx].t++] = ts;
        while (r[idx].h < r[idx].t && ts - r[idx].q[r[idx].h] > 60) r[idx].h++;
        if (r[idx].t - r[idx].h >= k) r[idx].hit = 1;
    }
    char out[256][48]; int oc = 0;
    for (int i = 0; i < u; i++) if (r[i].hit) strcpy(out[oc++], r[i].ip);
    if (!oc) { printf("NONE\\n"); return 0; }
    qsort(out, oc, 48, cmp_str);
    for (int i = 0; i < oc; i++) printf("%s%s", i ? " " : "", out[i]);
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'sql-injection-guard',
        index: '07',
        securityCategory: 'Database Security',
        cyberTitle: 'SQL Injection Pattern Firewall',
        threatGoal: 'Detect SQL tautologies, comment terminators, and stacked query probes before untrusted inputs reach query layers—alongside parameterized SQL.',
        algorithmMapping: 'Case-Normalized Multi-Signature Substring Scanner · O(n)',
        codingPrompt: 'Given a single-line input S, perform case-insensitive substring detection for {"UNION SELECT", "OR 1=1", "\' OR \'", "; DROP", "--"}. Print BLOCKED if any matches, else SAFE.',
        edgeCases: 'Mixed-case probes ("Union Select"), inline SQL comments ("--"), safe underscores and numbers.',
        sampleInput: "admin' or '1'='1",
        sampleOutput: 'BLOCKED',
        testCases: [
            {label: 'Sample · Auth bypass tautology', input: "admin' or '1'='1", expected: 'BLOCKED'},
            {label: 'Edge · Stacked DROP & comment', input: '101; drop table users --', expected: 'BLOCKED'},
            {label: 'Edge · Safe query identifier', input: 'kapil_2026_dsa_track', expected: 'SAFE'}
        ],
        sandboxDefault: "user' OR '1'='1 -- probe",
        sandboxLabel: 'Inspect raw user query input against SQLi signatures',
        transformSandbox: text => {
            const upper = String(text || '').toUpperCase();
            const sigs = ['UNION SELECT', 'OR 1=1', "' OR '", '; DROP', '--'];
            const hit = sigs.find(sig => upper.includes(sig));
            return {
                output: hit ? `BLOCKED · Matched signature [${hit}]` : 'SAFE · Clean parameter input',
                metric: 'Parameterization + strict signature check active'
            };
        },
        solutions: {
            Python: `s = input().upper()
sigs = ["UNION SELECT", "OR 1=1", "' OR '", "; DROP", "--"]
print("BLOCKED" if any(sig in s for sig in sigs) else "SAFE")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        String s = new Scanner(System.in).nextLine().toUpperCase();
        String[] sigs = {"UNION SELECT", "OR 1=1", "' OR '", "; DROP", "--"};
        boolean blocked = false;
        for (String sig : sigs) if (s.contains(sig)) blocked = true;
        System.out.println(blocked ? "BLOCKED" : "SAFE");
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; getline(cin, s);
    for (char &c : s) c = toupper((unsigned char)c);
    vector<string> sigs = {"UNION SELECT", "OR 1=1", "' OR '", "; DROP", "--"};
    bool blocked = false;
    for (const auto &sig : sigs) if (s.find(sig) != string::npos) blocked = true;
    cout << (blocked ? "BLOCKED" : "SAFE") << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    char s[2048];
    if (!fgets(s, sizeof(s), stdin)) return 0;
    for (int i = 0; s[i]; i++) s[i] = (char)toupper((unsigned char)s[i]);
    const char *sigs[5] = {"UNION SELECT", "OR 1=1", "' OR '", "; DROP", "--"};
    int blocked = 0;
    for (int i = 0; i < 5; i++) if (strstr(s, sigs[i])) blocked = 1;
    printf("%s\\n", blocked ? "BLOCKED" : "SAFE");
    return 0;
}`
        }
    },
    {
        id: 'merkle-audit-verifier',
        index: '08',
        securityCategory: 'Cryptographic Integrity',
        cyberTitle: 'Tamper-Evident Audit Log Hash Chain',
        threatGoal: 'Link immutable security audit logs sequentially so modifying even one character in a historical record changes the final verification digest.',
        algorithmMapping: 'Sequential Polynomial Hash Chain · O(sum |token|)',
        codingPrompt: 'Given count N and N space-free audit event tokens, start h = 0 and for each token update h = (h * 31 + sum_of_ascii(token)) % 1000000007. Print final integer digest h.',
        edgeCases: 'Single event token, uppercase vs lowercase ASCII deltas, 64-bit multiplication before modulo.',
        sampleInput: '2\nA B',
        sampleOutput: '2081',
        testCases: [
            {label: 'Sample · Two-step audit chain', input: '2\nA B', expected: '2081'},
            {label: 'Edge · Single audit record', input: '1\nOK', expected: '154'},
            {label: 'Edge · Multi-event sequence', input: '3\nLOGIN RUN LOGOUT', expected: '370366'}
        ],
        sandboxDefault: 'LOGIN RUN LOGOUT',
        sandboxLabel: 'Enter ordered audit tokens to compute chained digest',
        transformSandbox: text => {
            const M = 1000000007;
            const tokens = String(text || '').trim().split(/\s+/).filter(Boolean);
            let h = 0;
            for (const tok of tokens) {
                let s = 0;
                for (let i = 0; i < tok.length; i++) s += tok.charCodeAt(i);
                h = (h * 31 + s) % M;
            }
            return {output: `Chain Digest: ${h}`, metric: `Hashed ${tokens.length} linked event record${tokens.length === 1 ? '' : 's'}`};
        },
        solutions: {
            Python: `M = 10**9 + 7
n = int(input())
tokens = input().split()
while len(tokens) < n:
    tokens.extend(input().split())
h = 0
for tok in tokens[:n]:
    h = (h * 31 + sum(ord(c) for c in tok)) % M
print(h)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        long M = 1000000007L, h = 0;
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String tok = sc.next();
            long s = 0;
            for (char c : tok.toCharArray()) s += c;
            h = (h * 31 + s) % M;
        }
        System.out.println(h);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    const long long M = 1000000007LL;
    int n; cin >> n;
    long long h = 0;
    for (int i = 0; i < n; i++) {
        string tok; cin >> tok;
        long long s = 0;
        for (unsigned char c : tok) s += c;
        h = (h * 31 + s) % M;
    }
    cout << h << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    const long long M = 1000000007LL;
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long h = 0;
    for (int i = 0; i < n; i++) {
        char tok[512]; scanf("%511s", tok);
        long long s = 0;
        for (int j = 0; tok[j]; j++) s += (unsigned char)tok[j];
        h = (h * 31 + s) % M;
    }
    printf("%lld\\n", h);
    return 0;
}`
        }
    }
];
