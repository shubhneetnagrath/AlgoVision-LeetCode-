"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LC_PROBLEMS, LC_TAGS } from "@/data/leetcode";
import { useProgress } from "@/lib/progress";

const DIFF_STYLE: Record<string, string> = {
  Easy: "border-emerald-400/50 text-emerald-200",
  Medium: "border-amber-400/50 text-amber-200",
  Hard: "border-rose-500/50 text-rose-200",
};

export default function LeetCodeListPage() {
  const { state } = useProgress();
  const [diff, setDiff] = useState<string>("all");
  const [tag, setTag] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      LC_PROBLEMS.filter((p) => (diff === "all" || p.difficulty === diff) && (tag === "all" || p.tags.includes(tag))).filter((p) =>
        query.trim() === "" ? true : p.title.toLowerCase().includes(query.toLowerCase()) || String(p.lc) === query.trim() || p.id.includes(query.toLowerCase()),
      ),
    [diff, tag, query],
  );

  const solved = Object.values(state.leetcode).filter((v) => v.status === "solved").length;

  return (
    <div className="space-y-6">
      <header>
        <p className="label">LeetCode practice</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Solve real interview problems in your browser</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          {LC_PROBLEMS.length} curated LeetCode problems, each with a statement, examples, constraints, hints, a <strong>Java reference solution</strong>, hidden test cases
          and a <strong>per-case time limit</strong>. Write your solution in the built-in editor, press Run, and the judge reports Accepted / Wrong Answer / Runtime Error /
          Time Limit Exceeded with per-case timings. Solved problems feed your progress dashboard.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip border-emerald-400/50 text-emerald-200">solved {solved}/{LC_PROBLEMS.length}</span>
          <span className="chip">judge: sandboxed Web Worker · TLE = terminated</span>
        </div>
      </header>

      <div className="card-tight flex flex-wrap items-end gap-3">
        <div>
          <p className="label">Difficulty</p>
          <div className="mt-1 flex gap-1.5">
            {["all", "Easy", "Medium", "Hard"].map((d) => (
              <button key={d} className={`btn focus-ring ${diff === d ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setDiff(d)}>
                {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Tag</p>
          <select className="input mt-1 w-48" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="all">All tags</option>
            {LC_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[200px] flex-1">
          <p className="label">Search (title or #)</p>
          <input className="input mt-1" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. 15 or two sum" aria-label="Search problems" />
        </div>
      </div>

      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => {
          const st = state.leetcode[p.id];
          return (
            <li key={p.id}>
              <Link href={`/leetcode/${p.id}`} className="card flex h-full flex-col transition hover:border-cyan/40">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] text-ink-400">{p.lc}</span>
                  <h2 className="flex-1 text-[15px] font-semibold">{p.title}</h2>
                  {st?.status === "solved" ? (
                    <span className="chip border-emerald-400/50 text-emerald-200">✓ solved</span>
                  ) : st ? (
                    <span className="chip border-amber-400/50 text-amber-200">attempted</span>
                  ) : (
                    <span className="chip">unsolved</span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={`chip ${DIFF_STYLE[p.difficulty]}`}>{p.difficulty}</span>
                  {p.tags.slice(0, 3).map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[11px] text-ink-400">
                  {p.testCases.length} cases · ⏱ {p.timeLimitMs} ms/case · {p.className ? "class design" : `${p.functionName}()`}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
      {filtered.length === 0 && <p className="card text-sm text-ink-300">No problems match.</p>}
    </div>
  );
}
