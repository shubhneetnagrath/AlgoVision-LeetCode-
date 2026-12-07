import { ComplexityChart } from "@/components/ComplexityChart";
import Link from "next/link";

const TABLE = [
  ["O(1)", "hash table lookup", "array index", "—"],
  ["O(log n)", "binary search", "AVL/BST balanced", "O(1)"],
  ["O(n)", "linear scan", "traversal", "O(1)"],
  ["O(n log n)", "merge / quick / heap sort", "Dijkstra with heap", "O(n) or O(1)"],
  ["O(n²)", "bubble / insertion / selection", "all pairs, naive LCS", "O(1)"],
  ["O(n³)", "Floyd-Warshall", "matrix multiply", "O(n²)"],
  ["O(2ⁿ)", "subsets, naive Fibonacci", "N-Queens worst case", "O(n)"],
  ["O(n!)", "permutations, brute-force TSP", "travelling salesman", "O(n)"],
];

export default function ComplexityPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="label">Complexity analyzer</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Feel the growth, don&apos;t memorise it</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          Drag the slider to change n and watch how each class reacts. The right-hand panel shows measured operation counts from AlgoVision&apos;s own sort implementations
          on random input — real counters, not estimates.
        </p>
      </header>

      <ComplexityChart />

      <section className="card">
        <h2 className="section-title">Cheat sheet</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-max w-full text-left text-[13px]">
            <thead>
              <tr className="text-ink-400">
                <th className="px-2 py-1 font-medium">class</th>
                <th className="px-2 py-1 font-medium">typical algorithms</th>
                <th className="px-2 py-1 font-medium">typical data structures</th>
                <th className="px-2 py-1 font-medium">typical extra space</th>
              </tr>
            </thead>
            <tbody>
              {TABLE.map((row) => (
                <tr key={row[0]} className="border-t border-white/8">
                  <td className="px-2 py-1.5 font-mono text-cyan">{row[0]}</td>
                  <td className="px-2 py-1.5 text-ink-200">{row[1]}</td>
                  <td className="px-2 py-1.5 text-ink-200">{row[2]}</td>
                  <td className="px-2 py-1.5 font-mono text-violet-200">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card-tight">
          <p className="label">Amortised analysis</p>
          <p className="mt-2 text-[13px] leading-6 text-ink-200">
            A dynamic array append is O(1) <em>amortised</em>: doubling means most appends cost one write and occasionally a full copy, averaging out to constant time.
            Hash table insert is the same story — O(1) average, O(n) worst case when every key collides.
          </p>
        </div>
        <div className="card-tight">
          <p className="label">Best, average, worst</p>
          <ul className="mt-2 space-y-1 text-[13px] text-ink-200">
            <li>Quick sort: O(n log n) average, O(n²) worst, O(n) best.</li>
            <li>Binary search: O(1) best, O(log n) worst.</li>
            <li>Bubble sort (optimised): O(n) best, O(n²) worst.</li>
          </ul>
          <p className="mt-2 text-[11px] text-ink-400">
            Always state which case you mean — see{" "}
            <Link href="/learn/foundations/asymptotic-notation" className="text-cyan hover:underline">
              asymptotic notation
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
