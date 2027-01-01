/**
 * Module 5, Lesson 4 — Consumption: SAC Live Connection & Power BI
 * Converted to the flow format (m2l1 template): same id `m5l4`, so the hash
 * URL, completedLessons.m5l4 and bookmarks stay connected. The consumption-decision
 * exercise (kept verbatim, no sandbox — deliberately) moves into "Practice";
 * two-paths diagram, decision table and click path in "Name it".
 */
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Live Connection', def: 'The live wire: SAC queries Datasphere at view time — no data is copied, so zero duplication holds and DAC row-level rules, hierarchies and currency conversions keep working because the semantics are still executing where they were defined.' },
 { term: 'Import', def: 'The photocopy: data copied into the consumer (SAC model, Power BI dataset). Faster interactive slicing, offline capable — but every governance rule must be re-implemented in the copy, and the copy ages. A tool with a checklist attached, not a default.' },
 { term: 'Zero duplication', def: 'A consumption mode property where the tool queries the source live — no data duplication: no copy to age, no rules to rebuild, freshness stays with the source.' },
 { term: 'Expose for consumption', def: 'The pre-door: nothing is consumable until the object is explicitly exposed. "The data exists but the tool cannot see it" is nine times in ten a missing exposure — or missing space membership.' },
 { term: 'SQL / OData / ODBC endpoint', def: 'The standard-protocol doors for Power BI, Excel and third-party BI: SQL/OData/ODBC-style access to exposed objects. Same governance door as SAC, different plug — and always test as a restricted user.' },
 { term: 'DAC', def: 'Data Access Control (Lesson 3.4): the row-level rules attached to the object. Live paths inherit them in place; an imported copy loses them until rebuilt inside the consumer.' }
]

