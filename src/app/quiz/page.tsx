"use client";

import { useState } from "react";
import Link from "next/link";
import { ALL_TOPICS, MODULES } from "@/data/curriculum";
import { Quiz } from "@/components/learn/Quiz";
import { useProgress } from "@/lib/progress";

export default function QuizPage() {
  const { state } = useProgress();
  const [selected, setSelected] = useState<string>(ALL_TOPICS[0]?.slug ?? "");
  const [mixed, setMixed] = useState(false);

  const topic = ALL_TOPICS.find((t) => t.slug === selected);
  const [mixedQuestions] = useState(() => {
    const pool = [...ALL_TOPICS.flatMap((t) => t.content.quiz)];
    return pool.sort(() => Math.random() - 0.5).slice(0, 10);
  });

  const quizScores = Object.values(state.quizzes);
  const avg = quizScores.length ? Math.round((quizScores.reduce((s, q) => s + q.score / Math.max(1, q.total), 0) / quizScores.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Quiz section</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Test your understanding</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          Topic-wise quizzes with instant explanations, or a mixed 10-question drill drawn from the whole syllabus. Scores feed your progress dashboard.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">quizzes taken {quizScores.length}</span>
          <span className="chip border-cyan/40 text-cyan">average {avg}%</span>
        </div>
      </header>

      <div className="card-tight flex flex-wrap items-end gap-3">
        <div>
          <p className="label">Mode</p>
          <div className="mt-1 flex gap-1.5">
            <button className={`btn focus-ring ${!mixed ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setMixed(false)}>
              Topic quiz
            </button>
            <button className={`btn focus-ring ${mixed ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setMixed(true)}>
              Mixed drill (10 random)
            </button>
          </div>
        </div>
        {!mixed && (
          <div>
            <p className="label">Module / topic</p>
            <select
              className="input mt-1 w-64"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {MODULES.map((m) => (
                <optgroup key={m.slug} label={m.title}>
                  {m.topics.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        )}
      </div>

      {mixed ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Mixed drill</h2>
            <Link className="btn-ghost text-[12px] text-cyan" href="/quiz">
              reshuffle on reload
            </Link>
          </div>
          <Quiz topicSlug="mixed" questions={mixedQuestions} />
        </section>
      ) : topic ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="section-title">{topic.title}</h2>
            <Link href={`/learn/${topic.moduleId}/${topic.slug}`} className="text-[12px] text-cyan hover:underline">
              review the lesson →
            </Link>
          </div>
          <Quiz topicSlug={topic.slug} questions={topic.content.quiz} />
        </section>
      ) : (
        <p className="card text-sm text-ink-300">Pick a topic to start.</p>
      )}
    </div>
  );
}
