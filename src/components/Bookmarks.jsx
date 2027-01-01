import { BookmarkX, ArrowRight } from 'lucide-react'
import { ALL_LESSONS } from '../data/curriculum.js'
import { LESSON_MAP } from '../data/lessons/index.js'
import { useProgress } from '../lib/progress.js'
import { stripMarkers } from './Glossary.jsx'

/** Standalone page listing every bookmarked interview question across lessons. */
export default function Bookmarks({ onNavigate }) {
  const { progress, toggleBookmark } = useProgress()
  const byId = Object.fromEntries(ALL_LESSONS.map(l => [l.id, l]))

  const groups = progress.bookmarks.map(qid => {
    const [lessonId, idx] = qid.split('::q')
    const lesson = LESSON_MAP[lessonId]
    const list = lesson?.interview || lesson?.reference?.interview || []
    const item = list[Number(idx)]
    return item ? { qid, lessonId, lesson, item } : null
  }).filter(Boolean)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <h1 className="text-2xl font-bold text-white">Bookmarked interview questions</h1>
      <p className="mt-1 text-sm text-slate-400">Your revision list. Stored locally in this browser.</p>

      {groups.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-slate-400">Nothing bookmarked yet.</p>
          <p className="mt-1 text-sm text-slate-500">Open any lesson → Interview Prep tab → expand an answer → Bookmark.</p>
          <button onClick={() => onNavigate('m1l1')} className="btn-primary mt-4">Go to Lesson 1.1 <ArrowRight size={15} /></button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {groups.map(({ qid, lesson, item }) => (
            <div key={qid} className="card p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <button onClick={() => onNavigate(lesson.id)} className="text-[11px] font-semibold uppercase tracking-wide text-brand hover:underline">
                  {byId[lesson.id]?.module} › {lesson.title}
                </button>
                <button onClick={() => toggleBookmark(qid)} className="rounded p-1 text-slate-500 hover:bg-edge/60 hover:text-bad" title="Remove bookmark"><BookmarkX size={15} /></button>
              </div>
              <p className="text-[15px] font-semibold text-slate-100">{item.q}</p>
              <span className="chip mt-2 bg-edge text-slate-300">{item.level}</span>
              <div className="mt-3 space-y-2 text-[13px] leading-relaxed text-slate-300">
                {(Array.isArray(item.a) ? item.a : [item.a]).map((p, i) => <p key={i} dangerouslySetInnerHTML={{ __html: stripMarkers(p) }} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}