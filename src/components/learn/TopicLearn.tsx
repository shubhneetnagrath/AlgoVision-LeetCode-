"use client";

import Link from "next/link";
import { useState } from "react";
import { Player } from "@/components/viz/Player";
import { ComplexityChart } from "@/components/ComplexityChart";
import { Quiz, PracticeList } from "@/components/learn/Quiz";
import { useProgress } from "@/lib/progress";
import { codeByKey } from "@/data/code";
import { getAlgorithm } from "@/lib/algorithms";
import type { Topic } from "@/data/types";

const LANGS: { id: "java" | "cpp" | "c" | "python"; label: string }[] = [
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "python", label: "Python" },
];

export function TopicLearn({ topic, prev, next, moduleName }: { topic: Topic; prev?: { module: string; topic: string; title: string }; next?: { module: string; topic: string; title: string }; moduleName: string }) {
  const { record, state } = useProgress();
  const [lang, setLang] = useState<"java" | "cpp" | "c" | "python">("java");
  const algo = topic.viz ? getAlgorithm(topic.viz) : undefined;
  const code = topic.content.codeKey ? codeByKey(topic.content.codeKey) : algo ? codeByKey(algo.id) : undefined;
  const completed = state.topics[topic.slug] === "completed";

  return (
    <article className="space-y-6">
      <nav className="flex flex-wrap items-center gap-1 text-[12px] text-ink-400" aria-label="Breadcrumb">
        <Link href="/dashboard" className="hover:text-cyan">
          Dashboard
        </Link>
        <span>/</span>
        <Link href={`/learn/${topic.moduleId}`} className="hover:text-cyan">
          {moduleName}
        </Link>
        <span>/</span>
        <span className="text-ink-200">{topic.title}</span>
      </nav>

      <header className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip border-cyan/40 text-cyan">{topic.level}</span>
          <span className="chip">{topic.content.complexity.time}</span>
          {completed && <span className="chip border-emerald-400/50 text-emerald-200">completed ✓</span>}
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{topic.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-200">{topic.content.intro}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary focus-ring" onClick={() => record("topic", topic.slug, "completed")}>
          {completed ? "✓ Marked complete" : "Mark topic as complete"}
        </button>
        {prev && (
          <Link className="btn focus-ring" href={`/learn/${prev.module}/${prev.topic}`}>
            ← {prev.title}
          </Link>
        )}
        {next && (
          <Link className="btn focus-ring" href={`/learn/${next.module}/${next.topic}`}>
            {next.title} →
          </Link>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="card">
          <h2 className="section-title">Visual representation & interactive execution</h2>
          <p className="mb-3 text-xs text-ink-400">
            {algo ? `Animation generated from ${algo.title} steps.` : "Interactive complexity explorer."} Pause, scrub and step through every intermediate state.
          </p>
          {topic.viz === "complexity-chart" ? <ComplexityChart /> : topic.viz ? <Player algorithmId={topic.viz} initialInput={topic.vizInput} /> : <p className="text-sm text-ink-400">This topic is conceptual — open the Complexity Analyzer for interactive graphs.</p>}
        </div>

        <div className="space-y-4">
          <div className="card-tight">
            <p className="label">Key points</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-200">
              {topic.content.keyPoints.map((k, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-cyan">▸</span>
                  {k}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-tight">
            <p className="label">Real-world applications</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {topic.content.applications.map((a) => (
                <li key={a} className="chip">
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-tight">
            <p className="label">Complexity</p>
            <dl className="mt-2 space-y-1 font-mono text-[12px]">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-400">time</dt>
                <dd className="text-cyan">{topic.content.complexity.time}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-400">space</dt>
                <dd className="text-violet-200">{topic.content.complexity.space}</dd>
              </div>
            </dl>
            {topic.content.complexity.note && <p className="mt-2 text-[11px] text-ink-400">{topic.content.complexity.note}</p>}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card-tight">
          <p className="label text-emerald-300">Advantages</p>
          <ul className="mt-2 space-y-1 text-[13px] text-ink-200">
            {topic.content.pros.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="text-emerald-400">+</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="card-tight">
          <p className="label text-rose-300">Disadvantages</p>
          <ul className="mt-2 space-y-1 text-[13px] text-ink-200">
            {topic.content.cons.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="text-rose-400">−</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Algorithm explanation & pseudocode</h2>
        <p className="mt-1 text-[13px] text-ink-200">{topic.summary}</p>
        {algo?.pseudocode ? (
          <ol className="mt-3 space-y-0.5 font-mono text-[12.5px] text-ink-200">
            {algo.pseudocode.map((line, i) => (
              <li key={i} className="rounded px-2 py-0.5">
                <span className="mr-2 text-ink-400">{i + 1}</span>
                {line}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-sm text-ink-400">Pseudocode is shown in the visualiser panel for this topic.</p>
        )}
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">Code implementation</h2>
          <div className="flex gap-1">
            {LANGS.map((l) => (
              <button key={l.id} className={`btn focus-ring ${lang === l.id ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setLang(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        {code ? (
          <>
            <pre className="code-block mt-3">
              <code>{lang === "java" ? code.java : lang === "cpp" ? code.cpp : lang === "c" ? code.c : code.python}</code>
            </pre>
            <p className="mt-2 text-[11px] text-ink-400">
              Reference source. The actually executed implementation lives in the visualiser (TypeScript) — see the{" "}
              <Link href="/playground" className="text-cyan hover:underline">
                Code Playground
              </Link>{" "}
              to run these algorithms with your own input.
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-ink-400">
            No Java/C/C++/Python listing is bundled for this topic — the executable TypeScript version and pseudocode above are authoritative. Java listings are the interview-standard reference. (We deliberately avoid printing fake output for languages that are not executed here.)
          </p>
        )}
      </div>

      <div className="card">
        <h2 className="section-title">Common mistakes</h2>
        <ul className="mt-2 space-y-1.5 text-[13px] text-ink-200">
          {topic.content.mistakes.map((m) => (
            <li key={m} className="flex gap-2">
              <span className="text-amber-300">⚠</span>
              {m}
            </li>
          ))}
        </ul>
      </div>

      <section className="space-y-3">
        <h2 className="section-title">Practice questions</h2>
        <PracticeList topicSlug={topic.slug} questions={topic.content.practice} />
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Concept quiz</h2>
        <Quiz topicSlug={topic.slug} questions={topic.content.quiz} />
      </section>

      <nav className="flex flex-wrap justify-between gap-2 border-t border-white/8 pt-4">
        {prev ? (
          <Link className="btn focus-ring" href={`/learn/${prev.module}/${prev.topic}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="btn focus-ring" href={`/learn/${next.module}/${next.topic}`}>
            {next.title} →
          </Link>
        ) : (
          <Link className="btn focus-ring" href="/roadmap">
            Back to roadmap →
          </Link>
        )}
      </nav>
    </article>
  );
}
