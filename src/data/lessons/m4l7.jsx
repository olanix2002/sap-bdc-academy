/**
 * Module 4, Lesson 7 — Seamless Planning & BDC Cockpit (concept-only)
 * Converted to the flow format (m2l1 template): same id `m4l7`, so the hash
 * URL, completedLessons.m4l7 and bookmarks stay connected. Concept-only, on
 * purpose: the Practice lab is the recall exercise (kept verbatim); end-to-end
 * diagram and Module 4 recap in "Name it" / Reference.
 */
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Seamless Planning', def: 'The two-way radio between analytics and planning: SAC Planning data connects directly to Datasphere/BDC tables, so plans and actuals stop living in separate worlds that someone reconciles by hand. The sanctioned reverse arrow — the planner writes back; the analyst reads the same numbers.' },
 { term: 'BDC Cockpit', def: 'The airport control room: the administrative surface where you manage Data Products, Insight Apps and tenant integrations. Everything in Lesson 4.1 that "just works" has a panel here when something needs managing.' },
 { term: 'Insight App', def: 'A ready-to-use application built on Data Products; the Cockpit manages them alongside products and tenant integrations.' },
 { term: 'Data Product', def: 'The governed, packaged unit the foundation publishes — the Cockpit is where an admin publishes, versions and retires them.' },
 { term: 'DAC', def: 'Data Access Control discipline (Lesson 3.4): planning data quality belongs under the same governance as actuals — one model, one DAC discipline, not a spreadsheet culture.' },
 { term: 'BDC', def: 'SAP Business Data Cloud — the foundation whose published products, tenant integrations and admin surface the Cockpit governs.' }
]

const visuals = (
 <>
 <Section title="End-to-end: actuals, plans, and the control room">
 <Mermaid
 chart={`flowchart TD
 SRC[("Sources: S/4, non-SAP")] --> RF["Replication Flows<br/>+ flows + models (M2-M3)"]
 RF --> OS[("Datasphere / Foundation<br/>actuals + published Data Products")]
 OS --> SP[Seamless Planning<br/>SAC planning connects directly]
 SP -->|plans written back| OS
 OS --> SAC[SAC analytics<br/>plan vs actual, one model]
 subgraph COCKPIT["BDC Cockpit (admin surface)"]
 DPM[Manage Data Products]
 IAM[Manage Insight Apps]
 TEN[Manage tenant integrations]
 end
 COCKPIT -.->|governs what is published| OS
 style SP fill:#E8F1FF,stroke:#4FA8FF
 style COCKPIT fill:#FFF6DE,stroke:#F0AB00
 style OS fill:#EAFBF3,stroke:#3DD68C`}
 caption="Actuals flow up from sources into published products; Seamless Planning is the sanctioned reverse arrow for plans; the Cockpit is where an admin governs what the foundation publishes and connects."
 />
 </Section>
 <Section title="What lives where">
 <CompareTable
 columns={['Capability', 'Layer', 'One-line job']}
 rows={[
 ['Seamless Planning', 'SAC ↔ Datasphere/BDC connection', 'Plans and actuals against the same tables — no import/export loop'],
 ['BDC Cockpit — Data Products', 'Admin surface', 'Publish, version, and retire what the foundation offers'],
 ['BDC Cockpit — Insight Apps', 'Admin surface', 'Manage the ready-to-use apps built on products'],
 ['BDC Cockpit — tenant integrations', 'Admin surface', 'Connect and monitor the platforms/tenants BDC serves']
 ]}
 />
 </Section>
 <Callout kind="gotcha" title="The loop Seamless Planning deletes">
 The classic pattern: analytics in Datasphere → export actuals to Excel/CSV → planner imports, adjusts, exports
 plan → analyst re-imports plan into analytics → repeat monthly, forever, with version arguments. Seamless
 Planning removes the middle steps: plan and actual live against the same tables, so the reconciliation IS the
 data model, not a person.
 </Callout>
 <Callout kind="tip" title="The interview sentence">
 "Analytics moves data out; planning moves it back in. Seamless Planning is the sanctioned reverse arrow — plans and
 actuals against the same tables — and the BDC Cockpit is the control room where an admin governs what gets published."
 </Callout>
 </>
)

