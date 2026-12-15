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

export const aiDataScienceBridges = [
    {
        id: 'zscore-outlier-detector',
        index: '01',
        aiCategory: 'Data Science Statistics',
        aiTitle: 'Z-Score Data Cleaning & Outlier Detector',
        conceptGoal: 'Standardize raw datasets before training models by computing population mean μ, standard deviation σ, and counting anomalous readings where |x - μ| >= T · σ.',
        algorithmMapping: 'Two-Pass Statistics & Division-Free Z-Score Guard · O(n)',
        codingPrompt: 'Given integer N and float threshold T, followed by N numbers X_i, compute population mean μ and population std dev σ = sqrt(sum((x - μ)^2) / N). Count how many values satisfy |x - μ| >= T * σ - 1e-9 (print 0 if σ == 0).',
        edgeCases: 'Zero variance (all identical values -> σ = 0), negative sensor values, floating threshold ties.',
        sampleInput: '5 1.5\n10 12 11 13 50',
        sampleOutput: '1',
        testCases: [
            {label: 'Sample · Single outlier spike (50)', input: '5 1.5\n10 12 11 13 50', expected: '1'},
            {label: 'Edge · Zero-variance constant feature', input: '4 2.0\n7 7 7 7', expected: '0'},
            {label: 'Edge · Symmetric negative & positive spikes', input: '6 1.5\n-100 10 10 10 10 120', expected: '2'}
        ],
        sandboxDefault: '1.5 | 10 12 11 13 50',
        sandboxLabel: 'Enter "<T> | <space-separated feature values>"',
        transformSandbox: text => {
            const [tRaw, valsRaw = ''] = String(text || '').split('|');
            const T = Number.isFinite(Number(tRaw?.trim())) ? Number(tRaw.trim()) : 1.5;
            const nums = valsRaw.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
            if (!nums.length) return {output: 'Outliers: 0', metric: 'Provide numeric values after |'};
            const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
            const std = Math.sqrt(nums.reduce((s, x) => s + (x - mean) ** 2, 0) / nums.length);
            const outliers = std <= 1e-12 ? [] : nums.filter(x => Math.abs(x - mean) + 1e-9 >= T * std);
            return {
                output: `Outliers: ${outliers.length}${outliers.length ? ' [' + outliers.join(', ') + ']' : ''}`,
                metric: `Mean μ = ${mean.toFixed(2)} · Std σ = ${std.toFixed(2)} · Threshold |z| >= ${T}`
            };
        },
        solutions: {
            Python: `import math, sys
toks = sys.stdin.read().split()
n, T = int(toks[0]), float(toks[1])
xs = [float(v) for v in toks[2:2+n]]
mean = sum(xs) / n
std = math.sqrt(sum((x - mean) ** 2 for x in xs) / n)
print(0 if std <= 1e-12 else sum(1 for x in xs if abs(x - mean) + 1e-9 >= T * std))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double T = sc.nextDouble();
        double[] xs = new double[n];
        double sum = 0;
        for (int i = 0; i < n; i++) { xs[i] = sc.nextDouble(); sum += xs[i]; }
        double mean = sum / n, var = 0;
        for (double x : xs) var += (x - mean) * (x - mean);
        double std = Math.sqrt(var / n);
        int count = 0;
        if (std > 1e-12) for (double x : xs) if (Math.abs(x - mean) + 1e-9 >= T * std) count++;
        System.out.println(count);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; double T; cin >> n >> T;
    vector<double> xs(n); double sum = 0;
    for (int i = 0; i < n; i++) { cin >> xs[i]; sum += xs[i]; }
    double mean = sum / n, var = 0;
    for (double x : xs) var += (x - mean) * (x - mean);
    double std = sqrt(var / n);
    int ans = 0;
    if (std > 1e-12) for (double x : xs) if (fabs(x - mean) + 1e-9 >= T * std) ans++;
    cout << ans << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int n; double T, xs[2048], sum = 0, var = 0;
    if (scanf("%d %lf", &n, &T) != 2 || n <= 0) return 0;
    for (int i = 0; i < n; i++) { scanf("%lf", &xs[i]); sum += xs[i]; }
    double mean = sum / n;
    for (int i = 0; i < n; i++) var += (xs[i] - mean) * (xs[i] - mean);
    double std = sqrt(var / n);
    int ans = 0;
    if (std > 1e-12) for (int i = 0; i < n; i++) if (fabs(xs[i] - mean) + 1e-9 >= T * std) ans++;
    printf("%d\\n", ans);
    return 0;
}`
        }
    },
    {
        id: 'cosine-similarity-embeddings',
        index: '02',
        aiCategory: 'Linear Algebra & Embeddings',
        aiTitle: 'Vector Embeddings & Cosine Similarity',
        conceptGoal: 'Measure semantic closeness between LLM embedding vectors independent of vector length using dot product divided by Euclidean norms.',
        algorithmMapping: 'Single-Pass Dot Product & L2 Norms · O(d)',
        codingPrompt: 'Given integer dimension D, vector A (D floats), and vector B (D floats), print cosine similarity (A · B) / (||A|| * ||B||) formatted to 4 decimal places. Print 0.0000 if either norm is zero.',
        edgeCases: 'Zero vector norm (0.0000 guard), orthogonal vectors (0.0000), negative embedding components.',
        sampleInput: '3\n1 2 3\n4 5 6',
        sampleOutput: '0.9746',
        testCases: [
            {label: 'Sample · Aligned positive embeddings', input: '3\n1 2 3\n4 5 6', expected: '0.9746'},
            {label: 'Edge · Orthogonal feature vectors', input: '2\n1 0\n0 5', expected: '0.0000'},
            {label: 'Edge · Zero norm embedding vector', input: '3\n0 0 0\n2 4 6', expected: '0.0000'}
        ],
        sandboxDefault: '1 2 3 | 4 5 6',
        sandboxLabel: 'Enter "<Vector A> | <Vector B>"',
        transformSandbox: text => {
            const [aRaw, bRaw = ''] = String(text || '').split('|');
            const a = aRaw.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
            const b = bRaw.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
            const d = Math.min(a.length, b.length);
            if (!d) return {output: 'Cosine: 0.0000', metric: 'Separate two equal-length vectors using |'};
            let dot = 0, na = 0, nb = 0;
            for (let i = 0; i < d; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
            const denom = Math.sqrt(na) * Math.sqrt(nb);
            let sim = denom <= 1e-12 ? 0 : dot / denom;
            if (Math.abs(sim) < 1e-12) sim = 0;
            return {output: `Cosine Similarity: ${sim.toFixed(4)}`, metric: `Dot = ${dot.toFixed(2)} · ||A||=${Math.sqrt(na).toFixed(2)} · ||B||=${Math.sqrt(nb).toFixed(2)}`};
        },
        solutions: {
            Python: `import math, sys
toks = list(map(float, sys.stdin.read().split()))
d = int(toks[0])
a, b = toks[1:1+d], toks[1+d:1+2*d]
dot = sum(x * y for x, y in zip(a, b))
denom = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
sim = 0.0 if denom <= 1e-12 else dot / denom
if abs(sim) < 1e-12: sim = 0.0
print(f"{sim:.4f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int d = sc.nextInt();
        double[] a = new double[d], b = new double[d];
        for (int i = 0; i < d; i++) a[i] = sc.nextDouble();
        for (int i = 0; i < d; i++) b[i] = sc.nextDouble();
        double dot = 0, na = 0, nb = 0;
        for (int i = 0; i < d; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
        double denom = Math.sqrt(na) * Math.sqrt(nb);
        double sim = denom <= 1e-12 ? 0.0 : dot / denom;
        if (Math.abs(sim) < 1e-12) sim = 0.0;
        System.out.printf("%.4f%n", sim);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int d; cin >> d;
    vector<double> a(d), b(d);
    for (int i = 0; i < d; i++) cin >> a[i];
    for (int i = 0; i < d; i++) cin >> b[i];
    double dot = 0, na = 0, nb = 0;
    for (int i = 0; i < d; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    double denom = sqrt(na) * sqrt(nb);
    double sim = denom <= 1e-12 ? 0.0 : dot / denom;
    if (fabs(sim) < 1e-12) sim = 0.0;
    cout << fixed << setprecision(4) << sim << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int d; double a[1024], b[1024], dot = 0, na = 0, nb = 0;
    if (scanf("%d", &d) != 1 || d <= 0) return 0;
    for (int i = 0; i < d; i++) scanf("%lf", &a[i]);
    for (int i = 0; i < d; i++) scanf("%lf", &b[i]);
    for (int i = 0; i < d; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    double denom = sqrt(na) * sqrt(nb);
    double sim = denom <= 1e-12 ? 0.0 : dot / denom;
    if (fabs(sim) < 1e-12) sim = 0.0;
    printf("%.4f\\n", sim);
    return 0;
}`
        }
    },
    {
        id: 'f1-confusion-matrix',
        index: '03',
        aiCategory: 'Model Evaluation',
        aiTitle: 'Binary Classifier Confusion Matrix & F1-Score',
        conceptGoal: 'Accuracy misleads on imbalanced fraud or disease datasets. Count True/False Positives and Negatives directly and compute Precision-Recall F1 score.',
        algorithmMapping: 'Linear Classification Audit Scan · O(n)',
        codingPrompt: 'Given N followed by N pairs (y_true y_pred) in {0, 1}, compute TP, FP, FN, TN and F1 = 2*TP / (2*TP + FP + FN) rounded to 2 decimal places (0.00 when denominator is 0). Print "TP FP FN TN F1".',
        edgeCases: 'All-zero denominator (0 positive predictions & 0 positive ground truths -> F1 0.00), imbalanced high-FP cases.',
        sampleInput: '6\n1 1\n1 1\n1 0\n0 1\n0 0\n0 0',
        sampleOutput: '2 1 1 2 0.67',
        testCases: [
            {label: 'Sample · Balanced 6 predictions', input: '6\n1 1\n1 1\n1 0\n0 1\n0 0\n0 0', expected: '2 1 1 2 0.67'},
            {label: 'Edge · Zero-positive division guard', input: '3\n0 0\n0 0\n0 0', expected: '0 0 0 3 0.00'},
            {label: 'Edge · Heavy false positives (low precision)', input: '4\n1 1\n0 1\n0 1\n0 1', expected: '1 3 0 0 0.40'}
        ],
        sandboxDefault: '1 1, 1 1, 1 0, 0 1, 0 0, 0 0',
        sandboxLabel: 'Enter comma-separated (actual predicted) label pairs',
        transformSandbox: text => {
            const pairs = String(text || '').split(',').map(p => p.trim().split(/\s+/).map(Number)).filter(x => x.length >= 2);
            let tp = 0, fp = 0, fn = 0, tn = 0;
            for (const [y, yhat] of pairs) {
                if (y === 1 && yhat === 1) tp++;
                else if (y === 0 && yhat === 1) fp++;
                else if (y === 1 && yhat === 0) fn++;
                else if (y === 0 && yhat === 0) tn++;
            }
            const d = 2 * tp + fp + fn;
            const f1 = d === 0 ? 0 : (2 * tp) / d;
            return {output: `TP=${tp} FP=${fp} FN=${fn} TN=${tn} · F1=${f1.toFixed(2)}`, metric: `Precision=${tp + fp ? (tp / (tp + fp)).toFixed(2) : '0.00'} · Recall=${tp + fn ? (tp / (tp + fn)).toFixed(2) : '0.00'}`};
        },
        solutions: {
            Python: `n = int(input())
tp = fp = fn = tn = 0
for _ in range(n):
    y, yp = map(int, input().split())
    if y == 1 and yp == 1: tp += 1
    elif y == 0 and yp == 1: fp += 1
    elif y == 1 and yp == 0: fn += 1
    else: tn += 1
den = 2 * tp + fp + fn
f1 = 0.0 if den == 0 else (2.0 * tp) / den
print(f"{tp} {fp} {fn} {tn} {f1:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), tp = 0, fp = 0, fn = 0, tn = 0;
        for (int i = 0; i < n; i++) {
            int y = sc.nextInt(), yp = sc.nextInt();
            if (y == 1 && yp == 1) tp++;
            else if (y == 0 && yp == 1) fp++;
            else if (y == 1 && yp == 0) fn++;
            else tn++;
        }
        int den = 2 * tp + fp + fn;
        double f1 = den == 0 ? 0.0 : (2.0 * tp) / den;
        System.out.printf("%d %d %d %d %.2f%n", tp, fp, fn, tn, f1);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, tp=0, fp=0, fn=0, tn=0; cin >> n;
    while (n--) {
        int y, yp; cin >> y >> yp;
        if (y==1 && yp==1) tp++;
        else if (y==0 && yp==1) fp++;
        else if (y==1 && yp==0) fn++;
        else tn++;
    }
    int den = 2 * tp + fp + fn;
    double f1 = den == 0 ? 0.0 : (2.0 * tp) / den;
    cout << tp << ' ' << fp << ' ' << fn << ' ' << tn << ' ' << fixed << setprecision(2) << f1 << "\\n";
}`,
            C: `#include <stdio.h>
int main(void) {
    int n, tp=0, fp=0, fn=0, tn=0;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        int y, yp; scanf("%d %d", &y, &yp);
        if (y==1 && yp==1) tp++;
        else if (y==0 && yp==1) fp++;
        else if (y==1 && yp==0) fn++;
        else tn++;
    }
    int den = 2 * tp + fp + fn;
    double f1 = den == 0 ? 0.0 : (2.0 * tp) / den;
    printf("%d %d %d %d %.2f\\n", tp, fp, fn, tn, f1);
    return 0;
}`
        }
    },
    {
        id: 'softmax-temperature-probs',
        index: '04',
        aiCategory: 'Neural Networks & LLMs',
        aiTitle: 'LLM Temperature Softmax Normalizer',
        conceptGoal: 'Turn raw neural logits into valid token sampling probabilities while avoiding IEEE-754 exp() overflow via max-logit subtraction and temperature scaling T.',
        algorithmMapping: 'Log-Sum-Exp Max-Shift Trick · O(n)',
        codingPrompt: 'Given N and float temperature T > 0, followed by N logits z_i, compute p_i = exp((z_i - max(z)) / T) / sum(exp((z_j - max(z)) / T)). Print all probabilities rounded to 4 decimal places separated by spaces.',
        edgeCases: 'Huge logits (1000 1000) without exp() overflow, cold temperature sharpening (T < 1).',
        sampleInput: '3 1.0\n2.0 1.0 0.1',
        sampleOutput: '0.6590 0.2424 0.0986',
        testCases: [
            {label: 'Sample · 3 token logits at T=1.0', input: '3 1.0\n2.0 1.0 0.1', expected: '0.6590 0.2424 0.0986'},
            {label: 'Edge · Huge logit overflow stability', input: '2 1.0\n1000 1000', expected: '0.5000 0.5000'},
            {label: 'Edge · Cold temperature sharpening (T=0.5)', input: '3 0.5\n3 1 1', expected: '0.9647 0.0177 0.0177'}
        ],
        sandboxDefault: '1.0 | 2.0 1.0 0.1',
        sandboxLabel: 'Enter "<T> | <space-separated logits>"',
        transformSandbox: text => {
            const [tRaw, zRaw = ''] = String(text || '').split('|');
            const T = Math.max(0.05, Number(tRaw?.trim()) || 1.0);
            const z = zRaw.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
            if (!z.length) return {output: 'Provide logits after |', metric: 'Waiting for logits'};
            const mx = Math.max(...z);
            const exps = z.map(v => Math.exp((v - mx) / T));
            const sum = exps.reduce((a, b) => a + b, 0);
            const probs = exps.map(e => (e / sum).toFixed(4));
            return {output: `Probs: [${probs.join(', ')}]`, metric: `Max-shift=${mx} · Temperature T=${T}`};
        },
        solutions: {
            Python: `import math, sys
toks = sys.stdin.read().split()
n, T = int(toks[0]), float(toks[1])
z = [float(x) for x in toks[2:2+n]]
mx = max(z)
exps = [math.exp((v - mx) / T) for v in z]
s = sum(exps)
print(" ".join(f"{e / s:.4f}" for e in exps))`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(); double T = sc.nextDouble(), mx = -1e18;
        double[] z = new double[n];
        for (int i = 0; i < n; i++) { z[i] = sc.nextDouble(); if (z[i] > mx) mx = z[i]; }
        double[] e = new double[n]; double sum = 0;
        for (int i = 0; i < n; i++) { e[i] = Math.exp((z[i] - mx) / T); sum += e[i]; }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(i > 0 ? " " : "").append(String.format("%.4f", e[i] / sum));
        System.out.println(out.toString());
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; double T; cin >> n >> T;
    vector<double> z(n); double mx = -1e18;
    for (int i = 0; i < n; i++) { cin >> z[i]; mx = max(mx, z[i]); }
    vector<double> e(n); double sum = 0;
    for (int i = 0; i < n; i++) { e[i] = exp((z[i] - mx) / T); sum += e[i]; }
    cout << fixed << setprecision(4);
    for (int i = 0; i < n; i++) cout << (i ? " " : "") << (e[i] / sum);
    cout << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int n; double T, z[1024], e[1024], mx = -1e18, sum = 0;
    if (scanf("%d %lf", &n, &T) != 2 || n <= 0) return 0;
    for (int i = 0; i < n; i++) { scanf("%lf", &z[i]); if (z[i] > mx) mx = z[i]; }
    for (int i = 0; i < n; i++) { e[i] = exp((z[i] - mx) / T); sum += e[i]; }
    for (int i = 0; i < n; i++) printf("%s%.4f", i ? " " : "", e[i] / sum);
    putchar('\\n');
    return 0;
}`
        }
    },
    {
        id: 'knn-euclidean-classifier',
        index: '05',
        aiCategory: 'Supervised Machine Learning',
        aiTitle: 'K-Nearest Neighbors (KNN) 2D Classifier',
        conceptGoal: 'Classify unseen feature vectors by majority vote of the K nearest labeled samples using squared Euclidean distance without expensive square roots.',
        algorithmMapping: 'Distance Sort + Deterministic Vote Tie-Break · O(n log n)',
        codingPrompt: 'Given N, K, qx, qy, followed by N training samples (x y label), sort training points by squared distance (x-qx)^2 + (y-qy)^2 ascending (tie-break: smaller label). Output the majority class label among the top K (tie-break: smallest label).',
        edgeCases: 'Distance ties, majority vote ties favoring smaller label, K = 1 exact coordinate match.',
        sampleInput: '5 3 2 2\n0 0 0\n1 1 0\n2 3 1\n3 2 1\n10 10 1',
        sampleOutput: '1',
        testCases: [
            {label: 'Sample · 3-NN neighborhood around (2,2)', input: '5 3 2 2\n0 0 0\n1 1 0\n2 3 1\n3 2 1\n10 10 1', expected: '1'},
            {label: 'Edge · Vote tie favors smaller label', input: '4 2 0 0\n1 0 2\n0 1 1\n5 5 2\n6 6 1', expected: '1'},
            {label: 'Edge · 1-NN exact coordinate hit', input: '3 1 -4 5\n0 0 9\n-4 5 7\n-3 5 9', expected: '7'}
        ],
        sandboxDefault: '3 | 2 2 | 0,0,0; 1,1,0; 2,3,1; 3,2,1; 10,10,1',
        sandboxLabel: 'Enter "<K> | <qx qy> | <x,y,label; ...>"',
        transformSandbox: text => {
            const [kRaw, qRaw = '0 0', ptsRaw = ''] = String(text || '').split('|');
            const K = Math.max(1, Number(kRaw?.trim()) || 3);
            const [qx = 0, qy = 0] = qRaw.trim().split(/[\s,]+/).map(Number);
            const pts = ptsRaw.split(';').map(s => s.trim().split(/[\s,]+/).map(Number)).filter(p => p.length >= 3);
            if (!pts.length) return {output: 'Predicted Class: —', metric: 'Add labeled points'};
            const sorted = pts.map(([x, y, lbl]) => ({d2: (x - qx) ** 2 + (y - qy) ** 2, lbl}))
                .sort((a, b) => a.d2 !== b.d2 ? a.d2 - b.d2 : a.lbl - b.lbl)
                .slice(0, Math.min(K, pts.length));
            const votes = new Map();
            for (const p of sorted) votes.set(p.lbl, (votes.get(p.lbl) || 0) + 1);
            let bestLbl = sorted[0].lbl, bestCnt = -1;
            for (const [lbl, cnt] of votes) if (cnt > bestCnt || (cnt === bestCnt && lbl < bestLbl)) { bestCnt = cnt; bestLbl = lbl; }
            return {output: `Predicted Class: ${bestLbl}`, metric: `Top ${sorted.length} squared distances: [${sorted.map(p => p.d2).join(', ')}]`};
        },
        solutions: {
            Python: `import sys
from collections import Counter
d = list(map(int, sys.stdin.read().split()))
n, k, qx, qy = d[:4]
pts = [((d[4+3*i]-qx)**2 + (d[5+3*i]-qy)**2, d[6+3*i]) for i in range(n)]
pts.sort()
cnt = Counter(lbl for _, lbl in pts[:k])
best = min(cnt.items(), key=lambda item: (-item[1], item[0]))[0]
print(best)`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        long qx = sc.nextLong(), qy = sc.nextLong();
        long[][] pts = new long[n][2];
        for (int i = 0; i < n; i++) {
            long x = sc.nextLong(), y = sc.nextLong(), lbl = sc.nextLong();
            pts[i][0] = (x - qx) * (x - qx) + (y - qy) * (y - qy);
            pts[i][1] = lbl;
        }
        Arrays.sort(pts, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        Map<Long, Integer> votes = new HashMap<>();
        for (int i = 0; i < Math.min(k, n); i++) votes.merge(pts[i][1], 1, Integer::sum);
        long bestLbl = 0; int bestCnt = -1;
        for (var e : votes.entrySet()) {
            if (e.getValue() > bestCnt || (e.getValue() == bestCnt && e.getKey() < bestLbl)) {
                bestCnt = e.getValue(); bestLbl = e.getKey();
            }
        }
        System.out.println(bestLbl);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, k; long long qx, qy; cin >> n >> k >> qx >> qy;
    vector<pair<long long, long long>> pts(n);
    for (int i = 0; i < n; i++) {
        long long x, y, lbl; cin >> x >> y >> lbl;
        pts[i] = {(x - qx) * (x - qx) + (y - qy) * (y - qy), lbl};
    }
    sort(pts.begin(), pts.end());
    map<long long, int> votes;
    for (int i = 0; i < min(k, n); i++) votes[pts[i].second]++;
    long long bestLbl = 0; int bestCnt = -1;
    for (auto &[lbl, cnt] : votes) if (cnt > bestCnt) { bestCnt = cnt; bestLbl = lbl; }
    cout << bestLbl << "\\n";
}`,
            C: `#include <stdio.h>
#include <stdlib.h>
typedef struct { long long d2, lbl; } Pt;
int cmp_pt(const void *a, const void *b) {
    const Pt *x = a, *y = b;
    if (x->d2 != y->d2) return x->d2 < y->d2 ? -1 : 1;
    return x->lbl < y->lbl ? -1 : (x->lbl > y->lbl ? 1 : 0);
}
int main(void) {
    int n, k; long long qx, qy; Pt pts[1024];
    if (scanf("%d %d %lld %lld", &n, &k, &qx, &qy) != 4) return 0;
    for (int i = 0; i < n; i++) {
        long long x, y, lbl; scanf("%lld %lld %lld", &x, &y, &lbl);
        pts[i].d2 = (x - qx) * (x - qx) + (y - qy) * (y - qy);
        pts[i].lbl = lbl;
    }
    qsort(pts, n, sizeof(Pt), cmp_pt);
    long long bestLbl = pts[0].lbl; int bestCnt = 0;
    int lim = k < n ? k : n;
    for (int i = 0; i < lim; i++) {
        int c = 0;
        for (int j = 0; j < lim; j++) if (pts[j].lbl == pts[i].lbl) c++;
        if (c > bestCnt || (c == bestCnt && pts[i].lbl < bestLbl)) { bestCnt = c; bestLbl = pts[i].lbl; }
    }
    printf("%lld\\n", bestLbl);
    return 0;
}`
        }
    },
    {
        id: 'linear-regression-ols',
        index: '06',
        aiCategory: 'Supervised Machine Learning',
        aiTitle: 'Ordinary Least Squares (OLS) Linear Predictor',
        conceptGoal: 'Fit an optimal line y = m·x + b analytically without gradient descent iterations by centering covariance over variance.',
        algorithmMapping: 'Closed-Form OLS Regression · O(n)',
        codingPrompt: 'Given N and query float x_q, followed by N pairs (x_i y_i), fit m = sum((x-mx)*(y-my)) / sum((x-mx)^2) and b = my - m*mx (if denominator <= 1e-12, set m = 0, b = my). Output predicted m*x_q + b rounded to 2 decimal places.',
        edgeCases: 'Identical x coordinates (vertical variance 0 guard), negative slopes, negative query points.',
        sampleInput: '4 5\n1 2\n2 4\n3 6\n4 8',
        sampleOutput: '10.00',
        testCases: [
            {label: 'Sample · Exact linear growth y = 2x', input: '4 5\n1 2\n2 4\n3 6\n4 8', expected: '10.00'},
            {label: 'Edge · Non-zero intercept y = 2x + 1', input: '4 6\n1 3\n2 5\n3 7\n4 9', expected: '13.00'},
            {label: 'Edge · Zero x-variance falls back to mean(y)', input: '3 10\n2 4\n2 8\n2 6', expected: '6.00'}
        ],
        sandboxDefault: '5 | 1,2; 2,4; 3,6; 4,8',
        sandboxLabel: 'Enter "<query x> | <x,y; ...>"',
        transformSandbox: text => {
            const [qRaw, ptsRaw = ''] = String(text || '').split('|');
            const xq = Number(qRaw?.trim()) || 0;
            const pts = ptsRaw.split(';').map(s => s.trim().split(/[\s,]+/).map(Number)).filter(p => p.length >= 2);
            if (!pts.length) return {output: 'Prediction: 0.00', metric: 'Add training pairs after |'};
            const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
            const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
            let num = 0, den = 0;
            for (const [x, y] of pts) { num += (x - mx) * (y - my); den += (x - mx) ** 2; }
            const m = den <= 1e-12 ? 0 : num / den;
            const b = my - m * mx;
            let pred = m * xq + b;
            if (Math.abs(pred) < 1e-12) pred = 0;
            return {output: `Predicted y(${xq}) = ${pred.toFixed(2)}`, metric: `Fitted line: y = ${m.toFixed(2)}x + ${b.toFixed(2)}`};
        },
        solutions: {
            Python: `import sys
toks = list(map(float, sys.stdin.read().split()))
n, xq = int(toks[0]), toks[1]
xs = [toks[2+2*i] for i in range(n)]
ys = [toks[3+2*i] for i in range(n)]
mx, my = sum(xs) / n, sum(ys) / n
num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
den = sum((x - mx) ** 2 for x in xs)
m = 0.0 if den <= 1e-12 else num / den
b = my - m * mx
pred = m * xq + b
if abs(pred) < 1e-12: pred = 0.0
print(f"{pred:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(); double xq = sc.nextDouble(), sx = 0, sy = 0;
        double[] x = new double[n], y = new double[n];
        for (int i = 0; i < n; i++) { x[i] = sc.nextDouble(); y[i] = sc.nextDouble(); sx += x[i]; sy += y[i]; }
        double mx = sx / n, my = sy / n, num = 0, den = 0;
        for (int i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) * (x[i] - mx); }
        double m = den <= 1e-12 ? 0.0 : num / den, pred = m * xq + (my - m * mx);
        if (Math.abs(pred) < 1e-12) pred = 0.0;
        System.out.printf("%.2f%n", pred);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; double xq; cin >> n >> xq;
    vector<double> x(n), y(n); double sx = 0, sy = 0;
    for (int i = 0; i < n; i++) { cin >> x[i] >> y[i]; sx += x[i]; sy += y[i]; }
    double mx = sx / n, my = sy / n, num = 0, den = 0;
    for (int i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) * (x[i] - mx); }
    double m = den <= 1e-12 ? 0.0 : num / den, pred = m * xq + (my - m * mx);
    if (fabs(pred) < 1e-12) pred = 0.0;
    cout << fixed << setprecision(2) << pred << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int n; double xq, x[1024], y[1024], sx = 0, sy = 0, num = 0, den = 0;
    if (scanf("%d %lf", &n, &xq) != 2 || n <= 0) return 0;
    for (int i = 0; i < n; i++) { scanf("%lf %lf", &x[i], &y[i]); sx += x[i]; sy += y[i]; }
    double mx = sx / n, my = sy / n;
    for (int i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) * (x[i] - mx); }
    double m = den <= 1e-12 ? 0.0 : num / den, pred = m * xq + (my - m * mx);
    if (fabs(pred) < 1e-12) pred = 0.0;
    printf("%.2f\\n", pred);
    return 0;
}`
        }
    },
    {
        id: 'tfidf-keyword-frequency',
        index: '07',
        aiCategory: 'Natural Language Processing',
        aiTitle: 'NLP Tokenization & Top Term Frequency',
        conceptGoal: 'Normalize unstructured text into lowercase alphanumeric tokens before computing TF-IDF scores, embeddings, or LLM prompt frequencies.',
        algorithmMapping: 'Single-Pass Tokenizer + Frequency Map · O(n log u)',
        codingPrompt: 'Given a single line of raw text, extract lowercase alphanumeric tokens ([a-z0-9]+). Print "<top_token> <count>" where ties break by lexicographically smallest token. If no tokens exist, print "EMPTY 0".',
        edgeCases: 'Empty or punctuation-only line ("EMPTY 0"), mixed case with punctuation attached, frequency tie breaking.',
        sampleInput: 'AI learns data; data powers AI! AI?',
        sampleOutput: 'ai 3',
        testCases: [
            {label: 'Sample · Mixed case & punctuation', input: 'AI learns data; data powers AI! AI?', expected: 'ai 3'},
            {label: 'Edge · Frequency tie picks smallest alphabetically', input: 'model train score model score train', expected: 'model 2'},
            {label: 'Edge · Punctuation-only sentence guard', input: '--- !!! ...', expected: 'EMPTY 0'}
        ],
        sandboxDefault: 'AI builds models; Models power Data, AI!',
        sandboxLabel: 'Inspect NLP token extraction & top term frequency',
        transformSandbox: text => {
            const toks = (String(text || '').toLowerCase().match(/[a-z0-9]+/g) || []);
            if (!toks.length) return {output: 'EMPTY 0', metric: '0 alphanumeric tokens found'};
            const freq = new Map();
            for (const t of toks) freq.set(t, (freq.get(t) || 0) + 1);
            let bestTok = '', bestCnt = 0;
            for (const [tok, cnt] of freq) if (cnt > bestCnt || (cnt === bestCnt && tok < bestTok)) { bestCnt = cnt; bestTok = tok; }
            return {output: `Top Token: ${bestTok} (${bestCnt})`, metric: `${toks.length} total tokens · ${freq.size} unique vocabulary`};
        },
        solutions: {
            Python: `import re, sys
from collections import Counter
s = sys.stdin.readline().lower()
toks = re.findall(r'[a-z0-9]+', s)
if not toks:
    print("EMPTY 0")
else:
    cnt = Counter(toks)
    tok, c = min(cnt.items(), key=lambda x: (-x[1], x[0]))
    print(f"{tok} {c}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.hasNextLine() ? sc.nextLine().toLowerCase() : "";
        Map<String, Integer> freq = new HashMap<>();
        StringBuilder tok = new StringBuilder();
        for (int i = 0; i <= line.length(); i++) {
            char c = i < line.length() ? line.charAt(i) : ' ';
            if (Character.isLetterOrDigit(c)) tok.append(c);
            else if (tok.length() > 0) { freq.merge(tok.toString(), 1, Integer::sum); tok.setLength(0); }
        }
        if (freq.isEmpty()) { System.out.println("EMPTY 0"); return; }
        String best = ""; int bestC = 0;
        for (var e : freq.entrySet()) {
            if (e.getValue() > bestC || (e.getValue() == bestC && e.getKey().compareTo(best) < 0)) {
                bestC = e.getValue(); best = e.getKey();
            }
        }
        System.out.println(best + " " + bestC);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    string line; getline(cin, line);
    map<string, int> freq;
    string tok;
    for (size_t i = 0; i <= line.size(); i++) {
        unsigned char c = i < line.size() ? line[i] : ' ';
        if (isalnum(c)) tok.push_back((char)tolower(c));
        else if (!tok.empty()) { freq[tok]++; tok.clear(); }
    }
    if (freq.empty()) { cout << "EMPTY 0\\n"; return 0; }
    string best; int bestC = 0;
    for (auto &[w, c] : freq) if (c > bestC) { bestC = c; best = w; }
    cout << best << ' ' << bestC << "\\n";
}`,
            C: `#include <stdio.h>
#include <ctype.h>
#include <string.h>
int main(void) {
    char line[4096], words[1024][64]; int cnt[1024] = {0}, u = 0;
    if (!fgets(line, sizeof line, stdin)) { puts("EMPTY 0"); return 0; }
    char cur[64]; int cl = 0;
    for (size_t i = 0; i <= strlen(line); i++) {
        unsigned char c = (unsigned char)line[i];
        if (isalnum(c)) { if (cl < 63) cur[cl++] = (char)tolower(c); }
        else if (cl > 0) {
            cur[cl] = 0; cl = 0;
            int idx = -1;
            for (int j = 0; j < u; j++) if (!strcmp(words[j], cur)) { idx = j; break; }
            if (idx < 0 && u < 1024) { idx = u++; strcpy(words[idx], cur); }
            if (idx >= 0) cnt[idx]++;
        }
    }
    if (!u) { puts("EMPTY 0"); return 0; }
    int bi = 0;
    for (int i = 1; i < u; i++) if (cnt[i] > cnt[bi] || (cnt[i] == cnt[bi] && strcmp(words[i], words[bi]) < 0)) bi = i;
    printf("%s %d\\n", words[bi], cnt[bi]);
    return 0;
}`
        }
    },
    {
        id: 'moving-average-anomaly',
        index: '08',
        aiCategory: 'Time-Series Analytics',
        aiTitle: 'Time-Series Sliding Window Max Average',
        conceptGoal: 'Detect peak CPU/latency bursts in streaming sensor logs using an O(n) fixed sliding window instead of O(n·W) nested loops.',
        algorithmMapping: 'Fixed Sliding Window Prefix Accumulator · O(n)',
        codingPrompt: 'Given N and window width W, followed by N integers, print the maximum arithmetic mean across all contiguous windows of size W to 2 decimal places (print 0.00 if W <= 0 or W > N).',
        edgeCases: 'Window larger than array (W > N), all-negative telemetry values.',
        sampleInput: '6 3\n2 4 6 10 8 2',
        sampleOutput: '8.00',
        testCases: [
            {label: 'Sample · Peak burst [6, 10, 8]', input: '6 3\n2 4 6 10 8 2', expected: '8.00'},
            {label: 'Edge · Window wider than series', input: '2 5\n10 20', expected: '0.00'},
            {label: 'Edge · All-negative telemetry series', input: '4 2\n-5 -1 -3 -7', expected: '-2.00'}
        ],
        sandboxDefault: '3 | 2 4 6 10 8 2',
        sandboxLabel: 'Enter "<Window W> | <time-series values>"',
        transformSandbox: text => {
            const [wRaw, sRaw = ''] = String(text || '').split('|');
            const W = Math.floor(Number(wRaw?.trim()) || 0);
            const arr = sRaw.trim().split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
            if (W <= 0 || W > arr.length) return {output: 'Max Window Average: 0.00', metric: `Need 1 <= W <= N (got W=${W}, N=${arr.length})`};
            let cur = 0; for (let i = 0; i < W; i++) cur += arr[i];
            let best = cur;
            for (let i = W; i < arr.length; i++) { cur += arr[i] - arr[i - W]; if (cur > best) best = cur; }
            let avg = best / W; if (Math.abs(avg) < 1e-12) avg = 0;
            return {output: `Max Window Average: ${avg.toFixed(2)}`, metric: `Scanned ${arr.length - W + 1} sliding window(s) of width ${W}`};
        },
        solutions: {
            Python: `import sys
d = list(map(int, sys.stdin.read().split()))
n, w = d[0], d[1]
arr = d[2:2+n]
if w <= 0 or w > n:
    print("0.00")
else:
    cur = sum(arr[:w])
    best = cur
    for i in range(w, n):
        cur += arr[i] - arr[i - w]
        if cur > best: best = cur
    avg = best / w
    if abs(avg) < 1e-12: avg = 0.0
    print(f"{avg:.2f}")`,
            Java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), w = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        if (w <= 0 || w > n) { System.out.println("0.00"); return; }
        long cur = 0;
        for (int i = 0; i < w; i++) cur += a[i];
        long best = cur;
        for (int i = w; i < n; i++) { cur += a[i] - a[i - w]; if (cur > best) best = cur; }
        double avg = (double) best / w;
        if (Math.abs(avg) < 1e-12) avg = 0.0;
        System.out.printf("%.2f%n", avg);
    }
}`,
            'C++': `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, w; cin >> n >> w;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    if (w <= 0 || w > n) { cout << "0.00\\n"; return 0; }
    long long cur = 0;
    for (int i = 0; i < w; i++) cur += a[i];
    long long best = cur;
    for (int i = w; i < n; i++) { cur += a[i] - a[i - w]; best = max(best, cur); }
    double avg = (double) best / w;
    if (fabs(avg) < 1e-12) avg = 0.0;
    cout << fixed << setprecision(2) << avg << "\\n";
}`,
            C: `#include <stdio.h>
