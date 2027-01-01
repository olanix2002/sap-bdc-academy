/**
 * Module 6, Lesson 4 — Capstone 1: S/4HANA Order-to-Cash in Datasphere
 * Consulting-style project blueprint: replication -> B/S/G -> DAC -> SAC + Power BI.
 */
import { useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { useProgress } from '../../lib/progress.js'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 This is the first capstone: build the whole order-to-cash story — S/4HANA sales orders and deliveries flowing into Datasphere, staged Bronze → Silver → Gold, secured with row-level rules, and served to business users in SAC and Power BI. You have met every piece in earlier modules; here you assemble them into one project blueprint, in the order a real implementation runs. The twist: you also rehearse defending it to stakeholders — the blueprint is only useful if you can answer "why this way?" for every station.
 </Callout>
 <Analogy title="a restaurant, not a food truck">
 <p>
 A food truck serves one dish fast. This project is a full restaurant build: source ingredients (S/4HANA), a supply
 chain into the kitchen (Cloud Connector + Replication Flows), prep stations (Bronze/Silver/Gold), the head chef who
 decides what each diner may taste (DAC row-level security), and two service doors (SAC live connection and a Power BI
 ODBC endpoint). Every station has a contract with the next — that is what "blueprint" means.
 </p>
 <p className="mt-2">
 The interview skill this lesson trains: defending <b>every station choice</b> when a stakeholder asks "why did you
 build that instead of the easy thing?" — the stakeholder-defense tab of this lesson is literally that rehearsal.
 </p>
 </Analogy>

 <Section n={1} title="The project in one paragraph">
 <p>
 On-premise S/4HANA sales data (<span className="mono">VBAK</span>, <span className="mono">VBAP</span>,{' '}
 <span className="mono">KNA1</span>, <span className="mono">MARA</span>) is replicated through the Cloud Connector into
 Datasphere, where a <Term def="Medallion layering: Bronze = raw replicated data, Silver = cleansed and conformed, Gold = business-ready semantic models.">Bronze/Silver/Gold</Term>{' '}
 ladder turns raw tables into conformed, business-meaningful models with dimension and currency conversion. Data Access
 Controls enforce sales-organization and country-level row security; an analytic model exposes the semantics; SAC
 consumes it live while Power BI consumes an ODBC endpoint. One source of truth, two front doors.
 </p>
 </Section>

 <Section n={2} title="The four decisions that make or break this build">
 <CompareTable
 columns={['Decision', 'Options', 'This blueprint picks']}
 rows={[
 ['Ingest', 'Virtual tables / Replication Flows / Data Flows', 'Replication Flows (CDC) — dashboards need freshness without hitting on-prem per query'],
 ['Layering', 'Single workspace view / Bronze-Silver-Gold', 'B/S/G — raw stays auditable, conformed lives in Silver, semantics in Gold'],
 ['Currency', 'Facts in local currency only / conversion at model time', 'Dimension + currency conversion in Silver — one revenue definition for every consumer'],
 ['Security', 'Per-view filters / DAC row-level security', 'DAC on VKORG and LAND1 — enforced once at the platform, inherited by every consumer']
 ]}
 caption="Every row here is a stakeholder conversation you will have. The interview tab rehearses the hardest one."
 />
 </Section>

 <Callout kind="note" title="Why replication and not virtual tables">
 Virtual tables query on-prem per user query: every dashboard refresh becomes an ABAP work-process load on the
 production system. Replication pays the cost once (CDC deltas), gives you the medallion layers, and keeps analytical
 load off the transactional system. Virtual tables win for small, ad-hoc, low-concurrency looks — and the stakeholder
 tab explains exactly when that is the honest answer.
 </Callout>
 </>
)

