/**
 * Module 5, Lesson 2 — Content Transportation (DEV → QAS → PROD)
 * Converted to the flow format (m2l1 template): same id `m5l2`, so the hash
 * URL, completedLessons.m5l2 and bookmarks stay connected. The release-readiness
 * diagnosis exercise (kept verbatim, no sandbox — deliberately) moves into
 * "Practice"; pipeline diagram, checklist and click path in "Name it".
 */
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Transport export', def: 'The shipping container: your objects (views, flows, models) packed with their definitions into a single .tgz archive file. What travels is the definition, not the data.' },
 { term: 'Content Network', def: 'The cargo registry: the central repository that holds transports and makes them available to target tenants, listed with its content manifest.' },
 { term: 'SAP Cloud Transport Management', def: 'Customs and the route planner (cTMS): orchestrates the movement DEV → QAS → PROD with approvals, checks and the transport history an auditor asks for.' },
 { term: 'Dependency closure', def: 'The full set of objects a selected object depends on. A view transported without its source tables/flows arrives dangling — export the closure, and check the manifest.' },
 { term: 'QAS', def: 'The quality/validation tenant between DEV and PROD. Its gate exists to catch environment surprises before PROD does — a tested QAS pass, not just a DEV export.' },
 { term: 'Prerequisite', def: 'The environment-specific things that do NOT travel with the package: connections (same names/purposes), credentials valid on the target, space IDs or mapping, source-system authorizations. Prepare them on the target FIRST.' },
 { term: 'Post-import check', def: 'The checklist after every import: schedules re-verified, exposures re-checked, DAC attachments re-confirmed, smoke test passed. "Import succeeded" only means definitions landed.' }
]

