/**
 * Module 5, Lesson 1 — User Administration, Roles & Catalog Search
 * Converted to the flow format (m2l1 template): same id `m5l1`, so the hash
 * URL, completedLessons.m5l1 and bookmarks stay connected. The role-assignment
 * exercise (kept verbatim, no sandbox — deliberately) moves into "Practice";
 * two-axes diagram and discovery table in "Name it"; troubleshooting table in
 * Reference.
 */
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Global role', def: 'The company badge level: what a user may do anywhere in the platform — [[DW Administrator]], [[DW Modeler]], [[DW Integrator]], [[DW Space Administrator]] or [[DW Viewer]]. A badge level follows the person; it says nothing about which spaces they enter.' },
 { term: 'DW Administrator', def: 'Full platform administration: users, spaces, connections, system settings. Rare and audited — tenant-wide power is the one grant that gets extra scrutiny.' },
 { term: 'DW Modeler', def: 'Create and edit models, views and flows in spaces the user is a member of. Not tenant administration, not other spaces.' },
 { term: 'DW Integrator', def: 'Create and manage connections, replicate sources — integration engineers, with connection rights scoped to the target space.' },
 { term: 'DW Space Administrator', def: 'Run their space: members, schedules, space settings. Day-to-day delegation without tenant-wide power.' },
 { term: 'DW Viewer', def: 'Consume exposed content in spaces they belong to. Business consumers — no build axis, not even speculatively.' },
 { term: 'Space membership', def: 'The room keys: which spaces a user enters, and the scoped role deciding what they do inside each. A user can be a Viewer in one space and a Modeler in another — membership is per space.' },
 { term: 'Scoped role', def: 'The capacity inside a space: Modeler, Viewer, etc., granted through space membership. Effective access is the intersection of badge level and room keys.' },
 { term: 'Catalog Search', def: 'The searchable index of governed assets — tables, views, models — with descriptions, lineage and tags. Governance that nobody can find might as well not exist; search prevents duplicate modelling, the cheapest governance win.' },
 { term: 'Lineage', def: '"Where did this number come from, and what breaks if I change it?" Impact analysis before change; trust after a question.' },
 { term: 'Glossary tags', def: '"What does the business call this?" Shared vocabulary — search hits on business terms ("gross profit"), not just table names.' },
 { term: 'DAC', def: 'Data Access Control (Lesson 3.4): security is row-level, not role-level — if a user sees rows they should not, check the DAC attachment, not the role.' },
 { term: 'Least privilege', def: 'Grant on both axes: the badge level AND the room keys, only when the need exists. "To be safe" global grants and speculative build roles are how least privilege dies.' }
]

const visuals = (
 <>
 <Section title="Two axes of access — badge and keys">
 <Mermaid
 chart={`flowchart TD
 U[User] --> GR["Global role (badge level)<br/>Admin / Modeler / Integrator / Space Admin / Viewer"]
 U --> SM["Space membership (room keys)"]
 SM --> S1[Sales space<br/>scoped role: Modeler]
 SM --> S2[Finance space<br/>scoped role: Viewer]
 GR --> EFF["Effective access = intersection<br/>badge level AND room key"]
 S1 --> EFF
 S2 --> EFF
 EFF --> C["Can build in Sales only;<br/>read-only in Finance"]
 style GR fill:#E8F1FF,stroke:#4FA8FF
 style SM fill:#FFF6DE,stroke:#F0AB00
 style EFF fill:#EAFBF3,stroke:#3DD68C`}
 caption="The intersection model explains almost every access ticket: wrong space, wrong scoped role, or a global role that was never the problem."
 />
 </Section>
 <Section title="Discovery layer — finding governed assets">
 <CompareTable
 columns={['Tool', 'What it answers', 'Why it matters']}
 rows={[
 ['Catalog Search', '"Does something like this already exist?"', 'Prevents duplicate modelling — the cheapest governance win'],
 ['Lineage', '"Where did this number come from, and what breaks if I change it?"', 'Impact analysis before change; trust after a question'],
 ['Glossary tags', '"What does the business call this?"', 'Shared vocabulary — search hits on business terms, not just table names']
 ]}
 />
 </Section>
 <Callout kind="tip" title="Administration habit that pays">
 Review memberships on a cadence (quarterly is common): stale members are the most common access leak, and a space
 with three former employees still listed is an audit finding waiting to happen. Same discipline as share
 membership reviews in Lesson 4.6 — access is a lifecycle, not an event.
 </Callout>
 </>
)

