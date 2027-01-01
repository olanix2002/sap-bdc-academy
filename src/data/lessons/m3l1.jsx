/**
 * Module 3, Lesson 1 — Graphical Views vs. SQL Views vs. Transformation Flows
 * Converted to the flow format (m2l1 template): same id `m3l1`, so the hash
 * URL, completedLessons.m3l1 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the SQL sandbox in "Practice", cheat sheet + interview
 * in Reference. All labs are simulations, not real SAP Datasphere.
 */
import { G } from '../../components/Glossary.jsx'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Graphical View', def: 'A view built by dragging entities onto a canvas and wiring select, join, filter and aggregate nodes. The shape of the logic is readable at a glance; the platform decides how to execute it. Can be virtual or persisted.' },
  { term: 'SQL View', def: 'A hand-written SELECT in [[SAP Datasphere]] — maximum control, minimum ceremony, but only one human at a time and the logic is prose, not a picture. Not the same as a HANA [[SQLScript calculation view]].' },
  { term: 'Transformation Flow', def: 'A persisted pipeline with steps, parameters and scheduling. It is not a question you ask the data — it is a product you produce on a schedule, writing a table consumers read instantly.' },
  { term: 'Virtual', def: 'Computed at query time and never stored: always fresh, cost paid per query, fails when the link is down. The lifecycle axis that matters more than syntax.' },
  { term: 'Persisted', def: 'Physically written to storage on a schedule: fast at query time, but only as fresh as the last run. Views can be virtual or persisted; [[Transformation Flow]] output always is.' },
  { term: 'Pushdown', def: 'The engine compiles a view and pushes as much work down as the source can execute — SQL views via the native engine, graphical views via the federation/pushdown layer. A view is NOT sent to the database as-is.' },
  { term: 'SQLScript calculation view', def: 'In HANA, SQLScript-based calculation views built in [[HDI]] — a different, lower layer than a Datasphere [[SQL View]]. Same words, different floors of the building.' },
  { term: 'HDI', def: 'HANA Deployment Infrastructure — the in-database layer where SQLScript calculation views live (HANA Cloud, Lesson 3.7).' },
  { term: 'HANA Cloud', def: 'SAP\'s cloud database; the floor where [[HDI]] and [[SQLScript calculation view]] live — distinct from Datasphere views.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where [[Graphical View]]s, [[SQL View]]s and [[Transformation Flow]]s are built in Data Builder.' },
  { term: 'MANDT', def: 'The SAP client field. Joining without the client guard silently mixes tenants in a multi-client system — the sandbox checks include it.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by the Practice sandbox. It is a simulation and differs from SAP HANA SQL.' }
]

