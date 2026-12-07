import Link from "next/link";
import { notFound } from "next/navigation";
import { moduleBySlug } from "@/data/curriculum";
import { algorithmsByCategory } from "@/lib/algorithms";

const LEVEL_TONE: Record<string, string> = {
  beginner: "border-emerald-400/50 text-emerald-200",
  intermediate: "border-amber-400/50 text-amber-200",
  advanced: "border-rose-500/50 text-rose-200",
};

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  const mod = moduleBySlug(slug);
  if (!mod) notFound();
  const algos = algorithmsByCategory(slug);

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-1 text-[12px] text-ink-400" aria-label="Breadcrumb">
        <Link href="/dashboard" className="hover:text-cyan">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-ink-200">{mod.title}</span>
      </nav>

      <header className="animate-fade-up">
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-2xl text-cyan">
            {mod.icon}
          </span>
          <h1 className="text-3xl font-semibold tracking-tight">{mod.title}</h1>
        </div>
        <p className="mt-2 text-sm text-ink-300">{mod.tagline}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">{mod.topics.length} topics</span>
          <span className="chip">{algos.length} animated algorithms</span>
          <span className="chip">phase {mod.phase}</span>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        {mod.topics.map((t) => (
          <Link key={t.slug} href={`/learn/${mod.slug}/${t.slug}`} className="card group transition hover:border-cyan/40">
            <div className="flex items-center gap-2">
              <span className={`chip ${LEVEL_TONE[t.level]}`}>{t.level}</span>
              <h2 className="text-base font-semibold group-hover:text-cyan">{t.title}</h2>
            </div>
            <p className="mt-1.5 text-[13px] text-ink-200">{t.summary}</p>
            <p className="mt-3 font-mono text-[11px] text-ink-400">
              time {t.content.complexity.time} · space {t.content.complexity.space}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="chip">{t.content.practice.length} practice</span>
              <span className="chip">{t.content.quiz.length} quiz</span>
              {t.viz && <span className="chip border-cyan/40 text-cyan">animated</span>}
            </div>
          </Link>
        ))}
      </div>

      {algos.length > 0 && (
        <section className="card">
          <h2 className="section-title">Animated algorithms in this module</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {algos.map((a) => (
              <Link key={a.id} href={`/visualizer?algo=${a.id}`} className="card-tight block transition hover:border-cyan/40">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-[11px] text-ink-400">{a.pseudocode?.length ?? 0} pseudocode lines · {a.kind} visual</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
