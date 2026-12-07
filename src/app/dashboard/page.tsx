"use client";

import Link from "next/link";
import { MODULES, ALL_TOPICS, totalPractice, totalQuizzes } from "@/data/curriculum";
import { LC_PROBLEMS } from "@/data/leetcode";
import { ALGORITHM_LIST } from "@/lib/algorithms";
import { useProgress } from "@/lib/progress";

export default function DashboardPage() {
  const { state, ready } = useProgress();
  const completed = Object.values(state.topics).filter((s) => s === "completed").length;
  const practiceDone = Object.keys(state.practice).length;
  const quizScores = Object.values(state.quizzes);
  const avgQuiz = quizScores.length ? Math.round((quizScores.reduce((s, q) => s + q.score / Math.max(1, q.total), 0) / quizScores.length) * 100) : 0;
  const lcSolved = Object.values(state.leetcode).filter((v) => v.status === "solved").length;
  const overall = Math.round(((completed / ALL_TOPICS.length) * 0.5 + (practiceDone / totalPractice) * 0.15 + (quizScores.length / totalQuizzes) * 0.15 + (lcSolved / LC_PROBLEMS.length) * 0.2) * 100);

  const nextTopic = ALL_TOPICS.find((t) => state.topics[t.slug] !== "completed") ?? ALL_TOPICS[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="label">DSA dashboard</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Your learning cockpit</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-300">
          {MODULES.length} modules, {ALL_TOPICS.length} topics, {ALGORITHM_LIST.length} animated algorithms. Progress is stored in your browser and mirrored to the database, so it survives a refresh.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Topics completed", value: `${completed}/${ALL_TOPICS.length}`, tone: "text-cyan" },
          { label: "Practice attempted", value: `${practiceDone}/${totalPractice}`, tone: "text-amber-200" },
          { label: "Quizzes taken", value: `${quizScores.length}/${totalQuizzes}`, tone: "text-violet-200" },
          { label: "Average quiz score", value: `${avgQuiz}%`, tone: "text-emerald-200" },
          { label: "LeetCode solved", value: `${lcSolved}/${LC_PROBLEMS.length}`, tone: "text-violet-200" },
        ].map((s) => (
          <div key={s.label} className="card">
            <p className="label">{s.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">Overall progress</h2>
          <span className="chip">{ready ? "synced" : "loading"}</span>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-navy-900">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan to-accent-violet transition-all" style={{ width: `${overall}%` }} />
        </div>
        <p className="mt-2 text-[12px] text-ink-400">{overall}% complete — topics 50%, LeetCode 20%, practice 15%, quizzes 15%.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="btn-primary focus-ring" href={`/learn/${nextTopic.moduleId}/${nextTopic.slug}`}>
            Continue: {nextTopic.title}
          </Link>
          <Link className="btn focus-ring" href="/visualizer">
            Visualizer
          </Link>
          <Link className="btn focus-ring" href="/quiz">
            Take a quiz
          </Link>
          <Link className="btn focus-ring" href="/leetcode">
            Solve a LeetCode problem
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Module progress</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {MODULES.map((m) => {
            const done = m.topics.filter((t) => state.topics[t.slug] === "completed").length;
            const pct = Math.round((done / m.topics.length) * 100);
            return (
              <Link key={m.slug} href={`/learn/${m.slug}`} className="card-tight block transition hover:border-cyan/40">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="text-cyan">
                    {m.icon}
                  </span>
                  <h3 className="text-sm font-semibold">{m.title}</h3>
                  <span className="chip ml-auto">
                    {done}/{m.topics.length}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-navy-900">
                  <div className="h-full rounded-full bg-cyan/80" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-[11px] text-ink-400">{m.tagline}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Link className="card transition hover:border-cyan/40" href="/roadmap">
          <h3 className="text-base font-semibold">DSA roadmap</h3>
          <p className="mt-1 text-[13px] text-ink-300">A phased study order from foundations to dynamic programming.</p>
        </Link>
        <Link className="card transition hover:border-cyan/40" href="/complexity">
          <h3 className="text-base font-semibold">Complexity analyzer</h3>
          <p className="mt-1 text-[13px] text-ink-300">Plot growth classes and compare measured operation counts of real sorts.</p>
        </Link>
        <Link className="card transition hover:border-cyan/40" href="/playground">
          <h3 className="text-base font-semibold">Code playground</h3>
          <p className="mt-1 text-[13px] text-ink-300">Run the implementations with your own input and compare approaches.</p>
        </Link>
      </section>
    </div>
  );
}
