/**
 * Module 6, Lesson 6 — 10 Real-Time BDC Interview Scenarios + 7-Step Answer Framework
 * Interactive 7-step rubric card + 10 expandable scenario blueprint cards.
 */
import { useState } from 'react'
import { ChevronDown, ChevronRight, ListChecks, Sparkles } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

/* ------------------------------------------------------------------ */
/* 7-Step Answer Framework rubric                                      */
/* ------------------------------------------------------------------ */
const RUBRIC = [
 { step: 'Business Requirement', q: 'What business outcome is being asked for, and how is success measured?' },
 { step: 'Source Systems', q: 'Where does the data live today (S/4, BW/4, SuccessFactors, Salesforce, external), at what grain and freshness?' },
 { step: 'Architecture', q: 'Which platform pieces carry it: BDC foundation layer, Datasphere space, Databricks workspace — and why those?' },
 { step: 'Integration Approach', q: 'Replication vs virtual vs zero-copy vs Delta Sharing — chosen against the requirement, with the trade stated out loud.' },
 { step: 'Modeling & Semantics', q: 'Where does the ONE business definition live (Gold model / Data Product), and how do consumers inherit it?' },
 { step: 'Security & Governance', q: 'DACs, roles, ownership, lineage — who is allowed to see what, and who owns the definition?' },
 { step: 'Business Outcome', q: 'What changes for the business at go-live, and how do we prove it (metrics, cycle time, decisions enabled)?' }
]

function RubricCard() {
 const [checked, setChecked] = useState({})
 const n = Object.values(checked).filter(Boolean).length
 return (
 <div className="card overflow-hidden">
 <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-4 py-2.5">
 <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
 <ListChecks size={14} className="text-brand" /> 7-Step Answer Rubric — run every scenario through it
 </span>
 <span className={`mono text-[11px] ${n === 7 ? 'text-good' : 'text-slate-500'}`}>{n}/7 rehearsed</span>
 </div>
 <div className="divide-y divide-edge">
 {RUBRIC.map((r, i) => (
 <label key={r.step} className="flex cursor-pointer items-start gap-3 px-4 py-2.5 transition hover:bg-edge/30">
 <input type="checkbox" checked={!!checked[r.step]} onChange={e => setChecked({ ...checked, [r.step]: e.target.checked })} className="mt-1 accent-[#4FA8FF]" />
 <span>
 <span className="block text-[13px] font-semibold text-white">{i + 1}. {r.step}</span>
 <span className="block text-[12px] text-slate-400">{r.q}</span>
 </span>
 </label>
 ))}
 </div>
 {n === 7 && (
 <div className="callout-tip px-4 py-3">
 <p className="text-[13px] font-bold text-good">Full rubric rehearsed. Any scenario card below, answered through all seven steps, IS a senior answer.</p>
 </div>
 )}
 </div>
 )
}