#include <math.h>
int main(void) {
    int n, w; long long a[4096];
    if (scanf("%d %d", &n, &w) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    if (w <= 0 || w > n) { puts("0.00"); return 0; }
    long long cur = 0;
    for (int i = 0; i < w; i++) cur += a[i];
    long long best = cur;
    for (int i = w; i < n; i++) { cur += a[i] - a[i - w]; if (cur > best) best = cur; }
    double avg = (double) best / w;
    if (fabs(avg) < 1e-12) avg = 0.0;
    printf("%.2f\\n", avg);
    return 0;
}`
        }
    }
];

export const placementProblems = [
    // ==================== 14 REFINED CLASSIC PATTERNS ====================
    {
        id: 'plc-first-unique-char',
        category: 'Classic Pattern',
        company: 'TCS CodeVita',
        asked: 'TCS CodeVita · Nov 2024',
        difficulty: 'Easy',
        topic: 'Strings & Hashing',
        title: 'First Non-Repeating Character',
        prompt: 'Read a lowercase string s (may contain empty or repeated characters). Print the first character that appears exactly once, or -1 if none exists.',
        pattern: '26-slot frequency map + scan',
        complexity: 'O(n) time · O(1) space',
        tip: 'Two passes over the string guarantee preserving first-seen order in fixed O(26) space.',
        sampleInput: 'abbccde',
        sampleOutput: 'a',
        hiddenTests: [
            {label: 'Hidden 1 · All characters repeated', input: 'aabbccdd', expected: '-1'},
            {label: 'Hidden 2 · Single character string', input: 'z', expected: 'z'},
            {label: 'Hidden 3 · Unique character at tail', input: 'xxyyzzq', expected: 'q'},
            {label: 'Hidden 4 · Multiple uniques returns earliest', input: 'leetcode', expected: 'l'}
        ],
        java: `import java.io.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        String s = line == null ? "" : line.trim();
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch >= 'a' && ch <= 'z') freq[ch - 'a']++;
        }
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch >= 'a' && ch <= 'z' && freq[ch - 'a'] == 1) {
                System.out.println(ch);
                return;
            }
        }
        System.out.println(-1);
    }
}`,
        python: `import sys