const visuals = (
 <>
 <Section title="End-to-end architecture — on-prem S/4HANA to two consumption doors">
 <Mermaid
 chart={`flowchart LR
 subgraph ONPREM["On-premise S/4HANA"]
 VBAK["VBAK header"]
 VBAP["VBAP items"]
 KNA1["KNA1 customers"]
 MARA["MARA materials"]
 end
 CC["Cloud Connector<br/>tunnel"]
 RF["Replication Flows<br/>ODP-CDC delta"]
 subgraph DS["SAP Datasphere space"]
 BR["Bronze: raw replicas<br/>as replicated, auditable"]
 SV["Silver: conformed<br/>dims + currency conversion"]
 GD["Gold: analytic model<br/>facts + hierarchies"]
 DAC["DAC row-level security<br/>VKORG / LAND1"]
 end
 SAC["SAC Live Connection<br/>stories + planning"]
 PBI["Power BI via ODBC endpoint"]
 VBAK --> CC
 VBAP --> CC
 KNA1 --> CC
 MARA --> CC
 CC --> RF --> BR --> SV --> GD --> DAC
 DAC --> SAC
 DAC --> PBI
 style CC fill:#FFF6DE,stroke:#F0AB00
 style DAC fill:#E8F1FF,stroke:#4FA8FF
 style SAC fill:#EAFBF3,stroke:#3DD68C
 style PBI fill:#EAFBF3,stroke:#3DD68C
 style BR fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
 caption="The dotted-free spine: replicate once, conform once, secure once, consume twice."
 />
 </Section>

 <Section title="Delivery sequence — the order that survives a go-live review">
 <ClickPath
 steps={[
 { title: 'Connectivity', path: 'Connectivity', detail: 'Cloud Connector registered for the on-premise S/4HANA connection (DP Agent is needed only if a SQL Server remote table is in scope); source connection to S/4HANA tested with a real technical account.', mock: 'Administration › Source Systems › S4H_PROD — connection test: OK (12ms)' },
 { title: 'Bronze replication', path: 'Data Builder', detail: 'Replication Flows for VBAK/VBAP/KNA1/MARA, Initial + Delta (ODP-CDC). No transformations in Bronze — raw stays raw.', app: 'Data Builder' },
 { title: 'Silver conformance', path: 'Data Builder', detail: 'Cleansing, dimension joins (customer, material, plant), currency conversion against the rate table. One revenue definition.', app: 'Data Builder' },
 { title: 'Gold semantics', path: 'Data Builder', detail: 'Analytic model: sales facts, customer/material/plant dimensions, hierarchy for sales groups, calculated measures (open orders, fill rate).', app: 'Data Builder' },
 { title: 'DAC + roles', path: 'Security', detail: 'DAC filters on VKORG (sales org) and LAND1 (country). Business roles mapped; regression test per user persona.', app: 'Administration' },
 { title: 'Consumption', path: 'Business Builder', detail: 'SAC live connection for stories/planning; ODBC endpoint exposed for Power BI. Both consume the same Gold model.', app: 'Business Builder' },
 { title: 'Cutover checklist', path: 'Go-live', detail: 'Delta schedules verified, task chains green for 72h, DAC regression passed, consumption smoke tests signed by finance.', mock: 'Task chain TC_OTC_NIGHTLY — 72/72 runs green · DAC tests 14/14 · SAC smoke OK' }
 ]}
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 The delivery checklist, interactive: walk the go-live gate the way you would present it to a steering committee.
 Each item is a check you must be able to evidence, not claim.
 </p>
 <GoLiveChecklist />
 <div className="mt-4">
 <SqlSandboxNote />
 </div>
 </>
)

/* Small interactive checklist (local component) */
const CHECKS = [
 { id: 'c1', label: 'Cloud Connector + source connection tested with the production technical account', why: 'The #1 go-live-day failure is a connection that was tested in DEV with a developer account.' },
 { id: 'c2', label: 'All four flows on Initial + Delta, initial loads verified against source counts', why: 'Row-count reconciliation at cutover is the only proof the initial load is complete.' },
 { id: 'c3', label: 'Currency conversion validated against one finance-approved revenue figure', why: 'One agreed number, recomputed end-to-end, ends every "whose revenue is it" debate.' },
 { id: 'c4', label: 'DAC regression: each persona sees exactly their rows (VKORG/LAND1 matrix tested)', why: 'DAC bugs are silent-empty or silent-wide; only a per-persona matrix catches both.' },
 { id: 'c5', label: 'Task chains green for 72 hours; failure alerts routed to the on-call engineer', why: 'A schedule that fails silently for three days is how trust in the platform dies.' },
 { id: 'c6', label: 'SAC story + Power BI report both served from the SAME Gold model', why: 'Two front doors, one truth. Two models means two answers by next quarter.' },
 { id: 'c7', label: 'Operations runbook handed over: triage order, key t-codes, escalation path', why: 'The platform must survive its authors going on vacation.' }
]

function GoLiveChecklist() {
 const { progress, saveLab } = useProgress()
 const saved = progress.labStates?.['m6l4-lab'] || {}
 const [done, setDone] = useState(saved.done || [])
 const n = done.length
 function toggle(id) {
 const next = done.includes(id) ? done.filter(x => x !== id) : [...done, id]
 setDone(next); saveLab('m6l4-lab', { done: next })
 }
 return (
 <div className="card overflow-hidden">
 <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-4 py-2.5">
 <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Go-live gate — evidence, not claims</span>
 <span className={`mono text-[11px] ${n === CHECKS.length ? 'text-good' : 'text-slate-500'}`}>{n}/{CHECKS.length}</span>
 </div>
 <div className="divide-y divide-edge">
 {CHECKS.map((c, i) => {
 const isDone = done.includes(c.id)
 return (
 <button key={c.id} onClick={() => toggle(c.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-edge/30">
 {isDone ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-good" /> : <Circle size={16} className="mt-0.5 shrink-0 text-slate-600" />}
 <span>
 <span className={`block text-[13px] ${isDone ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{i + 1}. {c.label}</span>
 {isDone && <span className="mt-0.5 block text-[12px] text-slate-500">{c.why}</span>}
 </span>
 </button>
 )
 })}
 </div>
 {n === CHECKS.length && (
 <div className="callout-tip px-4 py-3">
 <p className="text-[13px] font-bold text-good">Gate passed. This is the slide you show the steering committee — every line evidenced.</p>
 </div>
 )}
 </div>
 )
}