const lab = (
 <div className="space-y-5">
 <Callout kind="note" title="This lesson's lab is a role-assignment exercise">
 For each person and need below, assign: the <b>global role</b> and the <b>space/scoped arrangement</b>. Then state
 what you would NOT grant — the least-privilege half of the answer is what interviews grade.
 </Callout>
 <Section title="Assignment self-check">
 <CompareTable
 columns={['Person & need', 'Grant', 'Do NOT grant']}
 rows={[
 ['Business analyst: build sales models in the Sales space', 'DW Modeler + Sales space member (Modeler scoped role)', 'DW Administrator; membership in HR/Finance spaces'],
 ['Integration engineer: add the SQL Server connection', 'DW Integrator (+ connection rights in the target space)', 'DW Modeler tenant-wide; space admin elsewhere'],
 ['Finance consumer: read exposed stories only', 'DW Viewer + Finance space member (Viewer scoped role)', 'Any build role; membership outside Finance'],
 ['Space owner delegate: manage their space team', 'DW Space Administrator (that space only)', 'DW Administrator — tenant-wide power is rare and audited']
 ]}
 />
 </Section>
 <Callout kind="note" title="No sandbox here — deliberately">
 Roles are granted through administration UIs you would exercise in a live tenant, and this app stays offline. The
 lab is the assignment judgement: grants are easy, the "do NOT grant" column is what least privilege actually means.
 </Callout>
 </div>
)

