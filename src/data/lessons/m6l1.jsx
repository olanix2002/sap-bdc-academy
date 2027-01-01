/**
 * Module 6, Lesson 1 — Playbook: Replication Flow Stuck or DATA_NOT_READY
 * Interactive step-by-step triage simulator over a realistic incident ticket.
 */
import { useState } from 'react'
import { Stethoscope, CheckCircle2, XCircle, RotateCcw, Ticket } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'
import { useProgress } from '../../lib/progress.js'

/* ------------------------------------------------------------------ */
/* Triage simulator                                                    */
/* ------------------------------------------------------------------ */
const STEPS = [
 {
 id: 'classify',
 title: 'Classify the source and engine',
 detail: 'Is this a DB source (HANA, SQL Server) or an ABAP source (S/4HANA)? On ABAP the engine is either ODP-based extraction or an SLT/CDC engine with an RDBMS buffer (DHRDB / LTRDB). The engine decides every check that follows.',
 tool: 'Source connection details + replication flow metadata',
 right: 'Confirmed: ABAP VBAK/VBAP over ODP-CDC with an RDB buffer. Every later check now has a target.'
 },
 {
 id: 'odq',
 title: 'Check ODQMON only on this ODP/ODQ path',
 detail: 'This ticket is explicitly an ODP-CDC / RDB-buffer path, so ODQMON is relevant here — it shows the delta queue per ODP context and subscription. It is NOT the default first check for every Replication Flow: start with the flow run/monitor, and check DHCDCMON/DHRDBMON on the ABAP source for capture/buffer. A jammed subscription stops change data before it reaches the buffer.',
 tool: 'ODQMON',
 right: 'Subscription found but stuck in error state — reinitialization of the subscription is queued as the fix.'
 },
 {
 id: 'runtime',
 title: 'Check SM50 work processes and runtime limits',
 detail: 'SM50 shows dialog work processes actually running the load. Compare against the runtime limits: MAX_APE_SESSIONS (max sessions the ABAP engine may use) and RMS_MAX_PARTITIONS (partition fan-out). A load scheduled with more partitions than the limit permits simply never starts.',
 tool: 'SM50 · DHBAS_RUNTIME / LTBAS_RUNTIME parameters',
 right: 'MAX_APE_SESSIONS = 4 but the flow requests 8 partitions — the job waits for a permit that never comes.'
 },
 {
 id: 'buffer',
 title: 'Inspect the CDC buffer for stalled packages',
 detail: 'DHCDCMON and DHRDBMON run on the ABAP source system: DHCDCMON monitors CDC capture (log-based where supported, trigger-based for ABAP CDS views) and DHRDBMON monitors the RDB delta buffer — not non-SAP source databases. SLG1 carries the application log. A package stuck mid-apply explains 0% progress even when the queue is healthy.',
 tool: 'DHCDCMON · DHRDBMON · SLG1',
 right: 'One buffer package has been reprocessed 37 times with a dump in the log. Fix the dump, clear the package, resume.'
 }
]

const DECOYS = [
 { id: 'restart', label: 'Restart the whole replication flow from scratch', why: 'A restart wipes delta progress and may re-trigger the same failure. Diagnose first, restart last.' },
 { id: 'reconnect', label: 'Recreate the Cloud Connector tunnel', why: 'If SM50 shows work processes, connectivity is fine — this check belongs to connection errors, not DATA_NOT_READY.' },
 { id: 'space', label: 'Delete unused tables to free space', why: 'Space pressure is a different failure class. Nothing in the ticket points at storage.' }
]