from collections import Counter

s = sys.stdin.read().strip()
freq = Counter(s)
for ch in s:
    if freq[ch] == 1:
        print(ch)
        sys.exit(0)
print(-1)`,
        js: `function solve(input) {
    const s = input.trim();
    const freq = new Array(26).fill(0);
    for (const ch of s) freq[ch.charCodeAt(0) - 97]++;
    for (const ch of s) if (freq[ch.charCodeAt(0) - 97] === 1) return ch;
    return '-1';
}`
    },
    {
        id: 'plc-minimum-platforms',
        category: 'Classic Pattern',
        company: 'Infosys HackWithInfy',
        asked: 'HackWithInfy · Aug 2024',
        difficulty: 'Easy',
        topic: 'Greedy & Two Pointers',
        title: 'Minimum Railway Platforms',
        prompt: 'Input: line 1 integer n, line 2 n arrival times, line 3 n departure times. If a train arrives at the exact same minute another departs (arr <= dep), allocate a separate platform. Print minimum platforms required.',
        pattern: 'Independent sort + sweep two pointers',
        complexity: 'O(n log n) time · O(n) space',
        tip: 'Sorting arrivals and departures separately works because platform interchangeability only depends on net active count.',
        sampleInput: '6\n900 940 950 1100 1500 1800\n910 1200 1120 1130 1900 2000',
        sampleOutput: '3',
        hiddenTests: [
            {label: 'Hidden 1 · Zero trains', input: '0', expected: '0'},
            {label: 'Hidden 2 · Boundary arrival equals departure', input: '2\n900 910\n910 920', expected: '2'},
            {label: 'Hidden 3 · Strictly sequential non-overlapping', input: '3\n800 900 1000\n830 930 1030', expected: '1'},
            {label: 'Hidden 4 · All trains overlap simultaneously', input: '4\n900 905 910 915\n1200 1200 1200 1200', expected: '4'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        List<Integer> tokens = new ArrayList<>();
        String line;
        while ((line = br.readLine()) != null) {
            for (String tok : line.trim().split("\\\\s+")) {
                if (!tok.isEmpty()) tokens.add(Integer.parseInt(tok));
            }
        }
        if (tokens.isEmpty() || tokens.get(0) <= 0) {
            System.out.println(0);
            return;
        }
        int n = tokens.get(0);
        int[] arr = new int[n];
        int[] dep = new int[n];
        for (int i = 0; i < n; i++) arr[i] = tokens.get(1 + i);
        for (int i = 0; i < n; i++) dep[i] = tokens.get(1 + n + i);
        Arrays.sort(arr);
        Arrays.sort(dep);
        int i = 0, j = 0, cur = 0, ans = 0;
        while (i < n && j < n) {
            if (arr[i] <= dep[j]) {
                cur++;
                ans = Math.max(ans, cur);
                i++;
            } else {
                cur--;
                j++;
            }
        }
        System.out.println(ans);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
if not tokens or tokens[0] <= 0:
    print(0)
    sys.exit(0)
n = tokens[0]
arr = sorted(tokens[1:1 + n])
dep = sorted(tokens[1 + n:1 + 2 * n])
i = j = cur = ans = 0
while i < n and j < n:
    if arr[i] <= dep[j]:
        cur += 1
        if cur > ans:
            ans = cur
        i += 1
    else:
        cur -= 1
        j += 1
print(ans)`,
        js: `function solve(input) {
    const tokens = input.trim().split(/\\s+/).filter(Boolean).map(Number);
    if (!tokens.length || tokens[0] <= 0) return '0';
    const n = tokens[0];
    const arr = tokens.slice(1, 1 + n).sort((a, b) => a - b);
    const dep = tokens.slice(1 + n, 1 + 2 * n).sort((a, b) => a - b);
    let i = 0, j = 0, cur = 0, ans = 0;
    while (i < n && j < n) {
        if (arr[i] <= dep[j]) { cur++; ans = Math.max(ans, cur); i++; }
        else { cur--; j++; }
    }
    return String(ans);
}`
    },
    {
        id: 'plc-move-zeroes',
        category: 'Classic Pattern',
        company: 'Infosys',
        asked: 'Infosys · Oct 2024',
        difficulty: 'Easy',
        topic: 'Two Pointers & Arrays',
        title: 'Move Zeroes Preserving Order',
        prompt: 'Input: line 1 integer n, line 2 n space-separated integers. Shift all 0 values to the right end while keeping relative order of non-zero elements. Print the updated array space-separated.',
        pattern: 'In-place write pointer compaction',
        complexity: 'O(n) time · O(1) extra space',
        tip: 'Swap or overwrite non-zero values at write pointer, then fill trailing positions with zero to preserve stability.',
        sampleInput: '5\n0 1 0 3 12',
        sampleOutput: '1 3 12 0 0',
        hiddenTests: [
            {label: 'Hidden 1 · All zeros', input: '4\n0 0 0 0', expected: '0 0 0 0'},
            {label: 'Hidden 2 · No zeros present', input: '4\n5 -2 9 1', expected: '5 -2 9 1'},
            {label: 'Hidden 3 · Single zero element', input: '1\n0', expected: '0'},
            {label: 'Hidden 4 · Negatives interleaved with zeros', input: '6\n0 -4 0 0 -1 7', expected: '-4 -1 7 0 0 0'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int[] a = new int[n];
        int idx = 0;
        while (idx < n) {
            if (!st.hasMoreTokens()) {
                String line = br.readLine();
                if (line == null) break;
                st = new StringTokenizer(line);
                continue;
            }
            a[idx++] = Integer.parseInt(st.nextToken());
        }
        int write = 0;
        for (int x : a) {
            if (x != 0) a[write++] = x;
        }
        while (write < n) a[write++] = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(a[i]);
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
a = tokens[1:1 + n]
write = 0
for x in a:
    if x != 0:
        a[write] = x
        write += 1
for i in range(write, n):
    a[i] = 0
print(" ".join(map(str, a)))`,
        js: `function solve(input) {
    const tokens = input.trim().split(/\\s+/).map(Number);
    const n = tokens[0] || 0;
    const a = tokens.slice(1, 1 + n);
    let write = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== 0) a[write++] = a[i];
    while (write < n) a[write++] = 0;
    return a.join(' ');
}`
    },
    {
        id: 'plc-longest-subarray-k',
        category: 'Classic Pattern',
        company: 'Wipro',
        asked: 'Wipro · Sep 2024',
        difficulty: 'Medium',
        topic: 'Prefix Sum & Hash Map',
        title: 'Longest Subarray with Sum K',
        prompt: 'Input: line 1 "n k", line 2 n integers (may include negatives and zeros). Print the length of the longest contiguous subarray whose sum equals k (0 if none exists).',
        pattern: 'Prefix sum + earliest index retention',
        complexity: 'O(n) time · O(n) space',
        tip: 'Store only the FIRST occurrence of each prefix sum (never overwrite) so i - first[sum - k] stays maximal.',
        sampleInput: '6 15\n10 5 2 7 1 9',
        sampleOutput: '4',
        hiddenTests: [
            {label: 'Hidden 1 · Negatives and zeros extend subarray', input: '6 3\n1 -1 5 -2 0 0', expected: '6'},
            {label: 'Hidden 2 · Target sum k = 0 with cancellation', input: '5 0\n2 -2 0 3 -3', expected: '5'},
            {label: 'Hidden 3 · No matching subarray', input: '3 100\n1 2 3', expected: '0'},
            {label: 'Hidden 4 · Single matching negative element', input: '4 -5\n2 3 -5 1', expected: '1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        Map<Long, Integer> first = new HashMap<>();
        first.put(0L, -1);
        long sum = 0;
        int best = 0;
        int i = 0;
        while (i < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            sum += Long.parseLong(st.nextToken());
            first.putIfAbsent(sum, i);
            Integer prevIdx = first.get(sum - k);
            if (prevIdx != null) {
                best = Math.max(best, i - prevIdx);
            }
            i++;
        }
        System.out.println(best);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n, k = tokens[0], tokens[1]
first = {0: -1}
total = 0
best = 0
for i, x in enumerate(tokens[2:2 + n]):
    total += x
    if total not in first:
        first[total] = i
    if total - k in first:
        length = i - first[total - k]
        if length > best:
            best = length
print(best)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], k = t[1];
    const first = new Map([[0, -1]]);
    let sum = 0, best = 0;
    for (let i = 0; i < n; i++) {
        sum += t[2 + i];
        if (!first.has(sum)) first.set(sum, i);
        if (first.has(sum - k)) best = Math.max(best, i - first.get(sum - k));
    }
    return String(best);
}`
    },
    {
        id: 'plc-merge-intervals',
        category: 'Classic Pattern',
        company: 'Cognizant',
        asked: 'Cognizant · Jul 2024',
        difficulty: 'Medium',
        topic: 'Sorting & Intervals',
        title: 'Merge Overlapping Intervals',
        prompt: 'Input: line 1 integer n, followed by n lines of "start end". Touching intervals [a, b] and [b, c] also merge. Print merged intervals sorted ascending, one "start end" per line.',
        pattern: 'Sort by start + extend active tail end',
        complexity: 'O(n log n) time · O(n) space',
        tip: 'Clarify upfront whether touching endpoints [1,4] and [4,5] merge (last[1] >= cur[0]).',
        sampleInput: '4\n1 3\n2 6\n8 10\n15 18',
        sampleOutput: '1 6\n8 10\n15 18',
        hiddenTests: [
            {label: 'Hidden 1 · Touching boundary intervals', input: '3\n1 4\n4 5\n5 7', expected: '1 7'},
            {label: 'Hidden 2 · Nested interval inside wider span', input: '3\n1 10\n2 5\n3 8', expected: '1 10'},
            {label: 'Hidden 3 · Unsorted disjoint intervals', input: '3\n10 12\n1 2\n5 7', expected: '1 2\n5 7\n10 12'},
            {label: 'Hidden 4 · Single interval', input: '1\n7 7', expected: '7 7'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            intervals[i][0] = Integer.parseInt(st.nextToken());
            intervals[i][1] = Integer.parseInt(st.nextToken());
        }
        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        List<int[]> merged = new ArrayList<>();
        for (int[] cur : intervals) {
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < cur[0]) {
                merged.add(new int[]{cur[0], cur[1]});
            } else {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], cur[1]);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int[] iv : merged) sb.append(iv[0]).append(' ').append(iv[1]).append('\\n');
        System.out.print(sb.toString());
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
intervals = sorted((tokens[1 + 2 * i], tokens[2 + 2 * i]) for i in range(n))
merged = []
for s, e in intervals:
    if not merged or merged[-1][1] < s:
        merged.append([s, e])
    elif e > merged[-1][1]:
        merged[-1][1] = e
print("\\n".join(f"{s} {e}" for s, e in merged))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0];
    const ivs = [];
    for (let i = 0; i < n; i++) ivs.push([t[1 + 2 * i], t[2 + 2 * i]]);
    ivs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const out = [];
    for (const [s, e] of ivs) {
        if (!out.length || out[out.length - 1][1] < s) out.push([s, e]);
        else out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
    }
    return out.map(x => x[0] + ' ' + x[1]).join('\\n');
}`
    },
    {
        id: 'plc-top-k-frequent',
        category: 'Classic Pattern',
        company: 'Accenture',
        asked: 'Accenture · Jan 2025',
        difficulty: 'Medium',
        topic: 'Heaps & Hash Maps',
        title: 'Top K Frequent Elements (Deterministic Tie-Break)',
        prompt: 'Input: line 1 "n k", line 2 n integers. Print the top k most frequent integers space-separated ordered by highest frequency first, breaking equal-frequency ties by smaller integer value first.',
        pattern: 'Frequency Counter + Priority Sort / Min-Heap',
        complexity: 'O(n log n) time · O(n) space',
        tip: 'Specify deterministic tie-breaking by smaller value when grading automated test suites.',
        sampleInput: '6 2\n1 1 1 2 2 3',
        sampleOutput: '1 2',
        hiddenTests: [
            {label: 'Hidden 1 · Equal frequency ties prefer smaller number', input: '4 2\n9 3 9 3', expected: '3 9'},
            {label: 'Hidden 2 · Single element array', input: '1 1\n-7', expected: '-7'},
            {label: 'Hidden 3 · Negative values outrank positive', input: '5 2\n-5 -5 -5 2 2', expected: '-5 2'},
            {label: 'Hidden 4 · k equals distinct count', input: '4 3\n10 20 10 30', expected: '10 20 30'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        Map<Integer, Integer> freq = new HashMap<>();
        int count = 0;
        while (count < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            freq.merge(Integer.parseInt(st.nextToken()), 1, Integer::sum);
            count++;
        }
        List<Map.Entry<Integer, Integer>> list = new ArrayList<>(freq.entrySet());
        list.sort((a, b) -> {
            int cmp = Integer.compare(b.getValue(), a.getValue());
            return cmp != 0 ? cmp : Integer.compare(a.getKey(), b.getKey());
        });
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(k, list.size()); i++) {
            if (i > 0) sb.append(' ');
            sb.append(list.get(i).getKey());
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys
from collections import Counter

tokens = list(map(int, sys.stdin.read().split()))
n, k = tokens[0], tokens[1]
freq = Counter(tokens[2:2 + n])
ordered = sorted(freq.items(), key=lambda item: (-item[1], item[0]))
print(" ".join(str(val) for val, _ in ordered[:k]))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], k = t[1];
    const freq = new Map();
    for (let i = 0; i < n; i++) freq.set(t[2 + i], (freq.get(t[2 + i]) || 0) + 1);
    const sorted = [...freq.entries()].sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));
    return sorted.slice(0, k).map(e => e[0]).join(' ');
}`
    },
    {
        id: 'plc-activity-selection',
        category: 'Classic Pattern',
        company: 'Deloitte',
        asked: 'Deloitte · Feb 2025',
        difficulty: 'Medium',
        topic: 'Greedy Scheduling',
        title: 'Maximum Non-Overlapping Activities',
        prompt: 'Input: line 1 integer n, followed by n lines of "start end". Two activities [s1, e1] and [s2, e2] are compatible if s2 >= e1. Print maximum activities selectable in one room.',
        pattern: 'Greedy sort by earliest finish time',
        complexity: 'O(n log n) time · O(1) extra space',
        tip: 'Sort by finish time ascending so each accepted job leaves maximum room for remaining jobs.',
        sampleInput: '6\n1 2\n3 4\n0 6\n5 7\n8 9\n5 9',
        sampleOutput: '4',
        hiddenTests: [
            {label: 'Hidden 1 · Zero activities', input: '0', expected: '0'},
            {label: 'Hidden 2 · Back-to-back touching end == start', input: '3\n1 3\n3 5\n5 8', expected: '3'},
            {label: 'Hidden 3 · Earliest start spans all others', input: '4\n0 100\n1 2\n3 4\n5 6', expected: '3'},
            {label: 'Hidden 4 · Identical time slots', input: '3\n2 5\n2 5\n2 5', expected: '1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String first = br.readLine();
        int n = Integer.parseInt(first.trim());
        if (n <= 0) {
            System.out.println(0);
            return;
        }
        int[][] acts = new int[n][2];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            acts[i][0] = Integer.parseInt(st.nextToken());
            acts[i][1] = Integer.parseInt(st.nextToken());
        }
        Arrays.sort(acts, Comparator.comparingInt(a -> a[1]));
        int count = 0;
        long lastEnd = Long.MIN_VALUE;
        for (int[] act : acts) {
            if (act[0] >= lastEnd) {
                count++;
                lastEnd = act[1];
            }
        }
        System.out.println(count);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
if not tokens or tokens[0] <= 0:
    print(0)
    sys.exit(0)
n = tokens[0]
acts = sorted(((tokens[1 + 2 * i], tokens[2 + 2 * i]) for i in range(n)), key=lambda x: x[1])
count = 0
last_end = -10**18
for s, e in acts:
    if s >= last_end:
        count += 1
        last_end = e
print(count)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0] || 0;
    if (n <= 0) return '0';
    const acts = [];
    for (let i = 0; i < n; i++) acts.push([t[1 + 2 * i], t[2 + 2 * i]]);
    acts.sort((a, b) => a[1] - b[1]);
    let count = 0, lastEnd = -Infinity;
    for (const [s, e] of acts) if (s >= lastEnd) { count++; lastEnd = e; }
    return String(count);
}`
    },
    {
        id: 'plc-min-window-substring',
        category: 'Classic Pattern',
        company: 'Amazon',
        asked: 'Amazon · Dec 2024',
        difficulty: 'Hard',
        topic: 'Sliding Window & Hashing',
        title: 'Minimum Window Substring',
        prompt: 'Input: line 1 string s, line 2 string t. Find the smallest substring of s containing every character of t including duplicates. Print the substring, or NONE if impossible.',
        pattern: 'Variable sliding window + deficit counter',
        complexity: 'O(|s| + |t|) time · O(1) alphabet space',
        tip: 'Track missing character count in O(1) updates per pointer move so total work never exceeds 2|s|.',
        sampleInput: 'ADOBECODEBANC\nABC',
        sampleOutput: 'BANC',
        hiddenTests: [
            {label: 'Hidden 1 · Target contains duplicate chars', input: 'AAABBC\nAABC', expected: 'AABBC'},
            {label: 'Hidden 2 · Target longer than source', input: 'AB\nABC', expected: 'NONE'},
            {label: 'Hidden 3 · Exact single character match', input: 'A\nA', expected: 'A'},
            {label: 'Hidden 4 · Missing required duplicate count', input: 'A\nAA', expected: 'NONE'}
        ],
        java: `import java.io.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        String t = br.readLine();
        if (s == null || t == null || t.isEmpty() || s.length() < t.length()) {
            System.out.println("NONE");
            return;
        }
        int[] need = new int[128];
        for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;
        int missing = t.length(), left = 0, bestLen = Integer.MAX_VALUE, bestStart = 0;
        for (int right = 0; right < s.length(); right++) {
            char r = s.charAt(right);
            if (need[r] > 0) missing--;
            need[r]--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) {
                    bestLen = right - left + 1;
                    bestStart = left;
                }
                char l = s.charAt(left++);
                need[l]++;
                if (need[l] > 0) missing++;
            }
        }
        System.out.println(bestLen == Integer.MAX_VALUE ? "NONE" : s.substring(bestStart, bestStart + bestLen));
    }
}`,
        python: `import sys
