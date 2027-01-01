/**
 * Small shared building blocks used by every lesson tab.
 */
import { useState, useEffect, useMemo } from 'react'
import { AlertTriangle, Lightbulb, Info, Archive } from 'lucide-react'
import mermaid from 'mermaid'

let mermaidReady = false
function ensureMermaid() {
  if (mermaidReady) return
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'strict',
    fontFamily: 'Inter, Segoe UI, sans-serif',
    themeVariables: {
      primaryColor: '#E8F1FF', primaryTextColor: '#0B1220', primaryBorderColor: '#4FA8FF',
      lineColor: '#64748B', fontSize: '14px',
      secondaryColor: '#FFF6DE', tertiaryColor: '#EAFBF3'
    },
    flowchart: { curve: 'basis', htmlLabels: true }
  })
  mermaidReady = true
}

/* ---------------- Callouts ---------------- */
export function Callout({ kind = 'note', title, children }) {
  const map = {
    gotcha: { cls: 'callout-gotcha', icon: AlertTriangle, color: 'text-bad', label: 'Common Gotcha / Mistake' },
    tip: { cls: 'callout-tip', icon: Lightbulb, color: 'text-good', label: 'Pro Tip' },
    note: { cls: 'callout-note', icon: Info, color: 'text-brand', label: 'Note' },
    deprecation: { cls: 'callout-deprecation', icon: Archive, color: 'text-accent', label: 'Deprecation / End of Life' }
  }
  const m = map[kind] || map.note
  const Icon = m.icon
  return (
    <div className={`my-4 ${m.cls}`}>
      <div className={`mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide ${m.color}`}>
        <Icon size={14} /> {title || m.label}
      </div>
      <div className="text-sm leading-relaxed text-slate-200">{children}</div>
    </div>
  )
}

/* ---------------- Analogy ---------------- */
export function Analogy({ title, icon = '🏢', children }) {
  return (
    <div className="my-4 rounded-xl border border-brand/30 bg-gradient-to-br from-brand/10 to-transparent p-5">
      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-brand">
        <span className="text-lg">{icon}</span> Real-world analogy — {title}
      </div>
      <div className="text-[15px] leading-relaxed text-slate-200">{children}</div>
    </div>
  )
}

/* ---------------- Section headings ---------------- */
export function Section({ n, title, children }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 flex items-baseline gap-2 text-lg font-bold text-white">
        {n != null && <span className="text-sm font-semibold text-brand">{n}.</span>} {title}
      </h3>
      <div className="space-y-3 text-[15px] leading-relaxed text-slate-300">{children}</div>
    </section>
  )
}

export function Term({ children, def }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-block">
      <button onClick={() => setOpen(v => !v)} className="rounded bg-brand/15 px-1 font-semibold text-brand hover:bg-brand/25" title={def}>
        {children}
      </button>
      {open && (
        <span className="absolute left-0 top-full z-30 mt-1 w-72 rounded-lg border border-edge bg-ink p-2.5 text-xs font-normal text-slate-300 shadow-xl">
          {def}
        </span>
      )}
    </span>
  )
}

/* ---------------- Mermaid ---------------- */
export function Mermaid({ chart, caption }) {
  const id = useMemo(() => 'm' + Math.random().toString(36).slice(2, 9), [chart])
  return (
    <figure className="my-5">
      <MermaidRender id={id} chart={chart} />
      {caption && <figcaption className="mt-2 text-center text-xs text-slate-500">{caption}</figcaption>}
    </figure>
  )
}

function MermaidRender({ id, chart }) {
  const [svg, setLocal] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => {
    let cancelled = false
    setLocal(null); setErr(null)
    try {
      ensureMermaid()
      mermaid.render(id + '_svg', chart)
        .then(({ svg }) => { if (!cancelled) setLocal(svg) })
        .catch(e => { if (!cancelled) setErr(String(e?.message || e)) })
    } catch (e) { setErr(String(e)) }
    return () => { cancelled = true }
  }, [id, chart])

  if (err) return <div className="callout-gotcha text-xs">Mermaid could not parse this diagram: {err}</div>
  if (!svg) return <div className="my-5 flex h-40 items-center justify-center rounded-lg border border-edge bg-panel text-xs text-slate-500">Rendering diagram…</div>
  return <div className="mermaid-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
}

/* ---------------- Copyable code ---------------- */
export function Code({ lang = 'sql', title, children }) {
  const [copied, setCopied] = useState(false)
  const text = String(children)
  function copy() {
    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }
  return (
    <div className="my-4 overflow-hidden rounded-lg border border-edge">
      <div className="flex items-center justify-between border-b border-edge bg-ink/70 px-3 py-1.5">
        <span className="mono text-[11px] font-semibold uppercase text-slate-400">{title || lang}</span>
        <button onClick={copy} className="rounded px-2 py-0.5 text-[11px] font-semibold text-slate-400 hover:bg-edge/60 hover:text-white">
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code !m-0 !rounded-none !border-0"><code dangerouslySetInnerHTML={{ __html: tint(text, lang) }} /></pre>
    </div>
  )
}