/* ------------------------------------------------------------------ */
/* 10 scenario cards                                                   */
/* ------------------------------------------------------------------ */
const SCENARIOS = [
 {
 n: 1, title: 'S/4HANA Finance → Datasphere',
 problem: 'Finance wants live S/4 journal and GL analytics in Datasphere. Do you replicate everything or expose virtual tables?',
 chart: `flowchart LR
 S4["S/4HANA Finance<br/>ACDOCA etc"] --> C["Replication Flows<br/>ODP-CDC"]
 S4 -.->|"small ad-hoc reads"| V["Virtual tables"]
 C --> DS["Datasphere Silver/Gold"]
 DS --> CONS["SAC stories<br/>+ governed consumers"]
 style S4 fill:#E8F1FF,stroke:#4FA8FF
 style V fill:#FFF6DE,stroke:#F0AB00
 style CONS fill:#EAFBF3,stroke:#3DD68C`,
 components: ['Replication Flows (CDC) for governed analytics', 'Virtual tables only for low-concurrency ad-hoc', 'DAC on company code / GL hierarchy', 'Gold model as the single exposure'],
 senior: 'Lead with the decision rule, not the tool: replication when the requirement is governed, fresh, multi-consumer; virtual when it is ad-hoc and low-concurrency. Then name the ACDOCA key-layer trap (lesson 6.2) and the on-prem load argument — you have a rule AND you know where the rule bends. Juniors name tools; seniors name decision criteria.'
 },
 {
 n: 2, title: 'Modernizing 500 ADSOs / 200 CompositeProviders',
 problem: 'Customer runs legacy BW/4HANA with 700 modeling objects and a hard deadline to move to Datasphere/BDC. How do you plan it?',
 chart: `flowchart LR
 BW["BW/4HANA<br/>700 objects"] --> BR["BW Bridge / BW PCE<br/>assessment + transfer"]
 BR --> TRI["Triage: keep / transform / retire"]
 TRI --> DS["Datasphere<br/>new Gold models"]
 TRI -.->|"retire"| OFF["Decommissioned"]
 style BW fill:#E8F1FF,stroke:#4FA8FF
 style OFF fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style DS fill:#EAFBF3,stroke:#3DD68C`,
 components: ['BW Bridge / BW on HANA PCE for assessment + model transfer', 'Object triage by usage statistics, not by fear', 'Phased waves: low-hanging, then core finance', 'Parallel run + reconciliation before cutover'],
 senior: 'The senior move is refusing the premise "move 700 objects": usage analysis retires a third, BW Bridge transfers a third, and only a third is genuinely re-modeled — in phased waves with parallel-run reconciliation. You are selling a decomposition strategy, not a lift-and-shift schedule.'
 },
 {
 n: 3, title: 'Reusable Finance Data Product',
 problem: 'Three teams keep rebuilding the same revenue transforms. How do you make one governed, reusable finance Data Product?',
 chart: `flowchart LR
 SRC["S/4 Finance sources"] --> FL["BDC Foundation Layer"]
 FL --> DP["Data Product:<br/>revenue, owned + governed"]
 DP --> T1["Team A consumption"]
 DP --> T2["Team B consumption"]
 DP --> T3["Team C consumption"]
 style DP fill:#E8F1FF,stroke:#4FA8FF
 style T1 fill:#EAFBF3,stroke:#3DD68C
 style T2 fill:#EAFBF3,stroke:#3DD68C
 style T3 fill:#EAFBF3,stroke:#3DD68C`,
 components: ['Data Product publication with a named owner + SLA', 'One transform definition, published once', 'Consumers read the contract, never re-derive', 'Lineage + change communication to consumers'],
 senior: 'Name the failure mode first: duplicated transforms diverge within a quarter and nobody can say which revenue is true. The fix is organizational before technical — a named owner, a publication contract, and a change-communication rule. The platform (Data Products) makes the contract enforceable.'
 },
 {
 n: 4, title: 'S/4HANA + Salesforce Unified Sales',
 problem: 'Sales analytics need ERP orders joined with CRM pipeline — but customer IDs differ between systems.',
 chart: `flowchart LR
 S4["S/4HANA orders"] --> H["ID harmonization<br/>customer match / golden record"]
 SF["Salesforce pipeline"] --> H
 H --> DP["Unified Sales<br/>Data Product"]
 DP --> SAC["SAC + field analytics"]
 style H fill:#FFF6DE,stroke:#F0AB00
 style DP fill:#E8F1FF,stroke:#4FA8FF
 style SAC fill:#EAFBF3,stroke:#3DD68C`,
 components: ['Intelligent Lookup for attribute enrichment', 'Customer ID harmonization layer (match rules / golden record)', 'Unified model above both sources', 'DAC on sales org / territory'],
 senior: 'The hard part is not the join — it is ID harmonization: two systems, two customer masters, match rules with survival logic and a golden record. You answer with an explicit match/survivorship strategy and say plainly that unmatched records are a governance backlog, not a modeling detail.'
 },
 {
 n: 5, title: 'BDC + SAP Databricks via Delta Sharing',
 problem: 'Data science needs governed access to BDC foundation data for ML — no extract pipelines, no shadow copies.',
 chart: `sequenceDiagram
 participant P as Data Product publisher
 participant S as Delta Sharing
 participant N as Databricks notebook
 P->>S: publish governed product
 S->>N: zero-copy read
 N->>P: write-back = NEW artifact
 style S fill:#E8F1FF,stroke:#4FA8FF`,
 components: ['BDC Connect + Delta Sharing (zero-copy, permissioned)', 'Notebook next to the data (features + training)', 'Write-back as a new governed Delta artifact', 'Publisher owns SLA and lineage'],
 senior: 'State the zero-copy nuance before the interviewer does: no movement ≠ no governance; publisher keeps the contract; write-back creates a new artifact. Then concede the legitimate case for a local copy (heavy repeated training) — architectural defaults argued, not worshipped.'
 },
 {
 n: 6, title: 'Integrated Planning with SAC Seamless Planning',
 problem: 'Budget vs actuals live in different tools; monthly planning cycles burn weeks on CSV exports and re-imports.',
 chart: `flowchart LR
 ACT["Actuals<br/>BDC / S/4"] --> SP["SAC Seamless Planning<br/>one model"]
 FC["Forecast / budget<br/>Databricks write-back"] --> SP
 SP --> DA["Data Actions:<br/>write-back, allocations"]
 style ACT fill:#E8F1FF,stroke:#4FA8FF
 style FC fill:#EAFBF3,stroke:#3DD68C
 style SP fill:#FFF6DE,stroke:#F0AB00`,
 components: ['Seamless Planning: actuals + plan in one model, no file loops', 'Data Actions for write-back and allocations', 'Versioning by platform, not by filename'],
 senior: 'Sell the removed loop, not the feature: every CSV handoff is a version-chaos and reconciliation cost. Seamless Planning makes actuals and plan rows in one governed model — the metric you promise is planning cycle time, and Data Actions are how the plan flows back into source systems.'
 },
 {
 n: 7, title: 'AI Customer Churn Prediction',
 problem: 'Build churn prediction in Databricks on BDC data — the business wants "AI", you must show where the value and the traps are.',
 chart: `flowchart LR
 DP["BDC products:<br/>orders, service, usage"] --> FE["Feature engineering"]
 FE --> TR["Train churn model"]
 TR --> SC["Score + act<br/>in SAC / CRM"]
 LEAK["Leakage guard:<br/>only past-tense features"] -.-> FE
 style LEAK fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style DP fill:#E8F1FF,stroke:#4FA8FF
 style SC fill:#EAFBF3,stroke:#3DD68C`,
 components: ['Features engineered from governed products, zero-copy', 'Data-leakage prevention as an explicit design rule', 'Scores delivered where action happens (SAC/CRM), not in a notebook'],
 senior: 'Two answers separate seniors: (1) leakage prevention — every feature must be computable from data available BEFORE the prediction date (no post-churn signals, careful with target-adjacent aggregates); (2) value location — the model is worthless until scores drive action, so delivery lands in the workflow, not the workspace.'
 },
 {
 n: 8, title: 'Enterprise Data Governance across systems',
 problem: 'Governance across S/4, BW, SuccessFactors, Salesforce and external apps — who owns what, and how is lineage trusted?',
 chart: `flowchart LR
 MDG["MDG / master data governance"] --> FL["BDC Foundation Layer"]
 BW["BW/4 assets"] --> FL
 SF["SuccessFactors"] --> FL
 EXT["External apps"] --> FL
 FL --> L["Lineage + DAC + ownership"]
 style FL fill:#E8F1FF,stroke:#4FA8FF
 style L fill:#EAFBF3,stroke:#3DD68C`,
 components: ['MDG for master-data golden records upstream', 'Ownership + lineage per Data Product', 'DACs for row-level access at the exposure point', 'External data through governed ingestion, not side loads'],
 senior: 'Governance answers have three layers and you give all three: upstream (MDG golden records — fix identity at the source), platform (ownership, lineage, DACs per product), and cultural (change communication, review gates). Naming only the tool is the junior answer; naming the layers is the senior one.'
 },
 {
 n: 9, title: 'Unified Supply Chain Analytics',
 problem: 'One analytics model must handle mixed granularities: purchase orders, inventory snapshots, logistics events.',
 chart: `flowchart LR
 PO["Purchase orders<br/>event grain"] --> S["Silver conformed<br/>shared keys"]
 INV["Inventory snapshots<br/>period grain"] --> S
 LOG["Logistics events<br/>finest grain"] --> S
 S --> G["Gold: grain-aware model<br/>snapshot vs flow rules"]
 style S fill:#FFF6DE,stroke:#F0AB00
 style G fill:#EAFBF3,stroke:#3DD68C`,
 components: ['Conformed dimensions (material, plant, vendor) across grains', 'Snapshot-vs-flow semantics made explicit in Silver', 'Grain-aware Gold model (semi-additive measures flagged)'],
 senior: 'The trap is summing snapshots: inventory is a semi-additive snapshot, orders are flows — summing snapshots double-counts stock. Your answer names the grain explicitly per fact and shows how the model encodes it (exception aggregation, period-end semantics). Mixed granularity is a semantics problem before it is a modeling problem.'
 },
 {
 n: 10, title: 'Global Enterprise End-to-End BDC Architecture',
 problem: 'Whiteboard the whole thing: S/4 + BW/4 + SuccessFactors + Salesforce + Databricks, global, governed.',
 chart: `flowchart TD
 subgraph SRC["Source estates"]
 S4["S/4HANA"]
 BW["BW/4HANA"]
 SF["SuccessFactors + Salesforce"]
 end
 FL["BDC Foundation Layer<br/>Data Products + governance"]
 DS["Datasphere<br/>Silver/Gold semantics"]
 DB["SAP Databricks<br/>ML + advanced analytics"]
 SAC["SAC planning + analytics"]
 S4 --> FL
 BW --> FL
 SF --> FL
 FL --> DS --> SAC
 FL --> DB --> SAC
 style FL fill:#E8F1FF,stroke:#4FA8FF
 style SAC fill:#EAFBF3,stroke:#3DD68C
 style DB fill:#C084FC,stroke:#C084FC,color:#0B1220`,
 components: ['Foundation layer as the single governed landing + publication point', 'Datasphere for enterprise semantics; Databricks for ML/advanced', 'SAC as the planning + analytics face', 'Migration path for BW assets (Bridge/PCE) folded into the plan'],
 senior: 'Whiteboard in one sentence first: "The foundation layer is the single governed landing point; everything else is a consumer or a publisher." Then draw data flow, not org chart, and end with the migration path — a global architecture that ignores the existing BW estate is a fantasy, and the interviewer is testing whether you notice.'
 }
]