from collections import Counter

lines = sys.stdin.read().splitlines()
s = lines[0] if len(lines) > 0 else ""
t = lines[1] if len(lines) > 1 else ""
if not t or len(s) < len(t):
    print("NONE")
    sys.exit(0)
need = Counter(t)
missing = len(t)
left = 0
best_len = 10**9
best_l = 0
for right, ch in enumerate(s):
    if need[ch] > 0:
        missing -= 1
    need[ch] -= 1
    while missing == 0:
        if right - left + 1 < best_len:
            best_len = right - left + 1
            best_l = left
        need[s[left]] += 1
        if need[s[left]] > 0:
            missing += 1
        left += 1
print("NONE" if best_len == 10**9 else s[best_l:best_l + best_len])`,
        js: `function solve(input) {
    const lines = input.replace(/\\r/g, '').split('\\n');
    const s = (lines[0] || '').trim(), t = (lines[1] || '').trim();
    if (!t || s.length < t.length) return 'NONE';
    const need = new Array(128).fill(0);
    for (let i = 0; i < t.length; i++) need[t.charCodeAt(i)]++;
    let missing = t.length, left = 0, bestLen = Infinity, bestStart = 0;
    for (let right = 0; right < s.length; right++) {
        const rc = s.charCodeAt(right);
        if (need[rc] > 0) missing--;
        need[rc]--;
        while (missing === 0) {
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
            const lc = s.charCodeAt(left++);
            need[lc]++;
            if (need[lc] > 0) missing++;
        }
    }
    return bestLen === Infinity ? 'NONE' : s.slice(bestStart, bestStart + bestLen);
}`
    },
    {
        id: 'plc-word-ladder',
        category: 'Classic Pattern',
        company: 'Microsoft',
        asked: 'Microsoft · Nov 2024',
        difficulty: 'Hard',
        topic: 'BFS & Shortest Path',
        title: 'Word Ladder Shortest Sequence',
        prompt: 'Input: line 1 "beginWord endWord", line 2 integer n, line 3 n dictionary words. Changing 1 letter at a time through dictionary words, print shortest word count from beginWord to endWord (inclusive), or 0 if unreachable.',
        pattern: 'Unweighted level-order BFS over 26-char mutations',
        complexity: 'O(N · L²) time · O(N · L) space',
        tip: 'Remove visited words immediately upon enqueuing to avoid quadratic re-expansions across BFS layers.',
        sampleInput: 'hit cog\n6\nhot dot dog lot log cog',
        sampleOutput: '5',
        hiddenTests: [
            {label: 'Hidden 1 · endWord missing from dictionary', input: 'hit cog\n5\nhot dot dog lot log', expected: '0'},
            {label: 'Hidden 2 · Direct 1-step transformation', input: 'cat bat\n1\nbat', expected: '2'},
            {label: 'Hidden 3 · Disconnected dictionary islands', input: 'aaa zzz\n3\naab bbb zzy', expected: '0'},
            {label: 'Hidden 4 · beginWord equals endWord', input: 'abc abc\n1\nabc', expected: '1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        List<String> tokens = new ArrayList<>();
        String line;
        while ((line = br.readLine()) != null) {
            for (String tok : line.trim().split("\\\\s+")) {
                if (!tok.isEmpty()) tokens.add(tok);
            }
        }
        String begin = tokens.get(0);
        String end = tokens.get(1);
        if (begin.equals(end)) {
            System.out.println(1);
            return;
        }
        int n = Integer.parseInt(tokens.get(2));
        Set<String> dict = new HashSet<>();
        for (int i = 0; i < n && 3 + i < tokens.size(); i++) dict.add(tokens.get(3 + i));
        if (!dict.contains(end)) {
            System.out.println(0);
            return;
        }
        Queue<String> q = new ArrayDeque<>();
        q.add(begin);
        dict.remove(begin);
        int level = 1;
        while (!q.isEmpty()) {
            int sz = q.size();
            for (int k = 0; k < sz; k++) {
                String w = q.poll();
                if (w.equals(end)) {
                    System.out.println(level);
                    return;
                }
                char[] chars = w.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char old = chars[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        chars[i] = c;
                        String next = new String(chars);
                        if (dict.remove(next)) q.add(next);
                    }
                    chars[i] = old;
                }
            }
            level++;
        }
        System.out.println(0);
    }
}`,
        python: `import sys
from collections import deque
from string import ascii_lowercase

tokens = sys.stdin.read().split()
begin, end, n = tokens[0], tokens[1], int(tokens[2])
if begin == end:
    print(1)
    sys.exit(0)
words = set(tokens[3:3 + n])
if end not in words:
    print(0)
    sys.exit(0)
q = deque([(begin, 1)])
words.discard(begin)
while q:
    w, d = q.popleft()
    if w == end:
        print(d)
        sys.exit(0)
    for i in range(len(w)):
        for ch in ascii_lowercase:
            nxt = w[:i] + ch + w[i + 1:]
            if nxt in words:
                words.remove(nxt)
                q.append((nxt, d + 1))
print(0)`,
        js: `function solve(input) {
    const tokens = input.trim().split(/\\s+/);
    const begin = tokens[0], end = tokens[1], n = Number(tokens[2]);
    if (begin === end) return '1';
    const words = new Set(tokens.slice(3, 3 + n));
    if (!words.has(end)) return '0';
    words.delete(begin);
    const q = [[begin, 1]];
    for (let head = 0; head < q.length; head++) {
        const [w, d] = q[head];
        if (w === end) return String(d);
        for (let i = 0; i < w.length; i++) {
            for (let c = 97; c <= 122; c++) {
                const nxt = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
                if (words.delete(nxt)) q.push([nxt, d + 1]);
            }
        }
    }
    return '0';
}`
    },
    {
        id: 'plc-course-schedule-ii',
        category: 'Classic Pattern',
        company: 'Google',
        asked: 'Google · Jan 2025',
        difficulty: 'Hard',
        topic: 'Graphs & Topological Sort',
        title: 'Course Schedule II (Lexicographical Order)',
        prompt: 'Input: line 1 "n m", followed by m lines of "course prereq" meaning prereq must finish before course. Print the lexicographically smallest valid order space-separated using a min-heap (Kahn), or IMPOSSIBLE if cyclic.',
        pattern: 'Kahn’s algorithm with Min-Heap',
        complexity: 'O((V + E) log V) time · O(V + E) space',
        tip: 'Using a min-priority queue instead of FIFO gives deterministic lexicographically smallest topological ordering.',
        sampleInput: '4 4\n1 0\n2 0\n3 1\n3 2',
        sampleOutput: '0 1 2 3',
        hiddenTests: [
            {label: 'Hidden 1 · Direct 2-node cycle', input: '2 2\n1 0\n0 1', expected: 'IMPOSSIBLE'},
            {label: 'Hidden 2 · Zero prerequisites returns sorted nodes', input: '3 0', expected: '0 1 2'},
            {label: 'Hidden 3 · Reverse linear chain', input: '4 3\n0 1\n1 2\n2 3', expected: '3 2 1 0'},
            {label: 'Hidden 4 · Self-loop dependency', input: '3 1\n2 2', expected: 'IMPOSSIBLE'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int m = Integer.parseInt(st.nextToken());
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken());
            int b = Integer.parseInt(st.nextToken());
            g.get(b).add(a);
            indeg[a]++;
        }
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) pq.offer(i);
        List<Integer> order = new ArrayList<>();
        while (!pq.isEmpty()) {
            int u = pq.poll();
            order.add(u);
            for (int v : g.get(u)) {
                if (--indeg[v] == 0) pq.offer(v);
            }
        }
        if (order.size() != n) {
            System.out.println("IMPOSSIBLE");
            return;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(order.get(i));
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys
import heapq

tokens = list(map(int, sys.stdin.read().split()))
n, m = tokens[0], tokens[1]
g = [[] for _ in range(n)]
indeg = [0] * n
for i in range(m):
    a, b = tokens[2 + 2 * i], tokens[3 + 2 * i]
    g[b].append(a)
    indeg[a] += 1
pq = [i for i in range(n) if indeg[i] == 0]
heapq.heapify(pq)
order = []
while pq:
    u = heapq.heappop(pq)
    order.append(u)
    for v in g[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            heapq.heappush(pq, v)
print("IMPOSSIBLE" if len(order) != n else " ".join(map(str, order)))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], m = t[1];
    const g = Array.from({length: n}, () => []);
    const indeg = new Array(n).fill(0);
    for (let i = 0; i < m; i++) {
        const a = t[2 + 2 * i], b = t[3 + 2 * i];
        g[b].push(a);
        indeg[a]++;
    }
    const ready = [];
    for (let i = 0; i < n; i++) if (indeg[i] === 0) ready.push(i);
    const out = [];
    while (ready.length) {
        ready.sort((a, b) => a - b);
        const u = ready.shift();
        out.push(u);
        for (const v of g[u]) if (--indeg[v] === 0) ready.push(v);
    }
    return out.length === n ? out.join(' ') : 'IMPOSSIBLE';
}`
    },
    {
        id: 'plc-job-sequencing',
        category: 'Classic Pattern',
        company: 'IBM',
        asked: 'IBM · Nov 2024',
        difficulty: 'Easy',
        topic: 'Greedy Approach',
        title: 'Job Sequencing with Deadlines',
        prompt: 'Input: line 1 integer n, followed by n lines of "deadline profit". Each job takes 1 unit slot [t-1, t]. Print the maximum profit earned from positive-deadline jobs.',
        pattern: 'Sort descending profit + latest free slot',
        complexity: 'O(n log n + n·D) time · O(D) space',
        tip: 'Schedule the highest-profit job in its latest available slot <= deadline so earlier slots remain free.',
        sampleInput: '4\n4 20\n1 10\n1 40\n1 30',
        sampleOutput: '60',
        hiddenTests: [
            {label: 'Hidden 1 · Tight identical deadline 1', input: '3\n1 50\n1 80\n1 20', expected: '80'},
            {label: 'Hidden 2 · Non-positive deadline ignored', input: '3\n0 100\n2 40\n2 50', expected: '90'},
            {label: 'Hidden 3 · Large deadlines capped to n', input: '3\n100 10\n100 25\n100 35', expected: '70'},
            {label: 'Hidden 4 · Zero profit jobs', input: '2\n2 0\n1 0', expected: '0'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] jobs = new int[n][2];
        int maxD = 0;
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            jobs[i][0] = Integer.parseInt(st.nextToken());
            jobs[i][1] = Integer.parseInt(st.nextToken());
            if (jobs[i][0] > maxD) maxD = jobs[i][0];
        }
        int cap = Math.min(n, maxD);
        Arrays.sort(jobs, (a, b) -> Integer.compare(b[1], a[1]));
        boolean[] used = new boolean[cap + 1];
        long total = 0;
        for (int[] job : jobs) {
            if (job[0] <= 0 || job[1] <= 0) continue;
            for (int slot = Math.min(cap, job[0]); slot >= 1; slot--) {
                if (!used[slot]) {
                    used[slot] = true;
                    total += job[1];
                    break;
                }
            }
        }
        System.out.println(total);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
jobs = [(tokens[1 + 2 * i], tokens[2 + 2 * i]) for i in range(n)]
cap = min(n, max((d for d, _ in jobs), default=0))
jobs.sort(key=lambda x: -x[1])
used = [False] * (cap + 1)
profit = 0
for d, p in jobs:
    if d <= 0 or p <= 0:
        continue
    for slot in range(min(cap, d), 0, -1):
        if not used[slot]:
            used[slot] = True
            profit += p
            break
print(profit)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0] || 0;
    const jobs = [];
    let maxD = 0;
    for (let i = 0; i < n; i++) {
        const d = t[1 + 2 * i], p = t[2 + 2 * i];
        if (d > maxD) maxD = d;
        jobs.push([d, p]);
    }
    const cap = Math.min(n, maxD);
    jobs.sort((a, b) => b[1] - a[1]);
    const used = new Array(cap + 1).fill(false);
    let total = 0;
    for (const [d, p] of jobs) {
        if (d <= 0 || p <= 0) continue;
        for (let s = Math.min(cap, d); s >= 1; s--) {
            if (!used[s]) { used[s] = true; total += p; break; }
        }
    }
    return String(total);
}`
    },
    {
        id: 'plc-max-non-adjacent',
        category: 'Classic Pattern',
        company: 'Flipkart',
        asked: 'Flipkart · Oct 2024',
        difficulty: 'Medium',
        topic: 'Dynamic Programming',
        title: 'Maximum Non-Adjacent Subsequence Sum',
        prompt: 'Input: line 1 integer n, line 2 n non-negative integers. Print the maximum sum obtainable without selecting two adjacent elements.',
        pattern: 'O(1)-space rolling skip/take DP',
        complexity: 'O(n) time · O(1) space',
        tip: 'Define skip = best excluding current and take = skip_prev + val; handles single item cleanly.',
        sampleInput: '5\n2 7 9 3 1',
        sampleOutput: '12',
        hiddenTests: [
            {label: 'Hidden 1 · Single element', input: '1\n99', expected: '99'},
            {label: 'Hidden 2 · All equal values even length', input: '4\n5 5 5 5', expected: '10'},
            {label: 'Hidden 3 · Skip two consecutive to grab large middle', input: '4\n2 1 1 2', expected: '4'},
            {label: 'Hidden 4 · All zeros', input: '3\n0 0 0', expected: '0'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long skip = 0, take = 0;
        int readCount = 0;
        while (readCount < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            long val = Long.parseLong(st.nextToken());
            long nextSkip = Math.max(skip, take);
            take = skip + val;
            skip = nextSkip;
            readCount++;
        }
        System.out.println(Math.max(skip, take));
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
skip = take = 0
for val in tokens[1:1 + n]:
    skip, take = max(skip, take), skip + val
print(max(skip, take))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0] || 0;
    let skip = 0, take = 0;
    for (let i = 0; i < n; i++) {
        const nextSkip = Math.max(skip, take);
        take = skip + t[1 + i];
        skip = nextSkip;
    }
    return String(Math.max(skip, take));
}`
    },
    {
        id: 'plc-edit-distance',
        category: 'Classic Pattern',
        company: 'Google',
        asked: 'Google · Feb 2025',
        difficulty: 'Hard',
        topic: 'Dynamic Programming',
        title: 'Edit Distance (Levenshtein)',
        prompt: 'Input: two lines word1 and word2 (either may be EMPTY marker "-" representing empty string). Print minimum insert, delete, or replace operations to convert word1 to word2.',
        pattern: 'Space-compressed 1D Levenshtein DP',
        complexity: 'O(mn) time · O(n) space',
        tip: 'Keep a single prev scalar holding diagonal dp[i-1][j-1] before overwriting dp[j].',
        sampleInput: 'horse\nros',
        sampleOutput: '3',
        hiddenTests: [
            {label: 'Hidden 1 · Identical strings', input: 'algorithm\nalgorithm', expected: '0'},
            {label: 'Hidden 2 · Empty source marker "-"', input: '-\nabcd', expected: '4'},
            {label: 'Hidden 3 · Intention to execution', input: 'intention\nexecution', expected: '5'},
            {label: 'Hidden 4 · Disjoint strings', input: 'abc\nxyz', expected: '3'}
        ],
        java: `import java.io.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim();
        String b = br.readLine().trim();
        if (a.equals("-")) a = "";
        if (b.equals("-")) b = "";
        int[] dp = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) dp[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            int prev = dp[0];
            dp[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int old = dp[j];
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[j] = prev;
                else dp[j] = 1 + Math.min(prev, Math.min(dp[j], dp[j - 1]));
                prev = old;
            }
        }
        System.out.println(dp[b.length()]);
    }
}`,
        python: `import sys

