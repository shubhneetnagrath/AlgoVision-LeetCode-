"use client";

import type { VizState } from "@/lib/viz/types";

const ROLE_CLASS: Record<string, string> = {
  compare: "border-cyan/70 bg-cyan/20 text-cyan",
  swap: "border-amber-400/70 bg-amber-400/25 text-amber-200",
  sorted: "border-emerald-400/70 bg-emerald-400/25 text-emerald-200",
  range: "border-blue-400/50 bg-blue-400/15 text-blue-100",
  pivot: "border-violet-400/80 bg-violet-400/25 text-violet-100",
  delete: "border-rose-500/70 bg-rose-500/25 text-rose-200",
  insert: "border-emerald-400/80 bg-emerald-400/25 text-emerald-100",
  visit: "border-cyan/60 bg-cyan/15 text-ink-100",
};

const roleClass = (roles: string[] | undefined) => (roles && roles.length && ROLE_CLASS[roles[0]]) || "border-white/10 bg-navy-700/70 text-ink-200";

function ArrayView({ state }: { state: VizState }) {
  const arr = state.array;
  if (!arr) return null;
  const max = Math.max(...arr.values.map((v) => Math.abs(v)), 1);
  const hasLabels = Boolean(arr.labels?.length);
  return (
    <div className="space-y-2 overflow-x-auto pb-1">
      <div className="flex min-w-max items-end gap-1.5" role="img" aria-label="Array visualisation">
        {arr.values.map((v, i) => {
          const height = Math.max(14, Math.round((Math.abs(v) / max) * 120));
          return (
            <div key={i} className="flex w-11 flex-col items-center gap-1">
              <span className="font-mono text-[11px] text-ink-300">{v}</span>
              <div
                className={`w-full rounded-t-md border transition-all duration-300 ${roleClass(arr.roles?.[i])}`}
                style={{ height }}
                aria-hidden
              />
              <span className="font-mono text-[10px] text-ink-400">{hasLabels ? arr.labels?.[i] : i}</span>
            </div>
          );
        })}
        {arr.values.length === 0 && <p className="text-sm text-ink-400">empty</p>}
      </div>
      {state.pointers && state.pointers.length > 0 && (
        <div className="flex min-w-max gap-1.5" aria-label="Pointers">
          {arr.values.map((_, i) => {
            const here = state.pointers?.filter((p) => p.index === i) ?? [];
            return (
              <div key={i} className="flex w-11 flex-col items-center gap-0.5">
                {here.map((p) => (
                  <span key={p.name} className="rounded bg-violet-400/20 px-1 font-mono text-[10px] text-violet-200">
                    {p.name}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ListView({ state }: { state: VizState }) {
  const list = state.list;
  if (!list) return null;
  const order: number[] = [];
  let cur = list.head;
  const guard = new Set<number>();
  while (cur !== null && !guard.has(cur) && order.length < 40) {
    guard.add(cur);
    order.push(cur);
    cur = list.nodes[cur].next;
  }
  return (
    <div className="space-y-3 overflow-x-auto pb-2">
      <p className="font-mono text-[11px] text-ink-400">
        head → {list.head === null ? "null" : `node ${list.head}`} · {list.variant} list
      </p>
      <div className="flex min-w-max items-center gap-1">
        {order.map((idx, i) => {
          const n = list.nodes[idx];
          return (
            <div key={idx} className="flex items-center gap-1">
              <div
                className={`min-w-[92px] rounded-xl border px-3 py-2 text-center transition ${
                  n.active ? "border-cyan/70 bg-cyan/15" : "border-white/10 bg-navy-700/70"
                }`}
              >
                <p className="font-mono text-sm text-ink-100">{n.value}</p>
                <p className="font-mono text-[9px] text-ink-400">
                  idx {idx} · next {n.next === null ? "∅" : n.next}
                  {list.variant === "doubly" ? ` · prev ${n.prev === null ? "∅" : n.prev}` : ""}
                </p>
              </div>
              <span aria-hidden className="text-cyan/80">
                {i === order.length - 1 && list.variant === "circular" ? "↺" : "→"}
              </span>
            </div>
          );
        })}
        {list.variant !== "circular" && <span className="font-mono text-xs text-ink-400">null</span>}
      </div>
    </div>
  );
}

function StackView({ state }: { state: VizState }) {
  const stack = state.stack;
  if (!stack) return null;
  return (
    <div className="flex flex-col items-center gap-1 py-2">
      <span className="font-mono text-[10px] uppercase tracking-widest text-cyan/80">top</span>
      <div className="flex flex-col-reverse gap-1">
        {stack.values.map((v, i) => (
          <div
            key={i}
            className={`min-w-[180px] rounded-lg border px-4 py-2 text-center font-mono text-sm transition ${
              i === stack.values.length - 1 ? "border-cyan/70 bg-cyan/15 text-ink-100" : "border-white/10 bg-navy-700/70 text-ink-200"
            }`}
          >
            {v.label ? `${v.label}: ${v.value}` : v.value}
          </div>
        ))}
      </div>
      {stack.values.length === 0 && <p className="text-sm text-ink-400">stack is empty</p>}
      <span className="font-mono text-[10px] uppercase tracking-widest text-ink-400">bottom</span>
    </div>
  );
}

function QueueView({ state }: { state: VizState }) {
  const q = state.queue;
  if (!q) return null;
  const cap = q.capacity ?? q.values.length;
  return (
    <div className="space-y-2 overflow-x-auto py-1">
      <p className="font-mono text-[11px] text-ink-400">
        {q.variant} queue · front = {q.front ?? 0} · count = {q.values.filter((v) => v.value !== "·").length}/{cap}
      </p>
      <div className="flex min-w-max items-end gap-1">
        {q.values.map((v, i) => (
          <div key={i} className="flex w-16 flex-col items-center gap-1">
            <div
              className={`h-12 w-full rounded-md border font-mono text-sm leading-[3rem] text-center transition ${
                v.value === "·" ? "border-dashed border-white/10 bg-transparent text-ink-400" : i === (q.front ?? 0) ? "border-cyan/70 bg-cyan/15 text-ink-100" : "border-white/10 bg-navy-700/70 text-ink-200"
              }`}
            >
              {v.value}
            </div>
            <span className="font-mono text-[9px] text-ink-400">{i}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HashView({ state }: { state: VizState }) {
  const hash = state.hash;
  if (!hash) return null;
  return (
    <div className="space-y-2">
      <p className="font-mono text-[11px] text-ink-400">
        mode: {hash.mode} · table size {hash.tableSize} · probe index {hash.probe}
      </p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {hash.buckets.map((b) => (
          <div key={b.index} className="flex items-center gap-2">
            <span className={`w-14 shrink-0 rounded-md border px-2 py-1 text-center font-mono text-[11px] ${b.index === hash.probe ? "border-cyan/70 bg-cyan/15 text-cyan" : "border-white/10 bg-navy-700/70 text-ink-300"}`}>
              {b.index}
            </span>
            <div className="flex min-h-9 flex-1 flex-wrap items-center gap-1 rounded-md border border-white/8 bg-navy-900/60 px-2 py-1">
              {b.slots.length === 0 && <span className="font-mono text-[11px] text-ink-400">empty</span>}
              {b.slots.map((s, i) => (
                <span
                  key={`${s.key}-${i}`}
                  className={`rounded border px-1.5 py-0.5 font-mono text-[11px] ${
                    s.deleted ? "border-rose-500/60 bg-rose-500/15 text-rose-200 line-through" : s.active ? "border-cyan/70 bg-cyan/15 text-cyan" : "border-white/10 bg-navy-700/70 text-ink-200"
                  }`}
                >
                  {s.key}:{s.value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const NODE_R = 18;

function TreeView({ state }: { state: VizState }) {
  const tree = state.tree;
  if (!tree) return null;
  const W = 640;
  const H = 60 + Math.max(1, ...tree.nodes.map((n) => n.y)) * 70;
  const xs = (x: number) => 30 + x * (W - 60);
  const ys = (y: number) => 34 + y * 70;
  const nodeRole: Record<string, string> = {
    active: "fill-cyan/20 stroke-cyan",
    visited: "fill-emerald-400/20 stroke-emerald-400",
    found: "fill-emerald-400/30 stroke-emerald-400",
    new: "fill-violet-400/25 stroke-violet-400",
    delete: "fill-rose-500/25 stroke-rose-500",
    parent: "fill-blue-400/20 stroke-blue-400",
  };
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[520px]" role="img" aria-label="Tree visualisation">
        {tree.edges.map((e, i) => (
          <line
            key={i}
            x1={xs(tree.nodes.find((n) => n.id === e.from)?.x ?? 0)}
            y1={ys(tree.nodes.find((n) => n.id === e.from)?.y ?? 0)}
            x2={xs(tree.nodes.find((n) => n.id === e.to)?.x ?? 0)}
            y2={ys(tree.nodes.find((n) => n.id === e.to)?.y ?? 0)}
            stroke={e.role === "active" || e.role === "visited" ? "#22d3ee" : "#2a3550"}
            strokeWidth={e.role ? 2 : 1.2}
          />
        ))}
        {tree.nodes.map((n) => (
          <g key={n.id}>
            <circle
              cx={xs(n.x)}
              cy={ys(n.y)}
              r={NODE_R}
              className={`${nodeRole[n.role ?? ""] ?? "fill-navy-700 stroke-white/15"}`}
              strokeWidth={2}
            />
            <text x={xs(n.x)} y={ys(n.y) + 4} textAnchor="middle" className="fill-ink-100 font-mono text-[11px]">
              {n.value}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function GraphView({ state }: { state: VizState }) {
  const g = state.graph;
  if (!g) return null;
  const W = 480;
  const H = 380;
  const n = Math.max(1, g.nodes.length);
  const pos = (i: number) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: W / 2 + 160 * Math.cos(angle), y: H / 2 + 145 * Math.sin(angle) };
  };
  const nodeRole: Record<string, string> = {
    source: "fill-violet-400/30 stroke-violet-400",
    active: "fill-cyan/25 stroke-cyan",
    visited: "fill-emerald-400/25 stroke-emerald-400",
    frontier: "fill-blue-400/25 stroke-blue-400",
    cycle: "fill-rose-500/30 stroke-rose-500",
  };
  const edgeRole: Record<string, string> = {
    active: "#22d3ee",
    mst: "#34d399",
    rejected: "#f43f5e",
    cycle: "#f43f5e",
  };
  const idx = (id: number) => g.nodes.findIndex((x) => x.id === id);
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[420px]" role="img" aria-label="Graph visualisation">
        {g.edges.map((e, i) => {
          const a = pos(idx(e.from));
          const b = pos(idx(e.to));
          return (
            <g key={i}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={edgeRole[e.role ?? ""] ?? "#2a3550"}
                strokeWidth={e.role ? 2.5 : 1.4}
                markerEnd={g.directed ? "url(#arrow)" : undefined}
              />
              {g.weighted && (
                <text x={(a.x + b.x) / 2 + 6} y={(a.y + b.y) / 2 - 6} className="fill-ink-300 font-mono text-[10px]">
                  {e.weight}
                </text>
              )}
            </g>
          );
        })}
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#74809f" />
          </marker>
        </defs>
        {g.nodes.map((node, i) => {
          const p = pos(i);
          return (
            <g key={node.id}>
              <circle cx={p.x} cy={p.y} r={20} className={`${nodeRole[node.role ?? ""] ?? "fill-navy-700 stroke-white/20"}`} strokeWidth={2} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-ink-100 font-mono text-[11px]">
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TableView({ state }: { state: VizState }) {
  const t = state.table;
  if (!t) return null;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-max border-collapse text-center font-mono text-[11px]">
        <thead>
          <tr>
            {t.rowLabels && <th className="border border-white/8 bg-navy-900/80 px-2 py-1 text-ink-400" />}
            {t.header.map((h, i) => (
              <th key={i} className="border border-white/8 bg-navy-900/80 px-2 py-1 text-ink-400">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r, ri) => (
            <tr key={ri} className={r.role === "active" ? "bg-cyan/10" : r.role === "partial" ? "bg-amber-400/10" : ""}>
              {t.rowLabels && <td className="border border-white/8 bg-navy-900/60 px-2 py-1 text-ink-400">{t.rowLabels[ri]}</td>}
              {r.cells.map((c, ci) => (
                <td key={ci} className="border border-white/8 bg-navy-800/60 px-2 py-1 text-ink-200">
                  {String(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CallStackView({ state }: { state: VizState }) {
  if (!state.callStack?.length) return null;
  return (
    <div className="space-y-1">
      <p className="label">Call stack</p>
      <div className="flex flex-col gap-1">
        {state.callStack.map((c, i) => (
          <div
            key={i}
            className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] ${
              c.active ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 bg-navy-700/60 text-ink-300"
            }`}
          >
            {c.label}
            {c.detail ? ` — ${c.detail}` : ""}
          </div>
        ))}
      </div>
      <p className="font-mono text-[10px] text-ink-400">stack grows downward · {state.callStack.length} frame(s)</p>
    </div>
  );
}

export function VizRenderer({ state }: { state: VizState }) {
  return (
    <div className="space-y-5">
      {state.array && <ArrayView state={state} />}
      {state.list && <ListView state={state} />}
      {state.stack && <StackView state={state} />}
      {state.queue && <QueueView state={state} />}
      {state.hash && <HashView state={state} />}
      {state.tree && <TreeView state={state} />}
      {state.graph && <GraphView state={state} />}
      {state.table && <TableView state={state} />}
      {state.callStack && state.callStack.length > 0 && <CallStackView state={state} />}
      {state.output && state.output.length > 0 && (
        <div>
          <p className="label">Output</p>
          <div className="flex flex-wrap gap-1.5">
            {state.output.map((o, i) => (
              <span key={i} className="rounded border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 font-mono text-[11px] text-emerald-200">
                {String(o)}
              </span>
            ))}
          </div>
        </div>
      )}
      {state.meta && Object.keys(state.meta).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(state.meta).map(([k, v]) => (
            <span key={k} className="chip">
              <span className="text-ink-400">{k}</span> <span className="text-ink-100">{String(v)}</span>
            </span>
          ))}
        </div>
      )}
      {state.result && <p className="rounded-lg border border-white/10 bg-navy-900/60 px-3 py-2 font-mono text-xs text-emerald-200">{state.result}</p>}
    </div>
  );
}