const visuals = (
  <>
    <Section title="Virtual vs. persisted — the axis that matters most">
      <p className="mb-3 text-sm text-slate-300">
        Before choosing a tool, choose a lifecycle: <b>virtual</b> objects run when someone asks — always fresh, never
        stored. <b>Persisted</b> objects are materialised on a schedule — fast at query time, but only as fresh as the
        last run. Every object below can lean one way or the other, and that choice drives cost, freshness and
        performance more than syntax ever does.
      </p>
    </Section>
    <Section title="How it works under the hood — pushdown">
      <p className="mb-3 text-sm text-slate-300">
        A <G>Graphical View</G> or <G>SQL View</G> is <b>not sent to the database as-is</b>. The engine compiles it and pushes as much
        work down as the source can execute (SQL views via the native engine; graphical views via the federation/pushdown
        layer). A <G>Transformation Flow</G>, by contrast, executes steps in Datasphere/HANA and <b>writes a persisted table</b>.
        So the real question is never "which syntax is prettier" — it is <em>where does the work run, and does the
        result need to exist on its own?</em>
      </p>
      <CompareTable
        columns={['', 'Graphical View', 'SQL View', 'Transformation Flow']}
        rows={[
          ['Style', 'Visual nodes on a canvas', 'Hand-written SELECT', 'Scheduled pipeline of steps'],
          ['Persisted?', 'Virtual or persisted', 'Virtual or persisted', 'Always persisted (writes a table)'],
          ['Readability', 'High — the shape is the logic', 'Medium — prose logic', 'Medium — steps + schedule'],
          ['Control', 'Node-level', 'Full SQL/SQLScript control', 'Step-level + parameters'],
          ['Best for', 'Joins, filters, star-shaped models teams must read', 'Complex set logic, string/date tricks, engineers', 'Heavy repeated transformation, batch windows'],
          ['Watch out', 'Node limits, awkward recursive logic', 'Harder handover, easy to embed heavy logic', 'Stale data between runs; scheduling overhead']
        ]}
      />
    </Section>
    <Callout kind="tip" title="Decision in one sentence">
      <b>One-time or ad-hoc question → a view (graphical if the team must read it, SQL if the logic is gnarly). Repeated
      heavy transformation with a freshness SLA → a Transformation Flow.</b>
    </Callout>
    <Section title="The three builders, side by side">
      <Mermaid
        chart={`flowchart TD
Q([I need to prepare data]) --> Q1{Do consumers query it<br/>directly, every day?}
Q1 -->|Yes| Q2{Will a non-engineer<br/>need to read the logic?}
Q1 -->|No - it produces a table| FLOW[Transformation Flow<br/>scheduled, persisted]
Q2 -->|Yes| GV[Graphical View<br/>nodes: select, join, filter, aggregate]
Q2 -->|No| Q3{Is the logic awkward in nodes?<br/>recursive, string-heavy, set ops}
Q3 -->|No| GV
Q3 -->|Yes| SV[SQL View<br/>hand-written SELECT]
style GV fill:#E8F1FF,stroke:#4FA8FF
style SV fill:#FFF6DE,stroke:#F0AB00
style FLOW fill:#EAFBF3,stroke:#3DD68C`}
        caption="Readability pushes you to graphical; expressiveness pushes you to SQL; repeated cost pushes you to a persisted flow."
      />
    </Section>
    <Section title="Virtual vs. persisted — same logic, different lifecycle">
      <Mermaid
        chart={`flowchart LR
subgraph V["Virtual view"]
C1[Consumer query] --> P1[Pushdown to source<br/>at query time] --> R1[Result]
end
subgraph P["Persisted flow"]
C2[Consumer query] --> R2[Read stored table]
S[Schedule] --> RUN[Flow run writes table]
RUN --> R2
end
style V fill:#E8F1FF,stroke:#4FA8FF
style P fill:#EAFBF3,stroke:#3DD68C`}
        caption="Virtual = always fresh, cost paid per query. Persisted = fast reads, freshness bounded by the schedule."
      />
    </Section>
    <Section title="Click path — where each object lives in Data Builder">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'Create → Graphical View', detail: 'Pick source entities from the space catalog, then add Join, Filter, Aggregate nodes from the palette. The canvas shows the lineage as you wire it.', path: 'Data Builder › Create › Graphical View', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">Create</span> → Graphical View → drag VBAK, VBAP onto canvas</p></DsShell> },
          { app: 'Data Builder', title: 'Create → SQL View', detail: 'Write the SELECT directly. Use it when the logic is genuinely awkward as nodes — deep nesting, string surgery, window functions.', path: 'Data Builder › Create › SQL View' },
          { app: 'Data Builder', title: 'Create → Transformation Flow (persisted)', detail: 'Build the steps (input → transform → output), then set the schedule. The output is a table consumers read instantly, regardless of source load.', path: 'Data Builder › Create › Flow With SQL Editor / Transformation Flow' },
          { app: 'Object', title: 'Check the persisted/virtual toggle on each object', detail: 'Before exposing, confirm you chose the right lifecycle: virtual for freshness-critical light reads, persisted for heavy repeated reads.', path: 'Object properties › Persist / Schedule' }
        ]}
      />
    </Section>
    <Callout kind="note" title="Naming that trips people up">
      "SQL View" in <G>SAP Datasphere</G> is not a HANA SQLScript calculation view.
      Datasphere SQL Views compile to the platform's execution; <G>HDI</G>/SQLScript lives in the <G>HANA Cloud</G> layer (Lesson 3.7).
      Same words, different floors of the building.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m3l1-lab"
    goal="You are building the 'sales-with-material' view that three teams will query. Write ONE query joining VBAK (header), VBAP (item) and MARA (material master), grouped into an aggregated 'view' result: revenue by material group. This is exactly the shape a Graphical View would produce with Select → Join → Join → Aggregate nodes — but written as a SQL View."
    starterSql={`-- Aggregated view: revenue by material group
-- (Graphical View equivalent: Join VBAP->MARA on MATNR, Join VBAK->VBAP on VBELN, then Aggregate by MATKL)
SELECT m.MATKL,
 COUNT(DISTINCT h.VBELN) AS order_count,
 SUM(i.NETWR) AS net_revenue
FROM VBAK h
JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN MARA m ON m.MATNR = i.MATNR AND m.MANDT = i.MANDT
WHERE h.MANDT = '300'
GROUP BY m.MATKL
ORDER BY net_revenue DESC;`}
    hint="Note the MANDT guards on every join — in a real multi-client system, joining without the client field silently mixes tenants. Aggregate by MATKL to see the 'view' as consumers would see it."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const grouped = /group\s+by/i.test(sql)
      const three = /vbak/i.test(sql) && /vbap/i.test(sql) && /mara/i.test(sql)
      const sum = /sum\(/i.test(sql)
      if (grouped && three && sum) return { ok: true, message: `${res.rows.length} material-group rows. That SELECT is a SQL View; the identical node chain (Join, Join, Aggregate) is the Graphical View — same result, different authoring style.` }
      return { ok: false, message: 'Join all three tables and aggregate with SUM + GROUP BY.' }
    }}
    tables={['VBAK', 'VBAP', 'MARA', 'MAKT']}
  />
)

