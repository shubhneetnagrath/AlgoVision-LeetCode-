"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { LCProblem } from "@/data/leetcode";
import { formatCaseInput } from "@/data/leetcode";
import { judgeCode, type JudgeOutcome, type Verdict } from "@/lib/judge";
import { useProgress } from "@/lib/progress";

const VERDICT_STYLE: Record<Verdict, string> = {
  Accepted: "border-emerald-400/60 bg-emerald-400/10 text-emerald-200",
  "Wrong Answer": "border-amber-400/60 bg-amber-400/10 text-amber-200",
  "Time Limit Exceeded": "border-rose-500/60 bg-rose-500/10 text-rose-200",
  "Runtime Error": "border-rose-500/60 bg-rose-500/10 text-rose-200",
};
const VERDICT_ICON: Record<Verdict, string> = {
  Accepted: "✓",
  "Wrong Answer": "✗",
  "Time Limit Exceeded": "⏱",
  "Runtime Error": "💥",
};

const DIFF_STYLE: Record<string, string> = {
  Easy: "border-emerald-400/50 text-emerald-200",
  Medium: "border-amber-400/50 text-amber-200",
  Hard: "border-rose-500/50 text-rose-200",
};

export function ProblemSolver({ problem }: { problem: LCProblem }) {
  const { record, state } = useProgress();
  const [code, setCode] = useState(problem.starterJs);
  const [langTab, setLangTab] = useState<"js" | "java">("js");
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<JudgeOutcome | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showCases, setShowCases] = useState(true);

  const status = state.leetcode[problem.id];

  const judgeProblem = useMemo(
    () => ({ functionName: problem.functionName, className: problem.className, timeLimitMs: problem.timeLimitMs, testCases: problem.testCases }),
    [problem],
  );

  const run = async (submit: boolean) => {
    setRunning(true);
    setOutcome(null);
    const result = await judgeCode(code, judgeProblem);
    setOutcome(result);
    setRunning(false);
    if (submit) {
      const solved = result.verdict === "Accepted";
      record("leetcode", problem.id, {
        status: solved ? "solved" : "attempted",
        bestTimeMs: solved ? result.totalTimeMs : (status?.bestTimeMs ?? 0),
        attempts: 1,
      });
    }
  };

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-1 text-[12px] text-ink-400" aria-label="Breadcrumb">
        <Link href="/leetcode" className="hover:text-cyan">
          LeetCode
        </Link>
        <span>/</span>
        <span className="text-ink-200">
          {problem.lc}. {problem.title}
        </span>
      </nav>

      <header className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {problem.lc}. {problem.title}
          </h1>
          <span className={`chip ${DIFF_STYLE[problem.difficulty]}`}>{problem.difficulty}</span>
          <span className="chip border-cyan/40 text-cyan">⏱ limit {problem.timeLimitMs} ms / test</span>
          {status?.status === "solved" && <span className="chip border-emerald-400/50 text-emerald-200">Solved ✓ best {status.bestTimeMs} ms</span>}
          {status && status.status !== "solved" && <span className="chip border-amber-400/50 text-amber-200">Attempted</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {problem.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="card">
            <h2 className="section-title">Description</h2>
            <p className="mt-2 text-sm leading-7 text-ink-200">{problem.statement}</p>
            <h3 className="mt-4 label">Examples</h3>
            <ul className="mt-2 space-y-2">
              {problem.examples.map((ex, i) => (
                <li key={i} className="rounded-lg border border-white/10 bg-navy-900/60 p-3 font-mono text-[12px] text-ink-200">
                  <p>
                    <span className="text-ink-400">Input:</span> {ex.input}
                  </p>
                  <p>
                    <span className="text-ink-400">Output:</span> <span className="text-emerald-200">{ex.output}</span>
                  </p>
                  {ex.explanation && (
                    <p>
                      <span className="text-ink-400">Explanation:</span> {ex.explanation}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <h3 className="mt-4 label">Constraints</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[12px] text-ink-300">
              {problem.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost focus-ring text-[12px]" onClick={() => setShowHints((v) => !v)}>
                💡 {showHints ? "Hide hints" : "Show hints"}
              </button>
              <button className="btn-ghost focus-ring text-[12px]" onClick={() => setShowCases((v) => !v)}>
                🧪 {showCases ? "Hide test cases" : "Show test cases"}
              </button>
            </div>
            {showHints && (
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] text-amber-100">
                {problem.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ol>
            )}
            {showCases && (
              <ol className="mt-3 space-y-2">
                {problem.testCases.map((tc, i) => (
                  <li key={i} className="rounded-lg border border-white/10 bg-navy-900/60 p-2 font-mono text-[11px] text-ink-300">
                    <p className="label">Case {i + 1} {tc.hidden ? "(hidden)" : ""}</p>
                    <pre className="mt-1 whitespace-pre-wrap">{tc.hidden ? "hidden input" : formatCaseInput(problem, tc)}</pre>
                    {!tc.hidden && (
                      <p className="mt-1">
                        expected: <span className="text-emerald-200">{JSON.stringify(tc.expected)}</span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">Java reference solution</h2>
            <p className="mt-1 text-[12px] text-ink-400">
              Java is the primary language here. The judge below executes JavaScript, so translate this pattern into the JS tab — the algorithm, not the syntax, is what
              matters.
            </p>
            <pre className="code-block mt-3 max-h-96 overflow-auto">
              <code>{problem.java}</code>
            </pre>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                <button className={`btn focus-ring ${langTab === "js" ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setLangTab("js")}>
                  JavaScript (executed)
                </button>
                <button className={`btn focus-ring ${langTab === "java" ? "border-violet-400/60 bg-violet-400/10 text-violet-200" : ""}`} onClick={() => setLangTab("java")}>
                  Java (reference)
                </button>
              </div>
              <button className="btn-ghost focus-ring text-[12px]" onClick={() => setCode(problem.starterJs)}>
                ⟲ Reset
              </button>
            </div>

            {langTab === "js" ? (
              <>
                <p className="mt-3 text-[12px] text-ink-400">
                  Write <code className="font-mono text-cyan">{problem.className ? `class ${problem.className}` : `function ${problem.functionName}`}</code> below. Your code
                  runs in a sandboxed Web Worker against {problem.testCases.length} test case(s), each with a{" "}
                  <strong className="text-rose-200">{problem.timeLimitMs} ms</strong> time limit — slow solutions are terminated and reported as TLE.
                </p>
                <textarea
                  aria-label="JavaScript solution editor"
                  className="code-block mt-2 h-72 w-full resize-y font-mono text-[12.5px] leading-6 text-ink-100"
                  spellCheck={false}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Tab") {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const { selectionStart, selectionEnd, value } = el;
                      const next = value.slice(0, selectionStart) + "  " + value.slice(selectionEnd);
                      setCode(next);
                      requestAnimationFrame(() => {
                        el.selectionStart = el.selectionEnd = selectionStart + 2;
                      });
                    }
                  }}
                />
              </>
            ) : (
              <pre className="code-block mt-3 h-72 overflow-auto">
                <code>{problem.java}</code>
              </pre>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button className="btn-primary focus-ring" onClick={() => run(false)} disabled={running}>
                {running ? "⏳ Judging…" : "▶ Run test cases"}
              </button>
              <button className="btn focus-ring border-cyan/50 text-cyan" onClick={() => run(true)} disabled={running}>
                ✔ Submit (saves progress)
              </button>
              <span className="chip">time limit {problem.timeLimitMs} ms/case</span>
            </div>
          </div>

          {outcome && (
            <div className={`card border ${VERDICT_STYLE[outcome.verdict]}`}>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-lg font-semibold">
                  {VERDICT_ICON[outcome.verdict]} {outcome.verdict}
                </p>
                <span className="chip">
                  {outcome.passed}/{outcome.total} cases passed
                </span>
                <span className="chip">
                  total {outcome.totalTimeMs} ms · limit {outcome.limitMs} ms/case
                </span>
              </div>
              <table className="mt-3 w-full text-left text-[12.5px]">
                <thead>
                  <tr className="text-ink-400">
                    <th className="px-1 py-1 font-medium">case</th>
                    <th className="px-1 py-1 font-medium">verdict</th>
                    <th className="px-1 py-1 font-medium text-right">time (ms)</th>
                    <th className="px-1 py-1 font-medium">detail</th>
                  </tr>
                </thead>
                <tbody>
                  {outcome.cases.map((c) => (
                    <tr key={c.index} className="border-t border-white/8">
                      <td className="px-1 py-1 font-mono text-ink-300">
                        #{c.index + 1} {c.hidden ? "(hidden)" : ""}
                      </td>
                      <td className={`px-1 py-1 font-medium ${VERDICT_STYLE[c.status].split(" ").pop() ?? ""}`}>
                        {VERDICT_ICON[c.status]} {c.status}
                      </td>
                      <td className={`px-1 py-1 text-right font-mono ${c.status === "Time Limit Exceeded" ? "text-rose-300" : "text-ink-200"}`}>{c.timeMs}</td>
                      <td className="px-1 py-1 font-mono text-[11px] text-ink-400">
                        {c.error
                          ? c.error.slice(0, 80)
                          : c.status === "Wrong Answer" && !c.hidden
                            ? `got ${c.output} · want ${c.expected}`
                            : c.status === "Accepted"
                              ? "✓"
                              : c.hidden
                                ? "—"
                                : `want ${c.expected}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[11px] text-ink-400">
                TLE means your function exceeded {outcome.limitMs} ms on that case (or the worker was terminated). Hidden cases use large inputs — an O(n²) solution on
                n = 20 000 will TLE while an O(n) one passes instantly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
