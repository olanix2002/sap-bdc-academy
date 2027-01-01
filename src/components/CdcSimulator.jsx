/**
 * CdcSimulator — interactive delta/CDC lab.
 *
 * Three panes mirroring a real replication pipeline:
 *   SOURCE  →  DELTA QUEUE (ODQ-style)  →  TARGET replica
 *
 * You mutate the source (insert / update / delete), watch the change record land
 * in the queue, then "process delta" to apply it to the target. Delete handling is
 * toggleable (after-image vs. no-delete-support) so the classic correctness trap is
 * visible rather than described.
 *
 * Two datasets share the same mechanics:
 *   dataset="sap"         (default) — VBAK/VBAK_LOG/DELTA_QUEUE, used by m2l3
 *   dataset="clearspring" — ClearSpring Water orders, used by m2l2
 * Runs against an isolated in-memory AlaSQL db — never touches the global sandbox.
 * AlaSQL is a simulation and differs from SAP HANA SQL. The "after-image" toggle
 * and delta queue are teaching simplifications, not a documented SAP setting or
 * a specific SAP CDC implementation. Real CDC can be log-based or trigger-based
 * (ABAP CDS views); DHCDCMON and DHRDBMON run on the ABAP source system.
 */
import { useMemo, useRef, useState } from 'react'
import { Play, RotateCcw, PlusCircle, PencilLine, Trash2, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { createSandboxDb, execOn, formatCell } from '../lib/samples.js'

const CONFIGS = {
  sap: {
    seeds: ['VBAK', 'VBAK_LOG', 'DELTA_QUEUE', 'VBAK_TARGET'],
    sourceTable: 'VBAK',
    targetTable: 'VBAK_TARGET',
    cols: ['VBELN', 'AUART', 'KUNNR', 'NETWR', 'LFSTA'],
    sourcePane: 'SOURCE · VBAK',
    sourceSub: 'on-premise S/4HANA',
    queuePane: 'DELTA QUEUE · ODQ',
    targetPane: 'TARGET · replica',
    pointer: 'change pointer',
    newRow: () => {
      const vbeln = '0099' + String(Math.floor(Math.random() * 9000) + 1000)
      const netwr = Math.round((Math.random() * 90000 + 5000) * 100) / 100
      return { VBELN: vbeln, AUART: 'OR', KUNNR: '100001', NETWR: netwr, LFSTA: 'A' }
    },
    initTarget: null
  },
  clearspring: {
    seeds: ['CS_REPL_SOURCE'],
    sourceTable: 'CS_REPL_SOURCE',
    targetTable: 'CS_REPL_TARGET',
    cols: ['VBELN', 'KUNNR', 'MATNR', 'KWMENG', 'NETWR'],
    sourcePane: 'SOURCE · ClearSpring orders',
    sourceSub: 'S/4HANA sales header (simulated)',
    queuePane: 'DELTA QUEUE (simplified)',
    targetPane: 'TARGET · Datasphere replica',
    pointer: 'delta record',
    newRow: () => {
      const vbeln = 'CS-9000' + String(Math.floor(Math.random() * 90) + 10)
      const cases = Math.floor(Math.random() * 30) + 5
      const netwr = Math.round(cases * 24 * 100) / 100
      return { VBELN: vbeln, KUNNR: 'CS-CUST-01', MATNR: 'CS-WTR-24', KWMENG: cases, NETWR: netwr }
    },
    initTarget: (db) => {
      db.exec('CREATE TABLE CS_REPL_TARGET (VBELN TEXT, KUNNR TEXT, MATNR TEXT, KWMENG REAL, NETWR REAL)')
    }
  }
}

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ')

export default function CdcSimulator({ labId = 'cdc', dataset = 'sap' }) {
  const cfg = CONFIGS[dataset] || CONFIGS.sap
  const dbRef = useRef(null)
  const [tick, setTick] = useState(0)
  const [queue, setQueue] = useState([])
  const [log, setLog] = useState([])
  const [afterImage, setAfterImage] = useState(true)
  const [seq, setSeq] = useState(100)

  if (!dbRef.current) {
    const db = createSandboxDb(cfg.seeds)
    cfg.initTarget?.(db)
    dbRef.current = db
  }
  const db = dbRef.current
  const sel = cfg.cols.join(', ')

  const source = useMemo(() => {
    try { return execOn(db, `SELECT ${sel} FROM ${cfg.sourceTable} ORDER BY VBELN`) } catch { return [] }
  }, [tick]) // eslint-disable-line

  const target = useMemo(() => {
    try { return execOn(db, `SELECT ${sel} FROM ${cfg.targetTable} ORDER BY VBELN`) } catch { return [] }
  }, [tick]) // eslint-disable-line

  function pushLog(text, kind = 'info') {
    setLog((l) => [{ t: now(), text, kind }, ...l].slice(0, 12))
  }

  function enqueue(op, vbeln, value) {
    const id = String(seq + 1).padStart(10, '0')
    setSeq((s) => s + 1)
    setQueue((q) => [...q, { SEQ: id, OP: op, VBELN: vbeln, VALUE: value, TS: now() }])
    return id
  }

  function insertRow() {
    const row = cfg.newRow()
    const vals = cfg.cols.map(c => row[c])
    execOn(db, `INSERT INTO ${cfg.sourceTable} (${sel}) VALUES (${cfg.cols.map(() => '?').join(', ')})`, vals)
    const id = enqueue('INSERT', row.VBELN, row.NETWR)
    pushLog(`INSERT ${row.VBELN} (${row.NETWR}) → ${cfg.pointer} 1 → queue entry ${id}`, 'good')
    setTick((t) => t + 1)
  }

  function updateRow() {
    const row = source[source.length - 1] || source[0]
    if (!row) return
    const delta = Math.round((Math.random() * (dataset === 'clearspring' ? 240 : 5000) + 100) * 100) / 100
    const newNetwr = Math.round((row.NETWR + delta) * 100) / 100
    execOn(db, `UPDATE ${cfg.sourceTable} SET NETWR = ? WHERE VBELN = ?`, [newNetwr, row.VBELN])
    const id = enqueue('UPDATE', row.VBELN, newNetwr)
    pushLog(`UPDATE ${row.VBELN}: NETWR ${formatCell(row.NETWR)} → ${formatCell(newNetwr)} → ${cfg.pointer} 2 → queue ${id}`, 'info')
    setTick((t) => t + 1)
  }

  function deleteRow() {
    const row = source[source.length - 1] || source[0]
    if (!row) return
    execOn(db, `DELETE FROM ${cfg.sourceTable} WHERE VBELN = ?`, [row.VBELN])
    const id = enqueue('DELETE', row.VBELN, null)
    pushLog(
      afterImage
        ? `DELETE ${row.VBELN} → ${cfg.pointer} 3 captured WITH after-image → queue ${id}. Target can remove the row.`
        : `DELETE ${row.VBELN} → captured WITHOUT after-image. If the target cannot see the delete, this row stays forever — the classic CDC correctness trap.`,
      afterImage ? 'good' : 'warn'
    )
    setTick((t) => t + 1)
  }

  function initialLoad() {
    try {
      execOn(db, `DELETE FROM ${cfg.targetTable}`)
      execOn(db, `INSERT INTO ${cfg.targetTable} (${sel}) SELECT ${sel} FROM ${cfg.sourceTable}`)
      const n = source.length
      pushLog(`Initial full load: ${n} source rows copied into the target. From here on, deltas keep it in sync.`, 'good')
      setTick((t) => t + 1)
    } catch (err) {
      pushLog('Initial load failed: ' + (err.message || err), 'warn')
    }
  }

  function processDelta() {
    if (!queue.length) { pushLog('Nothing pending in the queue.', 'info'); return }
    let applied = 0
    for (const e of queue) {
      try {
        if (e.OP === 'INSERT') {
          const row = execOn(db, `SELECT ${sel} FROM ${cfg.sourceTable} WHERE VBELN = ?`, [e.VBELN])[0]
          if (row) {
            execOn(db, `INSERT INTO ${cfg.targetTable} (${sel}) VALUES (${cfg.cols.map(() => '?').join(', ')})`, cfg.cols.map(c => row[c]))
            applied++
          } else {
            pushLog(`INSERT ${e.VBELN} skipped — row no longer in source.`, 'warn')
          }
        } else if (e.OP === 'UPDATE') {
          const r = execOn(db, `SELECT COUNT(*) c FROM ${cfg.targetTable} WHERE VBELN = ?`, [e.VBELN])[0]
          if (r.c > 0) execOn(db, `UPDATE ${cfg.targetTable} SET NETWR = ? WHERE VBELN = ?`, [e.VALUE, e.VBELN])
          else {
            const row = execOn(db, `SELECT ${sel} FROM ${cfg.sourceTable} WHERE VBELN = ?`, [e.VBELN])[0]
            if (row) execOn(db, `INSERT INTO ${cfg.targetTable} (${sel}) VALUES (${cfg.cols.map(() => '?').join(', ')})`, cfg.cols.map(c => row[c]))
          }
          applied++
        } else if (e.OP === 'DELETE') {
          if (afterImage) { execOn(db, `DELETE FROM ${cfg.targetTable} WHERE VBELN = ?`, [e.VBELN]); applied++ }
          else pushLog(`DELETE ${e.VBELN} skipped — after-image disabled, target keeps a stale row.`, 'warn')
        }
      } catch (err) {
        pushLog('Apply failed: ' + (err.message || err), 'warn')
      }
    }
    pushLog(`Delta processed: ${applied}/${queue.length} queue entries applied to target.`, 'good')
    setQueue([])
    setTick((t) => t + 1)
  }

  function reset() {
    const db = createSandboxDb(cfg.seeds)
    cfg.initTarget?.(db)
    dbRef.current = db
    setQueue([])
    setLog([])
    setSeq(100)
    setTick((t) => t + 1)
  }

  // Positive drift = target has MORE rows than source (ghost rows from missed deletes).
  const drift = target.length - source.length

  return (
    <div className="space-y-4" data-cdc-dataset={dataset}>
      {/* Controls */}
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Mutate the source:</span>
        <button className="btn-ghost !py-1.5 !text-xs" onClick={initialLoad}><ArrowRight size={14} className="text-good" /> Initial Load</button>
        <button className="btn-ghost !py-1.5 !text-xs" onClick={insertRow}><PlusCircle size={14} className="text-good" /> Insert</button>
        <button className="btn-ghost !py-1.5 !text-xs" onClick={updateRow}><PencilLine size={14} className="text-brand" /> Update</button>
        <button className="btn-ghost !py-1.5 !text-xs" onClick={deleteRow}><Trash2 size={14} className="text-bad" /> Delete</button>
        <span className="mx-1 h-5 w-px bg-edge" />
        <button className="btn-primary !py-1.5 !text-xs" onClick={processDelta}><Play size={14} /> Process Delta</button>
        <button className="btn-ghost !py-1.5 !text-xs" onClick={reset}><RotateCcw size={13} /> Reset</button>
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={afterImage} onChange={(e) => setAfterImage(e.target.checked)} className="accent-brand" />
          CDC captures <b className="text-white">after-image</b> (needed to apply deletes)
        </label>
      </div>

      {!afterImage && (
        <div className="callout-gotcha !py-2.5 text-xs">
          <AlertTriangle size={13} className="mr-1 inline text-bad" />
          After-image is OFF. Deletes cannot be propagated — the target will silently keep rows the source no longer has. This is why "timestamp-based delta" is not the same as CDC.
        </div>
      )}

      {/* Three panes */}
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <Pane title={cfg.sourcePane} sub={cfg.sourceSub} rows={source} cols={cfg.cols} accent="text-brand" />
        <ArrowRight className="hidden self-center text-slate-600 lg:block" size={20} />
        <Pane title={cfg.queuePane} sub={`${queue.length} pending`} rows={queue} cols={['SEQ', 'OP', 'VBELN', 'VALUE', 'TS']} accent="text-accent" empty="Queue empty — mutate the source, then Process Delta." />
        <ArrowRight className="hidden self-center text-slate-600 lg:block" size={20} />
        <Pane title={cfg.targetPane} sub={`${target.length} rows${drift !== 0 ? ` · drift ${drift > 0 ? '+' : ''}${drift}` : ' · in sync'}`} rows={target} cols={cfg.cols} accent="text-good" />
      </div>

      {/* Explanation log */}
      <div className="card overflow-hidden">
        <div className="border-b border-edge bg-ink/60 px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-400">What just happened</div>
        <div className="max-h-52 overflow-y-auto p-2 text-[12.5px]">
          {log.length === 0 && <p className="px-2 py-1 text-slate-500">Insert, update or delete a source row to see the change record, the queue entry, and how the target reacts.</p>}
          {log.map((l, i) => (
            <div key={i} className={`flex items-start gap-2 rounded px-2 py-1 ${l.kind === 'warn' ? 'text-bad' : l.kind === 'good' ? 'text-good' : 'text-slate-300'}`}>
              {l.kind === 'warn' ? <AlertTriangle size={13} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={13} className="mt-0.5 shrink-0 opacity-60" />}
              <span><span className="mono mr-2 text-[10px] text-slate-600">{l.t.slice(11)}</span>{l.text}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-slate-500">
        AlaSQL is a simulation and differs from SAP HANA SQL. Simplified teaching model: CDC can be log-based or trigger-based (ABAP CDS views);
        the after-image toggle is not a documented SAP setting. Source-side monitors (DHCDCMON, DHRDBMON) run on the ABAP source system. (Unverified)
      </p>
    </div>
  )
}

function Pane({ title, sub, rows, cols, accent, empty }) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-3 py-2">
        <span className={`text-[11px] font-bold uppercase tracking-wide ${accent}`}>{title}</span>
        <span className="text-[10px] text-slate-500">{sub}</span>
      </div>
      <div className="max-h-64 overflow-auto">
        {rows.length === 0 ? (
          <p className="p-3 text-[11px] text-slate-600">{empty || 'No rows.'}</p>
        ) : (
          <table className="data !text-[11px]">
            <thead><tr>{cols.map((c) => <th key={c} className="!px-2 !py-1">{c}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>{cols.map((c) => <td key={c} className="!px-2 !py-1">{formatCell(r[c])}</td>)}</tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