const visuals = (
 <>
 <Section title="Two consumption paths — live vs. copied">
 <Mermaid
 chart={`flowchart LR
 subgraph DS["Datasphere (governed objects)"]
 AM[Analytic Model / View<br/>DAC + hierarchies + currency]
 EX[Exposed for consumption]
 AM --> EX
 end
 EX -->|Live Connection<br/>queries run in place| SAC[SAC<br/>zero duplication]
 EX -->|SQL / OData / ODBC endpoints| PBI[Power BI / Excel / 3rd-party BI]
 EX -->|Import: data copied| IMP[(Consumer-side copy<br/>rules must be rebuilt)]
 style SAC fill:#EAFBF3,stroke:#3DD68C
 style PBI fill:#E8F1FF,stroke:#4FA8FF
 style IMP fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
 caption="Live paths inherit governance because the query executes where the rules live. The copied path (dark) is legitimate for offline/latency cases — but every rule must be rebuilt inside the copy."
 />
 </Section>
 <Section title="Decision table — Live vs. Import vs. endpoint">
 <CompareTable
 columns={['Need', 'Choice', 'Why']}
 rows={[
 ['SAC story over governed sales semantics, DAC enforced', 'SAC Live Connection', 'Rules execute in place; zero duplication'],
 ['Power BI team, no SAC licence', 'SQL / OData / ODBC endpoint to the exposed object', 'Same governance door, different plug'],
 ['Field analysts offline on a plane', 'Import (SAC model or PBI dataset)', 'Live needs a connection; copies do not'],
 ['Huge interactive pivot, sub-second slicing', 'Import (accepted trade-off)', 'Latency beats freshness here — state the trade'],
 ['Excel pivot for one team', 'OData/ODBC endpoint or import', 'Depends on refresh tolerance; document which']
 ]}
 />
 </Section>
 <Section title="Click path — exposing for consumption">
 <ClickPath
 steps={[
 { app: 'Data Builder', title: 'Open the object → Expose', detail: 'The step everyone forgets: the analytic model or view must be explicitly exposed for consumption before any tool can reach it.', path: 'Object › Expose for consumption', mock: <DsShell active="Data Builder"><p><span className="rounded bg-good/20 px-2 py-1 text-white">Expose</span> for consumption → SAC / SQL endpoints</p></DsShell> },
 { app: 'Security', title: 'Confirm DAC + space membership', detail: 'Exposure opens the door; DAC (3.4) decides rows and space membership (5.1) decides who walks through. Check both before testing.', path: 'Object › Security; Space › Members' },
 { app: 'SAC', title: 'Connect: Live Connection to the space', detail: 'In SAC, create the data foundation via the Datasphere live connection — semantics, hierarchies and currency conversion arrive intact.', path: 'SAC › Modeler › Datasphere connection' },
 { app: 'Power BI / others', title: 'Connect via the exposed endpoint', detail: 'Use the SQL/OData/ODBC endpoint for the exposed object; the tool sees the governed view, not raw tables. Test as a restricted user to prove DAC holds.', path: 'PBI › Get Data › ODBC/SQL endpoint' }
 ]}
 />
 </Section>
 <Callout kind="deprecation" title="Consumption gotchas worth memorising">
 <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
 <li><b>Not exposed:</b> the #1 "tool cannot see the data" ticket — check exposure before anything else.</li>
 <li><b>Imported copy lost the DAC:</b> rules were never rebuilt in the consumer — restricted users now see everything the copy holds.</li>
 <li><b>Currency conversion vanished after import:</b> raw mixed-currency values imported — the 3.2 bug, now in the consumer.</li>
 <li><b>Hierarchy roll-ups gone:</b> imported leaf levels only — consumers re-build roll-ups per report (the 3.3 mistake, multiplied).</li>
 <li><b>Endpoint tested as admin:</b> works for the builder, leaks for the restricted user — always test as the restricted user (3.4 habit).</li>
 </ul>
 </Callout>
 </>
)

const lab = (
 <div className="space-y-5">
 <Callout kind="note" title="This lesson's lab is a consumption-decision exercise">
 For each requirement, choose Live Connection, Import, or SQL/OData/ODBC endpoint — and name the governance property
 that survives or is lost in your choice. The assessment grades the same judgement.
 </Callout>
 <Section title="Decision self-check">
 <CompareTable
 columns={['Requirement', 'Choice', 'What survives / is lost']}
 rows={[
 ['Daily SAC story, DAC-enforced revenue', 'Live Connection', 'DAC, hierarchies, currency, measures — all survive (query runs in place)'],
 ['Power BI dashboard for a team without SAC', 'ODBC/SQL endpoint on the exposed object', 'Governance survives (endpoint sees the governed view); SAC-native features do not apply'],
 ['Offline laptop analysis for a consultant', 'Import', 'Nothing survives automatically — DAC/currency/hierarchies must be rebuilt in the copy; document it'],
 ['Executive pivot needing sub-second slices of 2 years', 'Import (accepted)', 'Latency wins; freshness and rule-rebuild are the stated trade-offs']
 ]}
 />
 </Section>
 <Callout kind="tip" title="The ticket-triage sentence">
 "Before debugging the tool: is the object exposed, is the user a member, and is the DAC attached? Three checks
 resolve most consumption tickets before the tool is even suspect."
 </Callout>
 <Callout kind="note" title="No sandbox here — deliberately">
 Connections run against a live tenant this app does not have. The lab is the consumption decision — choosing the
 door AND naming what survives the choice is the judgement interviews grade.
 </Callout>
 </div>
)

const cheat = (
 <>
 <Section title="Consumption cheat sheet">
 <Code lang="bash" title="The four doors, and what each carries">
 {`# DOOR 1: SAC Live Connection
# zero duplication; DAC + hierarchies + currency + measures survive.
# Default for SAC. The live wire.
#
# DOOR 2: SQL / OData / ODBC endpoints (Power BI, Excel, 3rd-party BI)
# Same governed objects behind a standard protocol.
# Test as a RESTRICTED user — admin tests hide DAC leaks.
#
# DOOR 3: Import (SAC model / PBI dataset)
# Copy into the consumer. Offline + latency wins;
# every governance rule must be REBUILT inside the copy.
#
# DOOR 4 (pre-door): EXPOSURE
# Nothing is consumable until the object is exposed.
# "Tool cannot see it" -> check exposure, membership, DAC. In that order.`}</Code>
 </Section>
 <Section title="Live vs. Import — the honest comparison">
 <CompareTable
 columns={['', 'Live Connection', 'Import']}
 rows={[
 ['Data duplication', 'None', 'A copy exists and ages'],
 ['DAC / row security', 'Enforced in place', 'Must be rebuilt in the consumer'],
 ['Hierarchies / currency / measures', 'Arrive intact', 'Rebuild per consumer (easy to forget)'],
 ['Latency profile', 'Bound by the source query', 'Fast local slicing'],
 ['Offline', 'No', 'Yes'],
 ['Best for', 'Governed daily consumption', 'Offline / extreme-interactivity cases']
 ]}
 />
 </Section>
 <Callout kind="tip" title="One-liner">
 "Live Connection is the live wire — queries run where the rules live, so DAC, hierarchies and currency conversion
 survive untouched. Import is the photocopy — legitimate offline, but every rule must be rebuilt inside it. And
 nothing is consumable until it is exposed: exposure, membership, DAC — check in that order."
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What is a SAC Live Connection, and why does it avoid data duplication?',
 a: [
 '<b>Definition:</b> SAC queries Datasphere objects at view time instead of copying data into a SAC model.',
 '<b>Why duplication is avoided:</b> no copy is made — the query executes against the governed object, so freshness and storage stay with Datasphere.',
 '<b>The bonus:</b> governance travels with the query — DAC, hierarchies and currency conversion keep working because they were never left behind.'
 ]
 },
 {
 id: 'q2', level: 'Beginner',
 q: 'How do Power BI or Excel connect to Datasphere?',
 a: [
 '<b>Mechanism:</b> through the exposed endpoints — SQL / OData / ODBC style access to exposed objects.',
 '<b>Governance note:</b> the endpoint serves the governed view (with its DAC), not raw tables — the plug differs, the door is the same.',
 '<b>The habit:</b> test as a restricted user — an admin-only test hides exactly the leaks that matter.'
 ]
 },
 {
 id: 'q3', level: 'Intermediate',
 q: 'When is Import the right choice despite losing live governance?',
 a: [
 '<b>Genuine cases:</b> offline consumption, very large interactive slicing where latency dominates, and tools that cannot speak the live protocol.',
 '<b>The cost you must name:</b> DAC, currency conversion and hierarchy roll-ups do not survive the copy — they must be rebuilt in the consumer, and documented.',
 '<b>The failure to avoid:</b> importing "for speed" and never rebuilding the rules — the copy then shows restricted users data they should not see.',
 '<b>Land it:</b> "Import is a tool with a checklist attached, not a default."'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'A business user reports: "Power BI shows revenue for regions I am not allowed to see — but the SAC story is fine." Diagnose.',
 a: [
 '<b>First difference to notice:</b> SAC is fine → the DAC and the object are correct; the Power BI path is the variable.',
 '<b>Most likely cause:</b> the Power BI dataset is an IMPORTED copy — the DAC was never rebuilt inside it, so the copy holds everything the source held at import time.',
 '<b>Second candidate:</b> the endpoint was pointed at an internal/unexposed object or a different space than the governed one.',
 '<b>Fix:</b> repoint Power BI at the live endpoint of the exposed, DAC-attached object — or, if import is genuinely required, rebuild the row restriction in the consumer and re-test as the restricted user.',
 '<b>Why senior:</b> you localise the fault to the path (not the data), name the copy-lost-rules mechanism, and fix the path rather than patching symptoms.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'Your organisation has 30 dashboards: some live, some imported, nobody remembers which. Design the consumption governance you would put in place.',
 a: [
 '<b>Inventory with a rule:</b> every dashboard records its consumption mode (live / import / endpoint), its source object, and — if imported — which governance rules were rebuilt (DAC, currency, hierarchies) with a date.',
 '<b>Policy:</b> live is the default for governed daily consumption; imports require a stated reason (offline, latency) and a rule-rebuild checklist signed by the data owner.',
 '<b>Enforcement:</b> restricted-user tests on every endpoint and import refresh — the test that catches a lost DAC before users do.',
 '<b>Why senior:</b> the problem is not any one dashboard — it is undocumented divergence; you fix it with an inventory, a default, and a test, which is how you govern 30 dashboards without babysitting them.'
 ],
 followup: 'Expect "how do you detect drift in imports?" — scheduled comparison of import-freshness and row-visibility against the live object; a copy that diverges past its review date is flagged, not trusted.'
 }
]

export default {
 format: 'flow',
 id: 'm5l4',
 level: 'Module 5 · Administration & Governance',
 title: 'Consumption: SAC Live Connection & Power BI',
 subtitle: 'The live wire and the photocopy — why Live Connection preserves DACs, hierarchies and currency conversion, when Import is honest, and the exposure step everyone forgets.',
 duration: '20 min',
 prerequisites: ['m3l4', 'm5l1'],
 objectives: [
 'Explain why Live Connection preserves DAC, hierarchies and currency conversion — the query runs where the rules live',
 'Choose between Live Connection, Import and SQL/OData/ODBC endpoints per requirement, naming what survives',
 'State when Import is still the right answer and the rule-rebuild checklist it drags with it',
 'Triage a "tool cannot see the data" ticket: exposure, membership, DAC — in that order'
 ],
 problem: {
 title: 'The dashboard that leaked',
 situation: 'A ClearSpring user opens the Power BI revenue dashboard and sees regions she is not allowed to see. The SAC story on the same data is fine. The team\'s first instinct is to debug Power BI — but the difference between the two paths is the whole clue.',
 predict: 'Where is the fault most likely to be?',
 choices: [
 { id: 'path', label: 'The path: the Power BI dataset is an imported copy whose DAC was never rebuilt', hint: 'Hold that thought. SAC is fine → the object and DAC are correct; the copy is the variable.' },
 { id: 'dac', label: 'The DAC: the row-level rule itself is broken', hint: 'Hold that thought. If the DAC were broken, the SAC story would leak too — and it does not.' },
 { id: 'source', label: 'The source data: the sales table is wrong', hint: 'Hold that thought. Both paths read the same source, and one of them is correct.' }
 ],
 hint: 'Localise the fault to the path, not the data: SAC fine, PBI leaking → the difference is the copy.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: pick the door',
 instruction: 'Three requirements, three doors. For each, name what survives the choice.',
 decisions: [
 {
 id: 'story', question: 'A daily SAC story needs DAC-enforced revenue semantics.',
 options: [
 { id: 'live', label: 'SAC Live Connection', correct: true, why: 'Rules execute in place: DAC, hierarchies, currency and measures all survive — zero duplication.' },
 { id: 'import', label: 'Import into a SAC model for speed', hint: 'Every rule must then be rebuilt inside the copy — and the copy ages.' }
 ],
 reveal: 'Right — the live wire keeps the governance where it was defined.'
 },
 {
 id: 'pbi', question: 'A Power BI team without SAC licences needs the governed sales view.',
 options: [
 { id: 'endpoint', label: 'SQL/OData/ODBC endpoint on the exposed object', correct: true, why: 'Same governance door, different plug — the endpoint serves the governed view with its DAC. Test as a restricted user.' },
 { id: 'rawtable', label: 'Point Power BI at the raw tables via a direct connection', hint: 'Then DAC and semantics do not travel — the tool sees rows, not the governed view.' }
 ],
 reveal: 'Right — the plug differs, the door is the same.'
 },
 {
 id: 'pre', question: 'Before any tool can reach an object, what must be true?',
 options: [
 { id: 'exposed', label: 'The object is exposed for consumption', correct: true, why: 'Exposure is the pre-door — "tool cannot see it" is nine times in ten a missing exposure or membership.' },
 { id: 'published', label: 'The object is published to the catalog with tags', hint: 'Tags help discovery; they are not what makes an object consumable.' }
 ],
 reveal: 'Right — exposure, membership, DAC: check in that order before suspecting the tool.'
 }
 ],
 success: 'Right door per requirement, and the governance property named for each choice.'
 },
 explanation: {
 analogy: {
 title: 'the live wire and the photocopy',
 text: 'Getting Datasphere content into a consumer tool is a power-supply decision. <b>[[Live Connection]] (SAC) = the live wire:</b> SAC queries Datasphere at view time — no data is copied, so <b>[[Zero duplication]]</b> holds: [[DAC]] row-level rules, hierarchies and currency conversions all keep working because the semantics are still executing where they were defined. <b>[[Import]] = the photocopy:</b> data copied into the consumer. Faster interactive slicing, offline capable — but every governance rule must be re-implemented in the copy, and the copy ages. The other half is the door sizes: SAC gets the native live connection; Power BI, Excel and third-party BI connect through the endpoints Datasphere exposes — SQL / OData / ODBC style access to exposed objects. Same governance, different plug.',
 breaksDown: '<b>The single most common consumption ticket: "The data exists but the tool cannot see it."</b> Nine times in ten the object was never <b>exposed for consumption</b> — or the user lacks space membership (Lesson 5.1). Building a beautiful analytic model and forgetting the [[Expose for consumption]] step is the Datasphere version of shipping a door with no handle. Triage order: exposure, membership, DAC — before the tool is even suspect.'
 },
 why: 'Live Connection does not move data — it moves <em>queries</em>. The DAC filter (3.4), hierarchy roll-ups (3.3), currency conversion (3.2) and restricted measures (3.6) are properties of the Datasphere object; a query that runs against it inherits all of them. An import flattens the object into rows, and every one of those properties must be rebuilt inside the consumer — usually by someone who did not know they were lost.',
 how: 'Three doors plus the pre-door. <b>Door 1 — SAC [[Live Connection]]:</b> the default for SAC; zero duplication, rules execute in place. <b>Door 2 — [[SQL / OData / ODBC endpoint]]:</b> Power BI, Excel, third-party BI reach the exposed object through a standard protocol; the tool sees the governed view, not raw tables — and you test as a restricted user, because admin tests hide DAC leaks. <b>Door 3 — [[Import]]:</b> offline scenarios, latency-dominant slicing, tools that cannot speak the live protocol; the rule-rebuild checklist (DAC, currency, hierarchies) comes with it, signed by the data owner. <b>Pre-door — [[Expose for consumption]]:</b> nothing is consumable until exposed; "cannot see it" tickets triage as exposure → membership → DAC. (Product specifics Unverified against current SAP documentation.)',
 sapTerms: [
 'Live moves queries; import moves copies.',
 'Governance travels with the query — that is what Live preserves.',
 'Import is a tool with a checklist attached, not a default.',
 'Exposure, membership, DAC — in that order.'
 ],
 alasqlNote: 'No sandbox here — deliberately. Connections run against a live tenant this app does not have; the Practice lab is the consumption-decision exercise, and the click path in Name it shows where each step lives.'
 },
 visuals,
 practice: {
 title: 'Work ticket: four requirements, four doors',
 complaint: 'Four ClearSpring requests land at once: a daily DAC-enforced SAC story, a Power BI dashboard for a team without SAC, an offline consultant analysis, and an executive pivot needing sub-second slices. Each needs a door choice and a named trade-off.',
 data: 'The consumption-decision exercise — no sandbox, deliberately.',
 task: 'Choose Live Connection, Import, or the SQL/OData/ODBC endpoint for each requirement — and name the governance property that survives or is lost.',
 hint: 'Live keeps rules in place; endpoints keep the governed view; imports carry a rebuild checklist.',
 answer: '1) Daily SAC story: Live Connection — DAC, hierarchies, currency, measures all survive. 2) Power BI team: ODBC/SQL endpoint on the exposed object — governance survives; SAC-native features do not apply. 3) Offline consultant: Import — nothing survives automatically; rebuild DAC/currency/hierarchies and document it. 4) Executive pivot: Import (accepted) — latency wins; freshness and rule-rebuild are the stated trade-offs.',
 impact: 'Four right doors, four named trade-offs — and the ticket-triage sentence (exposure, membership, DAC) keeps "the tool cannot see it" from becoming a debugging saga.',
 lab
 },
 failureScenario: {
 title: 'The import nobody annotated',
 setup: 'ClearSpring\'s consultant team asks for offline analysis, so someone builds an imported Power BI dataset of the revenue view — fast, offline, done. No record says which governance rules, if any, were rebuilt inside the copy.',
 breakAction: 'A restricted user opens the dataset and sees regions she should not: the copy holds everything the source held at import time, because the DAC was never rebuilt. Meanwhile currency conversion vanished too — raw mixed-currency values now sum together.',
 consequence: 'The leak surfaces in a compliance review; the SAC story (live) is clean, so trust in "the data" wobbles instead of the copy getting fixed; the next import repeats the pattern because nothing records modes.',
 fix: 'Inventory every dashboard with its consumption mode, source object, and — if imported — which rules were rebuilt and when. Policy: live is the default; imports need a stated reason and a rule-rebuild checklist signed by the data owner. Enforcement: restricted-user tests on every endpoint and import refresh — plus repoint the leaking dataset at the live endpoint of the exposed, DAC-attached object.'
 },
 assessment: {
 scenario: 'ClearSpring has 30 dashboards — some live, some imported, nobody remembers which. The CDO asks you to design consumption governance and to fix the region-leak ticket.',
 questions: [
 {
 id: 'q1', q: 'Why does the SAC story stay clean while Power BI leaks?',
 options: [
 { id: 'a', label: 'SAC runs live against the governed object (DAC in place); the Power BI dataset is an imported copy whose rules were never rebuilt' },
 { id: 'b', label: 'Power BI ignores DAC by design' },
 { id: 'c', label: 'The SAC story was built on a different dataset' }
 ],
 correct: 'a',
 why: 'Localise the fault to the path, not the data: live inherits rules, copies lose them.'
 },
 {
 id: 'q2', q: 'How do you govern 30 dashboards without babysitting them?',
 options: [
 { id: 'a', label: 'An inventory of modes and rebuilt rules, live as the default policy, and restricted-user tests on every endpoint and import refresh' },
 { id: 'b', label: 'A monthly meeting reviewing each dashboard' },
 { id: 'c', label: 'Rebuild all 30 as live connections immediately' }
 ],
 correct: 'a',
 why: 'The problem is undocumented divergence; an inventory, a default and a test govern it structurally.'
 }
 ],
 modelAnswer: '[[Live Connection]] is the live wire — queries run where the rules live, so [[DAC]], hierarchies and currency conversion survive untouched; [[Import]] is the photocopy — legitimate offline, but every rule must be rebuilt inside it and documented. Power BI and Excel reach the same governed view through the [[SQL / OData / ODBC endpoint]] — test as a restricted user. And nothing is consumable until it is [[Expose for consumption]]: exposure, membership, DAC — in that order. (Product specifics Unverified against current SAP documentation.)',
 rubric: [
 'I can explain why live preserves governance.',
 'I can pick the right door per requirement and name the trade-off.',
 'I can state when Import is honest.',
 'I can triage a consumption ticket in the right order.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'Consumption modes, decision table, click path and gotchas — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}