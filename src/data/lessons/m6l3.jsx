/**
 * Module 6, Lesson 3 — Playbook: Modeling, DAC & Hierarchy Bugs
 * Three fast-fire production tickets; ticket 2 carries a live AlaSQL fan-out lab.
 */
import { useState } from 'react'
import { FileWarning, CheckCircle2 } from 'lucide-react'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

/* ------------------------------------------------------------------ */
/* Ticket switcher                                                     */
/* ------------------------------------------------------------------ */
function TicketTabs({ tickets }) {
 const [active, setActive] = useState(tickets[0].id)
 const t = tickets.find(x => x.id === active)
 return (
 <div className="space-y-4">
 <div className="flex flex-wrap gap-1.5">
 {tickets.map((x, i) => (
 <button key={x.id} onClick={() => setActive(x.id)}
 className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition ${
 active === x.id ? 'border-bad/60 bg-bad/10 text-bad' : 'border-edge bg-ink/50 text-slate-400 hover:border-brand/40'
 }`}>
 <FileWarning size={12} className="mr-1 inline" /> Ticket {i + 1}: {x.short}
 </button>
 ))}
 </div>
 <div className="card overflow-hidden">
 <div className="border-b border-edge bg-bad/5 px-4 py-3">
 <p className="text-[13px] leading-relaxed text-slate-200">{t.ticket}</p>
 </div>
 <div className="p-4">{t.content}</div>
 </div>
 </div>
 )
}

/* ------------------------------------------------------------------ */
/* Ticket 1 content — empty SAC story / DAC                            */
/* ------------------------------------------------------------------ */
const ticket1 = (
 <div className="space-y-3">
 <CompareTable
 columns={['Step', 'Check', 'What you find when it is the cause']}
 rows={[
 ['1', 'Is the DAC actually attached to the space/entity it filters?', 'DAC exists but sits unattached — it filters nothing, and depending on config rows are all-or-none visible'],
 ['2', 'Does the user have the permission entity row the DAC references?', 'DAC attached correctly but the user\'s role has no matching row in the permission entity — every row is filtered out → empty story'],
 ['3', 'Is the DAC expression itself wrong (typo in column, wrong join key)?', 'Filter evaluates to false for everyone — same empty result, different fix'],
 ['4', 'Is the exposure/analytic model the story reads actually granted?', 'Permissions fine; the story points at an object the user was never granted']
 ]}
 caption="Fast-fire rule: unattached DAC and missing permission-entity row produce the same symptom — verify attachment FIRST, then rows."
 />
 <Callout kind="gotcha" title="The silent-empty trap">
 An over-restrictive DAC does not error — it returns an <b>empty result set</b>, which SAC renders as a blank story
 with no message. That is why "story is empty" tickets must be triaged at the permission layer, not in the story
 designer. Contrast with an <b>unattached</b> DAC: often <em>everything</em> becomes visible instead — the mirror-image
 mistake to watch for.
 </Callout>
 </div>
)

/* ------------------------------------------------------------------ */
/* Ticket 2 — live fan-out lab                                         */
/* ------------------------------------------------------------------ */
const ticket2 = (
 <div className="space-y-4">
 <div className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-[13px] leading-relaxed text-slate-200">
 The revenue KPI jumped 3× the week a new "customer segment" view was joined. Classic fan-out: the segment view has
 multiple rows per customer, so every order gets counted once per segment row. Reproduce it, then fix it — in the
 sandbox below.
 </div>
 <SqlSandbox
 labId="m6l3-lab-fanout"
 goal="Reproduce the fan-out bug: join VBAK (header) to VBAP (items) and watch SUM(VBAK.NETWR) inflate by the number of item lines. Then fix it: aggregate at header level BEFORE the fan-out join, and prove the corrected total matches VBAK alone."
 starterSql={`-- THE FAN-OUT ACCEPTANCE TEST, in one query.
-- buggy: header NETWR counted once per VBAP item line (fan-out)
-- truth: VBAK aggregated alone - the number finance expects
-- fixed: YOUR TASK - aggregate the header to one row per order
--        (GROUP BY VBELN) BEFORE the join, so it cannot fan out.
SELECT
 (SELECT SUM(V.NETWR)
 FROM VBAK V JOIN VBAP P ON P.VBELN = V.VBELN
 WHERE V.MANDT = '300') AS buggy,

 (SELECT SUM(NETWR)
 FROM VBAK
 WHERE MANDT = '300') AS truth,

 -- fill this in: sum of one NETWR per order (GROUP BY VBELN,
 -- MAX/first value), over the same joined set:
 (SELECT SUM(amt) FROM (
 SELECT V.VBELN, MAX(V.NETWR) AS amt
 FROM VBAK V JOIN VBAP P ON P.VBELN = V.VBELN
 WHERE V.MANDT = '300'
 GROUP BY V.VBELN
 ) t) AS fixed;`}
 hint="The buggy column multiplies each order header by its number of item lines. The fix collapses the join to one row per order first (GROUP BY VBELN), then fixed must equal truth exactly."
 check={(sql, res) => {
 if (!res || !res.rows.length) return { ok: false, message: 'Run the query first.' }
 const row = res.rows[0]
 const buggy = Number(row.buggy ?? row.BUGGY)
 const truth = Number(row.truth ?? row.TRUTH)
 const fixed = Number(row.fixed ?? row.FIXED)
 if (!buggy || !truth || !fixed) return { ok: false, message: 'The query must produce three columns: buggy, truth and fixed.' }
 if (buggy <= truth) return { ok: false, message: 'The buggy join is not fanning out yet — each order must be counted once per VBAP item line.' }
 if (Math.abs(fixed - truth) > 0.01) return { ok: false, message: `fixed (${fixed}) does not equal truth (${truth}) — the dedupe is still wrong.` }
 return { ok: true, message: 'Bug reproduced, fix proven: buggy > truth, and fixed == truth. That equality is the acceptance test every fan-out fix must pass.' }
 }}
 tables={['VBAK', 'KNA1', 'VBAP']}
 />
 <Callout kind="tip" title="The permanent fix pattern">
 Deduplicate on the <b>one</b>-side before joining (window function picking the primary record, or GROUP BY), never
 deduplicate the fact side after the join — that hides the bug and deletes legitimate rows. In Datasphere, the
 equivalent discipline lives in the semantic layer: dimensions join 1:0..1 to facts; a many-sided "dimension" is a
 modeling bug, not a join hint.
 </Callout>
 </div>
)

/* ------------------------------------------------------------------ */
/* Ticket 3 — hierarchy roll-ups                                       */
/* ------------------------------------------------------------------ */
const ticket3 = (
 <div className="space-y-3">
 <CompareTable
 columns={['Symptom in SAC', 'Hierarchy bug', 'Diagnosis', 'Fix']}
 rows={[
 ['A node\'s value never rolls up', 'Orphan node', 'Node references a parent that does not exist in the hierarchy', 'Create the missing parent or re-point the node'],
 ['Totals exceed the grand total', 'Multiple parents', 'One child attached to two parents — it is counted twice in roll-ups', 'Enforce one-parent rule; move the child or split it'],
 ['Roll-up loops or hangs', 'Cycle', 'A → B → A (or longer) parent chain', 'Break the cycle; hierarchies must be strict trees'],
 ['Users see fewer nodes than colleagues', 'Unassigned node / missing auth', 'Node has no authorization entry, or the node filter hides it for this user', 'Assign the node in the permission hierarchy; test with the affected user, not an admin']
 ]}
 caption="All four produce 'the numbers look wrong' tickets. The distinction is structural: orphans and multiple-parents are data bugs; cycles and auth are governance bugs."
 />
 <Callout kind="gotcha" title="Test hierarchies with a non-admin user">
 Orphan and multiple-parent bugs are visible in the modeler. Unassigned-node authorization bugs are <b>only</b> visible
 to the affected user — an admin testing with full rights will never reproduce them. Always have the reporter verify
 the fix with their own account.
 </Callout>
 </div>
)

/* ------------------------------------------------------------------ */
/* Tab nodes                                                           */
/* ------------------------------------------------------------------ */
const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 Three production tickets land on the same Monday: a SAC story that shows nothing, a revenue number that is mysteriously inflated, and a hierarchy that stops rolling up. None of them is "bad data" in the naive sense — each is a modeling or security configuration bug wearing a data costume. This lesson triages all three the same way: suspect the <em>relationships and configuration</em> first (the join, the DAC filter, the hierarchy node), verify with evidence, and fix the model — not the numbers. One of the three comes with a live lab you can click through.
 </Callout>
 <Analogy title="three support calls on one Monday">
 <p>
 Production modeling bugs arrive in clusters, and the fast ones share a shape: a correct-looking object, a silent
 wrong answer, and a business user who has already formed an opinion about it. This lesson covers the three most
 common Monday-morning tickets:
 </p>
 <ul className="mt-2 list-disc space-y-1.5 pl-5">
 <li><b className="text-brand">The empty SAC story</b> — a DAC that filters everything out (or is not attached at all).</li>
 <li><b className="text-accent">Revenue up 3× overnight</b> — a fan-out join where the "dimension" had many rows per key.</li>
 <li><b className="text-bad">Hierarchy numbers wrong</b> — orphans, multiple parents, cycles, or unassigned node authorization.</li>
 </ul>
 <p className="mt-2">
 The unifying lesson: in semantic-layer bugs, <b>the object is not broken — the relationship is</b>. Check the join
 cardinality, the permission wiring, and the tree structure before you check the data.
 </p>
 </Analogy>

 <Section n={1} title="DAC bugs are permission bugs wearing a story costume">
 <p>
 A <Term def="Data Access Control: row-level security in Datasphere — it filters the rows a user may see per exposed object.">DAC</Term>{' '}
 fails in two opposite directions. Attached-but-over-restrictive: every row filtered out, the story renders empty with
 no error. Unattached: the filter applies to nothing, and depending on configuration everything becomes visible. Both
 produce confident business escalations; both are fixed at the wiring layer, never in the story.
 </p>
 </Section>

 <Section n={2} title="Fan-out: the most expensive join bug in warehousing">
 <p>
 Joining a fact table to a "dimension" that actually has multiple rows per key multiplies every fact row. SUM measures
 inflate by the fan-out factor; COUNT measures inflate identically; nothing errors. The acceptance test for any fix is
 an identity: <b>the corrected aggregate must equal the fact table aggregated alone</b>. If it does not, the dedupe is
 still wrong.
 </p>
 </Section>

 <Section n={3} title="Hierarchies are trees; production gives you graphs">
 <p>
 Roll-up math assumes a strict tree: one parent per node, no cycles, every node reachable from a root, every node
 authorized for the users who need it. Real hierarchies drift into graphs — orphaned nodes after a reorganization, a
 well-meaning analyst attaching a node to two parents, cycles from mutual assignments. Each defect has one signature
 symptom and one structural fix; the table below is the whole diagnostic kit.
 </p>
 </Section>
 </>
)

const visuals = (
 <>
 <Section title="The three bugs as relationship failures">
 <Mermaid
 chart={`flowchart TD
 subgraph DAC["Empty story"]
 U["User"] -->|"role missing entity row"| D["DAC filter"]
 D -->|"filters all rows"| S["SAC story: EMPTY"]
 end
 subgraph FAN["Revenue x3"]
 F["Fact VBAK"] -->|"joins"| M["'dimension' with 3 rows per customer"]
 M -->|"fan-out"| R["SUM inflated by x3"]
 end
 subgraph HIER["Wrong roll-ups"]
 P1["Parent A"] --> C1["Child"]
 P2["Parent B"] --> C1
 C1 -->|"counted twice"| R2["Totals exceed grand total"]
 end
 style S fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style R fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style R2 fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
 caption="Three tickets, one theme: the data was fine; the wiring between objects was not."
 />
 </Section>

 <Section title="Fan-out anatomy — what the sandbox proves">
 <Mermaid
 chart={`flowchart LR
 V["VBAK orders<br/>10 rows, 100k"] --> J["Join to segments"]
 SEG1["Buggy: 3 rows per customer"] --> J
 J --> B["Result: 30 rows, 300k<br/>revenue x3"]
 SEG2["Fixed: dedupe to 1 row per customer"] --> J2["Join"]
 V --> J2
 J2 --> G["Result: 10 rows, 100k<br/>equals TRUTH"]
 style B fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style G fill:#EAFBF3,stroke:#3DD68C`}
 caption="The lab in this lesson reproduces exactly this: reproduce the inflation, then prove FIXED == TRUTH."
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 Three fast-fire tickets from one Monday morning. Ticket 2 is a live lab: reproduce the fan-out bug in SQL, then fix
 it and prove the correction.
 </p>
 <TicketTabs
 tickets={[
 { id: 't1', short: 'Empty SAC story', ticket: 'Ticket INC-48301 (P3): "The Regional Revenue story is completely empty after this morning\'s change. It worked yesterday." The only change: a new DAC on the space, plus a new segment view.', content: ticket1 },
 { id: 't2', short: 'Revenue up 3×', ticket: 'Ticket INC-48302 (P1): "Revenue KPI tripled overnight. Finance is printing numbers to the board." A new customer-segment view was joined into the model yesterday.', content: ticket2 },
 { id: 't3', short: 'Hierarchy roll-ups', ticket: 'Ticket INC-48303 (P3): "Cost-center hierarchy totals are higher than the company total, some managers see fewer cost centers than colleagues, and one branch never rolls up."', content: ticket3 }
 ]}
 />
 </>
)

const cheat = (
 <>
 <Section title="Monday-morning triage cards">
 <Code lang="sql" title="The fan-out acceptance test">
{`-- THE RULE: a fix is only done when it passes the identity
SELECT SUM(NETWR) FROM VBAK;                 -- TRUTH
SELECT SUM(NETWR) FROM <fixed join>;         -- must equal TRUTH

-- THE FIX PATTERN (dedupe the many-side BEFORE the join)
-- one segment per customer:
WITH seg AS (
 SELECT KUNNR,
 ROW_NUMBER() OVER (PARTITION BY KUNNR ORDER BY priority) AS rn
 FROM customer_segments
)
SELECT ... FROM VBAK V
JOIN seg ON seg.KUNNR = V.KUNNR AND seg.rn = 1;  -- 1:1 join, no fan-out

-- NEVER: dedupe the fact side AFTER joining —
-- that deletes legitimate rows to make a bug look fixed.`}
 </Code>
 </Section>

 <CompareTable
 columns={['Ticket', 'First question', 'Evidence that closes it']}
 rows={[
 ['Empty SAC story', 'Is the DAC attached, and does the user have the entity row?', 'DAC attachment screenshot + the user\'s permission row'],
 ['Revenue inflated', 'Does the join side have >1 row per key?', 'FIXED total == TRUTH total'],
 ['Hierarchy totals wrong', 'Orphan, multiple parent, cycle, or auth?', 'Tree validated: single root, one parent per node, nodes assigned']
 ]}
 />
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'A SAC story goes completely empty after a DAC was added. Two causes produce the identical symptom — what are they and how do you tell them apart?',
 a: [
 '<b>Cause 1:</b> the DAC is attached but the user\'s role has no matching permission-entity row — everything is filtered out.',
 '<b>Cause 2 (mirror):</b> the DAC is unattached — depending on configuration, filtering applies to nothing and can expose everything instead.',
 '<b>Tell-apart:</b> check attachment first (one click), then the permission rows for the affected user. The empty story shows no error either way, so triage happens at the wiring layer.'
 ]
 },
 {
 id: 'q2', level: 'Intermediate',
 q: 'What is a fan-out join and what is the acceptance test for fixing one?',
 a: [
 '<b>Fan-out:</b> joining a fact table to a side with multiple rows per join key — every fact row is duplicated once per match, inflating SUM and COUNT measures with no error anywhere.',
 '<b>Acceptance test:</b> after the fix, the aggregate over the join must equal the fact table aggregated alone. If it does not, the dedupe is still wrong.',
 '<b>Fix discipline:</b> deduplicate the many-side to one row per key BEFORE the join; never dedupe the fact side afterwards.'
 ]
 },
 {
 id: 'q3', level: 'Scenario-Based',
 q: 'Hierarchy totals exceed the grand total, and some managers see fewer nodes than colleagues. Name the likely defects.',
 a: [
 '<b>Totals exceed grand total:</b> a node with multiple parents — its subtree is counted once per parent path.',
 '<b>Managers see fewer nodes:</b> unassigned nodes or missing node-level authorization — and note this reproduces ONLY with the affected user\'s account, never with an admin.',
 '<b>Branch never rolls up (third symptom often in the same ticket):</b> an orphan node pointing at a parent that does not exist.',
 '<b>Fix order:</b> structural bugs first (orphans, multi-parents), then authorization assignment, then re-test with the reporter\'s own account.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'Finance says "just filter out the duplicates in the story." Why is that the wrong answer and what do you do instead?',
 a: [
 '<b>Wrong because:</b> story-level filtering hides a modeling bug, and any other consumer of the same object keeps seeing inflated numbers. It also deletes legitimate rows when the dedupe is done on the fact side.',
 '<b>Instead:</b> fix the cardinality at the source — dedupe the dimension side or correct the join — so every consumer inherits the correction once.',
 '<b>Why senior:</b> you are protecting all consumers and the semantic layer\'s credibility, not just today\'s story.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'How do you prevent this class of bug (DAC mis-wiring, fan-out, hierarchy drift) at platform level?',
 a: [
 '<b>Cardinality checks:</b> automated validation that dimension joins are 1:0..1 before models are exposed — fan-out becomes a deploy-time failure, not a P1.',
 '<b>DAC regression tests:</b> a scripted "can user X see the right rows" test per exposed object, run on every transport.',
 '<b>Hierarchy linting:</b> periodic tree validation (single root, one parent per node, no cycles, nodes assigned) as a scheduled job with alerts.',
 '<b>Why senior:</b> each check converts a recurring incident into a caught defect — the platform absorbs the bug class instead of the team absorbing the tickets.'
 ]
 }
]

export default {
 id: 'm6l3',
 title: 'Playbook: Modeling, DAC & Hierarchy Bugs',
 subtitle: 'Three fast-fire production tickets — the empty SAC story, the revenue fan-out (live lab), and broken hierarchy roll-ups — triaged by relationship, not by data.',
 duration: '35 min',
 tags: ['Troubleshooting', 'DAC', 'Modeling'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}