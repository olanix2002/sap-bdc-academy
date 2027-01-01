/**
 * Reusable SQL / Data Sandbox.
 *
 * Props:
 *   labId      – unique id for persisted state
 *   tables     – array of table names shown in the schema explorer (default all)
 *   starterSql – SQL pre-filled on first visit
 *   hint       – hint text for "Show Hint"
 *   check      – (rows) => { ok: boolean, message: string } for "Check Answer"
 *   goal       – task description shown above the editor
 *   compact    – smaller padding when embedded inside a lesson tab
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Play, Lightbulb, CheckCircle2, RotateCcw, Database, Table2, ChevronDown, ChevronRight, Copy, Eraser } from 'lucide-react'
import { runSQL, resetTables, formatCell, SAMPLE_QUERIES, TABLES, TABLE_DOCS, MARA, VBAK, VBAP, KNA1 } from '../lib/samples.js'
import { useProgress } from '../lib/progress.js'

const ALL_TABLES = ['MARA', 'MAKT', 'T001W', 'KNA1', 'VBAK', 'VBAP', 'VBAK_LOG', 'DELTA_QUEUE']

/** Very small SQL syntax highlighter (keywords / strings / comments / functions). */
function highlight(sql) {
  const KW = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|ON|GROUP|BY|ORDER|HAVING|AS|AND|OR|NOT|NULL|IS|IN|LIKE|CASE|WHEN|THEN|ELSE|END|DISTINCT|UNION|ALL|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|LIMIT|OFFSET|WITH|BETWEEN|ASC|DESC)\b/gi
  const FN = /\b(COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|CAST|CONCAT|UPPER|LOWER|LENGTH|SUBSTR|TOTAL)\s*\(/gi
  let out = sql
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  // tokenize by scanning; simple regex replacements are safe enough because we replace comment/string first
  const tokens = []
  out = out.replace(/('[^']*')|(--[^\n]*)/g, (m, s, c) => {
    tokens.push(s ? `<span class="str">${s}</span>` : `<span class="cm">${c}</span>`)
    return `\u0000${tokens.length - 1}\u0000`
  })
  out = out.replace(KW, '<span class="kw">$1</span>')
  out = out.replace(FN, (m) => `<span class="fn">${m.slice(0, -1)}</span>(`)
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)])
  return out
}