lines = sys.stdin.read().splitlines()
a = "" if lines[0].strip() == "-" else lines[0].strip()
b = "" if lines[1].strip() == "-" else lines[1].strip()
dp = list(range(len(b) + 1))
for i, ch_a in enumerate(a, 1):
    prev = dp[0]
    dp[0] = i
    for j, ch_b in enumerate(b, 1):
        old = dp[j]
        dp[j] = prev if ch_a == ch_b else 1 + min(prev, dp[j], dp[j - 1])
        prev = old
print(dp[-1])`,
        js: `function solve(input) {
    const lines = input.replace(/\\r/g, '').split('\\n');
    const a = lines[0].trim() === '-' ? '' : lines[0].trim();
    const b = lines[1].trim() === '-' ? '' : lines[1].trim();
    const dp = Array.from({length: b.length + 1}, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        let prev = dp[0];
        dp[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const old = dp[j];
            dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
            prev = old;
        }
    }
    return String(dp[b.length]);
}`
    },
    {
        id: 'plc-n-queens-count',
        category: 'Classic Pattern',
        company: 'Microsoft',
        asked: 'Microsoft · Dec 2024',
        difficulty: 'Hard',
        topic: 'Backtracking & Bitmasks',
        title: 'N-Queens Distinct Solutions Count',
        prompt: 'Input: single integer n (1 <= n <= 12). Count and print the number of distinct ways to place n non-attacking queens on an n x n chessboard.',
        pattern: 'Column & diagonal bitmask backtracking',
        complexity: 'O(n!) time · O(n) recursion stack',
        tip: 'Three bitmasks (cols, diag1, diag2) test queen safety in O(1) bitwise AND without array lookups.',
        sampleInput: '4',
        sampleOutput: '2',
        hiddenTests: [
            {label: 'Hidden 1 · Trivial 1x1 board', input: '1', expected: '1'},
            {label: 'Hidden 2 · Impossible 2x2 and 3x3', input: '3', expected: '0'},
            {label: 'Hidden 3 · Standard 8x8 chessboard', input: '8', expected: '92'},
            {label: 'Hidden 4 · 6x6 board', input: '6', expected: '4'}
        ],
        java: `import java.io.*;