/** Tiny SQL/Py/JSON/bash tokenizer for cheat-sheet snippets. */
function tint(src, lang) {
  let s = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const slots = []
  const stash = (html) => { slots.push(html); return `\u0000${slots.length - 1}\u0000` }
  s = s.replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"\n]*"|'[^'\n]*'|`[^`]*`)/g, m => stash(`<span class="str">${m}</span>`))
  s = s.replace(/(#[^\n]*|\/\/[^\n]*|--[^\n]*)/g, m => stash(`<span class="cm">${m}</span>`))
  if (lang === 'sql') {
    s = s.replace(/\b(SELECT|FROM|WHERE|JOIN|LEFT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|AS|AND|OR|NOT|NULL|IS|IN|LIKE|CASE|WHEN|THEN|ELSE|END|DISTINCT|UNION|INSERT|INTO|VALUES|CREATE|TABLE|VIEW|WITH|BETWEEN|ASC|DESC|LIMIT)\b/g, '<span class="kw">$1</span>')
  } else if (lang === 'python' || lang === 'py') {
    s = s.replace(/\b(def|return|import|from|as|for|in|if|elif|else|with|print|True|False|None|lambda|class|while|try|except)\b/g, '<span class="kw">$1</span>')
  } else if (lang === 'bash' || lang === 'sh' || lang === 'cli') {
    s = s.replace(/^(\s*)(dsp|npm|pip|cd|export|kubectl|curl|python|git|echo|cat|ls|mkdir|tar)\b/gm, '$1<span class="kw">$2</span>')
    s = s.replace(/(\s)(--?[a-zA-Z-]+)/g, '$1<span class="fn">$2</span>')
  } else if (lang === 'json') {
    s = s.replace(/"([^"]+)":/g, (m, p) => `<span class="fn">"${p}"</span>:`)
  } else if (lang === 'pyspark') {
    s = s.replace(/\b(def|return|import|from|as|for|in|if|else|with|print|True|False|None|class)\b/g, '<span class="kw">$1</span>')
    s = s.replace(/\b(spark|df|delta|format|load|save|write|mode|merge|option)\b/g, '<span class="fn">$1</span>')
  }
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[Number(i)])
}

/* ---------------- UI mockup stepper ---------------- */
export function ClickPath({ steps }) {
  const [i, setI] = useState(0)
  const s = steps[i]
  return (
    <div className="my-5 card overflow-hidden">
      <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-4 py-2.5">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Where to click in SAP {s?.app ? `· ${s.app}` : ''}</span>
        <div className="flex items-center gap-1">
          <span className="mono text-[11px] text-slate-500">{i + 1}/{steps.length}</span>
          <button disabled={i === 0} onClick={() => setI(i - 1)} className="rounded px-1.5 py-0.5 text-xs text-slate-400 hover:bg-edge/60 disabled:opacity-30">←</button>
          <button disabled={i === steps.length - 1} onClick={() => setI(i + 1)} className="rounded px-1.5 py-0.5 text-xs text-slate-400 hover:bg-edge/60 disabled:opacity-30">→</button>
        </div>
      </div>
      <div className="p-4">
        <div className="mb-3 flex items-start gap-3 rounded-lg border border-accent/40 bg-accent/10 p-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-ink">{i + 1}</span>
          <div>
            <p className="font-semibold text-white">{s.title}</p>
            <p className="mt-0.5 text-sm text-slate-300">{s.detail}</p>
          </div>
        </div>
        {/* Fake UI breadcrumb */}
        <div className="mono flex flex-wrap items-center gap-1 text-[11px] text-slate-500">
          {steps.slice(0, i + 1).map((st, k) => (
            <span key={k} className={k === i ? 'text-accent' : ''}>{st.path || st.title}{k < i && <span className="mx-1">›</span>}</span>
          ))}
        </div>
        {s.mock && <MockFrame>{s.mock}</MockFrame>}
      </div>
    </div>
  )
}

export function MockFrame({ children }) {
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-edge bg-ink">
      <div className="flex items-center gap-1.5 border-b border-edge px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-bad/70" /><span className="h-2.5 w-2.5 rounded-full bg-accent/70" /><span className="h-2.5 w-2.5 rounded-full bg-good/70" />
        <span className="ml-2 mono text-[10px] text-slate-500">sap-datasphere.eu10.hana.ondemand.com</span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}

/** Generic Datasphere-ish sidebar mock used inside MockFrame. */
export function DsShell({ active, children }) {
  const items = ['Welcome', 'Data Builder', 'Business Builder', 'Reports', 'Administration']
  return (
    <div className="flex gap-2 text-[11px]">
      <div className="w-32 shrink-0 space-y-0.5 rounded-md bg-panel p-1.5">
        {items.map(it => (
          <div key={it} className={`rounded px-2 py-1 ${it === active ? 'bg-brand/20 font-semibold text-white' : 'text-slate-400'}`}>{it}</div>
        ))}
      </div>
      <div className="flex-1 rounded-md bg-panel p-2 text-slate-300">{children}</div>
    </div>
  )
}

/* ---------------- Table ---------------- */
export function CompareTable({ columns, rows, caption }) {
  return (
    <div className="my-5 overflow-x-auto rounded-lg border border-edge">
      <table className="data">
        <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((cell, j) => <td key={j} className={j === 0 ? 'font-semibold text-white' : ''}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {caption && <p className="border-t border-edge px-3 py-2 text-[11px] text-slate-500">{caption}</p>}
    </div>
  )
}