const cheat = (
 <>
 <Section title="Administration cheat sheet">
 <Code lang="bash" title="Say it in one breath">
 {`# TWO AXES — always check both before changing anything:
# 1. GLOBAL ROLE (badge level): what you may do on the tenant
# DW Administrator | DW Modeler | DW Integrator
# | DW Space Administrator | DW Viewer
# 2. SPACE MEMBERSHIP + SCOPED ROLE (room keys): where, and how, per space
#
# Effective access = INTERSECTION of the two.
#
# DISCOVERY (governance that can be found is governance that works):
# Catalog Search -> "does this already exist?"
# Lineage -> "where from / what breaks?"
# Glossary tags -> "what does the business call it?"
#
# HABIT: quarterly membership review — stale members are the top leak.`}</Code>
 </Section>
 <Section title="Troubleshooting an access ticket">
 <CompareTable
 columns={['Symptom', 'Check first']}
 rows={[
 ['"I cannot edit the view"', 'Space membership + scoped role — not the global role'],
 ['"I cannot see the story"', 'Is the object EXPOSED, and is the user a member of its space?'],
 ['"I see rows I should not"', 'DAC attachment (Lesson 3.4) — security is row-level, not role-level'],
 ['"Nobody can find the table"', 'Catalog metadata: description, tags, exposure status']
 ]}
 />
 </Section>
 <Callout kind="tip" title="One-liner">
 "Global roles are badge levels; space membership and scoped roles are room keys — effective access is the
 intersection. And catalog search, lineage and glossary tags are what make governed assets findable instead of
 quietly rebuilt."
 </Callout>
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What is the difference between a global role and space membership in Datasphere?',
 a: [
 '<b>Global role:</b> the badge level — what a user may do tenant-wide (Admin, Modeler, Integrator, Space Admin, Viewer).',
 '<b>Space membership + scoped role:</b> the room keys — which spaces a user enters, and in what capacity inside each.',
 '<b>The rule:</b> effective access is the intersection of both — which is why "cannot edit" tickets are usually a missing membership, not a wrong global role.'
 ]
 },
 {
 id: 'q2', level: 'Beginner',
 q: 'Which global role would you give a business analyst who only consumes published stories?',
 a: [
 '<b>Answer:</b> DW Viewer, plus membership (Viewer scoped role) in the spaces whose content they consume.',
 '<b>Not:</b> DW Modeler "in case they want to tinker" — least privilege means the build axis is granted when a build need exists, not speculatively.',
 '<b>Close with:</b> discovery — expose the stories and tag them in the catalog so the Viewer can actually find them.'
 ]
 },
 {
 id: 'q3', level: 'Intermediate',
 q: 'How do Catalog Search, lineage and glossary tags reduce shadow IT?',
 a: [
 '<b>Catalog Search:</b> answers "does this already exist?" — the cheapest defence against duplicate models is finding the original.',
 '<b>Glossary tags:</b> make search hit on business vocabulary ("gross profit"), not just technical names — discovery matches how people think.',
 '<b>Lineage:</b> shows what an asset feeds, which builds trust in reusing it instead of rebuilding.',
 '<b>The loop:</b> findable governance is used governance; invisible governance gets bypassed.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'An auditor asks "who can see customer revenue data, and why?" You have 40 users across 6 spaces. How do you answer — and what do you change afterwards?',
 a: [
 '<b>Answer path:</b> enumerate exposures (which objects are exposed, in which spaces), then memberships per space, then global roles — the intersection list IS the answer.',
 '<b>The row-level half:</b> role answers are not enough — DAC attachment determines which rows each member sees (Lesson 3.4); present both.',
 '<b>Afterwards:</b> stand up a periodic membership review (stale members removed), and record the "why" per membership — an access list without reasons is an audit finding next time.',
 '<b>Why senior:</b> you answer with a reproducible enumeration, cover both role and row levels, and convert the audit into a standing control.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'How do you design a tenant so that teams are autonomous but the platform stays governed?',
 a: [
 '<b>Spaces as the autonomy unit:</b> each domain owns its space, its members and its scoped roles — DW Space Administrator delegates day-to-day without tenant power.',
 '<b>Federated but bounded:</b> global roles stay scarce (Admin is a small audited team); Integrator manages connections centrally so sources are governed once.',
 '<b>Governance by discoverability:</b> catalog metadata standards (descriptions, glossary tags) so autonomy does not become fragmentation — autonomous teams that cannot find each other rebuild each other.',
 '<b>Why senior:</b> it shows autonomy and governance are not opposites — autonomy is delegated inside boundaries (spaces, scarce global roles), and governance is enforced through discovery and review, not through central bottleneck approval.'
 ],
 followup: 'Expect "what breaks first?" — usually metadata discipline: spaces drift into undocumented islands; the fix is catalog standards in the definition-of-done for every new object.'
 }
]

export default {
 format: 'flow',
 id: 'm5l1',
 level: 'Module 5 · Administration & Governance',
 title: 'User Administration, Roles & Catalog Search',
 subtitle: 'Badge levels and room keys — global roles vs. space membership, and why findable governance (catalog, lineage, tags) is governance that works.',
 duration: '20 min',
 prerequisites: ['m3l4'],
 objectives: [
 'State the two axes: global role (badge level) and space membership + scoped role (room keys) — effective access is their intersection',
 'Assign the right global role and space arrangement per person, including what NOT to grant',
 'Explain how Catalog Search, lineage and glossary tags reduce shadow IT',
 'Answer an audit question with a reproducible enumeration of exposures, memberships, roles and DAC'
 ],
 problem: {
 title: 'The analyst who could not edit',
 situation: 'A ClearSpring business analyst reports two tickets: "I cannot edit the view" — and, separately, the platform admin, trying to fix it, "to be safe" grants her DW Administrator "so she stops hitting walls". Meanwhile the Sales team quietly rebuilds a margin model that already exists in the Finance space, because nobody could find it.',
 predict: 'What is the first thing to check when a user cannot edit content in a space?',
 choices: [
 { id: 'member', label: 'Space membership and the scoped role — the room keys, not the badge', hint: 'Hold that thought. Access is the intersection of both axes; the ticket is almost always a missing membership.' },
 { id: 'global', label: 'The global role — upgrade it until the wall comes down', hint: 'Hold that thought. That is how the "to be safe" admin grant happens — the disease is a missing room key.' },
 { id: 'dac', label: 'The DAC attachment — row-level security is blocking the edit', hint: 'Hold that thought. DAC decides which rows a member sees; it does not decide whether a member can edit a view.' }
 ],
 hint: 'Check both axes before changing anything: badge level AND room keys.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: three grants, least privilege',
 instruction: 'Three people, three needs. Assign the badge, the keys — and name what you would NOT grant.',
 decisions: [
 {
 id: 'analyst', question: 'A business analyst needs to build sales models in the Sales space only.',
 options: [
 { id: 'a', label: 'DW Modeler + Sales space member (Modeler scoped role)', correct: true, why: 'The badge grants the build axis; the keys place it in Sales only. Not DW Administrator; no HR/Finance membership.' },
 { id: 'b', label: 'DW Administrator — simpler and she can do everything herself', hint: 'Tenant-wide power is rare and audited — the build need does not require it.' },
 { id: 'c', label: 'DW Viewer + membership in every space', hint: 'A Viewer cannot build; and space-hopping keys defeat the boundary.' }
 ],
 reveal: 'Right — badge plus keys, nothing more. Least privilege is granted per need.'
 },
 {
 id: 'consumer', question: 'A finance consumer only reads exposed stories.',
 options: [
 { id: 'a', label: 'DW Viewer + Finance space member (Viewer scoped role)', correct: true, why: 'The consume axis, in the right room. Then expose and tag the stories so she can find them.' },
 { id: 'b', label: 'DW Modeler "in case she wants to tinker"', hint: 'The build axis is granted when a build need exists, not speculatively.' }
 ],
 reveal: 'Right — consume access, right space, and discovery so the content is findable.'
 },
 {
 id: 'ticket', question: 'A user says "I cannot edit the view". What is the usual cause?',
 options: [
 { id: 'a', label: 'Missing space membership or wrong scoped role', correct: true, why: 'Effective access is the intersection — the ticket is usually a missing room key, not a wrong badge.' },
 { id: 'b', label: 'A wrong global role — upgrade it', hint: 'Upgrading the badge "to be safe" creates the admin-overreach problem this lesson warns about.' }
 ],
 reveal: 'Right — check the room keys first; the badge was never the problem.'
 }
 ],
 success: 'Every grant answers both axes, and every answer includes what you would NOT grant.'
 },
 explanation: {
 analogy: {
 title: 'the company badge levels, and the building directory',
 text: 'Two halves to getting people into the data safely. <b>[[Global role]]s</b> — the company badge levels: what a user may do <em>anywhere</em> in the platform. [[DW Administrator]] runs the tenant, [[DW Modeler]] builds models, [[DW Integrator]] connects sources, [[DW Space Administrator]] runs a space day-to-day, [[DW Viewer]] consumes. A badge level follows the person. <b>[[Space membership]] + scoped roles</b> — the room keys: a badge gets you into the building; membership decides which <em>rooms</em> (spaces) you enter, and a scoped role decides what you do inside. A user can be a Viewer in one space and a Modeler in another. The third piece is not security but discoverability: <b>[[Catalog Search]]</b>, [[Lineage]] and [[Glossary tags]] — governance that nobody can find might as well not exist.',
 breaksDown: '<b>The two classic administration mistakes.</b> 1. Granting a global role "to be safe" instead of space membership — now the finance analyst can build in every space on the tenant. [[Least privilege]] means <em>both</em> axes: the badge level AND the room keys. 2. Treating catalog metadata as optional — undescribed, untagged objects are invisible to search, so teams quietly rebuild them because they could not find what already existed.'
 },
 why: 'The intersection model explains almost every access ticket: a user\'s effective permission is where badge level and room keys overlap. This is why "they could not edit the view" tickets are usually a <em>missing membership</em>, not a wrong global role — check both axes before changing anything. And the discovery layer is what makes governance real: findable governance is used governance; invisible governance gets bypassed (shadow IT).',
 how: 'Grant in pairs: a [[Global role]] for the platform-wide axis (DW Administrator | [[DW Modeler]] | [[DW Integrator]] | [[DW Space Administrator]] | [[DW Viewer]]), plus space membership with a scoped role for each space the person works in — effective access is the intersection. Keep Admin scarce and audited; delegate day-to-day through DW Space Administrator. Then make assets findable: expose content, describe and tag it in [[Catalog Search]], attach [[Glossary tags]] so search hits business vocabulary, and keep [[Lineage]] current for impact analysis. Review memberships quarterly — stale members are the top access leak, same discipline as share membership reviews (Lesson 4.6). Row-level visibility stays with [[DAC]] (Lesson 3.4) — security is row-level, not role-level. (Role names Unverified against current SAP documentation.)',
 sapTerms: [
 'Effective access = intersection of badge level and room keys.',
 'The build axis is granted per need, never speculatively.',
 'Governance that can be found is governance that works.',
 'Access is a lifecycle, not an event — review memberships on a cadence.'
 ],
 alasqlNote: 'No sandbox here — deliberately. Roles are granted through administration UIs in a live tenant, and this app stays offline; the Practice lab is the role-assignment exercise, and the "do NOT grant" column is the half interviews grade.'
 },
 visuals,
 practice: {
 title: 'Work ticket: four people, four grants',
 complaint: 'ClearSpring is onboarding four people — a business analyst, an integration engineer, a finance consumer and a space owner delegate — and the admin wants one grant table before anyone touches the tenant. Each row also has to say what would NOT be granted.',
 data: 'The role-assignment exercise — no sandbox, deliberately.',
 task: 'For each person assign the global role and the space/scoped arrangement, then state what you would NOT grant. The least-privilege half of the answer is what interviews grade.',
 hint: 'Badge for the platform axis, keys for each room, and nothing speculative.',
 answer: '1) Analyst: DW Modeler + Sales space member (Modeler scoped role) — NOT DW Administrator or HR/Finance membership. 2) Engineer: DW Integrator + connection rights in the target space — NOT tenant-wide Modeler. 3) Consumer: DW Viewer + Finance space member — NOT any build role. 4) Delegate: DW Space Administrator for that space only — NOT DW Administrator.',
 impact: 'Four pairs of grants, four boundaries held — and the quarterly membership review keeps them from drifting into audit findings.',
 lab
 },
 failureScenario: {
 title: 'The badge-and-the-islands',
 setup: 'ClearSpring fixes access tickets by upgrading global roles "to be safe". Six months later four finance users hold DW Modeler tenant-wide, two analysts hold DW Administrator, and each domain team has built its own undocumented space.',
 breakAction: 'An auditor asks who can see customer revenue and why. Nobody can produce the intersection list — and the rebuilt margin model in one space contradicts the one in another, because catalog search never found either.',
 consequence: 'The tenant-wide grants make the audit finding; the duplicate models make the rebuild cost; the undocumented spaces mean the next access ticket gets "fixed" the same way.',
 fix: 'Reset both axes: scarce, audited global roles; per-need space memberships with scoped roles; DAC for row-level visibility. Make assets findable — descriptions, glossary tags, exposure status in the definition-of-done for every new object — and stand up quarterly membership review with a recorded "why" per membership.'
 },
 assessment: {
 scenario: 'An auditor asks ClearSpring: "who can see customer revenue data, and why?" You have 40 users across 6 spaces. Answer, then say what you change afterwards.',
 questions: [
 {
 id: 'q1', q: 'How do you produce the answer to "who can see this data?"',
 options: [
 { id: 'a', label: 'Enumerate exposures, then memberships per space, then global roles — the intersection list — plus the DAC row-level half' },
 { id: 'b', label: 'List everyone with a Modeler role — roles are the answer' },
 { id: 'c', label: 'Ask each space owner for a headcount' }
 ],
 correct: 'a',
 why: 'The intersection list is the answer — and role answers alone are not enough; DAC determines which rows each member sees.'
 },
 {
 id: 'q2', q: 'What do you change afterwards so this is not next quarter\'s finding?',
 options: [
 { id: 'a', label: 'Periodic membership review with stale members removed, and a recorded "why" per membership' },
 { id: 'b', label: 'A bigger admin team to police tickets' },
 { id: 'c', label: 'Remove all spaces and use one shared space' }
 ],
 correct: 'a',
 why: 'Convert the audit into a standing control: access is a lifecycle, not an event.'
 }
 ],
 modelAnswer: '[[Global role]]s are badge levels; [[Space membership]] and scoped roles are room keys — effective access is the intersection, which is why "cannot edit" tickets are usually a missing membership. [[Catalog Search]], [[Lineage]] and [[Glossary tags]] make governed assets findable instead of quietly rebuilt, and memberships are reviewed on a cadence — access is a lifecycle, not an event. (Role names Unverified against current SAP documentation.)',
 rubric: [
 'I can state the intersection model and check both axes.',
 'I can grant badge + keys per need and name what I would NOT grant.',
 'I can explain how discovery reduces shadow IT.',
 'I can answer an audit with enumeration + DAC + a standing review.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'Role names, two-axes model, discovery layer and troubleshooting table — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}