function TriageSim() {
 const { progress, saveLab } = useProgress()
 const saved = progress.labStates?.['m6l1-lab'] || {}
 const [done, setDone] = useState(saved.done || [])
 const [verdict, setVerdict] = useState(null)
 const [flash, setFlash] = useState(null)

 function persist(next) { setDone(next); saveLab('m6l1-lab', { done: next }) }

 function pick(stepId) {
 const expected = STEPS[done.length]?.id
 if (stepId === expected) {
 const next = [...done, stepId]
 persist(next)
 const s = STEPS.find(x => x.id === stepId)
 setVerdict({ kind: 'good', text: `${s.tool} — ${s.right}` })
 if (next.length === STEPS.length) setFlash('ROOT CAUSE FOUND')
 } else {
 setVerdict({ kind: 'bad', text: `Out of order. Step ${done.length + 1} should be "${STEPS[done.length].title}" — ${STEPS[done.length].detail.split('.')[0]}.` })
 }
 }

 function pickDecoy(d) {
 setVerdict({ kind: 'bad', text: d.why })
 }

 function reset() { persist([]); setVerdict(null); setFlash(null) }

 return (
 <div className="card overflow-hidden">
 <div className="flex flex-wrap items-center justify-between gap-2 border-b border-edge bg-ink/60 px-4 py-2.5">
 <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
 <Stethoscope size={14} className="text-bad" /> Incident triage — pick the next diagnostic check
 </span>
 <div className="flex items-center gap-2">
 <span className="mono text-[11px] text-slate-500">{done.length}/{STEPS.length}</span>
 <button onClick={reset} className="btn-ghost !px-2 !py-1 !text-xs"><RotateCcw size={13} /> Reset</button>
 </div>
 </div>

 {/* Incident ticket */}
 <div className="border-b border-edge bg-bad/5 p-4">
 <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-bad">
 <Ticket size={13} /> Ticket INC-48213 · P2 · opened 07:12
 </div>
 <p className="text-[13px] leading-relaxed text-slate-200">
 <b className="text-white">Initial load stuck at 0%.</b> Replication flow <span className="mono text-accent">RF_S4H_SD_SALES</span>
 (source: on-prem S/4HANA ABAP via Cloud Connector; tables <span className="mono">VBAK</span>/<span className="mono">VBAP</span>)
 has been "running" for 6 hours with progress 0%. Monitor shows <span className="mono text-bad">DATA_NOT_READY</span> on the
 delta channel. Business needs order-to-cash dashboards by tomorrow. No connection errors — the flow starts, then nothing happens.
 </p>
 </div>

 <div className="grid gap-3 p-4 md:grid-cols-2">
 <div className="space-y-2">
 <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Diagnostic checks</p>
 {STEPS.map((s, i) => {
 const isDone = done.includes(s.id)
 const isNext = i === done.length
 return (
 <button key={s.id} onClick={() => pick(s.id)} disabled={isDone}
 className={`w-full rounded-lg border px-3 py-2.5 text-left text-[13px] transition ${
 isDone ? 'border-good/50 bg-good/10 text-good'
 : 'border-edge bg-ink/50 text-slate-300 hover:border-brand/50'
 }`}>
 <span className="flex items-start gap-2">
 {isDone ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> : <span className="mono mt-0.5 shrink-0 text-brand">{i + 1}.</span>}
 <span>
 <b>{s.title}</b>
 <span className="mt-0.5 block text-[11px] text-slate-500 mono">{s.tool}</span>
 {isNext && <span className="mt-1 block text-[12px] leading-relaxed text-slate-400">{s.detail}</span>}
 </span>
 </span>
 </button>
 )
 })}
 <p className="pt-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">Tempting shortcuts</p>
 {DECOYS.map(d => (
 <button key={d.id} onClick={() => pickDecoy(d)}
 className="w-full rounded-lg border border-bad/20 bg-ink/30 px-3 py-2 text-left text-[12px] text-slate-400 transition hover:border-bad/50 hover:text-slate-300">
 ✗ {d.label}
 </button>
 ))}
 </div>

 <div className="space-y-3">
 <div className="rounded-lg border border-edge bg-ink/60 p-3">
 <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">Triage log</p>
 {verdict ? (
 <p className={`text-[13px] leading-relaxed ${verdict.kind === 'good' ? 'text-good' : 'text-bad'}`}>
 {verdict.kind === 'good' ? '✓ ' : '✗ '}{verdict.text}
 </p>
 ) : (
 <p className="text-[13px] text-slate-500">Pick check 1, or a shortcut, to begin.</p>
 )}
 </div>
 {flash && (
 <div className="callout-tip p-3">
 <p className="flex items-center gap-2 text-[13px] font-bold text-good"><CheckCircle2 size={15} /> {flash}</p>
 <p className="mt-1 text-[12px] text-slate-400">
 Root cause: partition request exceeded <span className="mono">MAX_APE_SESSIONS</span> and one CDC buffer package dumps.
 Resolution: raise sessions (or lower partition count), fix the dump, clear the package, resume. Total time from ticket
 to recovery when following this order: <b className="text-white">under 45 minutes</b>. Guessing order: days.
 </p>
 </div>
 )}
 <div className="rounded-lg border border-edge bg-ink/40 p-3 text-[12px] leading-relaxed text-slate-400">
 <b className="text-slate-200">Why the order matters:</b> each check narrows a different layer — engine (what is supposed
 to move), queue (is change data even arriving), runtime (can the engine work), buffer (is work stalling). Skipping a layer
 is how engineers end up restarting flows for runtime-permit problems.
 </div>
 </div>
 </div>
 </div>
 )
}