const lab = (
 <div className="space-y-5">
 <Callout kind="note" title="This lesson is concept-only — the lab is a recall exercise">
 Say aloud, without notes: (1) the export/import loop Seamless Planning deletes, (2) the three things the BDC
 Cockpit manages, and (3) why planning is the workload that "reverses the arrow". If all three come out clean, you
 are ready for the question.
 </Callout>
 <Section title="Self-check">
 <CompareTable
 columns={['Question', 'Answer shape']}
 rows={[
 ['What loop does Seamless Planning delete?', 'Analytics → export → planner edits → re-import → repeat'],
 ['What does planning add that read-only consumption lacks?', 'A sanctioned reverse arrow — human-authored plans become data analytics can join'],
 ['What does the Cockpit manage?', 'Data Products, Insight Apps, tenant integrations'],
 ['Who should own planning data quality?', 'Same governance as actuals — one model, one DAC discipline, not a spreadsheet culture']
 ]}
 />
 </Section>
 <Callout kind="note" title="Concept-only, on purpose">
 You will not click through these in a trial tenant. But an architect gets asked "how do plans meet actuals?" and
 "where do I manage what BDC publishes?" — knowing that Seamless Planning answers the first and the Cockpit answers
 the second, at the right layer, is the whole test.
 </Callout>
 </div>
)