function SqlSandboxNote() {
 return (
 <p className="text-sm text-slate-500">
 Practice the Bronze→Silver→Gold arithmetic in the global SQL sandbox: aggregate <span className="mono">VBAP</span>{' '}
 items to order level, join <span className="mono">VBAK</span> once per order (no fan-out — see lesson 6.3), and you
 have the Silver revenue KPI the Gold model will expose.
 </p>
 )
}

const cheat = (
 <>
 <Section title="Blueprint cheat sheet — names that must match on day one">
 <Code lang="text" title="Object naming convention (boring names scale)">
{`CONNECTION   S4H_PROD            -- source system
FLOW         RF_OTC_SALES_HDR    -- VBAK  (Initial + Delta, ODP-CDC)
FLOW         RF_OTC_SALES_ITEM   -- VBAP
FLOW         RF_OTC_CUST / _MATL -- KNA1 / MARA
BRONZE       B_OTC_*             -- raw replicas, never transformed
SILVER       S_OTC_ORDER_ITEM    -- conformed + currency conversion
GOLD         G_OTC_REVENUE       -- analytic model, exposed
DAC          DAC_OTC_VKORG_LAND1 -- sales-org + country row security
SCHEDULE     TC_OTC_NIGHTLY      -- task chain, alerting on failure`}
 </Code>
 </Section>

 <CompareTable
 columns={['Layer', 'Object type', 'Rule that keeps it clean']}
 rows={[
 ['Bronze', 'Replication Flow replicas', 'No transformations — raw stays byte-faithful to source'],
 ['Silver', 'Views / transformations', 'Conformance + currency conversion only; one business definition per concept'],
 ['Gold', 'Analytic model', 'Facts, dimensions, hierarchies, calculated measures; the only exposed object']
 ]}
 />
 </>
)

