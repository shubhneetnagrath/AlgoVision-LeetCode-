import Link from "next/link";
import { MODULES, totalPractice, totalQuizzes, totalTopics } from "@/data/curriculum";
import { ALGORITHM_LIST } from "@/lib/algorithms";
import { LC_PROBLEMS } from "@/data/leetcode";

const FEATURES = [
  { icon: "▶", title: "Step-by-step engine", body: "Play, pause, scrub, step forward and backward through every intermediate state of 80+ algorithms." },
  { icon: "☕", title: "Java-first code samples", body: "Every topic and algorithm ships a Java reference (plus C, C++ and Python), and the playground executes the real implementations with your own input." },
  { icon: "📈", title: "Complexity intuition", body: "Interactive growth curves and measured operation counts, not just Big-O hand-waving." },
  { icon: "✎", title: "Practice & quizzes", body: "Hints, test cases, walkthroughs and concept quizzes for every single topic." },
  { icon: "✓", title: "Progress tracking", body: "Completed topics, attempted problems, quiz scores and LeetCode verdicts persist locally and to PostgreSQL." },
  { icon: "⚖", title: "In-browser LeetCode judge", body: "30 curated problems with hidden test cases, a per-case time limit, and real Accepted / Wrong Answer / Runtime Error / TLE verdicts — solvable without leaving the site." },
  { icon: "🕸", title: "Graph editor", body: "Build your own graph: add nodes, connect weighted edges, pick a source, then run BFS, Dijkstra, Prim and more." },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 px-6 py-12 md:px-12 md:py-16">
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-violet/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-cyan/15 blur-3xl" />
        <p className="chip">Complete DSA curriculum · first-year BTech to interview ready</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
          See every algorithm <span className="bg-gradient-to-r from-cyan to-accent-violet bg-clip-text text-transparent">before you code it</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-ink-200">
          AlgoVision turns the entire data structures &amp; algorithms syllabus into interactive animations. Understand the concept, run the operations, watch pointers move,
          read the pseudocode line by line, then prove it to yourself with practice and quizzes.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link className="btn-primary focus-ring px-5 py-2.5" href="/dashboard">
            Open the dashboard
          </Link>
          <Link className="btn focus-ring px-5 py-2.5" href="/visualizer">
            Launch the visualizer
          </Link>
          <Link className="btn-ghost focus-ring px-5 py-2.5" href="/roadmap">
            Browse the roadmap →
          </Link>
        </div>
        <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { k: "modules", v: MODULES.length },
            { k: "topics", v: totalTopics },
            { k: "animated algorithms", v: ALGORITHM_LIST.length },
            { k: "practice + quiz items", v: totalPractice + totalQuizzes },
            { k: "leetcode problems", v: LC_PROBLEMS.length },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border border-white/10 bg-navy-900/60 px-4 py-3">
              <dt className="label">{s.k}</dt>
              <dd className="mt-1 text-2xl font-semibold text-cyan">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Why it works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <span aria-hidden className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-cyan/25 to-accent-violet/25 text-cyan">
                {f.icon}
              </span>
              <h3 className="mt-3 text-base font-semibold">{f.title}</h3>
              <p className="mt-1 text-[13px] leading-6 text-ink-200">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">The full curriculum</h2>
        <p className="mt-1 text-sm text-ink-300">Foundations → linear structures → trees → graphs → searching &amp; sorting → recursion, backtracking, greedy and DP → patterns.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link key={m.slug} href={`/learn/${m.slug}`} className="card group transition hover:border-cyan/40">
              <div className="flex items-center gap-2">
                <span aria-hidden className="text-lg text-cyan">
                  {m.icon}
                </span>
                <h3 className="text-base font-semibold group-hover:text-cyan">{m.title}</h3>
              </div>
              <p className="mt-1 text-[13px] text-ink-300">{m.tagline}</p>
              <p className="mt-3 text-[11px] text-ink-400">{m.topics.length} topics</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="text-2xl font-semibold tracking-tight">One engine, every algorithm</h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-200">
          Algorithms do not animate themselves here. Every implementation emits a sequence of structured events — compare, swap, insert, delete, visit, pointer, push, pop,
          update, return, sorted — and a single visualization engine renders those snapshots. That is why play, pause, reset, previous step, next step and scrubbing work
          identically for sorting bars, linked-list pointers, hash buckets, DP tables and graph traversals.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["compare", "swap", "insert", "delete", "visit", "traverse", "pointer", "update", "push", "pop", "sorted", "return", "decision", "reject", "accept"].map((e) => (
            <span key={e} className="chip">
              {e}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
