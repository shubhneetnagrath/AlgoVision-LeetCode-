"use client";

import { useState } from "react";
import { SORT_TRACES } from "@/lib/algorithms/sorting";

const CLASSES: { name: string; fn: (n: number) => number; colour: string }[] = [
  { name: "O(1)", fn: () => 1, colour: "#34d399" },
  { name: "O(log n)", fn: (n) => Math.max(1, Math.log2(Math.max(2, n))), colour: "#22d3ee" },
  { name: "O(n)", fn: (n) => n, colour: "#3b82f6" },
  { name: "O(n log n)", fn: (n) => n * Math.max(1, Math.log2(Math.max(2, n))), colour: "#a855f7" },
  { name: "O(n²)", fn: (n) => n * n, colour: "#f59e0b" },
  { name: "O(2ⁿ)", fn: (n) => (n > 30 ? Number.NaN : Math.pow(2, n)), colour: "#f43f5e" },
];

export function ComplexityChart() {
  const [n, setN] = useState(32);
  const [size, setSize] = useState(20);
  const [seed, setSeed] = useState(20);
  const measured = useState(() => {
    const values = Array.from({ length: seed }, () => 1 + Math.floor(Math.random() * 100));
    return Object.entries(SORT_TRACES).map(([name, fn]) => {
      const t = fn(values);
      return { name, comparisons: t.comparisons, writes: t.swaps, sorted: t.sorted };
    });
  })[0];
  void size; void setSize;

  const maxN = 64;
  const W = 520;
  const H = 260;
  const maxValue = Math.pow(maxN, 2);
  const x = (v: number) => 40 + (v / maxN) * (W - 60);
  const y = (v: number) => H - 30 - (Math.log10(Math.max(1, v)) / Math.log10(maxValue)) * (H - 50);

  const values = CLASSES.map((c) => ({ ...c, value: c.fn(n) }));

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="card">
        <div className="flex items-baseline justify-between">
          <h3 className="section-title">Growth of common complexity classes</h3>
          <span className="chip">log scale</span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px]" role="img" aria-label="Complexity growth curves">
            <line x1={40} y1={H - 30} x2={W - 10} y2={H - 30} stroke="#2a3550" />
            <line x1={40} y1={10} x2={40} y2={H - 30} stroke="#2a3550" />
            {[0, 16, 32, 48, 64].map((tick) => (
              <text key={tick} x={x(tick)} y={H - 12} textAnchor="middle" className="fill-ink-400 font-mono text-[10px]">
                {tick}
              </text>
            ))}
            {CLASSES.map((c) => {
              const pts: string[] = [];
              for (let i = 1; i <= maxN; i++) {
                const v = c.fn(i);
                if (!Number.isFinite(v)) continue;
                pts.push(`${x(i)},${y(v)}`);
              }
              return <polyline key={c.name} points={pts.join(" ")} fill="none" stroke={c.colour} strokeWidth={2} />;
            })}
            {values.map((c, i) => (
              <circle key={c.name} cx={x(n)} cy={Number.isFinite(c.value) ? y(c.value) : 10} r={5} fill={c.colour} stroke="#05070f" />
            ))}
            <text x={W - 20} y={20} textAnchor="end" className="fill-ink-400 font-mono text-[10px]">
              n = {n}
            </text>
          </svg>
        </div>
        <label className="mt-3 block text-xs text-ink-300">
          n = {n}
          <input type="range" min={1} max={64} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-cyan" />
        </label>
      </div>

      <div className="space-y-4">
        <div className="card-tight">
          <p className="label">Operations at n = {n}</p>
          <table className="mt-2 w-full text-left font-mono text-[12px]">
            <tbody>
              {values.map((c) => (
                <tr key={c.name}>
                  <td className="py-0.5" style={{ color: c.colour }}>
                    {c.name}
                  </td>
                  <td className="py-0.5 text-right text-ink-200">
                    {Number.isFinite(c.value) ? c.value.toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-ink-400">
            O(2ⁿ) is capped at n = 30 — beyond that the numbers stop fitting in a double. Notice O(log n) barely moves while O(n²) explodes.
          </p>
        </div>

        <div className="card-tight">
          <div className="flex items-center justify-between">
            <p className="label">Measured: real operation counts</p>
            <span className="chip">random input, 20 elements</span>
          </div>
          <table className="mt-2 w-full text-left font-mono text-[12px]">
            <thead>
              <tr className="text-ink-400">
                <th className="font-normal">sort</th>
                <th className="font-normal text-right">comparisons</th>
                <th className="font-normal text-right">writes</th>
              </tr>
            </thead>
            <tbody>
              {measured.map((m) => (
                <tr key={m.name}>
                  <td className="py-0.5 text-ink-200">{m.name}</td>
                  <td className="py-0.5 text-right text-cyan">{m.comparisons}</td>
                  <td className="py-0.5 text-right text-amber-200">{m.writes}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-ink-400">
            These are actual counters from AlgoVision&apos;s in-browser implementations running on random input — not estimates.
          </p>
        </div>
      </div>
    </div>
  );
}