const interview = [
 {
 id: 'q1', level: 'Scenario-Based',
 q: '"Why didn\'t you just use a Virtual Table? It would have been half the effort." How do you answer?',
 a: [
 '<b>Acknowledge the truth in it:</b> virtual tables ARE less build effort, and for small low-concurrency ad-hoc looks they are the right tool.',
 '<b>The cost that matters:</b> every query hits on-prem S/4HANA per user refresh — analytical load lands on the production ABAP system, and the medallion layers, DAC enforcement point, and two-consumer endpoint all disappear.',
 '<b>The closer:</b> "We chose replication because the requirement was governed, fresh, multi-consumer analytics — virtual tables optimize build effort, replication optimizes the properties you actually asked for."'
 ]
 },
 {
 id: 'q2', level: 'Scenario-Based',
 q: 'Finance disputes the revenue number the new model shows. Walk your verification path.',
 a: [
 '<b>Do not re-argue semantics in the meeting:</b> agree on one finance-approved figure and recompute end-to-end (checklist item 3).',
 '<b>Layer by layer:</b> Bronze row counts vs. source → Silver currency conversion vs. approved rates → Gold aggregate vs. the agreed figure. The layer where the gap appears IS the cause.',
 '<b>Common findings:</b> a fan-out join (lesson 6.3), a missing exchange-rate row, or a DAC silently filtering rows for that user — all three look like "wrong revenue".'
 ]
 },
 {
 id: 'q3', level: 'Intermediate',
 q: 'Why keep Bronze at all? Why not replicate straight into conformed Silver?',
 a: [
 '<b>Auditability:</b> when a source-side question arises ("did we lose a field?"), Bronze answers it without re-extracting.',
 '<b>Re-derivability:</b> Silver logic changes (new currency rule, new conformance) can be re-run from Bronze without touching S/4HANA.',
 '<b>Decoupling:</b> source-side schema drift is absorbed at Bronze→Silver, not by breaking every downstream consumer at once.',
 '<b>Cost nuance:</b> Bronze is cheap replication storage; the alternative is repeated full extracts against production.'
 ]
 },
 {
 id: 'q4', level: 'Senior',
 q: 'The CFO wants SAC and Power BI to show identical numbers. What architecture decision guarantees that?',
 a: [
 '<b>Single exposure:</b> both tools consume the SAME Gold analytic model — SAC live, Power BI through the ODBC endpoint of that model.',
 '<b>Security included:</b> DAC is enforced once at the platform, so both doors see the same filtered truth per user.',
 '<b>Anti-pattern named:</b> two parallel models "tuned for each tool" — they agree for a quarter, then diverge forever.',
 '<b>Why senior:</b> identity of numbers is an architecture property, not a reporting discipline.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'What makes this blueprint survive your own departure in six months?',
 a: [
 '<b>Boring conventions:</b> predictable object names per layer (cheat sheet above) so the next engineer navigates without a map.',
 '<b>Evidenced gates:</b> the go-live checklist and DAC regression matrix are artifacts, not memory.',
 '<b>Operations handover:</b> runbook with triage order and escalation — lesson 6.1\'s playbook is part of this deliverable by design.',
 '<b>Why senior:</b> a platform whose knowledge lives only in its authors is a liability; the blueprint ships its own maintenance manual.'
 ]
 }
]

export default {
 id: 'm6l4',
 title: 'Capstone 1: S/4HANA Order-to-Cash in Datasphere',
 subtitle: 'Full project blueprint — Cloud Connector, replication flows, Bronze/Silver/Gold, DAC on VKORG/LAND1, SAC live + Power BI ODBC — with a stakeholder-defense rehearsal.',
 duration: '40 min',
 tags: ['Capstone', 'Architecture', 'S/4HANA'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}