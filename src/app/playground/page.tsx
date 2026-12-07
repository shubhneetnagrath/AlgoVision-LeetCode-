"use client";

import { useMemo, useState } from "react";
import { ALGORITHMS, ALGORITHM_LIST } from "@/lib/algorithms";
import { CODE_SAMPLES, codeByKey } from "@/data/code";
import { SORT_TRACES } from "@/lib/algorithms/sorting";

const LANGS: { id: "java" | "cpp" | "c" | "python"; label: string }[] = [
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "python", label: "Python" },
];

export default function PlaygroundPage() {
  const runnable = useMemo(() => ALGORITHM_LIST.filter((a) => a.run), []);
  const [algoId, setAlgoId] = useState(runnable[0]?.id ?? "sort-bubble");
  const algo = ALGORITHMS[algoId];
  const [lang, setLang] = useState<"java" | "cpp" | "c" | "python">("java");
  const [valuesText, setValuesText] = useState((algo?.defaultInput.values ?? [38, 17, 4, 92, 11]).join(", "));
  const [textValue, setTextValue] = useState<string>(algo?.defaultInput.text ?? "");
  const [targetText, setTargetText] = useState(String(algo?.defaultInput.target ?? ""));
  const [capacityText, setCapacityText] = useState(String(algo?.defaultInput.capacity ?? ""));
  const [nText, setNText] = useState(String(algo?.defaultInput.n ?? ""));
  const [result, setResult] = useState<{ output: string; detail?: string } | null>(null);
  const [compare, setCompare] = useState<{ name: string; comparisons: number; writes: number; sorted: string }[] | null>(null);

  const code = codeByKey(algoId);
  const changeAlgo = (id: string) => {
    const next = ALGORITHMS[id];
    setAlgoId(id);
    setValuesText((next?.defaultInput.values ?? [38, 17, 4, 92, 11]).join(", "));
    setTextValue(next?.defaultInput.text ?? "");
    setTargetText(String(next?.defaultInput.target ?? ""));
    setCapacityText(String(next?.defaultInput.capacity ?? ""));
    setNText(String(next?.defaultInput.n ?? ""));
    setResult(null);
    setCompare(null);
  };

  const buildInput = () => ({
    values: valuesText
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number)
      .filter((v) => Number.isFinite(v)),
    text: textValue,
    target: targetText === "" ? undefined : Number(targetText),
    capacity: capacityText === "" ? undefined : Number(capacityText),
    n: nText === "" ? undefined : Number(nText),
  });

  const run = () => {
    if (!algo?.run) return;
    try {
      setResult(algo.run(buildInput()));
    } catch (err) {
      setResult({ output: `error: ${(err as Error).message}` });
    }
  };

  const runComparison = () => {
    const values = buildInput().values;
    if (!values.length) {
      setCompare([]);
      return;
    }
    setCompare(
      Object.entries(SORT_TRACES).map(([name, fn]) => {
        const t = fn(values);
        return { name, comparisons: t.comparisons, writes: t.swaps, sorted: `[${t.sorted.join(", ")}]` };
      }),
    );
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="label">Code playground</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Read it, run it, compare it</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-300">
          Every algorithm below has a real implementation inside AlgoVision. Pressing <strong>Run</strong> executes that TypeScript implementation in your browser with your
          input — the output is genuine. Java, C, C++ and Python listings are reference source; they are shown, not executed, so nothing here fakes a compiler.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <aside className="card-tight">
          <label className="label" htmlFor="runnable">
            Executable algorithms ({runnable.length})
          </label>
          <select id="runnable" className="input mt-1" value={algoId} onChange={(e) => changeAlgo(e.target.value)}>
            {runnable.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
          <p className="mt-3 label">Input</p>
          <div className="mt-1 space-y-2">
            <input className="input" value={valuesText} onChange={(e) => setValuesText(e.target.value)} aria-label="Numbers" placeholder="38, 17, 4, 92, 11" />
            {(algo?.defaultInput.text !== undefined || textValue !== "") && (
              <input className="input" value={textValue} onChange={(e) => setTextValue(e.target.value)} aria-label="Text" placeholder="text" />
            )}
            <div className="grid grid-cols-3 gap-2">
              <input className="input" value={targetText} onChange={(e) => setTargetText(e.target.value)} aria-label="Target" placeholder="target" />
              <input className="input" value={nText} onChange={(e) => setNText(e.target.value)} aria-label="n" placeholder="n" />
              <input className="input" value={capacityText} onChange={(e) => setCapacityText(e.target.value)} aria-label="capacity" placeholder="cap" />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary focus-ring" onClick={run}>
              ▶ Run
            </button>
            <button
              className="btn focus-ring"
              onClick={() => {
                setValuesText(Array.from({ length: 7 }, () => 1 + Math.floor(Math.random() * 50)).join(", "));
                setResult(null);
              }}
            >
              🎲 Random
            </button>
          </div>
          {result && (
            <div className="mt-3 rounded-lg border border-emerald-400/40 bg-emerald-400/10 p-3">
              <p className="label text-emerald-300">Executed output</p>
              <p className="mt-1 font-mono text-[12px] text-emerald-100">{result.output}</p>
              {result.detail && <p className="mt-1 text-[11px] text-emerald-200/80">{result.detail}</p>}
            </div>
          )}
        </aside>

        <div className="space-y-4">
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="section-title">{algo?.title} — source</h2>
              <div className="flex gap-1">
                {LANGS.map((l) => (
                  <button key={l.id} className={`btn focus-ring ${lang === l.id ? "border-cyan/60 bg-cyan/10 text-cyan" : ""}`} onClick={() => setLang(l.id)}>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            {code ? (
              <pre className="code-block mt-3">
                <code>{lang === "java" ? code.java : lang === "cpp" ? code.cpp : lang === "c" ? code.c : code.python}</code>
              </pre>
            ) : (
              <p className="mt-3 text-sm text-ink-400">
                No bundled {lang === "java" ? "Java" : lang === "cpp" ? "C++" : lang === "c" ? "C" : "Python"} listing for this algorithm. {algo?.pseudocode ? "Pseudocode is available in the visualizer." : ""}
              </p>
            )}
            {algo?.pseudocode && (
              <details className="mt-3">
                <summary className="cursor-pointer text-[13px] text-ink-300">Show pseudocode</summary>
                <ol className="mt-2 space-y-0.5 font-mono text-[12px] text-ink-300">
                  {algo.pseudocode.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ol>
              </details>
            )}
          </div>

          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="section-title">Compare approaches</h2>
              <button className="btn focus-ring" onClick={runComparison}>
                Run all sorts on this input
              </button>
            </div>
            {compare ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="text-ink-400">
                      <th className="px-2 py-1 font-medium">sort</th>
                      <th className="px-2 py-1 font-medium text-right">comparisons</th>
                      <th className="px-2 py-1 font-medium text-right">writes</th>
                      <th className="px-2 py-1 font-medium">result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map((c) => (
                      <tr key={c.name} className="border-t border-white/8">
                        <td className="px-2 py-1.5 text-ink-100">{c.name}</td>
                        <td className="px-2 py-1.5 text-right font-mono text-cyan">{c.comparisons}</td>
                        <td className="px-2 py-1.5 text-right font-mono text-amber-200">{c.writes}</td>
                        <td className="px-2 py-1.5 font-mono text-[11px] text-ink-300">{c.sorted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-[11px] text-ink-400">All five rows are produced by the same input array — proof that the algorithms are correct and that their costs differ.</p>
              </div>
            ) : (
              <p className="mt-2 text-[13px] text-ink-300">Compare bubble, insertion, selection, merge and quick sort on the same numbers to see how the operation counts differ.</p>
            )}
          </div>

          <div className="card-tight">
            <p className="label">Code library coverage</p>
            <p className="mt-2 text-[13px] text-ink-200">
              {CODE_SAMPLES.length} algorithms ship Java, C, C++ and Python reference implementations: {CODE_SAMPLES.map((c) => c.title).join(", ")}.
            </p>
            <p className="mt-2 text-[11px] text-ink-400">
              Execution is browser-side TypeScript. We never print fabricated compiler output — if a language is not executed, it is labelled as reference source only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