public class Solution {
    static int total = 0;

    static void dfs(int row, int n, int cols, int d1, int d2) {
        if (row == n) {
            total++;
            return;
        }
        int avail = ((1 << n) - 1) & ~(cols | d1 | d2);
        while (avail != 0) {
            int bit = avail & -avail;
            avail -= bit;
            dfs(row + 1, n, cols | bit, (d1 | bit) << 1, (d2 | bit) >>> 1);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        total = 0;
        dfs(0, n, 0, 0, 0);
        System.out.println(total);
    }
}`,
        python: `import sys

n = int(sys.stdin.read().strip())
full = (1 << n) - 1

def dfs(cols, d1, d2):
    if cols == full:
        return 1
    ans = 0
    avail = full & ~(cols | d1 | d2)
    while avail:
        bit = avail & -avail
        avail -= bit
        ans += dfs(cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1)
    return ans

print(dfs(0, 0, 0))`,
        js: `function solve(input) {
    const n = Number(input.trim());
    const full = (1 << n) - 1;
    function dfs(cols, d1, d2) {
        if (cols === full) return 1;
        let ans = 0, avail = full & ~(cols | d1 | d2);
        while (avail) {
            const bit = avail & -avail;
            avail -= bit;
            ans += dfs(cols | bit, (d1 | bit) << 1, (d2 | bit) >>> 1);
        }
        return ans;
    }
    return String(dfs(0, 0, 0));
}`
    },

    // ==================== 10 NON-REPEATED RECENT COMPANY CHALLENGES (2025-2026) ====================
    {
        id: 'plc-koko-bananas',
        category: 'Recent 2025–2026',
        company: 'Amazon',
        asked: 'Amazon · Oct 2026',
        difficulty: 'Medium',
        topic: 'Binary Search on Answer',
        title: 'Koko Eating Bananas (Minimum Throughput Rate)',
        prompt: 'Input: line 1 "n h" (piles count and max hours, h >= n), line 2 n pile sizes. Each hour picks one pile and consumes up to k items (excess stops that hour). Print the minimum integer rate k to finish all piles within h hours.',
        pattern: 'Monotonic feasibility binary search [1, max(pile)]',
        complexity: 'O(n log M) time · O(1) space',
        tip: 'Compute integer ceiling division as (pile + k - 1) / k to avoid floating-point rounding drift.',
        sampleInput: '4 8\n3 6 7 11',
        sampleOutput: '4',
        hiddenTests: [
            {label: 'Hidden 1 · Tight deadline h equals n piles', input: '5 5\n30 11 23 4 20', expected: '30'},
            {label: 'Hidden 2 · One extra hour allows lower speed', input: '5 6\n30 11 23 4 20', expected: '23'},
            {label: 'Hidden 3 · Huge single pile under large h', input: '1 1000000000\n1000000000', expected: '1'},
            {label: 'Hidden 4 · Uniform equal piles', input: '4 10\n10 10 10 10', expected: '5'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long h = Long.parseLong(st.nextToken());
        long[] piles = new long[n];
        long hi = 1;
        int idx = 0;
        while (idx < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            piles[idx] = Long.parseLong(st.nextToken());
            if (piles[idx] > hi) hi = piles[idx];
            idx++;
        }
        long lo = 1, ans = hi;
        while (lo <= hi) {
            long mid = lo + (hi - lo) / 2;
            long hours = 0;
            for (long p : piles) hours += (p + mid - 1) / mid;
            if (hours <= h) {
                ans = mid;
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        }
        System.out.println(ans);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n, h = tokens[0], tokens[1]
piles = tokens[2:2 + n]
lo, hi = 1, max(piles)
ans = hi
while lo <= hi:
    mid = (lo + hi) // 2
    hours = sum((p + mid - 1) // mid for p in piles)
    if hours <= h:
        ans = mid
        hi = mid - 1
    else:
        lo = mid + 1
print(ans)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], h = t[1], piles = t.slice(2, 2 + n);
    let lo = 1, hi = Math.max(...piles), ans = hi;
    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        let hours = 0;
        for (const p of piles) hours += Math.ceil(p / mid);
        if (hours <= h) { ans = mid; hi = mid - 1; }
        else lo = mid + 1;
    }
    return String(ans);
}`
    },
    {
        id: 'plc-circular-next-greater',
        category: 'Recent 2025–2026',
        company: 'TCS Prime',
        asked: 'TCS Prime · Nov 2026',
        difficulty: 'Medium',
        topic: 'Monotonic Stack',
        title: 'Next Greater Element in Circular Buffer',
        prompt: 'Input: line 1 integer n, line 2 n integers forming a circular array. For each index, print the first strictly greater number searching clockwise (wrapping once), or -1 if none exists.',
        pattern: '2n pass monotonic decreasing index stack',
        complexity: 'O(n) time · O(n) space',
        tip: 'Scan indices 0..2n-1 using i % n, pushing indices onto the stack only during the first pass i < n.',
        sampleInput: '5\n1 2 3 4 3',
        sampleOutput: '2 3 4 -1 4',
        hiddenTests: [
            {label: 'Hidden 1 · Strictly decreasing relies on wrap', input: '4\n5 4 3 2', expected: '-1 5 5 5'},
            {label: 'Hidden 2 · Single element array', input: '1\n42', expected: '-1'},
            {label: 'Hidden 3 · All identical elements', input: '4\n7 7 7 7', expected: '-1 -1 -1 -1'},
            {label: 'Hidden 4 · Negatives with positive peak at start', input: '4\n10 -5 -2 0', expected: '-1 -2 0 10'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int[] a = new int[n];
        int idx = 0;
        while (idx < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            a[idx++] = Integer.parseInt(st.nextToken());
        }
        int[] res = new int[n];
        Arrays.fill(res, -1);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < 2 * n; i++) {
            int val = a[i % n];
            while (!stack.isEmpty() && a[stack.peek()] < val) {
                res[stack.pop()] = val;
            }
            if (i < n) stack.push(i);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
a = tokens[1:1 + n]
res = [-1] * n
stack = []
for i in range(2 * n):
    val = a[i % n]
    while stack and a[stack[-1]] < val:
        res[stack.pop()] = val
    if i < n:
        stack.append(i)
print(" ".join(map(str, res)))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], a = t.slice(1, 1 + n);
    const res = new Array(n).fill(-1), st = [];
    for (let i = 0; i < 2 * n; i++) {
        const val = a[i % n];
        while (st.length && a[st[st.length - 1]] < val) res[st.pop()] = val;
        if (i < n) st.push(i);
    }
    return res.join(' ');
}`
    },
    {
        id: 'plc-subarray-div-k',
        category: 'Recent 2025–2026',
        company: 'Goldman Sachs',
        asked: 'Goldman Sachs · Sep 2026',
        difficulty: 'Medium',
        topic: 'Prefix Modulo & Counting',
        title: 'Subarray Sums Divisible by K',
        prompt: 'Input: line 1 "n k" (k >= 1), line 2 n integers (positive, zero, or negative). Count total non-empty contiguous subarrays whose sum is divisible by k.',
        pattern: 'Normalized prefix modulo ((rem % k) + k) % k',
        complexity: 'O(n) time · O(k) space',
        tip: 'In Java/JS, % returns negative remainders for negative sums; always normalize with ((sum % k) + k) % k.',
        sampleInput: '6 5\n4 5 0 -2 -3 1',
        sampleOutput: '7',
        hiddenTests: [
            {label: 'Hidden 1 · Negative elements alternating', input: '3 5\n-5 5 -5', expected: '6'},
            {label: 'Hidden 2 · All zeros yield n*(n+1)/2', input: '4 3\n0 0 0 0', expected: '10'},
            {label: 'Hidden 3 · Single element not divisible', input: '1 9\n-5', expected: '0'},
            {label: 'Hidden 4 · k equals 1 includes all subarrays', input: '4 1\n-3 7 2 -1', expected: '10'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        long[] counts = new long[k];
        counts[0] = 1;
        long prefix = 0, ans = 0;
        int read = 0;
        while (read < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            prefix += Long.parseLong(st.nextToken());
            int mod = (int) (((prefix % k) + k) % k);
            ans += counts[mod];
            counts[mod]++;
            read++;
        }
        System.out.println(ans);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n, k = tokens[0], tokens[1]
counts = [0] * k
counts[0] = 1
prefix = ans = 0
for x in tokens[2:2 + n]:
    prefix += x
    mod = prefix % k
    ans += counts[mod]
    counts[mod] += 1
print(ans)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], k = t[1];
    const counts = new Array(k).fill(0);
    counts[0] = 1;
    let prefix = 0, ans = 0;
    for (let i = 0; i < n; i++) {
        prefix += t[2 + i];
        const mod = ((prefix % k) + k) % k;
        ans += counts[mod];
        counts[mod]++;
    }
    return String(ans);
}`
    },
    {
        id: 'plc-rotting-oranges',
        category: 'Recent 2025–2026',
        company: 'Flipkart',
        asked: 'Flipkart · Aug 2026',
        difficulty: 'Medium',
        topic: 'Multi-Source Grid BFS',
        title: 'Rotting Oranges / Grid Alert Propagation',
        prompt: 'Input: line 1 "r c", followed by r rows of c integers (0=empty, 1=fresh, 2=rotten). Every minute rotten cells infect 4-adjacent fresh cells. Print minimum minutes until no fresh cells remain, or -1 if impossible.',
        pattern: 'Simultaneous multi-source BFS queue + fresh counter',
        complexity: 'O(R·C) time · O(R·C) space',
        tip: 'Seed ALL initial rotten cells into the queue before minute 1 and handle zero initial fresh cells immediately as 0.',
        sampleInput: '3 3\n2 1 1\n1 1 0\n0 1 1',
        sampleOutput: '4',
        hiddenTests: [
            {label: 'Hidden 1 · Fresh corner blocked by zeros', input: '3 3\n2 1 1\n0 1 1\n1 0 1', expected: '-1'},
            {label: 'Hidden 2 · Zero fresh cells initially returns 0', input: '2 2\n0 2\n2 0', expected: '0'},
            {label: 'Hidden 3 · Simultaneous multi-corner infection', input: '3 3\n2 1 1\n1 1 1\n1 1 2', expected: '2'},
            {label: 'Hidden 4 · 1x1 single isolated fresh orange', input: '1 1\n1', expected: '-1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken());
        int c = Integer.parseInt(st.nextToken());
        int[][] grid = new int[r][c];
        Deque<int[]> q = new ArrayDeque<>();
        int fresh = 0;
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                while (!st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
                grid[i][j] = Integer.parseInt(st.nextToken());
                if (grid[i][j] == 2) q.add(new int[]{i, j});
                else if (grid[i][j] == 1) fresh++;
            }
        }
        if (fresh == 0) {
            System.out.println(0);
            return;
        }
        int minutes = 0;
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        while (!q.isEmpty() && fresh > 0) {
            int sz = q.size();
            minutes++;
            for (int k = 0; k < sz; k++) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int nr = cur[0] + d[0], nc = cur[1] + d[1];
                    if (nr >= 0 && nr < r && nc >= 0 && nc < c && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        q.add(new int[]{nr, nc});
                    }
                }
            }
        }
        System.out.println(fresh == 0 ? minutes : -1);
    }
}`,
        python: `import sys
