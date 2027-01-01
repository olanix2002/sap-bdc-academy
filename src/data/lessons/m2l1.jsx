/**
 * Module 2, Lesson 1 — Remote Tables: Virtual, Snapshot & Replication Types
 * Converted to the flow format: Problem · Puzzle · Name it · Practice ·
 * Break it · Prove it · Reference.
 * Same id `m2l1`: hash URL, completedLessons.m2l1 and bookmarks stay connected.
 * Diagrams live in "Name it" (visuals), the lab in "Practice", cheat sheet and
 * interview questions in Reference. All lab content is a simulation.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Section, Callout, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Remote Table', def: 'A table in [[SAP Datasphere]] that points to a table living in another system, such as [[SAP S/4HANA]]. It can be configured as [[Virtual]], [[Snapshot]] or [[Replication]] — those are ways the table reads or copies data.' },
  { term: 'Virtual', def: 'A [[Remote Table]] option: the query is sent to the source at query time and nothing is stored. Always current, but it spends source-system effort on every read and fails when the link is down.' },
  { term: 'Snapshot', def: 'A [[Remote Table]] option: a full copy taken at a point in time. It is NOT permanently frozen — reloading replaces the copy with a new point-in-time version, so record the as-of semantics. (Unverified against current SAP docs.)' },
  { term: 'Replication', def: 'A [[Remote Table]] option: a copy kept fresh with [[Delta]] loads when the source supports them. Costs storage and a pipeline; a dropped feed is silent staleness.' },
  { term: 'Pushdown', def: 'Sending the computation to where the data lives, so the source database does the work and returns only the answer. Only a [[Virtual]] [[Remote Table]] pushes queries down.' },
  { term: 'Cloud Connector', def: 'The on-premise tunnel used for ABAP remote tables and on-premise Replication Flows and Data Flows, without exposing systems to the internet.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — used for SQL Server [[Remote Table]] connections; not the middleware for on-premise Replication Flows or Data Flows.' },
  { term: 'CDC', def: 'Change Data Capture: detects inserts, updates and deletes so only the changed rows need loading. Covered in Lesson 2.3. (Unverified against current SAP docs.)' },
  { term: 'Delta', def: 'Only the rows that changed since the last load, instead of the whole table.' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where ClearSpring\'s orders, deliveries, inventory and accounting are recorded.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service that can read, copy, model and govern data from many systems, including S/4HANA.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by this offline sandbox. It is a simulation and differs from SAP HANA SQL.' }
]

const visuals = (
  <>
    <Section title="Why three modes exist — the three access patterns">
      <CompareTable
        columns={['Mode', 'Where the bytes live', 'Freshness', 'Cost you pay']}
        rows={[
          ['Virtual', 'Nowhere — read at query time', 'Always current', 'Source-system load per query; latency depends on the link'],
          ['Snapshot', 'Copied once, in Datasphere', 'Point-in-time; a reload replaces it', 'Storage; staleness by design'],
          ['Replication', 'Copied and kept fresh', 'As fresh as the last delta run', 'Storage + pipeline + delta monitoring']
        ]}
      />
    </Section>
    <Section title="The three modes side by side">
      <Mermaid
        chart={`flowchart LR
subgraph SRC["Source system (S/4, SQL Server...)"]
T[("Table")]
end
subgraph DS["Datasphere"]
V["Virtual table<br/>query pushed down<br/>0 bytes stored"]
S["Snapshot<br/>point-in-time copy<br/>replaced on reload"]
R["Replication<br/>copy + deltas<br/>kept fresh"]
end
Q([User query]) -->|SQL sent down tunnel| T
T -.->|only the result returns| V
T -->|copied once| S
T -->|initial load + CDC deltas| R
style V fill:#E8F1FF,stroke:#4FA8FF
style S fill:#FFF6DE,stroke:#F0AB00
style R fill:#EAFBF3,stroke:#3DD68C`}
        caption="Blue = pushdown (virtual). Yellow = point-in-time copy (snapshot — a reload replaces it). Green = kept-fresh copy (replication). Only the green path has a delta pipeline."
      />
    </Section>
    <Section title="Choosing a mode — decision flow">
      <Mermaid
        chart={`flowchart TD
START([Need remote data]) --> Q1{Must it be<br/>current at query time?}
Q1 -->|No| Q2{Will it ever<br/>change after copy?}
Q2 -->|Never / reference| SNAP[Snapshot]
Q2 -->|Yes, but scheduled is fine| REP_S[Replication<br/>scheduled load]
Q1 -->|Yes| Q3{Access pattern?}
Q3 -->|Small slice, occasional| VIRT[Virtual<br/>pushdown]
Q3 -->|Heavy / repeated| REP_C[Replication + CDC<br/>Lesson 2.3]`}
        caption="Current + small = virtual. Current + heavy = replication with CDC. Not-current = snapshot or scheduled replication."
      />
    </Section>
    <Section title="Click path — setting and switching the mode in Data Builder">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'New → Remote Table, pick the connection', detail: 'The connection determines which middleware carries the traffic — Cloud Connector for ABAP remote tables, DP Agent for SQL Server remote tables. On-premise Replication Flows and Data Flows use Cloud Connector. You cannot pick a mode until the source is reachable.', path: 'Data Builder › New › Remote Table', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">+ New</span> → Remote Table → Connection: <span className="text-brand">S4H_PROD</span></p></DsShell> },
          { app: 'Remote Table', title: 'Choose the type: Virtual / Snapshot / Replication', detail: 'This is the mode switch. Virtual = no copy. Snapshot = one-time copy. Replication = copy kept fresh. The choice is a property of the table, not of the view that consumes it.', path: 'Remote Table › Type', mock: <DsShell active="Data Builder"><p>Type: <span className="rounded bg-good/20 px-2 py-1 text-good">Replication</span> · Virtual · Snapshot</p></DsShell> },
          { app: 'Replication', title: 'Set the load strategy (full / delta, schedule)', detail: 'For replication you choose initial load behaviour and whether deltas run. This is where Lesson 2.3 (CDC) plugs in. A snapshot has no schedule between reloads — and a reload replaces the copy.', path: 'Remote Table › Replication › Load' },
          { app: 'Data Builder', title: 'Consume it in a view — the mode is transparent downstream', detail: 'A graphical or SQL view joins the remote table like any other. Switching virtual → replication later usually needs no change to the consuming view, which is why you can start virtual and promote.', path: 'View › join remote table' }
        ]}
      />
    </Section>
    <Callout kind="tip" title="Promotion path">
      Start <b>virtual</b> to prototype fast with zero setup. When volume or latency forces the issue, promote the same
      table to <b>replication</b>. Because the mode is a table property, the consuming views rarely change — that is the
      practical reason to prototype virtual first.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m2l1-lab"
    goal="Feel the pushdown vs. copy difference. VBAK/VBAP are your 'remote' tables. (1) Run a heavy aggregation — that is what a VIRTUAL table would push to the source on every refresh. (2) Then run the same aggregate as a one-time 'snapshot' and note it is identical but now local. (3) Find the open-order gap that replication-with-delta would keep current."
    starterSql={`-- (1) HEAVY aggregate: what a virtual table pushes down per refresh
SELECT h.VKORG,
 COUNT(DISTINCT h.VBELN) AS orders,
 SUM(i.NETWR) AS item_value
FROM VBAK h
JOIN VBAP i ON i.VBELN = h.VBELN
WHERE h.MANDT = '300'
GROUP BY h.VKORG
ORDER BY item_value DESC;

-- (2) SNAPSHOT: identical result, but computed once and stored.
-- Same SQL — the difference is WHERE it runs, not WHAT it says.
SELECT i.MATKL, SUM(i.NETWR) AS value
FROM VBAP i
GROUP BY i.MATKL;

-- (3) OPEN ORDERS: ordered vs billed — the gap a fresh replication keeps current
SELECT i.MATNR,
 SUM(i.KWMENG) - SUM(i.WMENG) AS open_qty
FROM VBAP i
GROUP BY i.MATNR
HAVING SUM(i.KWMENG) - SUM(i.WMENG) > 0;`}
    hint="All three run against the same seeded tables. The teaching point is not the SQL — it is that (1) is expensive to run repeatedly (virtual), while (2) and (3) are cheap once copied (snapshot/replication). Try re-running query 1 several times to feel the repeated cost."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const joined = /join/i.test(sql)
      const grouped = /group\s+by/i.test(sql)
      if (joined && grouped) return { ok: true, message: `That aggregate returns ${res.rows.length} rows. Run it repeatedly and you are simulating a virtual table's per-refresh pushdown — which is exactly when you would promote to replication.` }
      return { ok: false, message: 'Write a JOIN + GROUP BY aggregate so you can feel the pushdown cost.' }
    }}
    tables={['VBAK', 'VBAP', 'KNA1']}
  />
)

const cheat = (
  <>
    <Section title="Mode selection cheat sheet">
      <CompareTable
        columns={['Symptom / requirement', 'Mode', 'Why']}
        rows={[
          ['200 rows, must be current, read rarely', 'Virtual', 'Pushdown is cheap; no pipeline to maintain'],
          ['Large table, hit by many dashboards', 'Replication', 'Copy once, query locally, protect the source'],
          ['Reference / config data that never changes', 'Snapshot', 'A point-in-time copy is enough; no schedule needed — but a reload replaces it'],
          ['Audit / point-in-time reporting', 'Snapshot', 'You want the value as-of a date, not current — and you must document that reloads replace the copy'],
          ['Near-real-time transactional replica', 'Replication + CDC', 'Lesson 2.3 — deltas keep it fresh'],
          ['Source is flaky / offline sometimes', 'Snapshot or Replication', 'Virtual fails when the link is down']
        ]}
      />
    </Section>
    <Section title="Pushdown vs. copy — the mental model in code">
      <Code lang="sql" title="Same SQL, different placement of compute">
        {`-- VIRTUAL: this exact statement is sent to the SOURCE at query time.
-- The source's optimizer joins/filters/aggregates; only the result returns.
-- Cost: repeated load on S/4. Freshness: perfect.
SELECT VKORG, SUM(NETWR) FROM VBAP GROUP BY VKORG; -- conceptual: runs on source

-- SNAPSHOT / REPLICATION: the rows are copied in FIRST.
-- Afterwards this runs entirely inside Datasphere; the source is untouched.
SELECT VKORG, SUM(NETWR) FROM LOCAL_VBAP GROUP BY VKORG;`}
      </Code>
    </Section>
    <Section title="Watch-outs">
      <Code lang="bash" title="Before you pick a mode">
        {`# Virtual
# - source load per query — measure it, don't assume
# - fails when the tunnel/link is down (fail-closed)
# - fine for small, current, occasional lookups

# Snapshot
# - stale by design — document the as-of semantics
# - a reload REPLACES the copy — it is not permanently frozen
# - good for reference/config/audit data

# Replication
# - needs a schedule + delta monitoring (see Lesson 2.3)
# - a dropped feed = silent staleness — alarm on it
# - storage cost scales with table size`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner">
      "Virtual pushes the query to the source and stores nothing. Snapshot copies a point in time — and a reload
      replaces it. Replication keeps a copy fresh with deltas. I pick by access pattern — current-and-small is virtual,
      heavy-and-repeated is replication — and I usually prototype virtual, then promote."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What are the three remote table types in SAP Datasphere and when do you use each?',
    a: [
      '<b>Virtual</b> — reads at query time via pushdown, stores nothing. Use for small, must-be-current, occasionally-read data.',
      '<b>Snapshot</b> — a point-in-time copy. Use for reference, config or audit data where staleness is acceptable — and remember a reload replaces the copy.',
      '<b>Replication</b> — a copy kept fresh with deltas. Use for volume and repeated analytics where you must protect the source.',
      '<b>Close with the rule:</b> "I choose by access pattern, not by which sounds modern — current-and-small is virtual, heavy-and-repeated is replication."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What does "pushdown" mean, and which remote table type uses it?',
    a: [
      '<b>Plain English:</b> sending the computation to where the data lives instead of copying the data first.',
      '<b>Specifics:</b> a virtual remote table generates SQL and sends it down the tunnel; the source database does the join/filter/aggregate and returns only the result. Only virtual uses pushdown — snapshot and replication copy the data in and compute locally afterwards.',
      '<b>Trade-off:</b> pushdown gives perfect freshness but spends the source system\'s CPU on every refresh.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A dashboard over a virtual remote table is slowing down the S/4 system. What are your options?',
    a: [
      '<b>Diagnose:</b> confirm the query is hitting the source on every refresh and scanning more than a small slice.',
      '<b>Option 1 — promote to replication:</b> copy the table in and keep it fresh with deltas, so dashboards query locally. This is usually the right answer for a frequently-opened dashboard.',
      '<b>Option 2 — reduce the pushdown:</b> filter harder, aggregate at source, or cache the result.',
      '<b>Result to state:</b> "Virtual is correct for small current lookups; a heavy repeated dashboard is a replication workload, and promoting the table is a config change, not a rewrite — the consuming views rarely change."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'You need yesterday\'s month-end sales figures for an audit report, and they must never change afterwards. Which remote table type, and why not the others?',
    a: [
      '<b>Answer: Snapshot — with a caveat.</b> An audit needs a point-in-time value that must not drift when the source later changes.',
      '<b>The caveat:</b> a snapshot is not permanently frozen — a reload replaces the copy. So record the as-of timestamp and the reload schedule, or capture the figure into a partitioned copy that reloads do not replace (Unverified against current SAP docs).',
      '<b>Why not virtual:</b> it would reflect the source as it is today, so the "audit" number would drift — the opposite of what an audit requires.',
      '<b>Why not replication:</b> it keeps updating, so again the figure would change. Freshness is the enemy here, not the goal.',
      '<b>Senior note:</b> "I would also record the as-of timestamp so the audit trail is self-documenting."'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Design the remote-table strategy for a landscape where some data must be real-time, some is heavy analytics, and some is regulatory history that must be immutable.',
    a: [
      '<b>Real-time, small:</b> virtual remote tables — pushdown, zero storage, always current.',
      '<b>Heavy analytics:</b> replication with CDC — protect the source, query locally, keep near-real-time freshness (deltas covered in the next lesson).',
      '<b>Immutable regulatory history:</b> snapshots partitioned by period — remembering that reloading replaces a copy, the design must capture or archive each period so a later reload cannot overwrite it, with the as-of semantics documented (Unverified).',
      '<b>Governance:</b> name each table with its mode and freshness SLA so nobody mistakes a snapshot for a live number, and alarm on replication feeds going stale.',
      '<b>Why senior:</b> it shows you treat the three modes as serving three different promises — currency, cost, and immutability — and you match each requirement to the promise it actually needs.'
    ],
    followup: 'Expect "what if a virtual table\'s source goes down?" — fail-closed; that is why anything business-critical and always-on should be replicated, not virtual.'
  }
]

export default {
  format: 'flow',
  id: 'm2l1',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'Remote Tables: Virtual, Snapshot & Replication Types',
  subtitle: 'Window, Polaroid, or live feed — the three ways Datasphere sees remote data, and the pushdown-vs-copy decision behind them.',
  duration: '20 min',
  prerequisites: [],
  objectives: [
    'Name the three remote table modes and the promise each keeps (currency, point-in-time copy, kept-fresh copy)',
    'Pick a mode from the access pattern, not from which option sounds modern',
    'Explain pushdown vs copy and when to promote a virtual table to replication',
    'State that a snapshot is replaced on reload, not permanently frozen'
  ],
  problem: {
    title: 'Three requests, one decision: how should Datasphere see ClearSpring\'s order data?',
    situation: 'ClearSpring Water keeps its orders in [[SAP S/4HANA]]. Three teams now want that data in [[SAP Datasphere]]. Sales wants this morning\'s open orders — live, read twice a day. Analysts want dashboards over hundreds of millions of order rows, opened dozens of times a day. Audit wants last month\'s figures exactly as they stood on the close date. A [[Remote Table]] can serve data in three modes: [[Virtual]] (look through a window), [[Snapshot]] (take a picture — and a reload replaces it), [[Replication]] (keep a live feed). Picking the wrong mode wastes money or slows the plant systems.',
    predict: 'Which of these three requests must NOT run as a virtual remote table?',
    choices: [
      { id: 'dashboard', label: 'The heavy dashboard over hundreds of millions of rows', hint: 'Hold that thought. Pushing that query at the source on every refresh is exactly what slows systems down.' },
      { id: 'morning', label: 'This morning\'s live order list', hint: 'Hold that thought. Live means current — which mode reads at query time?' },
      { id: 'audit', label: 'Last month\'s figures for an audit', hint: 'Hold that thought. An audit wants a point-in-time value — but remember what a snapshot does on reload.' }
    ],
    hint: 'Match the mode to the access pattern: current-and-small is virtual, heavy-and-repeated is replication, point-in-time is a snapshot — with its reload semantics documented.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: pick the right mode for each ClearSpring request',
    instruction: 'Tap one answer per request. Wrong answers explain why.',
    decisions: [
      {
        id: 'sales', question: 'Sales wants the 200 orders open this morning — current at click time, read twice a day. Which remote table type?',
        options: [
          { id: 'virtual', label: 'Virtual', correct: true, why: 'Current + small + occasional = virtual: pushdown is cheap and there is no pipeline to maintain.' },
          { id: 'snapshot', label: 'Snapshot', hint: 'A snapshot would already be stale by lunchtime — Sales needs today\'s orders as they stand now.' },
          { id: 'replication', label: 'Replication', hint: 'Replication costs storage and a schedule. For 200 rows read twice a day, that machinery buys nothing.' }
        ],
        reveal: 'Right — [[Virtual]] reads at query time via [[Pushdown]], so the answer is always current and nothing is stored.'
      },
      {
        id: 'dashboard', question: 'Analysts open a dashboard over hundreds of millions of order rows, dozens of times a day. Which type?',
        options: [
          { id: 'virtual', label: 'Virtual', hint: 'Every refresh would send the heavy query down the tunnel and spend the source system\'s CPU — the classic way to slow down S/4.' },
          { id: 'replication', label: 'Replication', correct: true, why: 'Heavy + repeated = replication: copy once, query locally, protect the source; deltas keep it fresh.' },
          { id: 'snapshot', label: 'Snapshot', hint: 'A snapshot is a single point in time — a busy dashboard needs the copy kept fresh, not frozen.' }
        ],
        reveal: 'Right — [[Replication]] keeps a local copy fresh with [[Delta]] loads. This is the workload Lesson 2.3 ([[CDC]]) covers.'
      },
      {
        id: 'audit', question: 'Audit needs last month\'s figures as they stood on the close date. Which type — and what must you document?',
        options: [
          { id: 'virtual', label: 'Virtual', hint: 'Virtual reflects the source as it is today — the "audit" number would drift. Wrong promise.' },
          { id: 'snapshot', label: 'Snapshot, with the as-of semantics documented', correct: true, why: 'A snapshot is the point-in-time copy — but a reload replaces it, so record the as-of timestamp and reload behaviour.' },
          { id: 'replication', label: 'Replication', hint: 'Replication keeps updating, so the figure would change. Freshness is the enemy of an audit number.' }
        ],
        reveal: 'Right — [[Snapshot]] freezes a moment in time, but NOT permanently: a reload replaces the copy. Document the as-of semantics (Unverified against current SAP docs).'
      }
    ],
    success: 'Each request now matches a promise: currency (virtual), a kept-fresh copy (replication), or a documented point-in-time copy (snapshot).'
  },
  explanation: {
    analogy: {
      title: 'three ways to watch a security camera',
      text: 'A [[Remote Table]] is how [[SAP Datasphere]] sees data that lives somewhere else, and there are three modes. [[Virtual]] is looking through a window: you see exactly what is happening right now, but you wait in line when the shop is busy, and you see nothing when it closes. [[Snapshot]] is taking a Polaroid: instant to look at, but a later reload replaces the picture — it is a moment in the past until the photo is retaken. [[Replication]] is a live security feed: kept and continually updated, fast to watch, but you now pay for storage, a schedule and delta machinery — and if the feed drops you have a stale recording with no obvious alarm.',
      breaksDown: 'A camera feed can drop silently — a replication feed going stale has no obvious alarm, so alarm on it yourself. And the mistake this lesson is built around: choosing Replication for 200 rows read twice a day "because it is the modern option", or Virtual for a 400-million-row table hit by a hundred dashboards. Match the mode to the access pattern, not to the product buzz.'
    },
    why: 'The three access patterns have genuinely different costs, and one mode cannot serve all of them well. Virtual spends the source system on every query. A snapshot pays storage once and accepts staleness — until a reload replaces it. Replication pays storage and a pipeline to stay fresh. Choosing by pattern keeps each promise honest.',
    how: 'The dividing line is [[Pushdown]]. A [[Virtual]] [[Remote Table]] generates SQL against the source and sends it down the tunnel — the source\'s own optimizer does the join, filter and aggregation, and only the result comes back. That is why virtual is fast for small lookups and dangerous for heavy scans: you spend the source system\'s CPU on every refresh. A [[Snapshot]] or [[Replication]] table inverts that: the data is copied in, and afterwards all queries run locally in Datasphere. Freshness then depends on a schedule — a snapshot has none between reloads, and a reload replaces the copy; replication depends on [[Delta]] runs. Rule of thumb: if a query would scan most of the table, or run often, copy it; if it returns a small slice and must be current, push it down. Unsure? Virtual first and measure — promoting virtual to replication is a config change, because the mode is a table property and the consuming views rarely change (Unverified against current SAP docs). The connection picks the middleware: [[Cloud Connector]] carries ABAP remote tables, [[DP Agent]] carries SQL Server remote tables. This lesson is the ingestion decision — reshaping (Lesson 2.2) and deltas (Lesson 2.3) come after.',
    sapTerms: [
      '[[Remote Table]] — the object; [[Virtual]], [[Snapshot]] and [[Replication]] are its three modes.',
      '[[Pushdown]] — the virtual mode\'s trick: send the query to the source, return only the result.',
      'Promotion path: prototype virtual, promote to replication when volume or latency forces it.',
      'A [[Snapshot]] is a point-in-time copy — a reload replaces it, so it is not permanently frozen (Unverified against current SAP docs).'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] in your browser — a simulation that differs from SAP HANA SQL. It teaches the pushdown-vs-copy trade-off, not Datasphere internals.'
  },
  visuals,
  practice: {
    title: 'Work ticket: the sales dashboard is slowing down S/4',
    complaint: 'ClearSpring\'s sales analyst says the dashboard over ClearSpring orders takes longer to open every morning, and the S/4 team hears complaints when many analysts refresh at once. Someone suggests: "just make the remote table virtual — it always shows live data."',
    data: 'VBAK (order headers), VBAP (order items) and KNA1 (customers) are available as seeded sample tables — a simulation of ClearSpring\'s S/4 sales documents. This sandbox is a simulation, not real SAP Datasphere.',
    task: '(1) Run the heavy JOIN + GROUP BY aggregate — that is what a [[Virtual]] table would push to the source on every refresh. (2) Run the same aggregate as a one-time "snapshot" and note it is identical but now local. (3) Find the open-order gap that replication-with-[[Delta]] would keep current.',
    hint: 'All three run against the same seeded tables. The teaching point is not the SQL — it is that (1) is expensive to run repeatedly (virtual), while (2) and (3) are cheap once copied (snapshot/replication). Try re-running query 1 several times to feel the repeated cost.',
    answer: 'A JOIN + GROUP BY aggregate returns rows; re-running it repeatedly simulates the per-refresh pushdown cost of a virtual table — exactly when you would promote to replication. The sandbox checks your SQL: it wants a joined, grouped aggregate.',
    impact: 'If the dashboard stays virtual, every refresh spends source-system CPU and the S/4 team keeps complaining. Promoting to replication moves the cost to a one-time copy plus delta runs, so dashboards query locally — a config change, not a rewrite, because the consuming views rarely change (Unverified against current SAP docs).',
    lab
  },
  failureScenario: {
    title: 'Wrong mode: virtual behind a 400-million-row dashboard',
    setup: 'ClearSpring\'s team picks the option that sounds modern for the sales dashboard — but the dashboard scans hundreds of millions of order rows and is opened dozens of times a day.',
    breakAction: 'Every refresh sends the full aggregate down the tunnel; the source system\'s optimizer works on every single refresh (Unverified against current SAP docs).',
    consequence: 'Morning dashboards crawl, and the S/4 team hears about it. If the link to the source goes down, the dashboard fails closed — no data at all, because nothing was copied.',
    fix: 'Promote the table to [[Replication]]: copy once, query locally, keep fresh with [[Delta]] loads and alarm on a stale feed. Keep [[Virtual]] for small, current, occasional lookups — and remember a [[Snapshot]] is only a point-in-time copy that a reload replaces.'
  },
  assessment: {
    scenario: 'ClearSpring\'s new hire suggests: "Use replication for the 200-row supplier lookup that Finance reads twice a day — it is the modern option." Meanwhile Audit asks for last month\'s figures "frozen forever".',
    questions: [
      {
        id: 'q1', q: 'What is wrong with the new hire\'s suggestion?',
        options: [
          { id: 'a', label: 'Nothing — replication is always the modern, correct choice' },
          { id: 'b', label: 'Replication costs storage and a pipeline; a small, current, rarely-read lookup is a [[Virtual]] job' },
          { id: 'c', label: 'Virtual tables store a copy, so replication would duplicate it' }
        ],
        correct: 'b',
        why: 'Match the mode to the access pattern, not to which sounds modern: current-and-small-and-occasional is virtual. Virtual stores nothing — option c inverts the facts.'
      },
      {
        id: 'q2', q: 'Audit needs a month-end figure that must not drift when the source changes later. What is the defensible answer about a snapshot?',
        options: [
          { id: 'a', label: 'Snapshot — it is frozen forever, so the number can never change' },
          { id: 'b', label: 'Snapshot — a point-in-time copy, but a reload replaces it, so record the as-of timestamp and reload behaviour' },
          { id: 'c', label: 'Virtual — it stores nothing, so it cannot drift' }
        ],
        correct: 'b',
        why: 'A snapshot is NOT permanently frozen: reloading replaces the copy. Audit-grade answers document the as-of semantics; virtual would show today\'s source, not month-end.'
      }
    ],
    modelAnswer: 'Choose by access pattern: [[Virtual]] for small current lookups, [[Replication]] for heavy repeated dashboards, [[Snapshot]] for point-in-time needs — with the caveat that a reload replaces a snapshot, so capture the as-of timestamp and reload behaviour for audit. State the promise each mode keeps (currency, cost, immutability) and match the requirement to the promise. Exact snapshot-reload behaviour is configuration-dependent (Unverified against current SAP docs).',
    rubric: [
      'I can name the three remote table modes and the promise each keeps.',
      'I can pick a mode from the access pattern, not from which option sounds modern.',
      'I can explain pushdown vs copy and when to promote virtual to replication.',
      'I can state that snapshots are point-in-time copies replaced on reload, not permanently frozen.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'SAP Datasphere remote table modes (virtual / snapshot / replication), pushdown behaviour, Cloud Connector and DP Agent roles, and snapshot reload semantics — offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}