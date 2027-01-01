/**
 * LessonLayout — the reusable 5-tab template every lesson must use.
 *
 * Tabs (fixed order, fixed icons so muscle memory builds):
 *   1. Plain-English Concept   (BookOpen)
 *   2. Visuals & Architecture  (Workflow)
 *   3. Hands-On Simulator Lab  (FlaskConical)
 *   4. CLI / Code Cheat Sheet  (Terminal)
 *   5. Interview Prep          (MessageSquareCode)
 *
 * A lesson module exports:
 *   { id, title, subtitle, duration, tags,
 *     tabs: { concept, visuals, lab, cheat, interview }  // React nodes / nodes
 *   }
 * where `interview` is an array of { id, level, q, a }.
 */
import { useState } from 'react'
import { BookOpen, Workflow, FlaskConical, Terminal, MessageSquareCode, CheckCircle2, Circle, ChevronLeft, ChevronRight, Clock, Sparkles } from 'lucide-react'
import { useProgress } from '../lib/progress.js'
import { Curriculum } from '../data/curriculum.js'

const TABS = [
  { key: 'concept', label: 'Plain-English Concept', icon: BookOpen },
  { key: 'visuals', label: 'Visuals & Architecture', icon: Workflow },
  { key: 'lab', label: 'Hands-On Simulator Lab', icon: FlaskConical },
  { key: 'cheat', label: 'CLI / Code Cheat Sheet', icon: Terminal },
  { key: 'interview', label: 'Interview Prep', icon: MessageSquareCode }
]

export default function LessonLayout({ lesson, onNavigate }) {
  // Reset to tab 1 whenever a different lesson is opened, so navigating never
  // leaves the reader stranded on a tab that does not exist in the new lesson.
  const [tab, setTab] = useState('concept')
  const [tabFor, setTabFor] = useState(lesson.id)
  if (tabFor !== lesson.id) {
    setTabFor(lesson.id)
    setTab('concept')
  }
  const { isComplete, complete, uncomplete, saveQuiz } = useProgress()

  const meta = Curriculum.find(l => l.id === lesson.id)
  const done = isComplete(lesson.id)
  const quiz = lesson.interview?.length
  const best = meta ? null : null

  function next() {
    complete(lesson.id)
    const flat = Curriculum.filter(l => l.module === meta?.module)
    const idx = flat.findIndex(l => l.id === lesson.id)
    const nxt = flat[idx + 1]
    if (nxt) onNavigate(nxt.id)
    else onNavigate('__home')
  }

  return (
    <article className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:px-8">
      {/* Header */}
      <header className="mb-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="chip bg-brand/15 text-brand">{meta?.module?.split(':')[0] || 'Module'}</span>
          {lesson.tags?.map(t => <span key={t} className="chip border border-edge bg-ink text-slate-400">{t}</span>)}
          <span className="flex items-center gap-1 text-slate-500"><Clock size={12} /> {lesson.duration || '20 min'}</span>
          {meta?.source === 'user-notes' && <span className="chip bg-accent/15 text-accent">From your OneNote notes</span>}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{lesson.title}</h1>
        {lesson.subtitle && <p className="mt-1.5 max-w-3xl text-sm text-slate-400">{lesson.subtitle}</p>}
      </header>

      {/* Tabs */}
      <nav className="sticky top-0 z-20 -mx-4 mb-5 border-b border-edge bg-ink/95 px-4 pt-1 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(({ key, label, icon: Icon }, i) => (
            <button key={key} onClick={() => setTab(key)} className={`tab whitespace-nowrap ${tab === key ? 'tab-active' : ''}`}>
              <Icon size={15} /> <span className="hidden sm:inline">{i + 1}.</span> {label}
              {key === 'interview' && lesson.interview && <span className="rounded-full bg-edge px-1.5 text-[10px] text-slate-300">{lesson.interview.length}</span>}
            </button>
          ))}
        </div>
      </nav>

      {/* Panel */}
      <div key={`${lesson.id}-${tab}`} className="tab-panel">
        {tab === 'concept' && lesson.tabs.concept}
        {tab === 'visuals' && lesson.tabs.visuals}
        {tab === 'lab' && lesson.tabs.lab}
        {tab === 'cheat' && lesson.tabs.cheat}
        {tab === 'interview' && lesson.interview && (
          <InterviewPanel items={lesson.interview} lessonId={lesson.id} onSave={(c, t) => saveQuiz(lesson.id, c, t)} />
        )}
      </div>

      {/* Footer nav */}
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-5">
        <button onClick={() => (done ? uncomplete(lesson.id) : complete(lesson.id))} className={done ? 'btn-ghost text-good' : 'btn-primary'}>
          {done ? <CheckCircle2 size={16} className="text-good" /> : <Circle size={16} />}
          {done ? 'Completed — click to undo' : 'Mark lesson complete'}
        </button>
        <button onClick={next} className="btn-ghost">
          Next lesson <ChevronRight size={15} />
        </button>
      </footer>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Interview prep panel                                                */
/* ------------------------------------------------------------------ */
function InterviewPanel({ items, lessonId, onSave }) {
  const { isBookmarked, toggleBookmark } = useProgress()
  const [open, setOpen] = useState({})
  const [score, setScore] = useState(null)

  const order = { Beginner: 0, Intermediate: 1, 'Scenario-Based': 2, Senior: 3 }
  const sorted = [...items].sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9))
  const levelColor = {
    Beginner: 'bg-good/15 text-good',
    Intermediate: 'bg-brand/15 text-brand',
    'Scenario-Based': 'bg-accent/15 text-accent',
    Senior: 'bg-bad/15 text-bad'
  }

  return (
    <div>
      <p className="mb-4 text-sm text-slate-400">
        Answers are written the way you would say them out loud — lead with the plain-English principle, then the SAP specifics.
        Bookmark the ones you want to revise before an interview.
      </p>
      <div className="space-y-3">
        {sorted.map((it, i) => {
          const qid = `${lessonId}::q${i}`
          const isOpen = open[qid]
          const bm = isBookmarked(qid)
          return (
            <div key={qid} className="card overflow-hidden">
              <button onClick={() => setOpen(o => ({ ...o, [qid]: !o[qid] }))} className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-edge/30">
                <span className={`chip mt-0.5 shrink-0 ${levelColor[it.level] || 'bg-edge text-slate-300'}`}>{it.level || 'Beginner'}</span>
                <span className="flex-1 font-medium text-slate-100">{it.q}</span>
                <span className="shrink-0 text-slate-500">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="border-t border-edge bg-ink/40 px-4 py-4 text-sm leading-relaxed text-slate-300">
                  {Array.isArray(it.a)
                    ? <ul className="space-y-2">{it.a.map((p, j) => <li key={j} dangerouslySetInnerHTML={{ __html: p }} />)}</ul>
                    : <p dangerouslySetInnerHTML={{ __html: it.a }} />}
                  {it.followup && (
                    <p className="mt-3 rounded-md border border-edge bg-panel px-3 py-2 text-xs text-slate-400">
                      <b className="text-accent">If they push further:</b> {it.followup}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <button onClick={() => toggleBookmark(qid)} className={bm ? 'btn-accent !py-1 !text-xs' : 'btn-ghost !py-1 !text-xs'}>
                      <Sparkles size={13} /> {bm ? 'Bookmarked' : 'Bookmark for revision'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}