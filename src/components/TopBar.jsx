import { Menu, Search, RotateCcw, ChevronRight } from 'lucide-react'
import { ALL_LESSONS } from '../data/curriculum.js'

export default function TopBar({ onToggleSidebar, onOpenQuickRef, breadcrumb, onNavigate }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-edge bg-ink/90 px-3 backdrop-blur md:px-5">
      <button onClick={onToggleSidebar} className="rounded-md p-1.5 text-slate-400 hover:bg-edge/60 hover:text-white lg:hidden" aria-label="Toggle menu">
        <Menu size={18} />
      </button>

      <nav className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px]">
        <button onClick={() => onNavigate('__home')} className="shrink-0 text-slate-500 hover:text-slate-200">Academy</button>
        {breadcrumb?.map((b, i) => (
          <span key={i} className="flex min-w-0 items-center gap-1.5">
            <ChevronRight size={13} className="shrink-0 text-slate-700" />
            <span className={`truncate ${i === breadcrumb.length - 1 ? 'font-semibold text-slate-100' : 'text-slate-500'}`}>{b}</span>
          </span>
        ))}
      </nav>

      <button onClick={onOpenQuickRef} className="btn-ghost !py-1.5 !text-xs" title="Quick-Reference Playbook (Ctrl+K)">
        <Search size={14} /> <span className="hidden sm:inline">T-Codes &amp; Fixes</span>
        <span className="kbd hidden md:inline">Ctrl K</span>
      </button>
    </header>
  )
}