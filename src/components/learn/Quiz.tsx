"use client";

import { useState } from "react";
import type { PracticeQ, QuizQ } from "@/data/types";
import { useProgress } from "@/lib/progress";

export function Quiz({ topicSlug, questions }: { topicSlug: string; questions: QuizQ[] }) {
  const { record } = useProgress();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = questions.reduce((sum, q) => sum + (answers[q.id] === q.answer ? 1 : 0), 0);

  const submit = () => {
    setSubmitted(true);
    record("quiz", `${topicSlug}#quiz`, { score, total: questions.length });
  };

  return (
    <div className="space-y-4">
      {questions.map((q, idx) => (
        <fieldset key={q.id} className="card-tight">
          <legend className="mb-2 text-sm font-medium text-ink-100">
            {idx + 1}. {q.question}
          </legend>
          <div className="space-y-1.5">
            {q.options.map((opt, i) => {
              const chosen = answers[q.id] === i;
              const correct = submitted && i === q.answer;
              const wrong = submitted && chosen && i !== q.answer;
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                    correct
                      ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-100"
                      : wrong
                        ? "border-rose-500/60 bg-rose-500/10 text-rose-100"
                        : chosen
                          ? "border-cyan/50 bg-cyan/10 text-ink-100"
                          : "border-white/10 bg-navy-900/50 text-ink-200 hover:border-white/20"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={chosen}
                    disabled={submitted}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    className="accent-cyan"
                  />
                  {opt}
                </label>
              );
            })}
          </div>
          {submitted && <p className="mt-2 text-[12px] text-ink-300">💡 {q.explanation}</p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button className="btn-primary focus-ring" onClick={submit} disabled={Object.keys(answers).length < questions.length}>
            Submit answers
          </button>
        ) : (
          <>
            <span className="chip border border-cyan/50 text-cyan">
              score {score} / {questions.length}
            </span>
            <button
              className="btn focus-ring"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
            >
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function PracticeList({ topicSlug, questions }: { topicSlug: string; questions: PracticeQ[] }) {
  const { record, state } = useProgress();
  const [openHint, setOpenHint] = useState<Record<string, boolean>>({});
  const [openSolution, setOpenSolution] = useState<Record<string, boolean>>({});
  const [guess, setGuess] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const difficultyClass: Record<string, string> = {
    beginner: "border-emerald-400/50 text-emerald-200",
    intermediate: "border-amber-400/50 text-amber-200",
    advanced: "border-rose-500/50 text-rose-200",
  };

  return (
    <div className="space-y-4">
      {questions.map((p) => {
        const expected = p.testCases[0]?.expected ?? "";
        const userGuess = (guess[p.id] ?? "").trim().toLowerCase();
        const match = userGuess.length > 0 && (userGuess === String(expected).toLowerCase() || expected.toLowerCase().includes(userGuess));
        const solved = state.practice[p.id]?.status === "solved";
        return (
          <div key={p.id} className="card-tight space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-semibold text-ink-100">{p.title}</h4>
              <span className={`chip ${difficultyClass[p.difficulty]}`}>{p.difficulty}</span>
              {solved && <span className="chip border-emerald-400/50 text-emerald-200">solved ✓</span>}
            </div>
            <p className="text-sm text-ink-200">{p.statement}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {p.testCases.map((tc, i) => (
                <div key={i} className="rounded-lg border border-white/10 bg-navy-900/60 p-2 font-mono text-[11px] text-ink-300">
                  <p>
                    <span className="text-ink-400">input:</span> {tc.input}
                  </p>
                  <p>
                    <span className="text-ink-400">expected:</span> <span className="text-emerald-200">{tc.expected}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                className="input max-w-xs"
                placeholder="Your answer…"
                value={guess[p.id] ?? ""}
                onChange={(e) => setGuess((g) => ({ ...g, [p.id]: e.target.value }))}
                aria-label={`Answer for ${p.title}`}
              />
              <button
                className="btn focus-ring"
                onClick={() => {
                  setChecked((c) => ({ ...c, [p.id]: true }));
                  if (match) record("practice", p.id, { status: "solved", attempts: 1 });
                  else record("practice", p.id, { status: "attempted", attempts: 1 });
                }}
              >
                Check
              </button>
              <button className="btn-ghost focus-ring" onClick={() => setOpenHint((h) => ({ ...h, [p.id]: !h[p.id] }))}>
                💡 Hint
              </button>
              <button className="btn-ghost focus-ring" onClick={() => setOpenSolution((s) => ({ ...s, [p.id]: !s[p.id] }))}>
                🔎 Solution
              </button>
            </div>
            {checked[p.id] && (
              <p className={`text-sm ${match ? "text-emerald-200" : "text-amber-200"}`}>
                {match ? "✅ Matches the expected answer." : "❌ Not yet — try the hint, then compare with the solution."}
              </p>
            )}
            {openHint[p.id] && <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2 text-[13px] text-amber-100">{p.hint}</p>}
            {openSolution[p.id] && (
              <div className="space-y-1 rounded-lg border border-white/10 bg-navy-900/70 p-3">
                <p className="text-[13px] text-ink-200">{p.explanation}</p>
                {p.walkthrough && (
                  <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-[12px] text-ink-300">
                    {p.walkthrough.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ol>
                )}
                <p className="text-[11px] text-ink-400">Practice id: {p.id} · topic {topicSlug}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