function ScenarioCard({ s }) {
 const [open, setOpen] = useState(false)
 const [senior, setSenior] = useState(false)
 return (
 <div className="card overflow-hidden">
 <button onClick={() => setOpen(v => !v)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-edge/30">
 <span className="flex items-start gap-2.5">
 <span className="mono mt-0.5 text-brand">#{s.n}</span>
 <span className="text-[14px] font-semibold text-white">{s.title}</span>
 </span>
 {open ? <ChevronDown size={16} className="shrink-0 text-slate-500" /> : <ChevronRight size={16} className="shrink-0 text-slate-500" />}
 </button>
 {open && (
 <div className="border-t border-edge p-4">
 <p className="mb-3 text-[13px] leading-relaxed text-slate-300">
 <b className="text-bad">Business problem: </b>{s.problem}
 </p>
 <Mermaid chart={s.chart} />
 <div className="rounded-lg border border-edge bg-ink/50 p-3">
 <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">Recommended SAP BDC components</p>
 <ul className="list-disc space-y-1 pl-4 text-[13px] text-slate-300">
 {s.components.map((c, i) => <li key={i}>{c}</li>)}
 </ul>
 </div>
 <button onClick={() => setSenior(v => !v)}
 className={`mt-3 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition ${
 senior ? 'border-accent/60 bg-accent/10 text-accent' : 'border-edge bg-ink/50 text-slate-400 hover:border-accent/50'
 }`}>
 <Sparkles size={13} /> {senior ? 'Hide' : 'Reveal'} Senior-Level Answer
 </button>
 {senior && (
 <div className="mt-2 rounded-lg border border-accent/30 bg-accent/5 p-3 text-[13px] leading-relaxed text-slate-200">
 {s.senior}
 </div>
 )}
 </div>
 )}
 </div>
 )
}

/* ------------------------------------------------------------------ */
/* Tab nodes                                                           */
/* ------------------------------------------------------------------ */
const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 The final lesson is interview practice, not new technology. A consulting interview gives you a vague business scenario — "our orders are spread across three systems and reporting takes weeks" — and watches how you structure your thinking under pressure. This lesson hands you the scaffold that turns any such scenario into a complete senior answer: seven steps, in order, from business requirement to business outcome. Then you drill it: ten expandable enterprise scenarios, each with a mini-architecture and the hidden answers that separate a competent response from a senior one.
 </Callout>
 <Analogy title="the framework is the scaffold, the scenarios are the building">
 <p>
 Interviewers do not test whether you have heard of BDC — they test whether you can structure an answer under
 pressure. The 7-step framework is your scaffold: Business Requirement → Source Systems → Architecture → Integration
 Approach → Modeling & Semantics → Security & Governance → Business Outcome. Any enterprise scenario, run through
 all seven steps, produces a complete senior answer — because those seven questions are what a real client
 assessment asks, in order.
 </p>
 <p className="mt-2">
 The lab gives you 10 real enterprise scenarios as blueprint cards: business problem, mini-architecture, recommended
 components, and a hidden senior-level answer to compare yours against.
 </p>
 </Analogy>

 <Section n={1} title="Why exactly these seven steps">
 <p>
 They mirror a consulting engagement: qualify the need (1), discover the landscape (2), design (3–4), make it usable
 and trustworthy (5–6), and prove value (7). Candidates who jump straight to "we would use Replication Flows" fail at
 step 1 — they answered the architecture question nobody asked yet.
 </p>
 <CompareTable
 columns={['Step', 'The question it forces you to answer', 'What juniors skip']}
 rows={[
 ['1 Business Requirement', 'What outcome, measured how?', 'The outcome — they answer the tool'],
 ['2 Source Systems', 'Grain, freshness, ownership of the source?', 'Source realities (ID harmonization, CDC availability)'],
 ['3 Architecture', 'Which platform pieces, and why those?', 'Why THIS piece over the alternative'],
 ['4 Integration Approach', 'The trade stated out loud', 'Any trade at all'],
 ['5 Modeling & Semantics', 'Where does ONE definition live?', 'Consumers inheriting the definition'],
 ['6 Security & Governance', 'Who sees what; who owns it?', 'Ownership and lineage'],
 ['7 Business Outcome', 'How is success proven?', 'Metrics — they stop at go-live']
 ]}
 />
 </Section>
 </>
)

