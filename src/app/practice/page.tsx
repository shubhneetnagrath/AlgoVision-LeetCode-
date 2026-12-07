"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL_TOPICS, MODULES } from "@/data/curriculum";
import { PracticeList } from "@/components/learn/Quiz";
import { useProgress } from "@/lib/progress";

type Filter = "all" | "beginner" | "intermediate" | "advanced";

export default function PracticePage() {
  const { state } = useProgress();
  const [filter, setFilter] = useState<Filter>("all");
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      ALL_TOPICS.filter((t) => (filter === "all" || t.level === filter) && (moduleFilter === "all" || t.moduleId === moduleFilter)).filter((t) =>
        query.trim() === "" ? true : t.title.toLowerCase().includes(query.toLowerCase()) || t.summary.toLowerCase().includes(query.toLowerCase()),
      ),
    [filter, moduleFilter, query],
  );

  const totalQuestions = ALL_TOPICS.reduce((s, t) => s + t.content.practice.length, 0);
  const solved = Object.entries(state.practice).filter(([, v]) => v.status === "solved").length;

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Practice problems</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Apply it, don&apos;t just read it</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          {totalQuestions} problems with hints, test cases, explanations and step-by-step walkthroughs. Every question is tied to the topic that teaches it. Solved status is
          stored locally and mirrored to the database.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">
            solved {solved}/{totalQuestions}
          </span>
          <span className="chip">attempted {Object.keys(state.practice).length}</span>
        </div>
      </header>

      <div className="card-tight flex flex-wrap items-end gap-3">
        <div>
          <p className="label">Difficulty</p>
          <div className="mt-1 flex gap-1.5">
            {(["all", "beginner", "intermediate", "advanced"] as Filter[]).map((f) => (
              <button key={f} className={`btn focus-ring ${filter === f ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Module</p>
          <select className="input mt-1 w-52" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            <option value="all">All modules</option>
            {MODULES.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[200px] flex-1">
          <p className="label">Search</p>
          <input className="input mt-1" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. knapsack, BST, queue" aria-label="Search practice problems" />
        </div>
      </div>

      {filtered.length === 0 && <p className="card text-sm text-ink-300">No topics match this filter.</p>}

      {filtered.map((t) => (
        <section key={t.slug} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{t.title}</h2>
            <span className="chip">{t.level}</span>
            <Link href={`/learn/${t.moduleId}/${t.slug}`} className="text-[12px] text-cyan hover:underline">
              study this topic →
            </Link>
          </div>
          <PracticeList topicSlug={t.slug} questions={t.content.practice} />
        </section>
      ))}
    </div>
  );
}