const cheat = (
  <>
    <Section title="Choosing in 30 seconds">
      <Code lang="sql" title="The three tools, in one snippet each">
        {`-- SQL View: full control, engineer-friendly
CREATE VIEW z_sales_agg AS
SELECT m.MATKL, SUM(i.NETWR) AS net_revenue
FROM VBAK h
JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN MARA m ON m.MATNR = i.MATNR AND m.MANDT = i.MANDT
GROUP BY m.MATKL;

-- Graphical View: the same thing as nodes
-- [VBAK] --join VBELN--> [VBAP] --join MATNR--> [MARA]
-- [Aggregate: MATKL, SUM(NETWR)] (no typing, canvas shows lineage)

-- Transformation Flow: persist the result on a schedule
-- Input(VBAK) -> Join -> Aggregate -> Output table Z_SALES_AGG
-- Schedule: nightly 02:00 (freshness SLA = 1 day)`}
      </Code>
    </Section>
    <Section title="Decision cheat sheet">
      <CompareTable
        columns={['Signal in your requirement', 'Reach for']}
        rows={[
          ['Team must read/audit the logic', 'Graphical View'],
          ['Window functions, recursive or string-heavy logic', 'SQL View'],
          ['Heavy join consumed thousands of times a day', 'Transformation Flow (persist)'],
          ['Freshness must be seconds/minutes', 'Virtual view (graphical or SQL)'],
          ['Overnight batch with a clear "ready by 06:00"', 'Transformation Flow + schedule']
        ]}
      />
    </Section>
    <Callout kind="tip" title="One-liner">
      "Views answer questions; flows produce tables. I pick graphical when humans must read the logic, SQL when the
      logic fights the nodes, and a persisted Transformation Flow whenever the same heavy transformation is being re-paid
      over and over."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a Graphical View and a SQL View in Datasphere?',
    a: [
      '<b>Same job, different authoring:</b> both produce a queryable model object; a Graphical View wires nodes on a canvas, a SQL View is a hand-written SELECT.',
      '<b>Readability:</b> the graphical version shows lineage as a picture — better for handover and audit.',
      '<b>Control:</b> the SQL version handles window functions, deep nesting and string logic more naturally.',
      '<b>Close with:</b> "The choice is about who maintains it and how awkward the logic is — not about performance; both push down."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'When would you persist a view instead of leaving it virtual?',
    a: [
      '<b>Trigger:</b> the same heavy computation is re-executed on every consumer query — persisted means compute once, read many.',
      '<b>Trade-off accepted:</b> freshness is now bounded by the schedule; a virtual view is always current.',
      '<b>Land it:</b> "Freshness-critical and light → virtual. Heavy and repeatedly queried → persist via a Transformation Flow."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why not just do everything in SQL Views, since SQL is the most expressive?',
    a: [
      '<b>Handover cost:</b> a canvas a business analyst can read beats 300 lines of nested SELECT when someone changes jobs.',
      '<b>Governance:</b> graphical lineage is introspectable by the platform; free-form SQL hides dependencies.',
      '<b>Honest counter:</b> SQL is genuinely better for window functions, recursive logic and string surgery — so the mature answer is "SQL where it earns its keep, graphical where readability pays".'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A dashboard over VBAK+VBAP+MARA times out. The team proposes moving it into a scheduled Transformation Flow. What do you check first?',
    a: [
      '<b>First suspect — pushdown:</b> is the query actually being pushed to the source engine, or is heavy work happening in the federation layer? Fix pushdown before persisting.',
      '<b>Second — the join shape:</b> missing MANDT guards or joins on unindexed columns can make even a pushed query crawl.',
      '<b>Then decide:</b> if the query is light but frequent, persisting via a Transformation Flow with a sane schedule is the right call — and document the freshness SLA change to consumers.',
      '<b>Why senior:</b> you do not accept "it is slow, so persist it" — you diagnose where the time goes first.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Your organisation has 200 SQL Views, most written by one engineer who has left. What is your remediation plan?',
    a: [
      '<b>Triage, not rewrite:</b> catalogue the views by consumer dependency; orphaned views get archived, live ones get documented first.',
      '<b>Rebuild by value:</b> migrate the top-consumed, logic-heavy views to Graphical Views where readability is the risk, keep SQL only where the logic genuinely needs it.',
      '<b>Guard the future:</b> code review + naming conventions + lineage review so no single person is again the only reader of the logic.',
      '<b>Why senior:</b> it shows you manage knowledge risk in a platform, and that you prioritise by blast radius rather than tidiness.'
    ],
    followup: 'Expect "how do you avoid breaking consumers?" — answer: expose through a stable semantic layer (analytic model) so underlying view swaps are invisible.'
  }
]

export default {
  format: 'flow',
  id: 'm3l1',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Graphical Views vs. SQL Views vs. Transformation Flows',
  subtitle: 'Flowchart, hand-written recipe, batch factory line — choosing by who reads it, how gnarly the logic is, and how often it runs.',
  duration: '25 min',
  prerequisites: ['m2l6'],
  objectives: [
    'Choose between Graphical View, SQL View and Transformation Flow from the requirement, not the syntax',
    'Pick the lifecycle first: virtual for freshness, persisted for repeated heavy compute',
    'Explain pushdown: a view is compiled, not sent as-is; a flow writes a table',
    'Avoid the mistake that ages badly: heavy transformation inside a view every consumer re-pays'
  ],
  problem: {
    title: 'ClearSpring\'s revenue dashboard times out — and the team\'s fix is backwards',
    situation: 'ClearSpring Water\'s sales dashboard joins order header, item and material tables ([[MANDT]]-guarded) and times out every morning. The team\'s proposal: "move it into a scheduled [[Transformation Flow]]" — even though nobody has checked where the time actually goes, and the same heavy join is currently re-paid on every consumer query through a virtual [[Graphical View]]. Three builders exist in [[SAP Datasphere]]: flowchart (graphical), hand-written recipe (SQL), batch factory line (flow).',
    predict: 'Before persisting anything, what should be checked first?',
    choices: [
      { id: 'pushdown', label: 'Whether the query is actually being pushed down to the source engine, and whether the join shape is sound', hint: 'Hold that thought. Diagnose where the time goes before changing the lifecycle.' },
      { id: 'persist', label: 'Nothing — "it is slow, so persist it" is the right first move', hint: 'Hold that thought. Persisting without diagnosis buys time once; the schedule then bounds freshness forever.' },
      { id: 'syntax', label: 'Which syntax is prettier — graphical or SQL', hint: 'Hold that thought. The choice is about who maintains it and how often the work repeats — not aesthetics.' }
    ],
    hint: 'Views answer questions; flows produce tables. The lifecycle axis matters more than syntax.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which builder for which ClearSpring need?',
    instruction: 'Tap one answer per requirement. Wrong answers explain why.',
    decisions: [
      {
        id: 'readable', question: 'Finance must be able to read and audit the logic of a sales-order join during handover. Which builder?',
        options: [
          { id: 'gv', label: 'Graphical View', correct: true, why: 'The canvas shows lineage as a picture — the shape IS the logic, readable by a non-engineer.' },
          { id: 'sv', label: 'SQL View', hint: 'Prose logic and 300 nested lines lose the reader at handover — readability is exactly what SQL gives up.' },
          { id: 'tf', label: 'Transformation Flow', hint: 'A flow produces a table on a schedule; it does not make ad-hoc join logic readable for auditors.' }
        ],
        reveal: 'Right — readability pushes you to graphical; the platform can then introspect the lineage.'
      },
      {
        id: 'gnarly', question: 'An engineer needs window functions, deep nesting and string surgery on dates. Which builder?',
        options: [
          { id: 'sv', label: 'SQL View', correct: true, why: 'Full SQL control where the logic genuinely fights the nodes — SQL earns its keep here.' },
          { id: 'gv', label: 'Graphical View', hint: 'Awkward recursive/string logic hits node limits and becomes an unreadable canvas anyway.' },
          { id: 'tf', label: 'Transformation Flow', hint: 'A flow could run it, but the question here is authoring style for query-time logic, not persistence.' }
        ],
        reveal: 'Right — expressiveness pushes you to SQL; the mature answer is "SQL where it earns its keep, graphical where readability pays".'
      },
      {
        id: 'repeat', question: 'The same heavy join is re-paid on every dashboard open, thousands of times a day, with an overnight "ready by 06:00" SLA. Which builder?',
        options: [
          { id: 'tf', label: 'Transformation Flow (persisted)', correct: true, why: 'Compute once on a schedule, read many — the persisted table decouples consumers from source load.' },
          { id: 'gv', label: 'Virtual Graphical View', hint: 'Virtual is always fresh but re-pays the heavy join per query — exactly the cost this requirement wants to stop paying.' },
          { id: 'sv', label: 'Virtual SQL View', hint: 'Same problem in different syntax: freshness-critical AND light is virtual; heavy AND repeated is persisted.' }
        ],
        reveal: 'Right — repeated cost pushes you to a persisted flow, and the freshness SLA change must be documented to consumers.'
      }
    ],
    success: 'Each requirement now has its builder: readable → graphical, gnarly → SQL, repeated+heavy → persisted flow — with the lifecycle chosen first.'
  },
  explanation: {
    analogy: {
      title: 'flowchart, hand-written recipe, batch factory line',
      text: 'Three ways to build a view, and each is a different working style. A [[Graphical View]] is the visual flowchart: you drag entities onto a canvas and wire select, join, filter and aggregate nodes — anyone can read the shape of the logic at a glance, and the platform decides how to execute it. A [[SQL View]] is the hand-written recipe: you write the SELECT yourself, straight down, exactly as in the database — maximum control, minimum ceremony, but only one human at a time, and the logic is prose, not a picture. A [[Transformation Flow]] is the batch factory line: a persisted pipeline with steps, parameters and scheduling. It is not a question you ask the data — it is a product you produce on a schedule.',
      breaksDown: 'The mistake that ages badly: using a Graphical or SQL View to do transformation work a persisted flow should do — or worse, pushing a heavy transformation into a virtual view so every consumer query re-pays the cost. Views answer questions; flows produce tables. If the same heavy join runs a thousand times a day, persist it.'
    },
    why: 'Before choosing a tool, choose a lifecycle. Virtual objects run when someone asks — always fresh, never stored. Persisted objects are materialised on a schedule — fast at query time, only as fresh as the last run. That choice drives cost, freshness and performance more than syntax ever does.',
    how: 'A [[Graphical View]] or [[SQL View]] is not sent to the database as-is: the engine compiles it and [[Pushdown]]es as much work as the source can execute (SQL views via the native engine, graphical via the federation/pushdown layer). A [[Transformation Flow]] executes steps in Datasphere/HANA and writes a persisted table. So the real question is never "which syntax is prettier" — it is where the work runs, and does the result need to exist on its own? Decision in one sentence: one-time or ad-hoc question → a view (graphical if the team must read it, SQL if the logic is gnarly); repeated heavy transformation with a freshness SLA → a Transformation Flow. And note the naming trap: a Datasphere [[SQL View]] is NOT a HANA [[SQLScript calculation view]] — HDI/SQLScript lives in the [[HANA Cloud]] layer (Lesson 3.7). Same words, different floors of the building.',
    sapTerms: [
      'Views answer questions; flows produce tables.',
      'Lifecycle first: [[Virtual]] (fresh, per-query cost) vs [[Persisted]] (fast reads, schedule-bounded freshness).',
      '[[Pushdown]]: views are compiled and pushed, not sent as-is; flows write tables.',
      'Readability → [[Graphical View]]; expressiveness → [[SQL View]]; repeated heavy cost → [[Transformation Flow]].'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] in your browser — a simulation that differs from SAP HANA SQL. It shows the SQL View shape of a view; the node chain is the Graphical View equivalent.'
  },
  visuals,
  practice: {
    title: 'Work ticket: build the sales-with-material view three teams will query',
    complaint: 'ClearSpring\'s finance, sales and logistics teams all query the same "sales-with-material" numbers. Today each writes its own ad-hoc join; the platform team wants one agreed view — and wants to know whether to author it as a Graphical View, a SQL View, or persist it as a Transformation Flow.',
    data: 'VBAK (order headers), VBAP (order items), MARA (material master) and MAKT as seeded sample tables, with MANDT client guards. This sandbox is a simulation, not real SAP Datasphere.',
    task: 'Write ONE query joining VBAK, VBAP and MARA, grouped into an aggregated "view" result: revenue by material group. Then consider the same shape as a Graphical View node chain (Join → Join → Aggregate) and as a persisted flow output.',
    hint: 'Note the MANDT guards on every join — in a real multi-client system, joining without the client field silently mixes tenants. Aggregate by MATKL to see the "view" as consumers would see it.',
    answer: 'A GROUP BY on MATKL with SUM(NETWR) returns the material-group rows: that SELECT is a SQL View; the identical node chain (Join, Join, Aggregate) is the Graphical View — same result, different authoring style. If three teams re-pay this join thousands of times a day, the persisted Transformation Flow with an SLA is the third form.',
    impact: 'One agreed view kills three divergent ad-hoc joins; the lifecycle choice (virtual vs persisted) sets the freshness SLA each team actually gets. Document which one you built before anyone depends on it.',
    lab
  },
  failureScenario: {
    title: 'The heavy virtual view — every consumer re-pays',
    setup: 'ClearSpring\'s platform team exposes a virtual [[Graphical View]] joining header, item and material tables behind the sales dashboard. It is always fresh — and it works, until the dashboard is opened hundreds of times a day.',
    breakAction: 'Every consumer query re-pays the heavy join through the federation layer; the morning dashboard times out; nobody checked whether [[Pushdown]] was actually happening or whether the join shape (missing [[MANDT]] guards, unindexed columns) was making even a pushed query crawl.',
    consequence: 'The team\'s reflex — "it is slow, so persist it" — skips the diagnosis. If the query is actually light but frequent, persisting is right and the freshness SLA must be documented; if pushdown was broken, persisting hides a performance bug and bounds freshness forever for nothing.',
    fix: 'Diagnose where the time goes first: pushdown status, then join shape. Then decide: freshness-critical and light → virtual; heavy and repeatedly queried → persist via a [[Transformation Flow]] with a sane schedule, and document the freshness SLA change to consumers.'
  },
  assessment: {
    scenario: 'A ClearSpring-style team has 200 SQL Views, most written by one engineer who has just left. The top-consumed views feed three dashboards; nobody else can read the logic.',
    questions: [
      {
        id: 'q1', q: 'What is the right first move?',
        options: [
          { id: 'a', label: 'Rewrite all 200 views as Graphical Views immediately' },
          { id: 'b', label: 'Triage by consumer dependency: archive orphans, document live ones, then rebuild top-consumed logic-heavy views to graphical where readability is the risk' },
          { id: 'c', label: 'Delete the views and rebuild the dashboards from scratch' }
        ],
        correct: 'b',
        why: 'Triage, not rewrite: prioritise by blast radius rather than tidiness. Keep SQL only where the logic genuinely needs it.'
      },
      {
        id: 'q2', q: 'How do you avoid breaking consumers while views are swapped?',
        options: [
          { id: 'a', label: 'Expose through a stable semantic layer so underlying view swaps are invisible' },
          { id: 'b', label: 'Swap views during business hours so problems surface quickly' },
          { id: 'c', label: 'Consumers should read the view definitions and adapt' }
        ],
        correct: 'a',
        why: 'A stable exposed layer (analytic model) decouples consumers from internal objects — the senior answer to knowledge risk.'
      }
    ],
    modelAnswer: 'Catalogue views by consumer dependency; archive orphans; document live ones; migrate top-consumed, logic-heavy views to [[Graphical View]]s where readability is the risk, keeping [[SQL View]] only where the logic earns it; guard the future with code review, naming conventions and lineage review. Expose through a stable semantic layer so swaps are invisible. (Platform behaviour Unverified against current SAP documentation.)',
    rubric: [
      'I can choose the builder from the requirement: readable / gnarly / repeated-heavy.',
      'I choose lifecycle (virtual vs persisted) before syntax.',
      'I diagnose slow dashboards (pushdown, join shape) before persisting.',
      'I can explain why a Datasphere SQL View is not a HANA SQLScript calculation view.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Graphical/SQL View and Transformation Flow roles, pushdown behaviour, virtual-vs-persisted lifecycle and the HDI naming distinction — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}