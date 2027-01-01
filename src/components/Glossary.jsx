/**
 * Tap-to-define glossary.
 *
 * FlowLesson wraps its content in <GlossaryProvider terms={data.glossary}>.
 * <G term="Sales Order"> or <G>Billing Document</G> renders a button that
 * toggles a plain-English definition on tap, click, or Enter/Space (native button).
 * Definitions come from the lesson's own glossary data — no global dictionary,
 * so no SAP term is defined without its lesson's verification note.
 */
import { createContext, useContext, useState } from 'react'
import { BookOpenCheck, X } from 'lucide-react'

const GlossaryContext = createContext({})

export function GlossaryProvider({ terms = [], children }) {
  const [openKey, setOpenKey] = useState(null)
  const map = {}
  for (const t of terms) {
    if (t && t.term) map[t.term.toLowerCase()] = t
  }
  return (
    <GlossaryContext.Provider value={{ map, openKey, setOpenKey }}>
      {children}
      {terms.length > 0 && <GlossaryList terms={terms} />}
    </GlossaryContext.Provider>
  )
}

export function G({ term, children }) {
  const { map, openKey, setOpenKey } = useContext(GlossaryContext)
  const key = (term || (typeof children === 'string' ? children : '')).trim().toLowerCase()
  const entry = map[key]
  // A definition containing [[Another Term]] should show that term as plain
  // text, not raw markers (nested popovers inside a popover are unreadable).
  const label = typeof children === 'string' ? children.replace(/\[\[|\]\]/g, '') : (children || term)
  if (!entry) return <>{label}</>
  const isOpen = openKey === key
  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpenKey(isOpen ? null : key)}
        className="inline-flex items-baseline gap-1 rounded border-b border-dashed border-brand/70 px-0.5 font-semibold text-brand hover:bg-brand/15 focus:outline-none focus:ring-2 focus:ring-brand/60"
      >
        {label}
        <BookOpenCheck size={12} className="inline shrink-0 opacity-70" aria-hidden="true" />
      </button>
      {isOpen && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-40 mt-1 block w-64 max-w-[85vw] rounded-lg border border-edge bg-ink p-3 text-left text-xs font-normal normal-case leading-relaxed text-slate-300 shadow-2xl"
        >
          <span className="mb-1 flex items-center justify-between gap-2 font-bold text-white">
            {entry.term}
            <button type="button" aria-label="Close definition" onClick={() => setOpenKey(null)} className="text-slate-500 hover:text-white">
              <X size={13} />
            </button>
          </span>
          <RichText text={entry.def} plain />
          {entry.note && <span className="mt-1.5 block text-[11px] text-accent"><RichText text={entry.note} plain /></span>}
        </span>
      )}
    </span>
  )
}

/** Strip [[ ]] markers from HTML strings rendered via dangerouslySetInnerHTML. */
export function stripMarkers(html) {
  return String(html || '').replace(/\[\[([^\]]+)\]\]/g, '$1')
}

/** Render [[Term]] markers as plain text — for labels and answer buttons, where a nested tappable button would be invalid. */
export function PlainText({ text }) {
  return <>{stripMarkers(text)}</>
}

/** Render safe inline markup (<b>, <em>, <i>, <strong>, <br>) in rich-text strings. */
function inlineHtml(s) {
  return s.replace(/<(?!\/?(?:b|strong|em|i|br)\b)/g, '&lt;')
}

/** Callable from rich text strings that use [[Term]] markers. */
export function RichText({ text, plain = false }) {
  const parts = String(text || '').split(/(\[\[[^\]]+\]\])/g)
  return <>{parts.map((p, i) => p.startsWith('[[') && p.endsWith(']]')
    ? (plain ? <b key={i} className="text-slate-100">{p.slice(2, -2)}</b> : <G key={i} term={p.slice(2, -2)} />)
    : <span key={i} dangerouslySetInnerHTML={{ __html: inlineHtml(p) }} />)}</>
}

function GlossaryList({ terms }) {
  const { openKey, setOpenKey } = useContext(GlossaryContext)
  return (
    <section className="mt-8 rounded-xl border border-edge bg-panel/60 p-4" aria-label="Glossary">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
        <BookOpenCheck size={16} className="text-brand" /> Tap-to-define glossary
        <span className="text-xs font-normal text-slate-500">({terms.length} terms)</span>
      </h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {terms.map((t) => {
          const k = t.term.toLowerCase()
          const isOpen = openKey === k
          return (
            <div key={t.term} className="rounded-lg border border-edge bg-ink/60">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : k)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-brand hover:bg-edge/40 focus:outline-none focus:ring-2 focus:ring-brand/60"
              >
                <span>{t.term}</span>
                <span className="text-xs text-slate-500">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="border-t border-edge px-3 py-2 text-xs leading-relaxed text-slate-300">
                  <RichText text={t.def} plain />
                  {t.note && <p className="mt-1.5 text-[11px] text-accent"><RichText text={t.note} plain /></p>}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