export default function SqlSandbox({
  labId = 'global',
  tables = ALL_TABLES,
  starterSql = '',
  hint = '',
  check = null,
  goal = null,
  compact = false,
  showSavedQueries = true
}) {
  const { progress, saveLab } = useProgress()
  const saved = progress.labStates?.[labId]
  const [sql, setSql] = useState(saved?.sql ?? starterSql)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [ms, setMs] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [verdict, setVerdict] = useState(null)
  const [openTable, setOpenTable] = useState('MARA')
  const [preview, setPreview] = useState(null)
  const editorRef = useRef(null)
  const preRef = useRef(null)

  useEffect(() => { saveLab(labId, { sql }) }, [sql]) // eslint-disable-line

  const rows = result?.rows ?? []
  const cols = result?.cols ?? []

  function run() {
    setError(null)
    setVerdict(null)
    try {
      const t0 = performance.now()
      const res = runSQL(sql.trim().replace(/;\s*$/, '') + '')
      const t1 = performance.now()
      if (!Array.isArray(res)) throw new Error('Query returned no rows.')
      setResult({ rows: res.slice(0, 500), cols: res.length ? Object.keys(res[0]) : [] })
      setMs((t1 - t0).toFixed(1))
    } catch (e) {
      setError(e.message || String(e))
      setResult(null)
    }
  }

  function doCheck() {
    if (!check) return
    if (!result) { run() }
    const v = check(sql, result)
    setVerdict(v)
  }

  useEffect(() => { if (check && result) doCheck() }, [result]) // eslint-disable-line

  function copy() {
    navigator.clipboard?.writeText(sql)
  }

  return (
    <div className={`grid gap-4 ${compact ? 'lg:grid-cols-[1fr_260px]' : 'lg:grid-cols-[1fr_300px]'}`}>
      {/* ---------------- Editor + results ---------------- */}
      <div className="space-y-4">
        {goal && (
          <div className="callout-note">
            <p className="text-sm"><span className="font-bold text-brand">Task:</span> {goal}</p>
          </div>
        )}

        <div className="card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Database size={14} className="text-brand" /> SQL Sandbox — AlaSQL (in-browser, no network)
            </div>
            <div className="flex items-center gap-1.5">
              <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={copy} title="Copy SQL"><Copy size={13} /> Copy</button>
              <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => setSql('')} title="Clear"><Eraser size={13} /> Clear</button>
              <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => { resetTables(); setResult(null); setError(null); setVerdict(null) }} title="Reset sample data"><RotateCcw size={13} /> Reset data</button>
            </div>
          </div>

          <div className="relative overflow-hidden">
            <div
              ref={preRef}
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden whitespace-pre-wrap break-words px-4 py-3 font-mono text-[13px] leading-relaxed"
              aria-hidden
              dangerouslySetInnerHTML={{ __html: highlight(sql) + '\n' }}
            />
            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run() }
                if (e.key === 'Tab') { e.preventDefault(); const s = e.target.selectionStart; setSql(sql.slice(0, s) + '   ' + sql.slice(e.target.selectionEnd)); setTimeout(() => editorRef.current?.setSelectionRange?.(s + 3, s + 3), 0) }
              }}
              spellCheck={false}
              onScroll={(e) => {
                if (preRef.current) {
                  preRef.current.scrollTop = e.target.scrollTop
                  preRef.current.scrollLeft = e.target.scrollLeft
                }
              }}
              className="relative z-10 block h-64 max-h-96 w-full overflow-y-auto resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed text-transparent caret-white outline-none"
              placeholder="-- Write your SAP-style SQL here. Ctrl+Enter runs it."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-edge bg-ink/60 px-3 py-2.5">
            <button className="btn-primary !py-1.5" onClick={run}><Play size={15} /> Run Query</button>
            {hint && <button className="btn-ghost !py-1.5" onClick={() => setShowHint((v) => !v)}><Lightbulb size={15} className="text-accent" /> Show Hint</button>}
            {check && <button className="btn-accent !py-1.5" onClick={doCheck}><CheckCircle2 size={15} /> Check Answer</button>}
            <span className="ml-auto text-[11px] text-slate-500"><span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> to run</span>
          </div>

          {showHint && hint && (
            <div className="border-t border-edge bg-accent/5 px-4 py-3 text-sm text-amber-100/90">
              <span className="mr-1 font-bold text-accent">Hint:</span>{hint}
            </div>
          )}

          {verdict && (
            <div className={`border-t border-edge px-4 py-3 text-sm ${verdict.ok ? 'bg-good/10 text-good' : 'bg-bad/10 text-bad'}`}>
              {verdict.ok ? '✓ Correct — ' : '✗ Not yet — '}{verdict.message}
            </div>
          )}

          {error && <div className="border-t border-edge bg-bad/10 px-4 py-3 text-sm text-bad">SQL error: {error}</div>}

          {result && (
            <div className="border-t border-edge">
              <div className="flex items-center justify-between px-4 py-2 text-[11px] text-slate-400">
                <span><b className="text-good">{rows.length}</b> row{rows.length === 1 ? '' : 's'} · {cols.length} column{cols.length === 1 ? '' : 's'} {rows.length === 500 && '(showing first 500)'}</span>
                <span>Executed in <b className="mono text-slate-200">{ms} ms</b></span>
              </div>
              <div className="max-h-[340px] overflow-auto">
                <table className="data">
                  <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        {cols.map((c) => {
                          const v = r[c]
                          const neg = typeof v === 'number' && v < 0
                          return <td key={c} className={neg ? 'text-bad' : ''}>{formatCell(v)}</td>
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ---------------- Schema explorer ---------------- */}
      <aside className="space-y-2">
        <div className="card overflow-hidden">
          <div className="border-b border-edge bg-ink/60 px-3 py-2 text-xs font-semibold text-slate-400">
            <Table2 size={13} className="mr-1 inline text-brand" /> Sample Tables ({MARA.length + VBAK.length + VBAP.length + KNA1.length} rows seeded)
          </div>
          <div className="max-h-[420px] overflow-auto p-1.5">
            {tables.filter((t) => ALL_TABLES.includes(t)).map((t) => {
              const open = openTable === t
              const doc = TABLE_DOCS[t]
              return (
                <div key={t} className="mb-1">
                  <button
                    onClick={() => setOpenTable(open ? null : t)}
                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-edge/50 ${open ? 'bg-edge/60 text-white' : 'text-slate-300'}`}
                  >
                    {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    <span className="mono font-bold text-brand">{t}</span>
                    <span className="ml-auto text-[10px] text-slate-500">{doc.rows} rows</span>
                  </button>
                  {open && (
                    <div className="px-2 pb-2 text-xs">
                      <p className="mb-1 text-slate-400">{doc.label}</p>
                      <div className="mb-1.5 flex flex-wrap gap-1">
                        {doc.cols.map((c) => (
                          <button key={c} onClick={() => setSql((s) => s + (s && !s.endsWith('\n') ? ' ' : '') + c + ' ')} className="rounded bg-ink px-1.5 py-0.5 mono text-[10px] text-slate-300 hover:bg-brand/20 hover:text-white" title="Click to insert column">{c}</button>
                        ))}
                      </div>
                      <ul className="list-disc pl-4 text-[11px] text-slate-400">
                        {doc.notes.map((n, i) => <li key={i} className="mb-0.5">{n}</li>)}
                      </ul>
                      <button className="mt-1 w-full rounded border border-edge py-1 text-[11px] hover:bg-edge/60" onClick={() => setSql(`SELECT * FROM ${t}\nLIMIT 20`)}>SELECT * FROM {t}</button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {showSavedQueries && (
          <div className="card overflow-hidden">
            <div className="border-b border-edge bg-ink/60 px-3 py-2 text-xs font-semibold text-slate-400">Saved sample queries</div>
            <div className="space-y-0.5 p-1.5">
              {SAMPLE_QUERIES.map((q) => (
                <button key={q.title} onClick={() => { setSql(q.sql); setResult(null); setVerdict(null) }} className="block w-full rounded-md px-2 py-1.5 text-left text-xs text-slate-300 hover:bg-edge/50 hover:text-white">
                  {q.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}

/** Standalone full-page sandbox. */
export function GlobalSandbox() {
  return <SqlSandbox labId="global" />
}