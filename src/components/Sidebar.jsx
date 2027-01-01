import { useMemo, useState } from 'react'
import { ChevronDown, CheckCircle2, Circle, Lock, Database, BookOpen } from 'lucide-react'
import { MODULES, ALL_LESSONS } from '../data/curriculum.js'
import { WRITTEN_LESSON_IDS } from '../data/lessons/index.js'
import { useProgress, pct } from '../lib/progress.js'

export default function Sidebar({ currentId, onNavigate, open, onToggle }) {
  const { progress } = useProgress()
  const [collapsed, setCollapsed] = useState({})

  const written = useMemo(() => new Set(WRITTEN_LESSON_IDS), [])

  const overall = pct(ALL_LESSONS.map(l => l.id), progress.completedLessons)
  const writtenDone = pct(WRITTEN_LESSON_IDS, progress.completedLessons)

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-edge bg-panel/95 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Brand */}
      <div className="border-b border-edge px-4 py-4">
        <button onClick={() => onNavigate('__home')} className="flex items-center gap-2.5 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-sky-700 text-ink">
            <Database size={18} />
          </span>
          <span>
            <span className="block text-sm font-bold leading-tight text-white">Datasphere &amp; BDC Academy</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-500">Offline practice simulator</span>
          </span>
        </button>

        {/* Overall progress */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Course progress</span>
            <span className="mono font-bold text-brand">{overall}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ink">
            <div className="progress-shimmer h-full rounded-full transition-all" style={{ width: `${overall}%` }} />
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            {Object.keys(progress.completedLessons).length}/{ALL_LESSONS.length} lessons · {WRITTEN_LESSON_IDS.length} written so far
          </p>
        </div>
      </div>

      {/* Modules */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {MODULES.map((m) => {
          const ids = m.lessons.map(l => l.id)
          const mp = pct(ids, progress.completedLessons)
          const isCollapsed = collapsed[m.id]
          return (
            <div key={m.id} className="mb-1.5">
              <button
                onClick={() => setCollapsed(c => ({ ...c, [m.id]: !c[m.id] }))}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-edge/40"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-ink" style={{ background: m.color }}>
                  {m.n}
                </span>
                <span className="flex-1">
                  <span className="block text-[13px] font-semibold leading-tight text-slate-100">{m.title}</span>
                  <span className="mt-0.5 block h-1 w-full overflow-hidden rounded-full bg-ink">
                    <span className="block h-full rounded-full" style={{ width: `${mp}%`, background: m.color }} />
                  </span>
                </span>
                <ChevronDown size={14} className={`shrink-0 text-slate-500 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>

              {!isCollapsed && (
                <ul className="mt-0.5 space-y-0.5 pl-3">
                  {m.lessons.map((l, i) => {
                    const done = progress.completedLessons[l.id]
                    const isReady = written.has(l.id)
                    const active = currentId === l.id
                    return (
                      <li key={l.id}>
                        <button
                          onClick={() => { onNavigate(l.id); onToggle?.(false) }}
                          className={`group flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition ${active ? 'bg-brand/15 text-white' : 'text-slate-400 hover:bg-edge/40 hover:text-slate-200'}`}
                        >
                          {done
                            ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-good" />
                            : isReady
                              ? <Circle size={14} className="mt-0.5 shrink-0 text-slate-600 group-hover:text-slate-400" />
                              : <Lock size={13} className="mt-0.5 shrink-0 text-slate-700" />}
                          <span className="flex-1 leading-snug">
                            <span className="mr-1 mono text-[10px] text-slate-600">{m.n}.{i + 1}</span>
                            {l.title}
                            {!isReady && <span className="ml-1 rounded bg-edge/70 px-1 text-[9px] uppercase text-slate-500">queued</span>}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-edge p-3">
        <button onClick={() => onNavigate('__sandbox')} className="flex w-full items-center gap-2 rounded-lg border border-edge px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:bg-edge/50">
          <Database size={14} className="text-brand" /> Open SQL Sandbox
        </button>
        <button onClick={() => onNavigate('__bookmarks')} className="mt-1.5 flex w-full items-center gap-2 rounded-lg border border-edge px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:bg-edge/50">
          <BookOpen size={14} className="text-accent" /> Bookmarked Q&amp;A
          {progress.bookmarks.length > 0 && <span className="ml-auto rounded-full bg-accent/20 px-1.5 text-[10px] text-accent">{progress.bookmarks.length}</span>}
        </button>
      </div>
    </aside>
  )
}