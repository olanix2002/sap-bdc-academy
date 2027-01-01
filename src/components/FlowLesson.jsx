/**
 * FlowLesson — one reusable data-driven lesson renderer.
 *
 * Lesson data shape (plain JS, no JSX):
 * {
 *   id, level, prerequisites: [ids], objectives: [strings],
 *   problem: { title, situation, predict, choices: [{id,label,hint}] },
 *   puzzle:  { mode:'sequence'|'choice', title, instruction, steps|decisions, success },
 *   explanation: { analogy:{title,text,breaksDown}, why, how, sapTerms:[...],
 *                  levels:[ {name:'leave at source'|'copy'}, ... ] },
 *   glossary: [ {term, def, note?} ],
 *   failureScenario: { title, setup, breakAction, consequence, fix },
 *   breakLab?: React node (e.g. <CdcSimulator />),
 *   assessment: { scenario, questions:[{q, options:[...], correct, why}], rubric:[strings] },
 *   optionalLayers: { consultant?, architect?, executive? },
 *   reference: { visuals?, lab?, cheat?, interview? },  // legacy 5-tab reference material
 *   sources: [ {label, url?, status:'Verified'|'Unverified'} ],
 *   lastVerified: '' | 'YYYY-MM-DD'
 * }
 *
 * Flow: 1 Problem → 2 Puzzle → 3 Name it → 4 Break it → 5 Prove it
 * Optional collapsed layers + reference material sit below.
 * Uses the same useProgress keys as LessonLayout: completedLessons, bookmarks,
 * labStates, quizScores, lastLesson.
 */
import { useState } from 'react'
import { BookOpen, Puzzle, Unplug, CheckCircle2, Circle, ChevronLeft, ChevronRight, ChevronDown, Clock, Layers, AlertTriangle, Info, Sparkles, Library, FlaskConical } from 'lucide-react'
import { useProgress } from '../lib/progress.js'
import { Curriculum } from '../data/curriculum.js'
import { GlossaryProvider, G, RichText, PlainText, stripMarkers } from './Glossary.jsx'
import FlowPuzzle from './FlowPuzzle.jsx'

const SECTIONS = [
  { key: 'problem', label: 'Problem', icon: AlertTriangle },
  { key: 'puzzle', label: 'Puzzle', icon: Puzzle },
  { key: 'name', label: 'Name it', icon: BookOpen },
  { key: 'practice', label: 'Practice', icon: FlaskConical },
  { key: 'break', label: 'Break it', icon: Unplug },
  { key: 'prove', label: 'Prove it', icon: CheckCircle2 },
  { key: 'reference', label: 'Reference', icon: Library }
]

