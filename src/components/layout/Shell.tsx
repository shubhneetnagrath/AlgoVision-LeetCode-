"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { MODULES, searchCurriculum } from "@/data/curriculum";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "◎" },
  { href: "/roadmap", label: "DSA Roadmap", icon: "◈" },
  { href: "/visualizer", label: "Visualizer", icon: "▶" },
  { href: "/complexity", label: "Complexity Analyzer", icon: "📈" },
  { href: "/playground", label: "Code Playground", icon: "⌘" },
  { href: "/practice", label: "Practice", icon: "✎" },
  { href: "/leetcode", label: "LeetCode", icon: "⚖" },
  { href: "/quiz", label: "Quiz", icon: "?" },
  { href: "/progress", label: "My Progress", icon: "✓" },
  { href: "/tests", label: "Self-Tests", icon: "✔" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchCurriculum(query), [query]);

  const activeModule = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts[0] === "learn" ? parts[1] : undefined;
  }, [pathname]);

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-navy-950/90 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            aria-label={open ? "Hide topics sidebar" : "Show topics sidebar"}
            className="btn md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            ☰
          </button>
          <Link href="/" className="flex items-center gap-2 focus-ring rounded-lg">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan to-accent-violet font-mono text-sm font-bold text-navy-950">
              AV
            </span>
            <span className="hidden text-base font-semibold tracking-tight sm:inline">
              Algo<span className="text-cyan">Vision</span>
            </span>
          </Link>
          <nav className="ml-2 hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`focus-ring rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                  pathname.startsWith(n.href) ? "bg-white/8 text-ink-100" : "text-ink-300 hover:bg-white/5 hover:text-ink-100"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="relative ml-auto w-full max-w-xs">
            <input
              aria-label="Search topics and algorithms"
              className="input pl-8"
              placeholder="Search topics, algorithms…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
                if (e.key === "Enter" && results[0]) {
                  window.location.assign(results[0].href);
                  setQuery("");
                }
              }}
            />
            <span aria-hidden className="absolute left-2.5 top-2 text-ink-400">
              ⌕
            </span>
            {query && (
              <ul className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-auto rounded-xl border border-white/10 bg-navy-800 p-1 shadow-2xl">
                {results.length === 0 && <li className="px-3 py-2 text-sm text-ink-400">No matches.</li>}
                {results.map((r) => (
                  <li key={`${r.type}-${r.href}-${r.title}`}>
                    <Link
                      href={r.href}
                      onClick={() => setQuery("")}
                      className="block rounded-lg px-3 py-2 hover:bg-white/5"
                    >
                      <p className="text-sm font-medium text-ink-100">{r.title}</p>
                      <p className="text-[11px] text-ink-400">{r.subtitle}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] ${
                pathname.startsWith(n.href) ? "bg-white/8 text-ink-100" : "text-ink-300"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="flex">
        <aside
          className={`${
            open ? "block" : "hidden"
          } fixed inset-x-0 top-[104px] bottom-0 z-30 overflow-auto border-r border-white/8 bg-navy-900 p-3 md:sticky md:top-[57px] md:mt-0 md:block md:h-[calc(100vh-57px)] md:w-64 md:shrink-0`}
        >
          <p className="label px-2 pb-1">DSA Modules</p>
          <ul className="space-y-1">
            {MODULES.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/learn/${m.slug}`}
                  className={`focus-ring flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition ${
                    activeModule === m.slug ? "bg-gradient-to-r from-cyan/15 to-transparent text-ink-100" : "text-ink-300 hover:bg-white/5 hover:text-ink-100"
                  }`}
                >
                  <span aria-hidden className="w-5 text-center text-cyan/80">
                    {m.icon}
                  </span>
                  <span className="flex-1 truncate">{m.title}</span>
                  <span className="chip">{m.topics.length}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-white/8 bg-navy-800/60 p-3">
            <p className="label">Quick links</p>
            <ul className="mt-1 space-y-1 text-[12px] text-ink-300">
              <li>
                <Link className="hover:text-cyan" href="/visualizer?algo=sort-quick">
                  Quick sort animation
                </Link>
              </li>
              <li>
                <Link className="hover:text-cyan" href="/visualizer?algo=graph-dijkstra">
                  Dijkstra on a graph
                </Link>
              </li>
              <li>
                <Link className="hover:text-cyan" href="/visualizer?algo=back-nqueens">
                  N-Queens backtracking
                </Link>
              </li>
              <li>
                <Link className="hover:text-cyan" href="/leetcode">
                  LeetCode judge
                </Link>
              </li>
              <li>
                <Link className="hover:text-cyan" href="/tests">
                  Algorithm self-tests
                </Link>
              </li>
            </ul>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
      <footer className="border-t border-white/8 px-6 py-6 text-center text-xs text-ink-400">
        AlgoVision · a complete DSA learning &amp; visualization platform · built with Next.js, TypeScript and SVG
      </footer>
    </div>
  );
}
