import { Database, BookOpen, Workflow, FlaskConical, ArrowRight, Clock, CheckCircle2 } from 'lucide-react'
import { MODULES, ALL_LESSONS } from '../data/curriculum.js'
import { WRITTEN_LESSON_IDS } from '../data/lessons/index.js'
import { useProgress, pct } from '../lib/progress.js'

export default function Home({ onNavigate }) {
  const { progress } = useProgress()
  const written = new Set(WRITTEN_LESSON_IDS)
  const writtenDone = pct(WRITTEN_LESSON_IDS, progress.completedLessons)
  const totalDone = Object.keys(progress.completedLessons).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      {/* Hero */}
      <section className="card relative overflow-hidden p-6 md:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <p className="chip bg-brand/15 text-brand">Your BCP-tenant-free practice environment</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">
            SAP Datasphere &amp; Business Data Cloud — learn it by doing, not by watching.
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-400">
            Your trial expired, so this app replaces the tenant: analogy-first lessons, interactive architecture diagrams,
            a real in-browser SQL engine seeded with MARA / MAKT / VBAK / VBAP / KNA1, drag-and-drop config labs, and
            interview prep — all stored locally in your browser.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button onClick={() => onNavigate(WRITTEN_LESSON_IDS[0] || ALL_LESSONS[0].id)} className="btn-primary">
              {totalDone ? 'Continue learning' : 'Start Lesson 1.1'} <ArrowRight size={15} />
            </button>
            <button onClick={() => onNavigate('__sandbox')} className="btn-ghost"><Database size={15} /> SQL Sandbox</button>
            <button onClick={() => onNavigate('__bookmarks')} className="btn-ghost"><BookOpen size={15} /> Bookmarks ({progress.bookmarks.length})</button>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <Stat label="Lessons written" value={`${WRITTEN_LESSON_IDS.length} / ${ALL_LESSONS.length}`} sub="Step 3 adds the rest from your notes" />
            <Stat label="Written lessons complete" value={`${writtenDone}%`} bar={writtenDone} />
            <Stat label="Bookmarked Q&A" value={String(progress.bookmarks.length)} sub="Saved in localStorage" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-8 grid gap-3 md:grid-cols-3">
        <FeatureCard icon={BookOpen} title="Plain-English first" text="Every lesson opens with a real-world analogy, then why it exists in SAP, how it works under the hood, and a Common Gotcha box." />
        <FeatureCard icon={FlaskConical} title="Hands-on, not passive" text="SQL labs against realistic SAP tables, plus drag-and-drop config simulators for CDC, medallion pipelines and access controls." />
        <FeatureCard icon={Workflow} title="Interview-ready" text="3–5 questions per lesson from Beginner to Scenario-Based, with answers written the way you would say them out loud." />
      </section>

      {/* Modules */}
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold text-white">Curriculum</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map(m => {
            const ids = m.lessons.map(l => l.id)
            const mp = pct(ids, progress.completedLessons)
            const readyCount = m.lessons.filter(l => written.has(l.id)).length
            return (
              <div key={m.id} className="card flex flex-col p-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-ink" style={{ background: m.color }}>{m.n}</span>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold leading-tight text-white">{m.title}</p>
                    <p className="text-[11px] text-slate-500">{m.lessons.length} lessons · {readyCount} written</p>
                  </div>
                </div>
                <p className="mb-3 flex-1 text-[12.5px] leading-relaxed text-slate-400">{m.blurb}</p>
                <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-ink">
                  <div className="h-full rounded-full transition-all" style={{ width: `${mp}%`, background: m.color }} />
                </div>
                <ul className="space-y-1">
                  {m.lessons.map(l => (
                    <li key={l.id}>
                      <button
                        onClick={() => onNavigate(l.id)}
                        className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-[12px] text-slate-400 hover:bg-edge/40 hover:text-slate-200"
                      >
                        {progress.completedLessons[l.id]
                          ? <CheckCircle2 size={13} className="shrink-0 text-good" />
                          : written.has(l.id)
                            ? <ArrowRight size={13} className="shrink-0 text-brand" />
                            : <Clock size={12} className="shrink-0 text-slate-700" />}
                        <span className="flex-1 truncate">{l.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      {/* Step 3 banner */}
      <section className="card mt-8 border-accent/30 bg-accent/5 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-accent">
          <FlaskConical size={16} /> Next step (Step 3) — waiting on your notes
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
          Modules 2–5 are scaffolded in the sidebar as <span className="rounded bg-edge/70 px-1 text-[10px] uppercase text-slate-400">queued</span>.
          Paste your OneNote notes (or video transcripts) 2–3 lessons at a time and they will be written to exactly the same
          five-tab depth — preserving your exact SAP terminology, the BDC Foundation Layer vs. Datasphere Object Store
          positioning, the CDC / APE / RDB / ODQ delta mechanisms, and the deprecation gotchas (Data Flows vs. Replication
          Flows, Data Intelligence end of maintenance, Business Builder deprecation, "zero-copy" Delta Sharing nuances).
        </p>
      </section>
    </div>
  )
}

function Stat({ label, value, sub, bar }) {
  return (
    <div className="rounded-lg border border-edge bg-ink/60 p-3">
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-white">{value}</p>
      {bar != null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-edge">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${bar}%` }} />
        </div>
      )}
      {sub && <p className="mt-1 text-[11px] text-slate-500">{sub}</p>}
    </div>
  )
}

function FeatureCard({ icon: Icon, title, text }) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-brand/15 text-brand"><Icon size={17} /></div>
      <p className="text-sm font-bold text-white">{title}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{text}</p>
    </div>
  )
}