/* ------------------------------------------------------------------ */
/* Tab nodes                                                           */
/* ------------------------------------------------------------------ */
const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 A data pipeline has stalled at 0% and the business wants it fixed <em>now</em>. The tempting move — hit restart and hope — destroys progress and hides the evidence. This lesson is a triage playbook: work through one realistic incident ticket step by step, learn which monitor answers which question, and practice the senior habit of gathering evidence <em>before</em> touching anything. By the end you can explain a stuck flow to a stakeholder without jargon: "here is which station is broken, and here is the proof."
 </Callout>
 <Analogy title="the stalled delivery truck">
 <p>
 A replication flow stuck at 0% with <Term def="Status shown when the delta queue or buffer has produced nothing consumable yet — the flow waits rather than fails.">DATA_NOT_READY</Term>{' '}
 is like a delivery truck parked at the depot with an empty cargo bay. The truck started (no connection error), so the
 engine is alive — but nothing is being loaded. Before you chase the truck, you check four stations in order:
 </p>
 <ul className="mt-2 list-disc space-y-1.5 pl-5">
 <li><b className="text-brand">Is the dispatcher even sending orders?</b> — the ODP subscription in <b>ODQMON</b>.</li>
 <li><b className="text-accent">Does the depot have enough loading bays?</b> — <b>SM50</b> work processes vs. runtime limits.</li>
 <li><b className="text-good">Is cargo stuck on the dock floor?</b> — stalled packages in the CDC buffer (<b>DHCDCMON</b> / <b>DHRDBMON</b>).</li>
 <li><b className="text-bad">What does the depot logbook say?</b> — <b>SLG1</b> application log.</li>
 </ul>
 <p className="mt-2">
 The senior move is refusing to restart anything until you know <em>which</em> station is broken. Restarts destroy delta
 progress and often re-trigger the same failure — they are the <em>last</em> step, not the first.
 </p>
 </Analogy>

 <Section n={1} title="First: know the engine you are triaging">
 <p>
 A stuck flow can fail at four very different layers, and the source category decides which layers exist:
 </p>
 <CompareTable
 columns={['Source category', 'Engine', 'Where change data lands first']}
 rows={[
 ['DB (HANA, SQL Server…)', 'Direct read / ODP-like delta', 'Delta queue or snapshot on the connection side'],
 ['ABAP (S/4HANA) — ODP', 'ODP-CDC extraction', 'ODQ subscription → buffer'],
 ['ABAP (S/4HANA) — SLT/CDC', 'SLT/CDC with RDBMS buffer', 'RDB buffer tables (DHRDB / LTRDB) → flow']
 ]}
 caption="Same symptom (0%, DATA_NOT_READY), three different first checks. Identify the engine before touching any monitor."
 />
 </Section>

 <Callout kind="gotcha" title="The restart reflex">
 The most expensive mistake in replication triage is restarting the flow as step one. You lose delta progress, you hide
 the evidence in the logs you needed, and if the cause was a runtime limit you have just restarted into the same wall —
 now with an empty queue and a reinitialization to babysit.
 </Callout>

 <Section n={2} title="The four monitors, one sentence each">
 <ul className="list-disc space-y-1.5 pl-5">
 <li><b>Replication Flow run/monitor</b> — start here for any Replication Flow incident, before source-side T-codes.</li>
 <li><b>ODQMON</b> — ODP delta queues and subscriptions on an ODQ/ODP-based path only; <b>not</b> the default check for every Replication Flow.</li>
 <li><b>SM50 + DHBAS_RUNTIME / LTBAS_RUNTIME</b> — dialog work processes vs. <span className="mono">MAX_APE_SESSIONS</span> and <span className="mono">RMS_MAX_PARTITIONS</span>; the permit layer where jobs silently wait.</li>
 <li><b>DHCDCMON / DHRDBMON</b> — run on the ABAP source system: DHCDCMON for CDC capture (log-based or trigger-based for CDS views), DHRDBMON for the RDB delta buffer (not non-SAP sources).</li>
 <li><b>SLG1</b> — application log with the object/subobject that names the actual dump.</li>
 </ul>
 </Section>
 </>
)