const visuals = (
 <>
 <Section title="The framework as a pipeline">
 <Mermaid
 chart={`flowchart LR
 R1["1 Business<br/>Requirement"] --> R2["2 Source<br/>Systems"] --> R3["3 Architecture"] --> R4["4 Integration<br/>Approach"] --> R5["5 Modeling +<br/>Semantics"] --> R6["6 Security +<br/>Governance"] --> R7["7 Business<br/>Outcome"]
 style R1 fill:#E8F1FF,stroke:#4FA8FF
 style R7 fill:#EAFBF3,stroke:#3DD68C`}
 caption="Answer in this order and the interviewer stops steering you — because your structure already matches how they evaluate."
 />
 </Section>

 <Section title="The ten scenarios at a glance">
 <CompareTable
 columns={['#', 'Scenario', 'Trap the interviewer sets']}
 rows={[
 ['1', 'S/4 Finance → Datasphere', 'Replicate-everything reflex; ACDOCA key layer'],
 ['2', '500 ADSO modernization', 'Lift-and-shift planning without usage triage'],
 ['3', 'Reusable finance Data Product', 'Tool answer without an owner/contract answer'],
 ['4', 'S/4 + Salesforce unified sales', 'Ignoring customer-ID harmonization'],
 ['5', 'BDC + Databricks Delta Sharing', '"Zero-copy = no governance needed"'],
 ['6', 'SAC Seamless Planning', 'Selling features instead of removed loops'],
 ['7', 'Churn prediction', 'Data leakage and value-location blindness'],
 ['8', 'Enterprise governance', 'Naming tools instead of the three layers'],
 ['9', 'Supply chain mixed grain', 'Summing inventory snapshots like flows'],
 ['10', 'Global end-to-end', 'Drawing an org chart instead of data flow']
 ]}
 caption="Every card in the lab hides its own senior answer — self-check against it, out loud."
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 Rehearse with the rubric, then answer each scenario card through all seven steps — and compare against the hidden
 senior-level answer.
 </p>
 <RubricCard />
 <div className="mt-4 space-y-3">
 {SCENARIOS.map(s => <ScenarioCard key={s.n} s={s} />)}
 </div>
 </>
)

