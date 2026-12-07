"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GraphSpec, RunInput, Step } from "@/lib/viz/types";
import { ALGORITHMS, getAlgorithm } from "@/lib/algorithms";
import { VizRenderer } from "@/components/viz/renderers";

const EVENT_COLOR: Record<string, string> = {
  compare: "border-cyan/50 text-cyan",
  swap: "border-amber-400/50 text-amber-200",
  insert: "border-emerald-400/50 text-emerald-200",
  delete: "border-rose-500/50 text-rose-200",
  visit: "border-cyan/40 text-ink-200",
  traverse: "border-blue-400/50 text-blue-200",
  pointer: "border-violet-400/50 text-violet-200",
  update: "border-blue-400/50 text-blue-200",
  push: "border-violet-400/50 text-violet-200",
  pop: "border-amber-400/50 text-amber-200",
  sorted: "border-emerald-400/50 text-emerald-200",
  return: "border-violet-400/50 text-violet-200",
  decision: "border-violet-400/50 text-violet-200",
  reject: "border-rose-500/50 text-rose-200",
  accept: "border-emerald-400/50 text-emerald-200",
  info: "border-white/15 text-ink-300",
};

const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];

const DEFAULT_GRAPH: GraphSpec = {
  nodes: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
  edges: [
    { from: 0, to: 1, weight: 4 },
    { from: 0, to: 2, weight: 2 },
    { from: 1, to: 2, weight: 1 },
    { from: 1, to: 3, weight: 5 },
    { from: 2, to: 3, weight: 8 },
    { from: 2, to: 4, weight: 10 },
    { from: 3, to: 4, weight: 2 },
    { from: 4, to: 5, weight: 6 },
  ],
  directed: false,
  source: 0,
};

function randomValues(count: number, min: number, max: number): number[] {
  return Array.from({ length: count }, () => min + Math.floor(Math.random() * Math.max(1, max - min + 1)));
}

