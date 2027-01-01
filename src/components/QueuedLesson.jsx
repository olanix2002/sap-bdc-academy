/**
 * Placeholder for lessons not yet written (Step 3). Shows the planned template
 * so the learner can see exactly what will land, and keeps navigation honest.
 */
import { FileClock, BookOpen, Workflow, FlaskConical, Terminal, MessageSquareCode, ArrowRight } from 'lucide-react'
import { findLessonMeta } from '../data/curriculum.js'

export default function QueuedLesson({ lessonId, onNavigate }) {
  const meta = findLessonMeta(lessonId)
  if (!meta) return null

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <div className="card p-6 md:p-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent"><FileClock size={20} /></span>
          <div>
            <p className="chip bg-accent/15 text-accent">Queued — Step 3</p>
            <h1 className="mt-1 text-xl font-bold text-white">{meta.title}</h1>
            <p className="text-[13px] text-slate-400">{meta.sub}</p>
          </div>
        </div>

        <p className="text-[14px] leading-relaxed text-slate-300">
          This lesson is scaffolded and waiting for your OneNote notes / video transcripts. When you paste them, it will be
          written to the exact same five-tab depth as Modules 1.1 and 1.2 — preserving your SAP terminology, caveats and
          deprecations verbatim.
        </p>

        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {[
            { icon: BookOpen, t: 'Plain-English Concept', d: 'Analogy → why it exists → how it works → Common Gotcha.' },
            { icon: Workflow, t: 'Visuals & Architecture', d: 'Interactive diagram + annotated click path.' },
            { icon: FlaskConical, t: 'Hands-On Simulator Lab', d: 'SQL lab or drag-and-drop config simulator.' },
            { icon: Terminal, t: 'CLI / Code Cheat Sheet', d: 'Copyable SQL, PySpark, JSON or dsp CLI.' },
            { icon: MessageSquareCode, t: 'Interview Prep', d: '3–5 questions, Beginner → Scenario-Based.' }
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-2.5 rounded-lg border border-edge bg-ink/50 p-3">
              <Icon size={16} className="mt-0.5 shrink-0 text-brand" />
              <div>
                <p className="text-[13px] font-semibold text-slate-100">{t}</p>
                <p className="text-[12px] text-slate-500">{d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={() => onNavigate('m1l1')} className="btn-ghost">← Back to Lesson 1.1</button>
          <button onClick={() => onNavigate('__sandbox')} className="btn-ghost">Practise in the SQL sandbox <ArrowRight size={14} /></button>
        </div>
      </div>
    </div>
  )
}