const cheat = (
 <>
 <Section title="Answer skeleton you can recite">
 <Code lang="text" title="The 7-step skeleton, one line each">
{`1 REQUIREMENT : "The outcome is X, measured by Y."
2 SOURCES     : "Data lives in A (grain G, freshness F), B (...)."
3 ARCHITECTURE: "Foundation layer + Datasphere semantics (+ Databricks
                where ML), because ..."
4 INTEGRATION : "Replication where governed/fresh/multi-consumer;
                virtual/zero-copy where ad-hoc — trade: ..."
5 MODELING    : "One definition in the Gold model / Data Product;
                consumers inherit it."
6 GOVERNANCE  : "DAC + roles at exposure; owner + SLA + lineage
                per product."
7 OUTCOME     : "At go-live the business gains Z; we prove it with M."`}
 </Code>
 </Section>

 <Callout kind="tip" title="Delivery rules">
 <b>Lead with the decision rule, not the product name.</b> <b>State one trade out loud in step 4</b> — that single
 habit is what interviewers score as senior. <b>End with a metric</b>, never with "and that is how we would do it."
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What is the 7-step answer framework, and why does the order matter?',
 a: [
 '<b>The seven:</b> Business Requirement → Source Systems → Architecture → Integration Approach → Modeling & Semantics → Security & Governance → Business Outcome.',
 '<b>Why the order:</b> it mirrors a real engagement — qualify the need before designing, prove value before closing. Skipping to architecture is answering a question nobody asked.',
 '<b>Usage:</b> any scenario, run through all seven, becomes a structured senior answer.'
 ]
 },
 {
 id: 'q2', level: 'Intermediate',
 q: 'In an integration-approach answer, what single habit most reliably reads as "senior"?',
 a: [
 '<b>The habit:</b> stating one trade out loud — "replication here because X; virtual would be cheaper to build but costs Y".',
 '<b>Why it reads senior:</b> juniors present one right answer; seniors present a decision rule with its boundary conditions.',
 '<b>Second habit:</b> never end on the architecture — end on the business metric.'
 ]
 },
 {
 id: 'q3', level: 'Scenario-Based',
 q: '"Design unified sales analytics from S/4 and Salesforce." Run the first three steps of the framework out loud.',
 a: [
 '<b>1 Requirement:</b> outcome = one pipeline-to-order view per territory; measured by forecast-accuracy and cycle-time improvement, not by "dashboards delivered".',
 '<b>2 Sources:</b> S/4 orders (grain: sales doc item, CDC available) + Salesforce pipeline (grain: opportunity, API) — and the customer-ID mismatch is flagged HERE, at discovery, not later.',
 '<b>3 Architecture:</b> foundation layer lands both; harmonization + unified model in Datasphere; SAC as consumption face. Each piece justified by the requirement, not by habit.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'You are asked to plan the migration of 700 BW modeling objects. What is your first move — and what is NOT your first move?',
 a: [
 '<b>Not the first move:</b> scheduling a lift-and-shift wave plan — that assumes all 700 deserve to move.',
 '<b>First move:</b> usage analysis and triage — keep / transform / retire. Typically a third is retired, a third transfers via BW Bridge, a third is re-modeled.',
 '<b>Then:</b> phased waves with parallel-run reconciliation, and a migration path folded into the target architecture (scenario card #10).'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'Whiteboard a global BDC architecture on the spot. What do you draw first, and what do you refuse to draw?',
 a: [
 '<b>First:</b> data flow, not org chart — foundation layer as the single governed landing point, Datasphere and Databricks as consumer classes, SAC as the face. One sentence frames it before you draw.',
 '<b>Refuse:</b> drawing greenfield — an architecture that ignores the existing BW/4 and SuccessFactors estates is a fantasy; the migration path is part of the drawing.',
 '<b>Close with:</b> governance as a property (ownership, lineage, DACs per product), and the one risk you disclose (publication discipline).'
 ]
 }
]

export default {
 id: 'm6l6',
 title: '10 Real-Time BDC Interview Scenarios + 7-Step Answer Framework',
 subtitle: 'The consulting interview flow as a reusable 7-step rubric, plus 10 expandable enterprise scenario blueprints with mini-architectures and hidden senior-level answers.',
 duration: '45 min',
 tags: ['Interview', 'Scenarios', 'Framework'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}