export function Player({
  algorithmId,
  initialInput,
  compact = false,
  showSelector = false,
}: {
  algorithmId: string;
  initialInput?: RunInput;
  compact?: boolean;
  showSelector?: boolean;
}) {
  const algo = getAlgorithm(algorithmId);
  const [currentId, setCurrentId] = useState(algorithmId);
  const active = getAlgorithm(currentId) ?? algo;
  const mergedInput = useMemo<RunInput>(() => ({ ...(active?.defaultInput ?? {}), ...(initialInput ?? {}) }), [active, initialInput]);

  const [valuesText, setValuesText] = useState((mergedInput.values ?? []).join(", "));
  const [textValue, setTextValue] = useState(mergedInput.text ?? "");
  const [targetValue, setTargetValue] = useState(String(mergedInput.target ?? ""));
  const [nValue, setNValue] = useState(String(mergedInput.n ?? ""));
  const [kValue, setKValue] = useState(String(mergedInput.k ?? ""));
  const [capacityValue, setCapacityValue] = useState(String(mergedInput.capacity ?? ""));
  const [graph, setGraph] = useState<GraphSpec>(mergedInput.graph ?? DEFAULT_GRAPH);
  const [edgeDraft, setEdgeDraft] = useState({ from: "0", to: "1", weight: "3" });

  const [steps, setSteps] = useState<Step[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const build = useCallback(
    (input: RunInput) => {
      if (!active) return;
      const built = active.build(input);
      setSteps(built);
      setIndex(0);
      setPlaying(built.length > 1);
    },
    [active],
  );

  useEffect(() => {
    const apply = () => {
      setValuesText((mergedInput.values ?? []).join(", "));
      setTextValue(mergedInput.text ?? "");
      setTargetValue(String(mergedInput.target ?? ""));
      setNValue(String(mergedInput.n ?? ""));
      setKValue(String(mergedInput.k ?? ""));
      setCapacityValue(String(mergedInput.capacity ?? ""));
      setGraph(mergedInput.graph ?? DEFAULT_GRAPH);
      build(mergedInput);
    };
    const raf = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  useEffect(() => {
    if (!playing) {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      return;
    }
    const interval = Math.max(80, Math.round(900 / speed));
    timer.current = setInterval(() => {
      setIndex((i) => {
        if (i >= steps.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, interval);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, speed, steps.length]);

  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const current = steps[Math.min(index, Math.max(0, steps.length - 1))];

  const applyInput = () => {
    const nums = valuesText
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number)
      .filter((v) => Number.isFinite(v));
    const input: RunInput = {
      values: nums,
      text: textValue,
      target: targetValue === "" ? undefined : Number(targetValue),
      n: nValue === "" ? undefined : Number(nValue),
      k: kValue === "" ? undefined : Number(kValue),
      capacity: capacityValue === "" ? undefined : Number(capacityValue),
      graph,
    };
    build(input);
  };

  const randomInput = () => {
    const count = 6 + Math.floor(Math.random() * 5);
    setValuesText(randomValues(count, 1, 60).join(", "));
    setTargetValue(String(1 + Math.floor(Math.random() * 60)));
    setTimeout(applyInput, 0);
  };

  const clearInput = () => {
    setValuesText("");
    setTextValue("");
    setPlaying(false);
    setSteps(active ? active.build({ values: [] }) : []);
    setIndex(0);
  };

  if (!active) {
    return <p className="card text-sm text-ink-300">Algorithm “{algorithmId}” was not found.</p>;
  }

  const usesValues = active.defaultInput.values !== undefined;
  const usesText = active.defaultInput.text !== undefined;
  const usesTarget = active.defaultInput.target !== undefined;
  const usesN = active.defaultInput.n !== undefined;
  const usesK = active.defaultInput.k !== undefined;
  const usesCapacity = active.defaultInput.capacity !== undefined;
  const isGraph = active.kind === "graph" && active.defaultInput.graph !== undefined;

  const changeGraph = (mutator: (g: GraphSpec) => GraphSpec) => {
    setGraph((g) => {
      const next = mutator(g);
      build({ ...mergedInput, graph: next });
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {showSelector && (
        <div className="card-tight">
          <label className="label" htmlFor="algo-select">
            Algorithm
          </label>
          <select
            id="algo-select"
            className="input mt-1"
            value={currentId}
            onChange={(e) => setCurrentId(e.target.value)}
          >
            {Object.values(ALGORITHMS).map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} — {a.category}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="section-title">{active.title}</h3>
            <p className="text-xs text-ink-400">
              step {steps.length === 0 ? 0 : index + 1} / {steps.length} · {active.category}
            </p>
          </div>
          <span className={`chip border ${EVENT_COLOR[current?.event ?? "info"]}`}>{current?.event ?? "info"}</span>
        </div>

        {current ? <VizRenderer state={current.state} /> : <p className="text-sm text-ink-400">No steps yet — press Start.</p>}

        <p className="mt-4 rounded-lg border border-white/10 bg-navy-900/70 px-3 py-2 text-sm text-ink-200" aria-live="polite">
          {current?.message ?? ""}
        </p>
      </div>

      <div className="card-tight space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-primary focus-ring" onClick={() => setPlaying((p) => !p)} disabled={steps.length < 2}>
            {playing ? "⏸ Pause" : "▶ Start / Resume"}
          </button>
          <button className="btn focus-ring" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} aria-label="Previous step">
            ◀ Prev
          </button>
          <button
            className="btn focus-ring"
            onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
            disabled={index >= steps.length - 1}
            aria-label="Next step"
          >
            Next ▶
          </button>
          <button
            className="btn focus-ring"
            onClick={() => {
              setIndex(0);
              setPlaying(false);
            }}
          >
            ⟲ Reset
          </button>
          <label className="ml-auto flex items-center gap-2 text-xs text-ink-300">
            Speed
            <select className="input w-20 py-1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-1">
          <input
            aria-label="Step scrubber"
            type="range"
            min={0}
            max={Math.max(0, steps.length - 1)}
            value={index}
            onChange={(e) => {
              setPlaying(false);
              setIndex(Number(e.target.value));
            }}
            className="w-full accent-cyan"
          />
          <p className="text-[11px] text-ink-400">Drag to inspect any intermediate state. Keyboard: space = play/pause, ← → = step.</p>
        </div>
      </div>

      {!compact && (
        <div className="card-tight space-y-3">
          <p className="label">Input</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {usesValues && (
              <div>
                <label className="label" htmlFor="values">
                  Numbers (comma separated)
                </label>
                <input id="values" className="input mt-1" value={valuesText} onChange={(e) => setValuesText(e.target.value)} />
              </div>
            )}
            {usesText && (
              <div>
                <label className="label" htmlFor="text">
                  Text / keys
                </label>
                <input id="text" className="input mt-1" value={textValue} onChange={(e) => setTextValue(e.target.value)} />
              </div>
            )}
            {usesTarget && (
              <div>
                <label className="label" htmlFor="target">
                  Target value
                </label>
                <input id="target" className="input mt-1" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} />
              </div>
            )}
            {usesN && (
              <div>
                <label className="label" htmlFor="nval">
                  Index / amount / n
                </label>
                <input id="nval" className="input mt-1" value={nValue} onChange={(e) => setNValue(e.target.value)} />
              </div>
            )}
            {usesK && (
              <div>
                <label className="label" htmlFor="kval">
                  Window size / k / capacity
                </label>
                <input id="kval" className="input mt-1" value={kValue} onChange={(e) => setKValue(e.target.value)} />
              </div>
            )}
            {usesCapacity && (
              <div>
                <label className="label" htmlFor="cap">
                  Knapsack capacity
                </label>
                <input id="cap" className="input mt-1" value={capacityValue} onChange={(e) => setCapacityValue(e.target.value)} />
              </div>
            )}
          </div>

          {isGraph && (
            <div className="space-y-2 rounded-lg border border-white/10 bg-navy-900/60 p-3">
              <p className="label">Graph editor</p>
              <div className="flex flex-wrap gap-2">
                <button
                  className="btn focus-ring"
                  onClick={() =>
                    changeGraph((g) => {
                      const nextId = Math.max(-1, ...g.nodes.map((n) => n.id)) + 1;
                      return { ...g, nodes: [...g.nodes, { id: nextId, label: `N${nextId}` }] };
                    })
                  }
                >
                  + Node
                </button>
                <button
                  className="btn focus-ring"
                  onClick={() => changeGraph((g) => (g.nodes.length > 1 ? { ...g, nodes: g.nodes.slice(0, -1), edges: g.edges.filter((e) => e.from !== g.nodes[g.nodes.length - 1].id && e.to !== g.nodes[g.nodes.length - 1].id) } : g))}
                >
                  − Node
                </button>
                <label className="flex items-center gap-2 text-xs text-ink-300">
                  source
                  <select
                    className="input w-20 py-1"
                    value={graph.source ?? 0}
                    onChange={(e) => changeGraph((g) => ({ ...g, source: Number(e.target.value) }))}
                  >
                    {graph.nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label ?? `N${n.id}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs text-ink-300">
                  <input
                    type="checkbox"
                    checked={graph.directed ?? false}
                    onChange={(e) => changeGraph((g) => ({ ...g, directed: e.target.checked }))}
                  />
                  directed
                </label>
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="text-xs text-ink-300">
                  from
                  <select className="input w-20 py-1" value={edgeDraft.from} onChange={(e) => setEdgeDraft({ ...edgeDraft, from: e.target.value })}>
                    {graph.nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label ?? `N${n.id}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-ink-300">
                  to
                  <select className="input w-20 py-1" value={edgeDraft.to} onChange={(e) => setEdgeDraft({ ...edgeDraft, to: e.target.value })}>
                    {graph.nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label ?? `N${n.id}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-ink-300">
                  weight
                  <input className="input w-16 py-1" value={edgeDraft.weight} onChange={(e) => setEdgeDraft({ ...edgeDraft, weight: e.target.value })} />
                </label>
                <button
                  className="btn focus-ring"
                  onClick={() =>
                    changeGraph((g) => {
                      const from = Number(edgeDraft.from);
                      const to = Number(edgeDraft.to);
                      if (from === to || g.nodes.every((n) => n.id !== from) || g.nodes.every((n) => n.id !== to)) return g;
                      return { ...g, edges: [...g.edges, { from, to, weight: Number(edgeDraft.weight) || 1 }] };
                    })
                  }
                >
                  + Edge
                </button>
              </div>
              <p className="font-mono text-[11px] text-ink-400">
                nodes: {graph.nodes.map((n) => n.label ?? `N${n.id}`).join(", ")} · edges: {graph.edges.map((e) => `${e.from}-${e.to}${e.weight ? `:${e.weight}` : ""}`).join(" ")}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button className="btn-primary focus-ring" onClick={applyInput}>
              Apply input & run
            </button>
            <button className="btn focus-ring" onClick={randomInput}>
              🎲 Random input
            </button>
            <button className="btn focus-ring" onClick={clearInput}>
              Clear
            </button>
          </div>
        </div>
      )}

      {!compact && active.pseudocode && (
        <div className="card-tight">
          <p className="label">Pseudocode (highlighted line = current step)</p>
          <ol className="mt-2 space-y-0.5 font-mono text-[12px]">
            {active.pseudocode.map((line, i) => (
              <li
                key={i}
                className={`rounded px-2 py-0.5 ${current?.line === i ? "bg-cyan/15 text-cyan" : "text-ink-300"}`}
              >
                <span className="mr-2 text-ink-400">{i + 1}</span>
                {line}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
