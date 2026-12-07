"use client";

import Link from "next/link";
import { ALL_TOPICS, MODULES, totalPractice, totalQuizzes } from "@/data/curriculum";
import { LC_PROBLEMS } from "@/data/leetcode";
import { useProgress } from "@/lib/progress";

export default function ProgressPage() {
  const { state, ready, reset } = useProgress();
  const completedTopics = Object.entries(state.topics).filter(([, v]) => v === "completed");
  const practiceEntries = Object.entries(state.practice);
  const solved = practiceEntries.filter(([, v]) => v.status === "solved");
  const quizEntries = Object.entries(state.quizzes);
  const lcEntries = Object.entries(state.leetcode);
  const lcSolved = lcEntries.filter(([, v]) => v.status === "solved").length;

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Learning progress</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">What you have covered</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          Progress is written to your browser&apos;s local storage the moment you complete a topic, solve a problem or submit a quiz, and is mirrored to PostgreSQL through
          <code className="mx-1 font-mono text-[12px] text-cyan">/api/progress</code> so it can be restored.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="chip">{ready ? "loaded" : "loading"}</span>
          <button className="btn focus-ring" onClick={reset}>
            Reset local progress
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Topics completed", value: completedTopics.length, total: ALL_TOPICS.length },
          { label: "Problems solved", value: solved.length, total: totalPractice },
          { label: "Problems attempted", value: practiceEntries.length, total: totalPractice },
          { label: "Quizzes submitted", value: quizEntries.length, total: totalQuizzes },
          { label: "LeetCode solved", value: lcSolved, total: LC_PROBLEMS.length },
        ].map((s) => (
          <div key={s.label} className="card">
            <p className="label">{s.label}</p>
            <p className="mt-2 text-3xl font-semibold text-cyan">
              {s.value}
              <span className="text-base text-ink-400"> / {s.total}</span>
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-navy-900">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan to-accent-violet" style={{ width: `${Math.round((s.value / s.total) * 100)}%` }} />
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="section-title">Topic checklist</h2>
        <div className="mt-4 space-y-4">
          {MODULES.map((m) => (
            <div key={m.slug}>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">
                  {m.icon} {m.title}
                </h3>
                <span className="chip">{m.topics.filter((t) => state.topics[t.slug] === "completed").length}/{m.topics.length}</span>
              </div>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {m.topics.map((t) => {
                  const done = state.topics[t.slug] === "completed";
                  return (
                    <li key={t.slug}>
                      <Link href={`/learn/${m.slug}/${t.slug}`} className="flex items-center gap-2 rounded-lg border border-white/8 bg-navy-800/50 px-3 py-1.5 text-[13px] transition hover:border-cyan/40">
                        <span className={done ? "text-emerald-400" : "text-ink-400"}>{done ? "✓" : "○"}</span>
                        <span className={done ? "text-ink-100" : "text-ink-300"}>{t.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {quizEntries.length > 0 && (
        <section className="card">
          <h2 className="section-title">Quiz history</h2>
          <table className="mt-3 w-full text-left text-[13px]">
            <thead>
              <tr className="text-ink-400">
                <th className="px-2 py-1 font-medium">quiz</th>
                <th className="px-2 py-1 font-medium text-right">score</th>
              </tr>
            </thead>
            <tbody>
              {quizEntries.map(([slug, q]) => {
                const topic = ALL_TOPICS.find((t) => `${t.slug}#quiz` === slug);
                return (
                  <tr key={slug} className="border-t border-white/8">
                    <td className="px-2 py-1.5 text-ink-100">{topic ? topic.title : slug === "mixed" ? "Mixed drill" : slug}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-cyan">
                      {q.score}/{q.total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <section className="card">
        <h2 className="section-title">LeetCode attempts</h2>
        {lcEntries.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-300">
            Nothing yet — <Link href="/leetcode" className="text-cyan hover:underline">open the problem list</Link> and solve one in the browser judge.
          </p>
        ) : (
          <table className="mt-3 w-full text-left text-[13px]">
            <thead>
              <tr className="text-ink-400">
                <th className="px-2 py-1 font-medium">problem</th>
                <th className="px-2 py-1 font-medium">status</th>
                <th className="px-2 py-1 font-medium text-right">best time</th>
                <th className="px-2 py-1 font-medium text-right">attempts</th>
              </tr>
            </thead>
            <tbody>
              {lcEntries.map(([id, v]) => {
                const p = LC_PROBLEMS.find((x) => x.id === id);
                return (
                  <tr key={id} className="border-t border-white/8">
                    <td className="px-2 py-1.5">
                      <Link href={`/leetcode/${id}`} className="text-ink-100 hover:text-cyan">
                        {p ? `${p.lc}. ${p.title}` : id}
                      </Link>
                    </td>
                    <td className={`px-2 py-1.5 font-medium ${v.status === "solved" ? "text-emerald-300" : "text-amber-200"}`}>{v.status}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-cyan">{v.bestTimeMs ? `${v.bestTimeMs} ms` : "—"}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-ink-300">{v.attempts}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {practiceEntries.length > 0 && (
        <section className="card">
          <h2 className="section-title">Practice attempts</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {practiceEntries.map(([id, v]) => (
              <li key={id} className={`chip ${v.status === "solved" ? "border-emerald-400/50 text-emerald-200" : "border-amber-400/40 text-amber-200"}`}>
                {id} · {v.status}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
