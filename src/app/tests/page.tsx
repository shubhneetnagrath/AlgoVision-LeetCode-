import { runTestSuite } from "@/lib/tests/suite";

export const dynamic = "force-dynamic";

export default function TestsPage() {
  const results = runTestSuite();
  const passed = results.filter((r) => r.passed).length;

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Algorithm self-tests</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {passed}/{results.length} test groups passing
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          These assertions run against the same implementations that power the visualiser: sorting correctness on empty/single/duplicate/negative inputs, traversal orders,
          shortest-path distances, DP recurrences, backtracking counts, greedy results and robustness of every algorithm against empty input. The JSON endpoint is{" "}
          <code className="font-mono text-[12px] text-cyan">/api/tests</code>.
        </p>
      </header>

      <ul className="space-y-2">
        {results.map((r) => (
          <li key={r.name} className={`card-tight ${r.passed ? "border-emerald-400/30" : "border-rose-500/50"}`}>
            <div className="flex items-start gap-3">
              <span className={r.passed ? "text-emerald-400" : "text-rose-400"}>{r.passed ? "✓" : "✗"}</span>
              <div>
                <p className="text-sm font-medium text-ink-100">{r.name}</p>
                <p className="mt-0.5 font-mono text-[11.5px] text-ink-300">{r.detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