const cheat = (
 <>
 <Section title="Vocabulary cheat sheet">
 <Code lang="bash" title="Close Module 4 in four lines">
 {`# Seamless Planning -> SAC planning <-> Datasphere/BDC tables, direct.
# Deletes: export actuals -> edit in Excel -> re-import plan.
# Plans + actuals become ONE model — reconciliation is data, not a person.
#
# BDC Cockpit -> the admin/control surface for BDC:
# Data Products (publish/version/retire)
# Insight Apps (manage)
# Tenant integrations (connect + monitor)
#
# The arrow test:
# analytics moves data OUT; planning moves it BACK IN.
# A platform that only exports cannot serve planning without the loop.`}</Code>
 </Section>
 <Section title="Where the pieces meet (Module 4 recap)">
 <CompareTable
 columns={['Lesson', 'One-line takeaway']}
 rows={[
 ['4.1 Architecture', 'BDC is the layer above Datasphere/SAC/Databricks — foundation, products, insight apps'],
 ['4.2 Two stores', 'Object Store is the workshop; Foundation Layer is the vault; one canonical home each'],
 ['4.3 HDL Files', 'Cold data in open Parquet partitions — tier by access, partition by date'],
 ['4.4 Medallion', 'Bronze lands, Silver cleanses, Gold publishes — consumers touch Gold only'],
 ['4.5 Databricks', 'Notebooks read products and write curated tables — the CSV export is the failure mode'],
 ['4.6 Delta Sharing', 'Zero-copy, token-gated reads — a share is an API, not a filing cabinet'],
 ['4.7 This lesson', 'Plans flow back in via Seamless Planning; the Cockpit governs what is published']
 ]}
 />
 </Section>
 <Callout kind="tip" title="One-liner">
 "Seamless Planning is the two-way radio between analytics and planning — the sanctioned reverse arrow that ends the
 export/import loop — and the BDC Cockpit is the control room where Data Products, Insight Apps and tenant
 integrations get managed."
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What problem does Seamless Planning solve?',
 a: [
 '<b>The loop:</b> analytics exports actuals, a planner edits in a spreadsheet, the plan is re-imported — monthly, forever, with version arguments.',
 '<b>The fix:</b> SAC Planning connects directly to Datasphere/BDC tables, so plans and actuals live against the same data.',
 '<b>The result:</b> reconciliation becomes a data-model property instead of a person with two files.'
 ]
 },
 {
 id: 'q2', level: 'Beginner',
 q: 'What is the BDC Cockpit used for?',
 a: [
 '<b>Definition:</b> the administrative surface for the BDC foundation.',
 '<b>What it manages:</b> Data Products (publish, version, retire), Insight Apps, and tenant integrations.',
 '<b>The analogy:</b> everything in Lesson 4.1 that "just works" has a control panel here when it needs managing.'
 ]
 },
 {
 id: 'q3', level: 'Intermediate',
 q: 'Why can\'t a read-only analytics platform serve planning workloads?',
 a: [
 '<b>The direction change:</b> analytics moves data out to consumers; planning moves human-authored data back in.',
 '<b>Without support:</b> the back-arrow happens via spreadsheets and imports — ungoverned, version-fragile, and invisible to DAC.',
 '<b>The requirement:</b> plans must land as governed data with the same security and lineage discipline as actuals — that is what a direct planning connection provides.',
 '<b>Land it:</b> "Planning reverses the arrow; a platform that only exports forces the loop back into spreadsheets."'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'A FP&A team keeps their master plan in Excel because "the planning tool was too rigid". Their actuals live in Datasphere. What is your recommendation?',
 a: [
 '<b>Name the real cost:</b> the Excel plan is an ungoverned reverse-arrow — no lineage, no DAC, and every analytics-vs-plan argument restarts from files.',
 '<b>Recommend:</b> move the plan into SAC Planning with a direct connection to the same tables — plan and actuals become one model; the rigidity complaint is usually about workflow, which planning tooling configures rather than Excel solves.',
 '<b>Migration path:</b> keep Excel as an input surface during transition (import once), but make the governed plan the system of record within the quarter.',
 '<b>Why senior:</b> you diagnose the rigidity complaint honestly, then move the system of record — not the convenience copy.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'How would you explain the full Module 4 story — sources to shared plans — to a CEO in two minutes?',
 a: [
 '<b>The story:</b> "Data lands from our systems (Bronze), gets cleansed once (Silver), and is published as governed products (Gold). Analytics, AI and partners all read the same published products — no copies, no export pipelines. Planners write future-state back into the same foundation, so plan-versus-actual is one conversation. And one control room governs what is published and to whom."',
 '<b>The proof points:</b> one definition of revenue (4.1/4.2), tiered storage that controls cost (4.3), a pipeline anyone can audit (4.4), AI workloads without data exports (4.5), partner access that is revocable (4.6), and plans that reconcile themselves (4.7).',
 '<b>Why senior:</b> it is a two-minute narrative with a business outcome per layer — architecture vocabulary translated into decisions a CEO can fund.'
 ],
 followup: 'Expect "what does it cost us?" — answer with the copy-elimination angle: fewer pipelines, fewer reconciliations, revocable access — the cost line is the maintenance you stop paying.'
 }
]

export default {
 format: 'flow',
 id: 'm4l7',
 level: 'Module 4 · Business Data Cloud',
 title: 'Seamless Planning & BDC Cockpit',
 subtitle: 'The two-way radio and the control room — plans flowing back into the same governed tables, and the admin surface for everything BDC publishes.',
 duration: '10 min',
 prerequisites: ['m4l1', 'm4l2'],
 objectives: [
 'Explain the export/import loop Seamless Planning deletes and why planning "reverses the arrow"',
 'Name the three things the BDC Cockpit manages: Data Products, Insight Apps, tenant integrations',
 'State why an Excel master plan is an ungoverned reverse-arrow and how to migrate it',
 'Recap Module 4 in one line per lesson — the CEO two-minute version'
 ],
 problem: {
 title: 'The plan that lives in Excel',
 situation: 'ClearSpring\'s FP&A team keeps the master plan in Excel because "the planning tool was too rigid". Actuals live in Datasphere. Every month someone exports actuals to Excel, the planner edits, exports the plan, and the analyst re-imports it — with version arguments each cycle. Last month the plan total and the analytics dashboard disagreed, and nobody could say which file was current.',
 predict: 'What is the sanctioned way for plans to meet actuals?',
 choices: [
 { id: 'seamless', label: 'Plans connect directly to the same Datasphere/BDC tables as actuals', hint: 'Hold that thought. The reconciliation should be a data-model property, not a person with two files.' },
 { id: 'loop', label: 'Keep the monthly export/import loop — it works, just tedious', hint: 'Hold that thought. It is ungoverned, version-fragile, and invisible to DAC — and it produced last month\'s argument.' },
 { id: 'portal', label: 'Upload the Excel plan to a shared portal folder', hint: 'Hold that thought. A file portal does not make plans data analytics can join.' }
 ],
 hint: 'Analytics moves data out; planning moves it back in — a platform that only exports forces the loop back into spreadsheets.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: close the Module 4 loop',
 instruction: 'Three recall checks — the exact questions an architect gets asked.',
 decisions: [
 {
 id: 'loop', question: 'What loop does Seamless Planning delete?',
 options: [
 { id: 'export', label: 'Analytics → export actuals → planner edits in Excel → re-import plan → repeat monthly', correct: true, why: 'The middle steps disappear: plan and actual live against the same tables, so reconciliation IS the data model.' },
 { id: 'replication', label: 'The replication flows from S/4 into the foundation', hint: 'Replication is the forward arrow — actuals flowing up from sources. Planning is about the back-arrow.' }
 ],
 reveal: 'Right — the export/import loop is deleted; the reconciliation becomes a data-model property, not a person.'
 },
 {
 id: 'arrow', question: 'Why can\'t a read-only analytics platform serve planning?',
 options: [
 { id: 'reverse', label: 'Planning moves human-authored data back in — the back-arrow needs a sanctioned path', correct: true, why: 'Without one, the back-arrow happens via spreadsheets: ungoverned, version-fragile, invisible to DAC.' },
 { id: 'perf', label: 'Planning needs more compute than analytics does', hint: 'It is not compute — it is direction. Plans are future-state facts that analytics must see next to actuals.' }
 ],
 reveal: 'Right — planning reverses the arrow; Seamless Planning is the sanctioned reverse arrow.'
 },
 {
 id: 'cockpit', question: 'What does the BDC Cockpit manage?',
 options: [
 { id: 'three', label: 'Data Products (publish/version/retire), Insight Apps, and tenant integrations', correct: true, why: 'Everything from Lesson 4.1 that "just works" has a control panel here when it needs managing.' },
 { id: 'users', label: 'User accounts and passwords', hint: 'Identity is not the Cockpit\'s headline; the admin surface governs what is published and connected.' }
 ],
 reveal: 'Right — the airport control room: products, apps, tenant integrations.'
 }
 ],
 success: 'Plans meet actuals through the sanctioned reverse arrow, and one control room governs what the foundation publishes.'
 },
 explanation: {
 analogy: {
 title: 'the two-way radio, and the airport control room',
 text: 'Two pieces of vocabulary that close the Module 4 loop. <b>[[Seamless Planning]]</b> — a two-way radio between analytics and planning: SAC Planning data connects <em>directly</em> to Datasphere/BDC tables, so plans and actuals stop living in separate worlds that someone reconciles by hand. The planner writes back; the analyst reads the same numbers. <b>[[BDC Cockpit]]</b> — the airport control room: the administrative surface where you manage [[Data Product]]s, [[Insight App]]s and tenant integrations. Everything from Lesson 4.1 that "just works" has a panel here when something needs managing.',
 breaksDown: '<b>Why planning broke the read-only story.</b> Everything so far in this course moved data <em>out</em> to consumers. Planning is the first workload that moves data <em>back in</em>: plans are human-authored future-state facts that analytics must see next to actuals. That reverses the arrow — and a platform that only exports cannot serve it without the export/import loop above. Seamless Planning is the sanctioned reverse arrow; without it the back-arrow happens via spreadsheets, ungoverned and invisible to [[DAC]].'
 },
 why: 'Reconciliation should be a data-model property, not a person with two files. When plans and actuals live against the same tables, plan-versus-actual is one conversation — and planning data quality falls under the same governance as actuals: one model, one DAC discipline, not a spreadsheet culture. The Cockpit closes the loop on the publish side: an admin needs a surface to govern what the foundation offers and connects.',
 how: 'Seamless Planning: SAC Planning connects directly to Datasphere/BDC tables — plans written back land in the same foundation the actuals live in, so analytics reads plan-vs-actual from one model. The BDC Cockpit: the admin surface for the [[BDC]] foundation — publish, version and retire [[Data Product]]s; manage [[Insight App]]s; connect and monitor tenant integrations. Concept-only, on purpose: you will not click through these in a trial tenant, but an architect gets asked "how do plans meet actuals?" and "where do I manage what BDC publishes?" — the answers are Seamless Planning and the Cockpit, at the right layer. (Product specifics Unverified against current SAP documentation.)',
 sapTerms: [
 'Analytics moves data OUT; planning moves it BACK IN.',
 'Seamless Planning deletes the export/import loop — reconciliation is data, not a person.',
 'The [[BDC Cockpit]] manages [[Data Product]]s, [[Insight App]]s, tenant integrations.',
 'Planning data quality = same [[DAC]] discipline as actuals.'
 ],
 alasqlNote: 'Concept-only, on purpose — no sandbox and no trial-tenant clicks. The Practice lab is the recall exercise: say the loop, the three Cockpit panels and the reverse arrow aloud without notes.'
 },
 visuals,
 practice: {
 title: 'Recall exercise: the three sentences you must own',
 complaint: 'ClearSpring\'s architect interview is tomorrow. The candidate must answer two questions cold — "how do plans meet actuals?" and "where do I manage what BDC publishes?" — without notes.',
 data: 'A recall exercise, deliberately — no sandbox.',
 task: 'Say aloud, without notes: (1) the export/import loop Seamless Planning deletes, (2) the three things the BDC Cockpit manages, and (3) why planning is the workload that "reverses the arrow". Then work the self-check table.',
 hint: 'Analytics → export → planner edits → re-import → repeat; products, apps, integrations; planning reverses the arrow.',
 answer: '1) Analytics exports actuals, planner edits in Excel, plan is re-imported — monthly, forever, with version arguments. 2) Data Products (publish/version/retire), Insight Apps (manage), tenant integrations (connect + monitor). 3) Plans are human-authored future-state facts that must land back in as governed data — the sanctioned reverse arrow.',
 impact: 'If all three come out clean, you are ready for the question — and the Module 4 recap table is the CEO two-minute version.',
 lab
 },
 failureScenario: {
 title: 'Version arguments, month after month',
 setup: 'ClearSpring\'s FP&A keeps the master plan in Excel "because the planning tool was too rigid". Each month someone exports actuals, the planner adjusts, exports the plan, and the analyst re-imports it into Datasphere.',
 breakAction: 'One month the plan total and the analytics dashboard disagree. Three files circulate — plan_v7, plan_v7_final, plan_v7_final2 — and nobody can say which is current. The plan side has no lineage and no DAC; it is invisible to governance.',
 consequence: 'The monthly review restarts from file archaeology; leadership stops trusting either number; the "convenience copy" has quietly become the system of record.',
 fix: 'Move the plan into SAC Planning with a direct connection to the same tables — plan and actuals become one model under [[DAC]], system of record within the quarter (Excel survives only as a transition input surface). The rigidity complaint is usually about workflow, which planning tooling configures — and the [[BDC Cockpit]] governs what the foundation publishes so the shared surface stays curated.'
 },
 assessment: {
 scenario: 'ClearSpring\'s CDO asks you to explain the Module 4 close — plans meeting actuals and the admin surface — and to retire the Excel master plan.',
 questions: [
 {
 id: 'q1', q: 'What does Seamless Planning change about the plan-vs-actual loop?',
 options: [
 { id: 'a', label: 'Plans connect directly to the same Datasphere/BDC tables as actuals — reconciliation becomes a data-model property instead of a person with two files' },
 { id: 'b', label: 'It automates the Excel export so nobody has to click' },
 { id: 'c', label: 'It replaces Datasphere models with planning models' }
 ],
 correct: 'a',
 why: 'The middle steps delete themselves: plan and actual live against the same tables.'
 },
 {
 id: 'q2', q: 'What does the BDC Cockpit manage?',
 options: [
 { id: 'a', label: 'Data Products (publish/version/retire), Insight Apps, and tenant integrations' },
 { id: 'b', label: 'Notebook clusters and Spark runtimes' },
 { id: 'c', label: 'The Delta table files on storage' }
 ],
 correct: 'a',
 why: 'The airport control room governs what the foundation publishes and connects.'
 }
 ],
 modelAnswer: 'Analytics moves data out; planning moves it back in. [[Seamless Planning]] is the sanctioned reverse arrow — SAC planning connects directly to the same [[BDC]] tables as actuals, so the export/import loop deletes itself and reconciliation is data, not a person. The [[BDC Cockpit]] is the control room where [[Data Product]]s, [[Insight App]]s and tenant integrations get managed. (Product specifics Unverified against current SAP documentation.)',
 rubric: [
 'I can name the loop Seamless Planning deletes.',
 'I can explain why planning reverses the arrow.',
 'I can list the three Cockpit panels.',
 'I can recall Module 4 one line per lesson.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'Seamless Planning and BDC Cockpit descriptions — from your OneNote notes and prior curriculum; concept-only, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}