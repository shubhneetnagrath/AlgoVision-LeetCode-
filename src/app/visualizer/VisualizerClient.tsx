"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Player } from "@/components/viz/Player";
import { ALGO_CATEGORIES, ALGORITHMS } from "@/lib/algorithms";

export function VisualizerClient() {
  const params = useSearchParams();
  const initial = params.get("algo") ?? "sort-quick";
  const [category, setCategory] = useState<string>(ALGORITHMS[initial]?.category ?? "sorting");
  const [selected, setSelected] = useState<string>(ALGORITHMS[initial] ? initial : "sort-quick");

  const list = useMemo(() => Object.values(ALGORITHMS).filter((a) => a.category === category), [category]);

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Algorithm visualizer</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">One engine, every algorithm</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          Pick an algorithm, edit the input, then play, pause, step or scrub. Colours mean the same thing everywhere: cyan = comparison, amber = swap/write,
          violet = pivot or pointer, emerald = finalised, rose = rejected.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {ALGO_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCategory(c.id);
              const first = Object.values(ALGORITHMS).find((a) => a.category === c.id);
              if (first) setSelected(first.id);
            }}
            className={`btn focus-ring ${category === c.id ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="card-tight">
          <p className="label">{ALGO_CATEGORIES.find((c) => c.id === category)?.label}</p>
          <ul className="mt-2 space-y-1">
            {list.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => setSelected(a.id)}
                  className={`w-full rounded-lg px-2.5 py-2 text-left text-[13px] transition ${
                    selected === a.id ? "bg-gradient-to-r from-cyan/15 to-transparent text-cyan" : "text-ink-300 hover:bg-white/5 hover:text-ink-100"
                  }`}
                >
                  {a.title}
                  <span className="block text-[10px] text-ink-400">{a.kind} view</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <Player key={selected} algorithmId={selected} showSelector />
      </div>

      <section className="card">
        <h2 className="section-title">How the engine works</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] text-ink-200">
          <li>The algorithm runs once, up front, and records an immutable snapshot for every event (compare, swap, insert, delete, visit, pointer, push, pop, update, return, sorted).</li>
          <li>Playback only indexes into that array — so previous step, next step and scrubbing are exact, and there are no animation race conditions.</li>
          <li>Algorithm logic never touches the DOM. The renderer reads the snapshot and draws arrays, lists, stacks, queues, hash tables, trees, graphs, DP tables and call stacks.</li>
          <li>Empty, invalid, oversized and duplicate inputs are handled by guard steps instead of crashing.</li>
        </ol>
      </section>
    </div>
  );
}
