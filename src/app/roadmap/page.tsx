import Link from "next/link";
import { LEARNING_PATH, MODULES, moduleBySlug } from "@/data/curriculum";
import { algorithmsByCategory } from "@/lib/algorithms";

const LEVEL_TONE: Record<string, string> = {
  beginner: "border-emerald-400/50 text-emerald-200",
  intermediate: "border-amber-400/50 text-amber-200",
  advanced: "border-rose-500/50 text-rose-200",
};

export default function RoadmapPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="label">Complete DSA roadmap</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">From zero to interview ready</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-300">Follow the phases in order — each phase assumes the previous one. Every topic links to a full learning page with animation, pseudocode, code, practice and a quiz.</p>
      </header>

      {LEARNING_PATH.map((phase) => (
        <section key={phase.phase} className="card">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan/25 to-accent-violet/25 font-mono text-xs text-cyan">{phase.phase}</span>
            <h2 className="text-lg font-semibold">{phase.title}</h2>
          </div>
          <p className="mt-1 text-[13px] text-ink-300">{phase.description}</p>
          <div className="mt-4 space-y-4">
            {phase.modules.map((slug) => {
              const m = moduleBySlug(slug);
              if (!m) return null;
              return (
                <div key={slug} className="rounded-xl border border-white/8 bg-navy-900/50 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span aria-hidden className="text-cyan">
                      {m.icon}
                    </span>
                    <Link href={`/learn/${m.slug}`} className="text-base font-semibold hover:text-cyan">
                      {m.title}
                    </Link>
                    <span className="chip">{m.topics.length} topics</span>
                  </div>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {m.topics.map((t) => (
                      <li key={t.slug}>
                        <Link href={`/learn/${m.slug}/${t.slug}`} className="flex items-start gap-2 rounded-lg border border-white/8 bg-navy-800/60 px-3 py-2 text-[13px] transition hover:border-cyan/40">
                          <span className={`chip shrink-0 ${LEVEL_TONE[t.level]}`}>{t.level}</span>
                          <span>
                            <span className="block font-medium text-ink-100">{t.title}</span>
                            <span className="block text-[11px] text-ink-400">{t.summary}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {algorithmsByCategory(m.slug).length > 0 && (
                    <p className="mt-3 text-[11px] text-ink-400">
                      Animated algorithms: {algorithmsByCategory(m.slug).map((a) => a.title).join(" · ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="card">
        <h2 className="section-title">Suggested weekly cadence</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] text-ink-200">
          <li>Weeks 1–2: complexity, notation, recursion basics (Phase 1).</li>
          <li>Weeks 3–5: arrays, strings, two pointers, sliding window, prefix sums.</li>
          <li>Weeks 6–8: linked lists, stacks, queues and hashing.</li>
          <li>Weeks 9–11: trees, BST operations, traversals, AVL, heaps and tries.</li>
          <li>Weeks 12–14: graph representations, BFS/DFS, shortest paths, MST.</li>
          <li>Weeks 15–17: searching and sorting families with proofs and trade-offs.</li>
          <li>Weeks 18–21: recursion trees, backtracking, greedy and DP patterns.</li>
          <li>Week 22+: pattern drills and mixed quizzes for interview revision.</li>
        </ol>
        <p className="mt-3 text-[12px] text-ink-400">Total: {MODULES.reduce((s, m) => s + m.topics.length, 0)} topics across {MODULES.length} modules.</p>
      </section>
    </div>
  );
}
