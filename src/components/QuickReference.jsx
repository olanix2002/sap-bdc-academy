/**
 * Global Quick-Reference Drawer — searchable T-Code & Troubleshooting Playbook.
 * Toggled from the top bar; available on every screen.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X, Wrench, AlertOctagon, Layers, ChevronRight } from 'lucide-react'
import { TCODES, ERRORS, CONCEPT_CARDS } from '../data/playbook.js'

const TABS = [
  { key: 'tcode', label: 'T-Codes', icon: Wrench },
  { key: 'error', label: 'Errors & Fixes', icon: AlertOctagon },
  { key: 'concept', label: 'Concept Cards', icon: Layers }
]

export default function QuickReference({ open, onClose }) {
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('tcode')
  const [openItem, setOpenItem] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60)
  }, [open])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); onClose() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const term = q.trim().toLowerCase()
  const match = (...fields) => !term || fields.some(f => String(f).toLowerCase().includes(term))

  const tcodeHits = useMemo(() => TCODES.filter(t => match(t.code, t.title, t.area, t.use, ...t.check, ...t.fixes)), [term])
  const errHits = useMemo(() => ERRORS.filter(e => match(e.err, e.layer, e.cause, e.fix)), [term])
  const cardHits = useMemo(() => CONCEPT_CARDS.filter(c => match(c.title, c.body)), [term])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-xl flex-col border-l border-edge bg-panel shadow-2xl">
        {/* Header */}
        <div className="border-b border-edge px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Quick-Reference Playbook</h2>
              <p className="text-[11px] text-slate-500">T-Codes, common errors and concept cards · <span className="kbd">Esc</span> to close</p>
            </div>
            <button onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-edge/60 hover:text-white"><X size={16} /></button>
          </div>
          <div className="relative mt-2.5">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              ref={inputRef}
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search DHCDCMON, DHRDBMON, ODQMON, CDC, delta, space, currency…"
              className="w-full rounded-lg border border-edge bg-ink py-2 pl-9 pr-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-brand"
            />
          </div>
          <div className="mt-2.5 flex gap-1">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => { setTab(key); setOpenItem(null) }} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${tab === key ? 'bg-brand/20 text-white' : 'text-slate-400 hover:bg-edge/50'}`}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3">
          {tab === 'tcode' && (
            <div className="space-y-2">
              {tcodeHits.length === 0 && <Empty term={q} />}
              {tcodeHits.map(t => {
                const isOpen = openItem === t.code
                return (
                  <div key={t.code} className="card overflow-hidden">
                    <button onClick={() => setOpenItem(isOpen ? null : t.code)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-edge/40">
                      <span className="mono rounded-md bg-brand/15 px-2 py-1 text-xs font-bold text-brand">{t.code}</span>
                      <span className="flex-1">
                        <span className="block text-[13px] font-semibold text-slate-100">{t.title}</span>
                        <span className="block text-[11px] text-slate-500">{t.area}</span>
                      </span>
                      <ChevronRight size={14} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="space-y-3 border-t border-edge bg-ink/40 px-3 py-3 text-[12.5px]">
                        <p className="text-slate-300"><b className="text-slate-100">When:</b> {t.use}</p>
                        <div>
                          <p className="mb-1 text-[11px] font-bold uppercase text-slate-500">Check</p>
                          <ul className="list-disc space-y-0.5 pl-4 text-slate-300">{t.check.map((c, i) => <li key={i}>{c}</li>)}</ul>
                        </div>
                        <div>
                          <p className="mb-1 text-[11px] font-bold uppercase text-slate-500">Fixes</p>
                          <ul className="list-disc space-y-0.5 pl-4 text-slate-300">{t.fixes.map((c, i) => <li key={i}>{c}</li>)}</ul>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'error' && (
            <div className="space-y-2">
              {errHits.length === 0 && <Empty term={q} />}
              {errHits.map((e, i) => (
                <div key={i} className="card p-3">
                  <div className="flex items-start gap-2">
                    <AlertOctagon size={15} className="mt-0.5 shrink-0 text-bad" />
                    <div className="flex-1">
                      <p className="text-[13px] font-semibold text-slate-100">{e.err}</p>
                      <p className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-500">{e.layer}</p>
                      <p className="mt-2 text-[12.5px] text-slate-300"><b className="text-slate-400">Cause:</b> {e.cause}</p>
                      <p className="mt-1 text-[12.5px] text-good"><b>Fix:</b> {e.fix}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'concept' && (
            <div className="space-y-2">
              {cardHits.length === 0 && <Empty term={q} />}
              {cardHits.map((c, i) => (
                <div key={i} className="card p-3">
                  <p className="text-[13px] font-bold text-accent">{c.title}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">{c.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Empty({ term }) {
  return (
    <div className="py-10 text-center text-sm text-slate-500">
      No matches for <span className="mono text-slate-300">"{term}"</span>
      <p className="mt-1 text-xs">Try: delta, CDC, space, currency, ODQ, trial</p>
    </div>
  )
}