const visuals = (
 <>
 <Section title="Triage decision tree — DATA_NOT_READY on an ABAP flow">
 <Mermaid
 chart={`flowchart TD
 START["Flow stuck at 0%<br/>DATA_NOT_READY"] --> Q1{"Source category?"}
 Q1 -->|"DB source"| DB["Check connection delta queue<br/>and snapshot consistency"]
 Q1 -->|"ABAP source"| ENG{"Engine?"}
 ENG -->|"ODP"| ODQ["ODQMON:<br/>subscription state,<br/>real-time flag"]
 ENG -->|"SLT / CDC + RDB buffer"| SM50["SM50 work processes<br/>vs MAX_APE_SESSIONS<br/>and RMS_MAX_PARTITIONS"]
 ODQ -->|"subscription OK"| BUF["DHCDCMON / DHRDBMON:<br/>stalled buffer packages"]
 SM50 -->|"permits OK"| BUF
 BUF --> SLG["SLG1 application log<br/>find the dump"]
 SLG --> FIX["Fix dump, clear package,<br/>resume flow — NOT restart"]
 style START fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style FIX fill:#EAFBF3,stroke:#3DD68C
 style Q1 fill:#E8F1FF,stroke:#4FA8FF
 style ENG fill:#FFF6DE,stroke:#F0AB00`}
 caption="The path from symptom to fix on an ODP/ODQ + RDB-buffer path without a single restart. ODQMON is not the default check for all Replication Flows; DHCDCMON/DHRDBMON run on the ABAP source system (DHRDBMON monitors the RDB buffer, not non-SAP sources). (Unverified)"
 />
 </Section>

 <Section title="Where each monitor lives in the pipeline">
 <Mermaid
 chart={`flowchart LR
 SRC["S/4HANA ABAP<br/>VBAK / VBAP"] -->|"change documents"| ODQ["ODQ subscription<br/>ODQMON"]
 ODQ --> BUF["ABAP-source CDC / RDB buffer<br/>DHCDCMON (CDC) · DHRDBMON (RDB buffer)"]
 BUF -->|"packages"| WP["Work processes<br/>SM50 · runtime limits"]
 WP --> TGT["Datasphere<br/>replica tables"]
 WP -.->|"dumps"| LOG["SLG1<br/>application log"]
 style SRC fill:#E8F1FF,stroke:#4FA8FF
 style TGT fill:#EAFBF3,stroke:#3DD68C
 style LOG fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
 caption="DATA_NOT_READY almost always means one of the three middle stations is idle or blocked."
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 Work the ticket the way a senior consultant does: pick the next diagnostic check in the right order. The simulator
 grades your triage sequence and shows what each check found.
 </p>
 <TriageSim />
 </>
)

const cheat = (
 <>
 <Section title="T-code quick cards">
 <Code lang="abap" title="The four checks, as you would run them">
{`-- 1. Engine and subscription state
   T-code: ODQMON
   → Find the ODP context for the flow's source tables
   → Check subscription state (active / error / expired)
   → If consistent historical reads matter: disable the
     real-time flag on the subscription in ODQ

-- 2. Runtime permits
   T-code: SM50  (dialog work processes)
   Params: DHBAS_RUNTIME / LTBAS_RUNTIME
     MAX_APE_SESSIONS   = max parallel sessions allowed
     RMS_MAX_PARTITIONS = max partitions per request
   → Flow requesting more than MAX_APE_SESSIONS waits forever

-- 3. CDC buffer packages
   T-codes: DHCDCMON, DHRDBMON
   → Buffer fill, package state, reprocess counters
   → A package with a rising reprocess count = your stall

-- 4. Application log
   T-code: SLG1
   → Object/subobject of the replication runtime
   → The dump behind the stalled package lives here`}
 </Code>
 </Section>

 <Callout kind="tip" title="Ticket-closing script">
 "Root cause: partition request exceeded MAX_APE_SESSIONS and one CDC buffer package dumps on a malformed delta record.
 Fix: reduced partition count to the permit, corrected the source record, cleared the package, resumed. Delta progress
 preserved; no reinitialization required." That sentence, with the evidence trail (ODQMON → SM50 → DHRDBMON → SLG1),
 is what turns a P2 into a credibility win.
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'A replication flow shows DATA_NOT_READY at 0%. What is the first thing you check?',
 a: [
 '<b>First:</b> identify the engine — ODP-based or SLT/CDC with an RDB buffer — because that decides which monitor is meaningful.',
 '<b>Then:</b> on this ODP/ODQ path, ODQMON for the subscription state (not the default check for all Replication Flows). DATA_NOT_READY usually means change data is not arriving or not consumable yet, not that the flow crashed.',
 '<b>What you do NOT do:</b> restart the flow. That destroys delta progress and hides the evidence you need.'
 ]
 },
 {
 id: 'q2', level: 'Intermediate',
 q: 'What do MAX_APE_SESSIONS and RMS_MAX_PARTITIONS control, and what symptom do they cause when too small?',
 a: [
 '<b>MAX_APE_SESSIONS:</b> the maximum parallel sessions the ABAP runtime engine may use for extraction.',
 '<b>RMS_MAX_PARTITIONS:</b> the maximum partition fan-out for a request.',
 '<b>Symptom when too small:</b> the load is scheduled but never gets a permit — it sits waiting, progress stays at 0%, and nothing errors. You find it by comparing SM50 work processes and the runtime parameters against the flow\'s partition request.',
 '<b>Fix:</b> raise the parameter or lower the partition count — never just restart.'
 ]
 },
 {
 id: 'q3', level: 'Scenario-Based',
 q: 'ODQMON shows a healthy subscription, SM50 shows free work processes, but the buffer package has been reprocessed 37 times. Where is the fault and what now?',
 a: [
 '<b>Fault:</b> the CDC buffer apply — a package that keeps being reprocessed means each attempt fails downstream, typically a dump recorded in SLG1.',
 '<b>Now:</b> open SLG1, find the dump behind the package, fix the offending record or the runtime note for that dump, clear the package, resume.',
 '<b>Senior signal:</b> you followed queue → runtime → buffer → log in order, and you fixed the root cause instead of clearing the queue repeatedly and pretending the incident closed.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'Business says "just restart it, it is faster." How do you respond?',
 a: [
 '<b>Direct answer:</b> a restart costs delta progress and can re-trigger the same failure — measured, a blind restart is usually slower than 20 minutes of ordered checks.',
 '<b>Concession that wins:</b> offer a parallel path — "while I check the buffer, I can prepare a reinit as a fallback so we have both options."',
 '<b>Why senior:</b> you are protecting the incident\'s evidence trail AND the customer\'s timeline — the two things a P2 review actually grades.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'Design the standing playbook your team would keep for replication-flow stalls.',
 a: [
 '<b>Layered checklist (for this ODP/ODQ path):</b> flow run/monitor → engine classification → ODQMON subscription (this path only) → SM50/runtime permits → DHCDCMON/DHRDBMON on the ABAP source → SLG1 log. Each layer has an owner and an evidence screenshot requirement.',
 '<b>Escalation rule:</b> if all four layers are clean, escalate as a platform issue with the evidence pack — not as a "please restart" request.',
 '<b>Automation:</b> script the four checks (a small job that reads queue depth, session count, buffer package states) so a new engineer triages in minutes.',
 '<b>Why senior:</b> this converts an artisan skill into team capacity — which is exactly what a program manager wants to hear at scale.'
 ]
 }
]

export default {
 id: 'm6l1',
 title: 'Playbook: Replication Flow Stuck or DATA_NOT_READY',
 subtitle: 'A realistic P2 ticket on an ODP-CDC / RDB-buffer path and an interactive triage simulator: classify the engine, check the ODQ subscription (this path only), SM50/runtime limits, then the ABAP-source CDC buffer — evidence before restarts.',
 duration: '30 min',
 tags: ['Troubleshooting', 'Replication', 'Playbook'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}