from collections import deque

tokens = list(map(int, sys.stdin.read().split()))
r, c = tokens[0], tokens[1]
grid = [tokens[2 + i * c:2 + (i + 1) * c] for i in range(r)]
q = deque()
fresh = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] == 2:
            q.append((i, j))
        elif grid[i][j] == 1:
            fresh += 1
if fresh == 0:
    print(0)
    sys.exit(0)
minutes = 0
while q and fresh > 0:
    minutes += 1
    for _ in range(len(q)):
        cr, cc = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = cr + dr, cc + dc
            if 0 <= nr < r and 0 <= nc < c and grid[nr][nc] == 1:
                grid[nr][nc] = 2
                fresh -= 1
                q.append((nr, nc))
print(minutes if fresh == 0 else -1)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const r = t[0], c = t[1];
    const grid = [];
    const q = [];
    let fresh = 0;
    for (let i = 0; i < r; i++) {
        grid.push(t.slice(2 + i * c, 2 + (i + 1) * c));
        for (let j = 0; j < c; j++) {
            if (grid[i][j] === 2) q.push([i, j]);
            else if (grid[i][j] === 1) fresh++;
        }
    }
    if (fresh === 0) return '0';
    let minutes = 0, head = 0;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    while (head < q.length && fresh > 0) {
        const end = q.length;
        minutes++;
        for (; head < end; head++) {
            const [cr, cc] = q[head];
            for (const [dr, dc] of dirs) {
                const nr = cr + dr, nc = cc + dc;
                if (nr >= 0 && nr < r && nc >= 0 && nc < c && grid[nr][nc] === 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    q.push([nr, nc]);
                }
            }
        }
    }
    return fresh === 0 ? String(minutes) : '-1';
}`
    },
    {
        id: 'plc-lru-cache',
        category: 'Recent 2025–2026',
        company: 'Atlassian',
        asked: 'Atlassian · Oct 2026',
        difficulty: 'Hard',
        topic: 'System Design & Linked Hash Map',
        title: 'LRU Cache Operations Simulator',
        prompt: 'Input: line 1 "capacity q", followed by q lines of "PUT key val" or "GET key". For every GET query print its cached value (or -1 on miss), space-separated on one line (NONE if zero GETs).',
        pattern: 'O(1) Doubly Linked List + Hash Map / OrderedDict',
        complexity: 'O(1) per operation · O(capacity) space',
        tip: 'Updating an existing key via PUT must promote it to most-recently-used without triggering eviction.',
        sampleInput: '2 9\nPUT 1 1\nPUT 2 2\nGET 1\nPUT 3 3\nGET 2\nPUT 4 4\nGET 1\nGET 3\nGET 4',
        sampleOutput: '1 -1 -1 3 4',
        hiddenTests: [
            {label: 'Hidden 1 · Capacity 1 strict replacement', input: '1 5\nPUT 10 100\nGET 10\nPUT 20 200\nGET 10\nGET 20', expected: '100 -1 200'},
            {label: 'Hidden 2 · PUT update refreshes key recency', input: '2 6\nPUT 1 10\nPUT 2 20\nPUT 1 15\nPUT 3 30\nGET 2\nGET 1', expected: '-1 15'},
            {label: 'Hidden 3 · Zero capacity always misses', input: '0 3\nPUT 5 50\nGET 5\nGET 9', expected: '-1 -1'},
            {label: 'Hidden 4 · GET promotes key before eviction', input: '2 5\nPUT 1 1\nPUT 2 2\nGET 1\nPUT 3 3\nGET 1', expected: '1 1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int cap = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());
        LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > cap;
            }
        };
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < q; i++) {
            String line = br.readLine();
            while (line != null && line.trim().isEmpty()) line = br.readLine();
            st = new StringTokenizer(line);
            String op = st.nextToken();
            int key = Integer.parseInt(st.nextToken());
            if (op.equals("PUT")) {
                int val = Integer.parseInt(st.nextToken());
                if (cap > 0) cache.put(key, val);
            } else {
                out.add(cache.getOrDefault(key, -1));
            }
        }
        if (out.isEmpty()) {
            System.out.println("NONE");
            return;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < out.size(); i++) {
            if (i > 0) sb.append(' ');
            sb.append(out.get(i));
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys
from collections import OrderedDict

lines = [ln.strip() for ln in sys.stdin.read().splitlines() if ln.strip()]
cap, q = map(int, lines[0].split())
cache = OrderedDict()
out = []
for ln in lines[1:1 + q]:
    parts = ln.split()
    if parts[0] == "PUT":
        k, v = int(parts[1]), int(parts[2])
        if cap > 0:
            if k in cache:
                cache.move_to_end(k)
            cache[k] = v
            if len(cache) > cap:
                cache.popitem(last=False)
    else:
        k = int(parts[1])
        if k in cache:
            cache.move_to_end(k)
            out.append(str(cache[k]))
        else:
            out.append("-1")
print(" ".join(out) if out else "NONE")`,
        js: `function solve(input) {
    const lines = input.replace(/\\r/g, '').split('\\n').map(s => s.trim()).filter(Boolean);
    const [cap, q] = lines[0].split(/\\s+/).map(Number);
    const map = new Map(), out = [];
    for (let i = 1; i <= q; i++) {
        const parts = lines[i].split(/\\s+/);
        const k = Number(parts[1]);
        if (parts[0] === 'PUT') {
            if (cap <= 0) continue;
            const v = Number(parts[2]);
            if (map.has(k)) map.delete(k);
            map.set(k, v);
            if (map.size > cap) map.delete(map.keys().next().value);
        } else {
            if (!map.has(k)) out.push(-1);
            else {
                const v = map.get(k);
                map.delete(k);
                map.set(k, v);
                out.push(v);
            }
        }
    }
    return out.length ? out.join(' ') : 'NONE';
}`
    },
    {
        id: 'plc-connect-ropes',
        category: 'Recent 2025–2026',
        company: 'Infosys SP',
        asked: 'Infosys SP · Sep 2026',
        difficulty: 'Easy',
        topic: 'Priority Queue & Huffman Merge',
        title: 'Minimum Cost to Connect Ropes',
        prompt: 'Input: line 1 integer n, line 2 n rope lengths. Connecting any two ropes costs the sum of their lengths and forms a single new rope. Print the minimum total cost to connect all ropes into one (0 if n <= 1).',
        pattern: 'Greedy Optimal Merge via Min-Heap',
        complexity: 'O(n log n) time · O(n) space',
        tip: 'Always accumulate cost in 64-bit integers (long in Java) and handle n <= 1 cleanly as 0.',
        sampleInput: '4\n4 3 2 6',
        sampleOutput: '29',
        hiddenTests: [
            {label: 'Hidden 1 · Single rope incurs zero cost', input: '1\n10', expected: '0'},
            {label: 'Hidden 2 · Two ropes exact sum', input: '2\n15 25', expected: '40'},
            {label: 'Hidden 3 · Balanced power-of-two equal ropes', input: '4\n4 4 4 4', expected: '32'},
            {label: 'Hidden 4 · 64-bit large rope lengths', input: '3\n1000000000 1000000000 1000000000', expected: '5000000000'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        PriorityQueue<Long> pq = new PriorityQueue<>();
        int read = 0;
        while (read < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            pq.offer(Long.parseLong(st.nextToken()));
            read++;
        }
        long total = 0;
        while (pq.size() > 1) {
            long merged = pq.poll() + pq.poll();
            total += merged;
            pq.offer(merged);
        }
        System.out.println(total);
    }
}`,
        python: `import sys
import heapq

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
pq = tokens[1:1 + n]
heapq.heapify(pq)
total = 0
while len(pq) > 1:
    merged = heapq.heappop(pq) + heapq.heappop(pq)
    total += merged
    heapq.heappush(pq, merged)
print(total)`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0] || 0;
    const h = [];
    const push = x => {
        h.push(x);
        for (let i = h.length - 1; i > 0;) {
            const p = (i - 1) >> 1;
            if (h[p] <= h[i]) break;
            [h[p], h[i]] = [h[i], h[p]];
            i = p;
        }
    };
    const pop = () => {
        const top = h[0], last = h.pop();
        if (h.length) {
            h[0] = last;
            for (let i = 0;;) {
                let s = i, l = 2 * i + 1, r = 2 * i + 2;
                if (l < h.length && h[l] < h[s]) s = l;
                if (r < h.length && h[r] < h[s]) s = r;
                if (s === i) break;
                [h[i], h[s]] = [h[s], h[i]];
                i = s;
            }
        }
        return top;
    };
    for (let i = 0; i < n; i++) push(t[1 + i]);
    let total = 0;
    while (h.length > 1) {
        const merged = pop() + pop();
        total += merged;
        push(merged);
    }
    return String(total);
}`
    },
    {
        id: 'plc-stream-median',
        category: 'Recent 2025–2026',
        company: 'Google',
        asked: 'Google · Jul 2026',
        difficulty: 'Hard',
        topic: 'Dual Heaps & Streaming',
        title: 'Running Median of Data Stream',
        prompt: 'Input: line 1 integer n, line 2 n integers arriving sequentially. After reading each integer, output the current median formatted to 1 decimal place space-separated.',
        pattern: 'Max-heap lower half + Min-heap upper half',
        complexity: 'O(n log n) time · O(n) space',
        tip: 'Keep lower.size() == upper.size() or lower.size() == upper.size() + 1 so median reads directly from heap tops.',
        sampleInput: '4\n5 15 1 3',
        sampleOutput: '5.0 10.0 5.0 4.0',
        hiddenTests: [
            {label: 'Hidden 1 · Strictly descending negative stream', input: '4\n-1 -2 -3 -4', expected: '-1.0 -1.5 -2.0 -2.5'},
            {label: 'Hidden 2 · Single element stream', input: '1\n42', expected: '42.0'},
            {label: 'Hidden 3 · Duplicate values', input: '5\n2 2 2 2 2', expected: '2.0 2.0 2.0 2.0 2.0'},
            {label: 'Hidden 4 · Odd alternating extremes', input: '5\n1 100 2 99 50', expected: '1.0 50.5 2.0 50.5 50.0'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        PriorityQueue<Long> lo = new PriorityQueue<>(Collections.reverseOrder());
        PriorityQueue<Long> hi = new PriorityQueue<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            while (!st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
            long x = Long.parseLong(st.nextToken());
            lo.offer(x);
            hi.offer(lo.poll());
            if (hi.size() > lo.size()) lo.offer(hi.poll());
            double med = lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;
            if (i > 0) sb.append(' ');
            sb.append(String.format(Locale.US, "%.1f", med));
        }
        System.out.println(sb.toString());
    }
}`,
        python: `import sys
import heapq

tokens = list(map(int, sys.stdin.read().split()))
n = tokens[0]
lo, hi = [], []
out = []
for x in tokens[1:1 + n]:
    heapq.heappush(lo, -x)
    heapq.heappush(hi, -heapq.heappop(lo))
    if len(hi) > len(lo):
        heapq.heappush(lo, -heapq.heappop(hi))
    med = float(-lo[0]) if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2.0
    out.append(f"{med:.1f}")
print(" ".join(out))`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0] || 0;
    const sorted = [], out = [];
    for (let i = 0; i < n; i++) {
        const x = t[1 + i];
        let l = 0, r = sorted.length;
        while (l < r) {
            const m = (l + r) >> 1;
            if (sorted[m] < x) l = m + 1; else r = m;
        }
        sorted.splice(l, 0, x);
        const len = sorted.length;
        const med = (len & 1) ? sorted[len >> 1] : (sorted[(len >> 1) - 1] + sorted[len >> 1]) / 2;
        out.push(med.toFixed(1));
    }
    return out.join(' ');
}`
    },
    {
        id: 'plc-coin-change-min',
        category: 'Recent 2025–2026',
        company: 'Adobe',
        asked: 'Adobe · Nov 2026',
        difficulty: 'Medium',
        topic: 'Dynamic Programming (Unbounded)',
        title: 'Minimum Coin Change (Greedy Counterexample)',
        prompt: 'Input: line 1 "n amount", line 2 n coin denominations (unlimited supply). Print the fewest coins required to sum exactly to amount, or -1 if impossible.',
        pattern: 'Bottom-up 1D DP min coins over target [1..amount]',
        complexity: 'O(n · amount) time · O(amount) space',
        tip: 'Demonstrate why greedy fails on coins [1, 3, 4] for target 6 (greedy uses 4+1+1=3, DP finds 3+3=2).',
        sampleInput: '3 11\n1 2 5',
        sampleOutput: '3',
        hiddenTests: [
            {label: 'Hidden 1 · Greedy counterexample [1,3,4] -> 6', input: '3 6\n1 3 4', expected: '2'},
            {label: 'Hidden 2 · Zero amount requires 0 coins', input: '2 0\n2 5', expected: '0'},
            {label: 'Hidden 3 · Impossible odd sum from even coins', input: '2 7\n2 4', expected: '-1'},
            {label: 'Hidden 4 · Large coin exceeds target', input: '3 5\n10 5 20', expected: '1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int amount = Integer.parseInt(st.nextToken());
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) {
            while (!st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
            coins[i] = Integer.parseInt(st.nextToken());
        }
        int inf = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, inf);
        dp[0] = 0;
        for (int c : coins) {
            if (c <= 0) continue;
            for (int a = c; a <= amount; a++) {
                if (dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
            }
        }
        System.out.println(dp[amount] > amount ? -1 : dp[amount]);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n, amount = tokens[0], tokens[1]
coins = [c for c in tokens[2:2 + n] if c > 0]
inf = amount + 1
dp = [inf] * (amount + 1)
dp[0] = 0
for c in coins:
    for a in range(c, amount + 1):
        if dp[a - c] + 1 < dp[a]:
            dp[a] = dp[a - c] + 1
print(-1 if dp[amount] > amount else dp[amount])`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const n = t[0], amount = t[1], coins = t.slice(2, 2 + n).filter(c => c > 0);
    const inf = amount + 1, dp = new Array(amount + 1).fill(inf);
    dp[0] = 0;
    for (const c of coins) {
        for (let a = c; a <= amount; a++) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
    return String(dp[amount] > amount ? -1 : dp[amount]);
}`
    },
    {
        id: 'plc-cheapest-flights-k',
        category: 'Recent 2025–2026',
        company: 'Zomato',
        asked: 'Zomato · Aug 2026',
        difficulty: 'Hard',
        topic: 'Bounded Shortest Path DP',
        title: 'Cheapest Flights Within K Stops',
        prompt: 'Input: line 1 "n m src dst k", followed by m lines of "u v price". Find the cheapest route from src to dst using at most k intermediate stops (at most k + 1 flight edges). Print total price or -1 if unreachable.',
        pattern: 'Bellman-Ford k+1 edge-relaxation rounds with snapshot array',
        complexity: 'O((K + 1) · E) time · O(V) space',
        tip: 'Clone dist[] before each relaxation wave so an earlier edge in the same stop round does not chain extra stops.',
        sampleInput: '4 5 0 3 1\n0 1 100\n1 2 100\n2 0 100\n1 3 600\n2 3 200',
        sampleOutput: '700',
        hiddenTests: [
            {label: 'Hidden 1 · Direct flight beats 1-stop when k=0', input: '3 3 0 2 0\n0 1 100\n1 2 100\n0 2 500', expected: '500'},
            {label: 'Hidden 2 · Extra stop allows cheaper path when k=1', input: '3 3 0 2 1\n0 1 100\n1 2 100\n0 2 500', expected: '200'},
            {label: 'Hidden 3 · Unreachable target within k stops', input: '4 3 0 3 1\n0 1 50\n1 2 50\n2 3 50', expected: '-1'},
            {label: 'Hidden 4 · Source equals destination costs 0', input: '3 2 1 1 0\n0 1 100\n1 2 200', expected: '0'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int m = Integer.parseInt(st.nextToken());
        int src = Integer.parseInt(st.nextToken());
        int dst = Integer.parseInt(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        int[][] edges = new int[m][3];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            edges[i][0] = Integer.parseInt(st.nextToken());
            edges[i][1] = Integer.parseInt(st.nextToken());
            edges[i][2] = Integer.parseInt(st.nextToken());
        }
        long INF = Long.MAX_VALUE / 4;
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int step = 0; step <= k; step++) {
            long[] next = dist.clone();
            for (int[] e : edges) {
                if (dist[e[0]] < INF && dist[e[0]] + e[2] < next[e[1]]) {
                    next[e[1]] = dist[e[0]] + e[2];
                }
            }
            dist = next;
        }
        System.out.println(dist[dst] >= INF ? -1 : dist[dst]);
    }
}`,
        python: `import sys

tokens = list(map(int, sys.stdin.read().split()))
n, m, src, dst, k = tokens[0], tokens[1], tokens[2], tokens[3], tokens[4]
edges = [(tokens[5 + 3 * i], tokens[6 + 3 * i], tokens[7 + 3 * i]) for i in range(m)]
INF = 10**18
dist = [INF] * n
dist[src] = 0
for _ in range(k + 1):
    nxt = dist[:]
    for u, v, w in edges:
        if dist[u] < INF and dist[u] + w < nxt[v]:
            nxt[v] = dist[u] + w
    dist = nxt
print(-1 if dist[dst] >= INF else dist[dst])`,
        js: `function solve(input) {
    const t = input.trim().split(/\\s+/).map(Number);
    const [n, m, src, dst, k] = t;
    const edges = [];
    for (let i = 0; i < m; i++) edges.push([t[5 + 3 * i], t[6 + 3 * i], t[7 + 3 * i]]);
    let dist = new Array(n).fill(Infinity);
    dist[src] = 0;
    for (let s = 0; s <= k; s++) {
        const nxt = dist.slice();
        for (const [u, v, w] of edges) {
            if (dist[u] + w < nxt[v]) nxt[v] = dist[u] + w;
        }
        dist = nxt;
    }
    return dist[dst] === Infinity ? '-1' : String(dist[dst]);
}`
    },
    {
        id: 'plc-task-scheduler',
        category: 'Recent 2025–2026',
        company: 'Microsoft',
        asked: 'Microsoft · Oct 2026',
        difficulty: 'Medium',
        topic: 'Greedy Frequency Math',
        title: 'Task Scheduler with Cooldown Window',
        prompt: 'Input: line 1 "len cooldown", line 2 space-separated uppercase task letters (A-Z). Each task takes 1 unit and identical tasks require at least cooldown idle/other units apart. Print minimum total time units.',
        pattern: 'Frame bottleneck formula max(len, (maxFreq - 1) * (cooldown + 1) + maxCount)',
        complexity: 'O(N) time · O(1) space',
        tip: 'Idle slots disappear completely whenever total tasks exceed the frame formed by the most frequent tasks.',
        sampleInput: '6 2\nA A A B B B',
        sampleOutput: '8',
        hiddenTests: [
            {label: 'Hidden 1 · Zero cooldown equals total task count', input: '6 0\nA A A B B B', expected: '6'},
            {label: 'Hidden 2 · Idle slots needed for single heavy task', input: '12 2\nA A A A A A B C D E F G', expected: '16'},
            {label: 'Hidden 3 · Distinct tasks fill gaps cleanly', input: '6 1\nA B C D E F', expected: '6'},
            {label: 'Hidden 4 · Single task only', input: '1 5\nZ', expected: '1'}
        ],
        java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int cooldown = Integer.parseInt(st.nextToken());
        int[] freq = new int[26];
        int read = 0;
        while (read < n) {
            if (!st.hasMoreTokens()) {
                st = new StringTokenizer(br.readLine());
                continue;
            }
            char ch = st.nextToken().charAt(0);
            freq[ch - 'A']++;
            read++;
        }
        int maxFreq = 0, maxCount = 0;
        for (int f : freq) {
            if (f > maxFreq) {
                maxFreq = f;
                maxCount = 1;
            } else if (f == maxFreq) {
                maxCount++;
            }
        }
        int framed = (maxFreq - 1) * (cooldown + 1) + maxCount;
        System.out.println(Math.max(n, framed));
    }
}`,
        python: `import sys
from collections import Counter

tokens = sys.stdin.read().split()
n, cooldown = int(tokens[0]), int(tokens[1])
freq = Counter(tokens[2:2 + n])
max_freq = max(freq.values())
max_count = sum(1 for v in freq.values() if v == max_freq)
print(max(n, (max_freq - 1) * (cooldown + 1) + max_count))`,
        js: `function solve(input) {
    const tokens = input.trim().split(/\\s+/);
    const n = Number(tokens[0]), cooldown = Number(tokens[1]);
    const freq = new Array(26).fill(0);
    for (let i = 0; i < n; i++) freq[tokens[2 + i].charCodeAt(0) - 65]++;
    const maxFreq = Math.max(...freq);
    const maxCount = freq.filter(f => f === maxFreq).length;
    return String(Math.max(n, (maxFreq - 1) * (cooldown + 1) + maxCount));
}`
    }
];