export default function FlowLesson({ lesson, onNavigate }) {
  const [section, setSection] = useState('problem')
  const [forId, setForId] = useState(lesson.id)
  if (forId !== lesson.id) { setForId(lesson.id); setSection('problem') }

  const { isComplete, complete, uncomplete, saveQuiz, isBookmarked, toggleBookmark, progress } = useProgress()
  const meta = Curriculum.find(l => l.id === lesson.id)
  const done = isComplete(lesson.id)
  const ref = lesson.reference || {}
  const hasRef = Boolean(ref.visuals || ref.lab || ref.cheat || ref.interview?.length)
  const nav = SECTIONS.filter(s => s.key !== 'reference' || hasRef)
    .filter(s => s.key !== 'practice' || Boolean(lesson.practice))
  const numberedNav = (() => { let n = 0; return nav.map(s => s.key === 'reference' ? s : { ...s, label: `${++n}. ${s.label}` }) })()

  function next() {
    complete(lesson.id)
    const flat = Curriculum.filter(l => l.module === meta?.module)
    const idx = flat.findIndex(l => l.id === lesson.id)
    const nxt = flat[idx + 1]
    onNavigate(nxt ? nxt.id : '__home')
  }

  return (
    <GlossaryProvider terms={lesson.glossary || []}>
      <article className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:px-8" data-flow-lesson={lesson.id}>
        <header className="mb-5">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="chip bg-brand/15 text-brand">{lesson.level || meta?.module?.split(':')[0] || 'Lesson'}</span>
            {meta?.source === 'user-notes' && <span className="chip bg-accent/15 text-accent">From your OneNote notes</span>}
            {!lesson.lastVerified && <span className="chip border border-edge bg-ink text-slate-400">Unverified against current docs</span>}
            <span className="flex items-center gap-1 text-slate-500"><Clock size={12} /> {lesson.duration || meta?.duration || '20 min'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl"><PlainText text={lesson.title} /></h1>
          {lesson.subtitle && <p className="mt-1.5 max-w-3xl text-sm text-slate-400"><PlainText text={lesson.subtitle} /></p>}
          {lesson.prerequisites?.length > 0 && (
            <p className="mt-2 text-xs text-slate-500">
              Prerequisites: {lesson.prerequisites.map((p, i) => <span key={p}>{i > 0 && ', '}<button type="button" onClick={() => onNavigate(p)} className="text-brand underline">{p}</button></span>)}
            </p>
          )}
        </header>

        <nav className="sticky top-0 z-20 -mx-4 mb-5 border-b border-edge bg-ink/95 px-4 pt-1 backdrop-blur md:-mx-8 md:px-8" aria-label="Lesson flow">
          <div className="flex gap-1 overflow-x-auto">
            {numberedNav.map(({ key, label, icon: Icon }) => (
              <button key={key} type="button" onClick={() => setSection(key)} className={`tab whitespace-nowrap ${section === key ? 'tab-active' : ''}`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </nav>

        <div key={`${lesson.id}-${section}`} className="tab-panel space-y-6">
          {section === 'problem' && <ProblemStep data={lesson.problem} />}
          {section === 'puzzle' && <PuzzleStep puzzle={lesson.puzzle} labId={lesson.id} />}
          {section === 'name' && <NameStep data={lesson.explanation} visuals={lesson.visuals} />}
          {section === 'practice' && <PracticeStep data={lesson.practice} />}
          {section === 'break' && <BreakStep data={lesson.failureScenario} lab={lesson.breakLab} />}
          {section === 'prove' && (
            <ProveStep
              data={lesson.assessment}
              lessonId={lesson.id}
              quizScore={progress.quizScores[lesson.id]}
              onSave={(c, t) => saveQuiz(lesson.id, c, t)}
              isBookmarked={isBookmarked}
              toggleBookmark={toggleBookmark}
            />
          )}
          {section === 'reference' && hasRef && <ReferencePanel data={ref} lessonId={lesson.id} />}

          {section !== 'reference' && lesson.optionalLayers && <OptionalLayers layers={lesson.optionalLayers} />}
          {lesson.sources?.length > 0 && <Sources sources={lesson.sources} lastVerified={lesson.lastVerified} />}
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-5">
          <button type="button" onClick={() => (done ? uncomplete(lesson.id) : complete(lesson.id))} className={done ? 'btn-ghost text-good' : 'btn-primary'}>
            {done ? <CheckCircle2 size={16} className="text-good" /> : <Circle size={16} />}
            {done ? 'Completed — click to undo' : 'Mark lesson complete'}
          </button>
          <button type="button" onClick={next} className="btn-ghost">Next lesson <ChevronRight size={15} /></button>
        </footer>
      </article>
    </GlossaryProvider>
  )
}

function ProblemStep({ data }) {
  const [predicted, setPredicted] = useState(null)
  if (!data) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white"><PlainText text={data.title || 'The business problem'} /></h2>
      <p className="text-[15px] leading-relaxed text-slate-300"><RichText text={data.situation} /></p>
      <div className="card p-4">
        <p className="mb-3 text-sm font-semibold text-white"><PlainText text={data.predict || 'What do you predict happens next?'} /></p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(data.choices || []).map(c => (
            <button key={c.id} type="button" onClick={() => setPredicted(c.id)} className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/60 ${predicted === c.id ? 'border-brand bg-brand/15 text-white' : 'border-edge bg-panel text-slate-200 hover:bg-edge/40'}`}>
              {predicted === c.id ? <CheckCircle2 size={15} className="shrink-0 text-brand" /> : <Circle size={14} className="shrink-0 text-slate-600" />}
              <span><PlainText text={c.label} /></span>
            </button>
          ))}
        </div>
        {predicted && (
          <p className="mt-3 rounded-lg border border-edge bg-ink/60 p-3 text-xs text-slate-300" role="status">
            <b className="text-brand">Hold that thought.</b> <RichText text={(data.choices.find(c => c.id === predicted) || {}).hint || data.hint || 'Now assemble the flow and check whether your prediction holds.'} />
          </p>
        )}
      </div>
    </section>
  )
}

function PuzzleStep({ puzzle, labId }) {
  if (!puzzle) return <p className="text-sm text-slate-400">No puzzle in this lesson yet.</p>
  return <FlowPuzzle puzzle={puzzle} labId={labId} />
}

function NameStep({ data, visuals }) {
  if (!data) return null
  return (
    <section className="space-y-5">
      <h2 className="text-xl font-bold text-white">Name it — plain English first</h2>
      {data.analogy && (
        <div className="rounded-xl border border-brand/30 bg-gradient-to-br from-brand/10 to-transparent p-5">
          <h3 className="mb-2 text-sm font-bold text-brand">Analogy — {data.analogy.title}</h3>
          <p className="text-[15px] leading-relaxed text-slate-200"><RichText text={data.analogy.text} /></p>
          {data.analogy.breaksDown && (
            <p className="mt-3 rounded-lg border border-accent/30 bg-accent/10 p-3 text-xs text-slate-200">
              <b className="text-accent">Where it breaks down:</b> <RichText text={data.analogy.breaksDown} />
            </p>
          )}
        </div>
      )}
      {data.levels?.length > 0 && (
        <div className="card p-4">
          <h3 className="mb-3 text-sm font-bold text-white">The decision, one level at a time</h3>
          <div className="space-y-3">
            {data.levels.map((l, i) => (
              <div key={i} className="rounded-lg border border-edge bg-ink/50 p-3">
                <p className="text-sm font-bold text-brand"><PlainText text={l.name} /></p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300"><RichText text={l.text} /></p>
                {l.example && <p className="mt-1.5 text-xs text-slate-400"><b>ClearSpring example:</b> <RichText text={l.example} /></p>}
              </div>
            ))}
          </div>
        </div>
      )}
      {data.why && <div className="callout-note"><b className="text-brand">Why it works this way.</b> <p className="mt-1 text-sm leading-relaxed"><RichText text={data.why} /></p></div>}
      {data.how && (
        <div>
          <h3 className="mb-2 text-base font-bold text-white">How it works</h3>
          <p className="text-[15px] leading-relaxed text-slate-300"><RichText text={data.how} /></p>
        </div>
      )}
      {data.sapTerms?.length > 0 && (
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-bold text-white">Now the SAP names</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {data.sapTerms.map((t, i) => <li key={i} className="flex gap-2"><span className="text-brand">•</span><span><RichText text={t} /></span></li>)}
          </ul>
        </div>
      )}
      {data.alasqlNote && (
        <div className="callout-gotcha"><b className="text-bad">Simulation boundary.</b> <p className="mt-1 text-sm"><RichText text={data.alasqlNote} /></p></div>
      )}
      {visuals && <div className="space-y-5">{visuals}</div>}
    </section>
  )
}

function PracticeStep({ data }) {
  if (!data) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white">Practice — a ClearSpring work ticket</h2>
      <div className="card space-y-3 p-4">
        <p className="text-sm font-semibold text-white"><PlainText text={data.title} /></p>
        <p className="text-sm leading-relaxed text-slate-300"><b className="text-slate-400">Complaint: </b><RichText text={data.complaint} /></p>
        <p className="text-sm leading-relaxed text-slate-300"><b className="text-slate-400">Data: </b><RichText text={data.data} /></p>
        <p className="text-sm leading-relaxed text-slate-300"><b className="text-slate-400">Task: </b><RichText text={data.task} /></p>
        {data.hint && (
          <details className="rounded-lg border border-edge bg-ink/50 p-3">
            <summary className="cursor-pointer text-xs font-semibold text-brand">Hint</summary>
            <p className="mt-2 text-xs leading-relaxed text-slate-300"><RichText text={data.hint} /></p>
          </details>
        )}
        {data.lab && (
          <div className="pt-1">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">Simulation — not real SAP Datasphere</p>
            {data.lab}
          </div>
        )}
        {data.answer && (
          <details className="rounded-lg border border-edge bg-ink/50 p-3">
            <summary className="cursor-pointer text-xs font-semibold text-good">Answer check</summary>
            <p className="mt-2 text-xs leading-relaxed text-slate-300"><RichText text={data.answer} /></p>
          </details>
        )}
        <p className="text-sm leading-relaxed text-slate-200"><b className="text-good">Business impact: </b><RichText text={data.impact} /></p>
      </div>
    </section>
  )
}

function BreakStep({ data, lab }) {
  if (!data && !lab) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white">Break it — and see the business consequence</h2>
      {data && (
        <div className="card space-y-3 p-4">
          <p className="text-sm font-semibold text-white"><PlainText text={data.title} /></p>
          <p className="text-sm leading-relaxed text-slate-300"><b className="text-slate-400">Setup: </b><RichText text={data.setup} /></p>
          <p className="text-sm leading-relaxed text-bad"><b>Remove or fail: </b><RichText text={data.breakAction} /></p>
          <p className="text-sm leading-relaxed text-slate-200"><b className="text-bad">Business consequence: </b><RichText text={data.consequence} /></p>
          <p className="text-sm leading-relaxed text-good"><b className="text-good">Fix: </b><RichText text={data.fix} /></p>
        </div>
      )}
      {lab && <div className="pt-2">{lab}</div>}
    </section>
  )
}

function ProveStep({ data, lessonId, quizScore, onSave, isBookmarked, toggleBookmark }) {
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState(false)
  if (!data) return null
  const qs = data.questions || []
  const correct = qs.filter((q, i) => answers[i] === q.correct).length
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white">Prove it — a new scenario</h2>
      <p className="text-[15px] leading-relaxed text-slate-300"><RichText text={data.scenario} /></p>
      {qs.map((q, qi) => (
        <fieldset key={qi} className="card space-y-2 p-4">
          <legend className="text-sm font-semibold text-white">{qi + 1}. <PlainText text={q.q} /></legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(q.options || []).map(o => (
              <button key={o.id} type="button" onClick={() => { setAnswers(a => ({ ...a, [qi]: o.id })); setChecked(false) }}
                className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/60 ${answers[qi] === o.id ? 'border-brand bg-brand/15 text-white' : 'border-edge bg-panel text-slate-200 hover:bg-edge/40'}`}>
                <span className={`h-2 w-2 shrink-0 rounded-full ${answers[qi] === o.id ? 'bg-brand' : 'bg-slate-600'}`} />
                <span><PlainText text={o.label} /></span>
              </button>
            ))}
          </div>
          {checked && (
            <p className={`text-xs ${answers[qi] === q.correct ? 'text-good' : 'text-bad'}`} role="status">
              {answers[qi] === q.correct ? '✓ ' : '✗ '}<RichText text={q.why} />
            </p>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={Object.keys(answers).length < qs.length} onClick={() => { setChecked(true); onSave(correct, qs.length) }} className="btn-primary">
          Check my answers
        </button>
        {checked && <span className="text-sm text-slate-300" role="status">Score: <b className="text-brand">{correct}/{qs.length}</b>{quizScore ? ` · best ${quizScore.correct}/${quizScore.total}` : ''}</span>}
        {data.rubric?.length > 0 && (
          <details className="w-full">
            <summary className="cursor-pointer text-sm font-semibold text-accent hover:underline">Model answer &amp; self-check rubric</summary>
            <div className="card mt-2 p-4">
              <p className="mb-2 text-sm font-semibold text-white"><RichText text={data.modelAnswer} /></p>
              <ul className="space-y-2 text-sm text-slate-300">
                {data.rubric.map((r, i) => <li key={i} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-good" /><span><RichText text={r} /></span></li>)}
              </ul>
              <button type="button" onClick={() => toggleBookmark(`${lessonId}::prove`)} className={`mt-3 !py-1 !text-xs ${isBookmarked(`${lessonId}::prove`) ? 'btn-accent' : 'btn-ghost'}`}>
                <Sparkles size={13} /> {isBookmarked(`${lessonId}::prove`) ? 'Bookmarked' : 'Bookmark for revision'}
              </button>
            </div>
          </details>
        )}
      </div>
    </section>
  )
}

function OptionalLayers({ layers }) {
  return (
    <section className="space-y-2" aria-label="Optional depth layers">
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-400"><Layers size={15} /> Optional depth layers</h3>
      {Object.entries(layers).map(([name, text]) => text && (
        <details key={name} className="card overflow-hidden">
          <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-semibold capitalize text-slate-200 hover:bg-edge/30">
            <span>{name}</span><ChevronDown size={15} className="text-slate-500" />
          </summary>
          <div className="border-t border-edge p-4 text-sm leading-relaxed text-slate-300"><RichText text={text} /></div>
        </details>
      ))}
    </section>
  )
}

function Sources({ sources, lastVerified }) {
  return (
    <section className="rounded-lg border border-edge bg-ink/40 p-4 text-xs text-slate-400">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-300"><Info size={13} /> Sources &amp; verification</h3>
      <ul className="space-y-1">
        {sources.map((s, i) => <li key={i}>
          {s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="text-brand underline">{s.label}</a> : s.label}
          <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] ${s.status === 'Verified' ? 'bg-good/15 text-good' : 'bg-accent/15 text-accent'}`}>{s.status || 'Unverified'}</span>
        </li>)}
      </ul>
      <p className="mt-2 text-slate-500">Last verified: {lastVerified || 'Unverified — no current SAP documentation check in this offline build.'}</p>
    </section>
  )
}

function ReferencePanel({ data, lessonId }) {
  const { isBookmarked, toggleBookmark } = useProgress()
  const [open, setOpen] = useState({})
  const items = data?.interview || []
  const tabs = [
    { key: 'visuals', label: 'Visuals & Architecture', node: data?.visuals },
    { key: 'lab', label: 'Hands-On Simulator Lab', node: data?.lab },
    { key: 'cheat', label: 'CLI / Code Cheat Sheet', node: data?.cheat }
  ].filter(t => t.node)
  return (
    <section className="space-y-5">
      <h2 className="text-xl font-bold text-white">Reference material</h2>
      <p className="text-xs text-slate-500">CLI, cheat sheet, diagrams and interview questions remain here as reference — the learning flow is in steps 1–5.</p>
      {tabs.map(t => (
        <div key={t.key}>
          <h3 className="mb-2 text-sm font-bold text-brand">{t.label}</h3>
          {t.node}
        </div>
      ))}
      {items.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-bold text-brand">Interview Prep ({items.length})</h3>
          <div className="space-y-2">
            {items.map((it, i) => {
              const qid = `${lessonId}::q${i}`
              const isOpen = open[qid]
              const bm = isBookmarked(qid)
              return (
                <div key={qid} className="card overflow-hidden">
                  <button type="button" onClick={() => setOpen(o => ({ ...o, [qid]: !o[qid] }))} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-edge/30">
                    <span className="chip bg-brand/15 text-brand">{it.level || 'Beginner'}</span>
                    <span className="flex-1 font-medium text-slate-100"><PlainText text={it.q} /></span>
                    <span>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-edge bg-ink/40 px-4 py-3 text-sm leading-relaxed text-slate-300">
                      {Array.isArray(it.a) ? <ul className="list-disc space-y-1 pl-5">{it.a.map((p, j) => <li key={j} dangerouslySetInnerHTML={{ __html: stripMarkers(p) }} />)}</ul> : <p dangerouslySetInnerHTML={{ __html: stripMarkers(it.a) }} />}
                      {it.followup && <p className="mt-2 text-xs text-accent"><RichText text={it.followup} /></p>}
                      <button type="button" onClick={() => toggleBookmark(qid)} className={`mt-3 !py-1 !text-xs ${bm ? 'btn-accent' : 'btn-ghost'}`}>
                        <Sparkles size={13} /> {bm ? 'Bookmarked' : 'Bookmark for revision'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