const visuals = (
 <>
 <Section title="The promotion pipeline — DEV → QAS → PROD">
 <Mermaid
 chart={`flowchart LR
 DEV["DEV tenant<br/>build + test"] -->|export .tgz| CN[Content Network<br/>transport repository]
 CN --> CTMS["cTMS<br/>route + approvals + history"]
 CTMS -->|stage 1| QAS["QAS tenant<br/>validate with realistic data"]
 CTMS -->|stage 2 - approved| PROD["PROD tenant<br/>go-live"]
 PRE["Prepare target FIRST:<br/>connections, credentials,<br/>space mapping"] -.-> QAS
 PRE -.-> PROD
 style DEV fill:#E8F1FF,stroke:#4FA8FF
 style QAS fill:#FFF6DE,stroke:#F0AB00
 style PROD fill:#EAFBF3,stroke:#3DD68C
 style PRE fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
 caption="The dotted path is the one everyone forgets: prerequisites (connections, credentials, space IDs) must exist on the target BEFORE the import, or the package fails on its first external reference."
 />
 </Section>
 <Section title="Pre-transport checklist — the gotchas that bite">
 <CompareTable
 columns={['Check', 'Why it fails the import']}
 rows={[
 ['Connections exist in the target, same purpose', 'Objects reference connections by name/ID; a missing or differently named connection breaks every dependent object'],
 ['Credentials valid in the target environment', 'DEV credentials rarely work in QAS/PROD — and source systems may block the PROD tenant IP/user'],
 ['Space IDs / names mapped', 'Target spaces must exist (or be created by the transport plan); a package imported into the wrong space lands wrong'],
 ['Upstream objects included', 'A view transported without its source tables/flows arrives dangling — include the dependency closure'],
 ['Delivered/Business Content versions aligned', 'Adapted content (Lesson 3.7) can conflict with a different delivered version on the target'],
 ['A tested QAS pass, not just a DEV export', 'The whole point of QAS is catching the environment surprises before PROD does']
 ]}
 />
 </Section>
 <Section title="Click path — export and import">
 <ClickPath
 steps={[
 { app: 'Data Builder', title: 'Select objects → Export', detail: 'Choose the object closure (include dependencies — the checker lists what is missing), then export to a .tgz transport.', path: 'Data Builder › select › Export', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">Export</span> → include dependencies → .tgz</p></DsShell> },
 { app: 'Content Network', title: 'Transport appears in the repository', detail: 'The uploaded transport is listed with its content manifest — this is the registry cTMS pulls from.', path: 'Content Network › Transports' },
 { app: 'cTMS', title: 'Create the transport route DEV → QAS → PROD', detail: 'Define the route with approvals; cTMS sequences the stages and keeps the history auditors ask for.', path: 'cTMS › Transport Routes' },
 { app: 'Target tenant', title: 'Import — after prerequisites are ready', detail: 'Confirm connections/credentials/spaces exist on the target, then import and run the post-import checks (schedules, exposures, DAC attachments).', path: 'Target › Import transport' }
 ]}
 />
 </Section>
 <Callout kind="deprecation" title="Troubleshooting tips worth memorising">
 <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
 <li><b>"Object not found" on import:</b> a dependency was left out of the export — re-export with the full closure.</li>
 <li><b>Connection errors post-import:</b> the target connection name/ID differs — remap or recreate before import, not after.</li>
 <li><b>Imported but invisible:</b> the object landed but is not exposed, or schedules did not carry over — post-import checklist item, every time.</li>
 <li><b>Works in QAS, fails in PROD:</b> almost always an environment difference (credentials, source-system authorizations for the PROD tenant), not a content problem.</li>
 </ul>
 </Callout>
 </>
)

const lab = (
 <div className="space-y-5">
 <Callout kind="note" title="This lesson's lab is a release-readiness exercise">
 A team exports 12 objects from DEV and the QAS import fails on object 3. Using the checklist above, write the
 diagnosis order — what you check first, second, third. The assessment grades the same reflex.
 </Callout>
 <Section title="Diagnosis order self-check">
 <CompareTable
 columns={['Order', 'Check', 'Expected finding pattern']}
 rows={[
 ['1', 'Read the import error for object 3 — which reference failed?', 'Connection name? Space? Missing dependency?'],
 ['2', 'Does the target have the prerequisite (connection/space) under the SAME name?', 'DEV/QAS naming drift is the most common cause'],
 ['3', 'Was the dependency closure complete in the .tgz manifest?', 'Dangling objects mean the export selection was too narrow'],
 ['4', 'Re-run import after fixing the target — never hand-patch objects in QAS', 'Hand-patches desync QAS from the next PROD transport']
 ]}
 />
 </Section>
 <Callout kind="tip" title="The rule that ends the argument">
 "The package is the only source of truth for what moved. If QAS needed a hand-fix, the fix goes back into the
 package (DEV), not into the tenant."
 </Callout>
 <Callout kind="note" title="No sandbox here — deliberately">
 Transports move real tenants; this app stays offline. The lab is the diagnosis order — the reflex that keeps a
 release weekend from becoming archaeology.
 </Callout>
 </div>
)

const cheat = (
 <>
 <Section title="Transport cheat sheet">
 <Code lang="bash" title="The pipeline in five lines">
 {`# 1. EXPORT select objects + FULL dependency closure -> .tgz
# 2. REPOSITORY Content Network holds the transport + manifest
# 3. ROUTE cTMS: DEV -> QAS -> PROD, with approvals + history
# 4. PREPARE target FIRST: connections, credentials, space mapping
# 5. IMPORT then post-import checks: schedules, exposures, DACs
#
# TROUBLESHOOT ORDER on failure:
# error message -> target prerequisite (name match!) -> closure -> retry
# NEVER hand-patch a target tenant: fixes go back into the package.`}</Code>
 </Section>
 <Section title="What travels vs. what does not">
 <CompareTable
 columns={['Travels in the .tgz', 'Must be prepared on target']}
 rows={[
 ['Object definitions (views, flows, models)', 'Connections (same names/purposes)'],
 ['Dependencies within the selected closure', 'Credentials valid for the target environment'],
 ['Metadata: descriptions, tags', 'Spaces (or space mapping for the import)'],
 ['—', 'Source-system authorizations for the target tenant'],
 ['—', 'Schedules re-verified; exposures re-checked; DAC attachments re-confirmed']
 ]}
 />
 </Section>
 <Callout kind="tip" title="One-liner">
 "Export packs definitions, the Content Network holds them, cTMS moves them through approved stages — and every
 environment-specific reference (connections, credentials, space IDs) is prepared on the target first. The package
 is the only source of truth; hand-patches are how environments desync."
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What moves between DEV, QAS and PROD in Datasphere — and what does not?',
 a: [
 '<b>Moves:</b> object definitions (views, flows, models) packed as a .tgz transport, with their selected dependency closure.',
 '<b>Does not move:</b> data, and environment-specific things — connections, credentials, space IDs must exist on the target first.',
 '<b>The pipeline:</b> export → Content Network → cTMS route (DEV → QAS → PROD, with approvals) → import + post-import checks.'
 ]
 },
 {
 id: 'q2', level: 'Beginner',
 q: 'What is SAP Cloud Transport Management (cTMS) for?',
 a: [
 '<b>Role:</b> the customs-and-route layer — it orchestrates transports across tenants with approvals, sequencing and history.',
 '<b>Why it matters:</b> PROD changes become a recorded, approved route instead of someone uploading a file — which is what auditors ask for.',
 '<b>Contrast:</b> manual export/import gives the same end state with zero provenance.'
 ]
 },
 {
 id: 'q3', level: 'Intermediate',
 q: 'A transport imports cleanly into QAS but the flows fail on first run. What is the most likely cause?',
 a: [
 '<b>Most likely:</b> the target connection or its credentials — definitions imported fine, but the runtime reference points at something that does not work in QAS (different name, expired credential, source system not authorized for this tenant).',
 '<b>Second:</b> schedules/exposures that did not carry over or were not re-enabled post-import.',
 '<b>Diagnostic order:</b> run error message → connection test on the target → credential validity → source-side authorizations.',
 '<b>Lesson:</b> "import succeeded" only means definitions landed — runtime prerequisites are a separate checklist.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'Design the change-management process for a tenant with two modelers and a monthly PROD release. What are the rules?',
 a: [
 '<b>Single source of truth:</b> all changes start in DEV; QAS/PROD receive them only via cTMS routes — no direct edits in higher environments, ever.',
 '<b>Release package discipline:</b> dependency closure checked at export; pre-transport checklist (connections, credentials, space mapping) completed and signed before the route starts.',
 '<b>QAS gate:</b> flows run successfully against realistic data in QAS before the PROD stage is approved — the gate exists to catch environment surprises.',
 '<b>Post-import verification:</b> schedules, exposures and DAC attachments re-checked; a release is not done until the smoke test passes.',
 '<b>Why senior:</b> the process makes hand-patching structurally impossible and puts every PROD change on a recorded, reversible route.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'How do you handle transports when the same logical object must differ slightly between environments (e.g., a DEV connection vs. a PROD connection)?',
 a: [
 '<b>Principle:</b> definitions travel; references are resolved per environment. Name connections consistently across tenants (same logical name, different backing) so the package needs no edits.',
 '<b>Pattern:</b> environment-agnostic object code + environment-specific configuration prepared on each target — the same discipline as config-vs-code in any CI/CD system.',
 '<b>Anti-pattern:</b> maintaining "DEV version" and "PROD version" of the same view by hand — two sources of truth that drift within a month.',
 '<b>Why senior:</b> it shows you solve environment variance the way software delivery does — consistent naming and per-environment config — instead of forking content.'
 ],
 followup: 'Expect "what about genuinely environment-specific logic?" — parameters/configuration objects prepared per tenant, referenced by stable names; the transported definition never contains an environment literal.'
 }
]

export default {
 format: 'flow',
 id: 'm5l2',
 level: 'Module 5 · Administration & Governance',
 title: 'Content Transportation',
 subtitle: 'The shipping container and the customs border — .tgz transports, the Content Network, and cTMS routes that make PROD changes recorded, approved and reversible.',
 duration: '20 min',
 prerequisites: ['m3l1'],
 objectives: [
 'State what travels in a .tgz transport (definitions + dependency closure) and what does not (connections, credentials, space IDs)',
 'Explain why transports beat copy-paste: a reproducible PROD with approvals and history',
 'Run the pre-transport checklist and the post-import checks',
 'Diagnose a failed import in the right order — and never hand-patch a target tenant'
 ],
 problem: {
 title: 'The release weekend that became archaeology',
 situation: 'ClearSpring\'s release night: 12 objects exported from DEV, pushed through, and the QAS import fails on object 3. A hand-fix lands in QAS "just to get tonight done". Next month the same objects travel again — and QAS and PROD quietly disagree about which version of object 3 is real.',
 predict: 'Why do transports beat copy-paste between tenants?',
 choices: [
 { id: 'provenance', label: 'Because PROD must be reproducible: same definitions, recorded route, approvals and history', hint: 'Hold that thought. Copy-paste gives the same end state with none of the provenance.' },
 { id: 'speed', label: 'Because transports are faster than copying objects one by one', hint: 'Hold that thought. Speed is not the point — provenance is.' },
 { id: 'backup', label: 'Because the .tgz is a backup of the tenant', hint: 'Hold that thought. A transport packs definitions, not data — and it is a route, not a backup.' }
 ],
 hint: 'The package is the only source of truth for what moved.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: the diagnosis order',
 instruction: 'The QAS import failed on object 3. Pick the checks in the right order — the reflex is the test.',
 decisions: [
 {
 id: 'first', question: 'Object 3 fails on import. What is the FIRST check?',
 options: [
 { id: 'error', label: 'Read the import error — which reference failed: connection name, space, or missing dependency?', correct: true, why: 'The error names the failed reference; everything after is hypothesis until you read it.' },
 { id: 'reexport', label: 'Re-export from DEV with everything selected', hint: 'Re-exporting blind is how you mask a naming-drift problem with a bigger package.' }
 ],
 reveal: 'Right — read the error first; the fix is named in it.'
 },
 {
 id: 'second', question: 'The error names a connection. What next?',
 options: [
 { id: 'prereq', label: 'Does the target have that connection under the SAME name? Prepare or remap it before re-importing', correct: true, why: 'DEV/QAS naming drift is the most common cause — and prerequisites are fixed on the target, never by editing the package per tenant.' },
 { id: 'patch', label: 'Hand-edit object 3 in QAS to point at QAS\'s connection', hint: 'Hand-patches desync QAS from the next PROD transport — the fix goes back into the package (DEV).' }
 ],
 reveal: 'Right — fix the target\'s prerequisite, re-run the import; the package stays the single source of truth.'
 }
 ],
 success: 'Error read, prerequisite found, target fixed, import re-run — and nothing hand-patched.'
 },
 explanation: {
 analogy: {
 title: 'the shipping container, and the customs border',
 text: 'Moving content between environments is freight, and Datasphere gave it the same answers the shipping industry did. The <b>[[Transport export]]</b> (.tgz package) — the shipping container: objects packed with their definitions into a single archive; what travels is the definition, not the data. The <b>[[Content Network]]</b> — the cargo registry: the central repository holding transports. <b>[[SAP Cloud Transport Management]]</b> (cTMS) — customs and the route planner: it orchestrates the movement DEV → QAS → PROD, with approvals, checks and the transport history an auditor asks for.',
 breaksDown: '<b>The mistake that wastes a release weekend.</b> Exporting definitions and importing them into an environment where the [[Prerequisite]]s do not exist: a connection with a different name, a space that was never created, credentials that only work in DEV. The package contains definitions — environment-specific things (connections, credentials, space IDs) do not travel with it, and the import fails on the first object that references them. Hence the dotted path in the diagram: prepare the target FIRST.'
 },
 why: 'Because PROD must be a <b>reproducible</b> place: the same definitions, arrived through a recorded route, with approvals and history. Copy-pasting objects between tenants gives you the same end state with none of the provenance — and no way to answer "who changed this, when, and what else moved with it?". Transports also make hand-patching structurally impossible when the process forbids direct edits in higher environments.',
 how: 'The one-sentence model: <b>export packs definitions → the [[Content Network]] holds them → cTMS moves them through approved stages → import rebuilds them in the target — and every environment-specific reference must be prepared on the target side first.</b> At export, select the full [[Dependency closure]] (the checker lists what is missing). Before the route starts, complete the pre-transport checklist: connections (same names/purposes), valid credentials, space mapping, delivered-content versions aligned. After import, run the [[Post-import check]]: schedules, exposures, DAC attachments, smoke test. On failure: error message → target prerequisite (name match!) → closure → retry — and if QAS needed a hand-fix, the fix goes back into the package (DEV), not into the tenant. (Product specifics Unverified against current SAP documentation.)',
 sapTerms: [
 'Definitions travel; data and environment references do not.',
 'Prepare the target FIRST: connections, credentials, space mapping.',
 'A [[QAS]] pass is the gate that catches environment surprises before PROD.',
 'The package is the only source of truth — hand-patches desync environments.'
 ],
 alasqlNote: 'No sandbox here — deliberately. Transports move real tenants and this app stays offline; the Practice lab is the diagnosis-order reflex, and the click path in Name it shows where each step lives.'
 },
 visuals,
 practice: {
 title: 'Work ticket: the failed QAS import',
 complaint: 'ClearSpring exported 12 objects from DEV for the monthly release. The QAS import fails on object 3, the team is under release-weekend pressure, and someone is already reaching for a hand-fix in QAS.',
 data: 'The release-readiness exercise — no sandbox, deliberately.',
 task: 'Using the pre-transport checklist, write the diagnosis order — what you check first, second, third — and say why the hand-fix is the wrong move.',
 hint: 'Error message → prerequisite name match → dependency closure → re-run. Fixes go back into the package.',
 answer: '1) Read the import error — which reference failed. 2) Check the target prerequisite under the SAME name (naming drift is the common cause). 3) Verify the dependency closure in the .tgz manifest. 4) Fix the target, re-run the import — never hand-patch in QAS; a hand-fix desyncs QAS from the next PROD transport.',
 impact: 'Four steps keeps the package the single source of truth — and the release weekend from becoming archaeology.',
 lab
 },
 failureScenario: {
 title: 'The hand-fix that forked QAS',
 setup: 'Under release-weekend pressure, ClearSpring hand-edits object 3 in QAS so the import "passes". The route continues to PROD the next month.',
 breakAction: 'The next transport brings the ORIGINAL object 3 from DEV. QAS now holds a third version nobody packaged: neither the DEV definition nor the QAS hand-fix has an owner, and no approval record explains it.',
 consequence: 'QAS and PROD disagree about what is real; the QAS gate stops catching anything because its content is not what gets promoted; the audit asks who changed object 3 and the history says "nobody via cTMS".',
 fix: 'Ban direct edits in higher environments: all changes start in DEV, QAS/PROD receive them only via cTMS routes. If QAS needs a fix, it goes back into the package. Solve environment variance with consistent connection naming and per-environment configuration prepared on each target — never with per-tenant copies of a view.'
 },
 assessment: {
 scenario: 'ClearSpring\'s delivery lead asks you to design the change-management process for a tenant with two modelers and a monthly PROD release — and to answer the "works in QAS, fails in PROD" mystery.',
 questions: [
 {
 id: 'q1', q: 'A transport imports cleanly into QAS but flows fail on first run. Most likely cause?',
 options: [
 { id: 'a', label: 'The target connection or its credentials — definitions landed, but runtime references do not work in QAS' },
 { id: 'b', label: 'The .tgz file was corrupted in transit' },
 { id: 'c', label: 'QAS has too little storage' }
 ],
 correct: 'a',
 why: '"Import succeeded" only means definitions landed — runtime prerequisites are a separate checklist.'
 },
 {
 id: 'q2', q: 'The same logical object must differ between DEV and PROD connections. What is the senior answer?',
 options: [
 { id: 'a', label: 'Definitions travel; references resolve per environment — consistent connection naming + per-environment configuration, never environment literals or forked views' },
 { id: 'b', label: 'Maintain a DEV version and a PROD version of the same view by hand' },
 { id: 'c', label: 'Always use the PROD connection, even in DEV' }
 ],
 correct: 'a',
 why: 'Two hand-maintained versions are two sources of truth that drift within a month.'
 }
 ],
 modelAnswer: 'Export packs definitions plus the full [[Dependency closure]]; the [[Content Network]] holds the package; [[SAP Cloud Transport Management]] moves it DEV → QAS → PROD with approvals and history; import rebuilds it after the target\'s [[Prerequisite]]s exist. "Import succeeded" only means definitions landed — run the [[Post-import check]], and never hand-patch a target tenant: fixes go back into the package.',
 rubric: [
 'I can say what travels vs what must be prepared on target.',
 'I can run the pre-transport checklist.',
 'I can diagnose a failed import in order.',
 'I can design the no-hand-patch release process.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'Transport pipeline, checklist, click path and troubleshooting order — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}