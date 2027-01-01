/**
 * Module 2, Lesson 1 — Remote Tables: Virtual, Snapshot & Replication Types
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="three ways to watch a security camera">
      <p>
        A remote table is how Datasphere sees data that lives somewhere else. There are three modes, and the analogy
        that sticks is a shop's security camera:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Virtual = looking through a window.</b> You walk to the window and look. Nothing is
          recorded. The view you see is exactly what is happening <em>right now</em> — but if the shop is busy, you wait
          in line, and if the shop closes, you see nothing. In Datasphere terms: the query is <strong>pushed down</strong> to
          the source at query time; zero bytes are stored.
        </li>
        <li>
          <b className="text-accent">Snapshot = taking a Polaroid.</b> You press the button once and hold the picture.
          It is instant to look at forever after, it keeps working when the shop is closed, and it is <em>permanently a
          moment in the past</em>. A point-in-time copy.
        </li>
        <li>
          <b className="text-good">Replication = a live security feed.</b> A recording is kept and <em>continually
          updated</em> with what changes. You get fast local access <em>and</em> freshness — but you now pay for storage,
          a schedule, and delta machinery, and if the feed drops you have a stale recording with no obvious alarm.
        </li>
      </ul>
      <Callout kind="gotcha" title="The mistake">
        Choosing <b>Replication</b> for 200 rows read twice a day "because it is the modern option", or choosing{' '}
        <b>Virtual</b> for a 400-million-row table hit by a hundred dashboards. Virtual puts load on the source per
        query; Replication costs storage and a pipeline. Match the mode to the access pattern, not to the product buzz.
      </Callout>
    </Analogy>

    <Section n={1} title="Why three modes exist">
      <p>
        Because the three access patterns have genuinely different costs, and one mode cannot serve all of them well:
      </p>
      <CompareTable
        columns={['Mode', 'Where the bytes live', 'Freshness', 'Cost you pay']}
        rows={[
          ['Virtual', 'Nowhere — read at query time', 'Always current', 'Source-system load per query; latency depends on the link'],
          ['Snapshot', 'Copied once, in Datasphere', 'Frozen at copy time', 'Storage; staleness by design'],
          ['Replication', 'Copied and kept fresh', 'As fresh as the last delta run', 'Storage + pipeline + delta monitoring']
        ]}
      />
    </Section>

    <Section n={2} title="How it works under the hood — pushdown vs. copy">
      <p>
        The dividing line is <Term def="Sending the computation to where the data lives, so the source database does the work and returns only the answer. The opposite of copying the data first and computing in Datasphere.">pushdown</Term>.
        A <b>virtual</b> remote table generates SQL against the source and sends it down the tunnel — the source's own
        optimizer does the join, filter and aggregation, and only the result comes back. That is why virtual is fast for
        small lookups and dangerous for heavy scans: you are spending the source system's CPU on every dashboards's
        refresh.
      </p>
      <p>
        A <b>snapshot</b> or <b>replication</b> table inverts that: the data is copied in, and afterwards all queries run
        locally in Datasphere's own engine. Nothing touches the source again. The trade is that freshness now depends on
        a schedule (snapshot: none, ever; replication: delta runs).
      </p>
      <Callout kind="note" title="Rule of thumb for the pushdown decision">
        If a query would scan most of the table, or run often, <b>copy it</b>. If it returns a small slice and must be
        current, <b>push it down</b>. If you are unsure, virtual first and measure — moving from virtual to replication
        is a config change; the reverse is a re-architecture conversation.
      </Callout>
    </Section>

    <Callout kind="tip" title="Where this sits in the bigger picture">
      Remote tables are the <b>ingestion</b> decision. What you do <em>after</em> the data arrives — reshape it
      (Lesson 2.2), keep it current with deltas (Lesson 2.3) — is a separate decision. Getting the ingestion mode right
      first makes everything downstream cheaper.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="The three modes side by side">
      <Mermaid
        chart={`flowchart LR
  subgraph SRC["Source system (S/4, SQL Server...)"]
    T[("Table")]
  end
  subgraph DS["Datasphere"]
    V["Virtual table<br/>query pushed down<br/>0 bytes stored"]
    S["Snapshot<br/>point-in-time copy<br/>frozen"]
    R["Replication<br/>copy + deltas<br/>kept fresh"]
  end
  Q([User query]) -->|SQL sent down tunnel| T
  T -.->|only the result returns| V
  T -->|copied once| S
  T -->|initial load + CDC deltas| R
  style V fill:#E8F1FF,stroke:#4FA8FF
  style S fill:#FFF6DE,stroke:#F0AB00
  style R fill:#EAFBF3,stroke:#3DD68C`}
        caption="Blue = pushdown (virtual). Yellow = frozen copy (snapshot). Green = kept-fresh copy (replication). Only the green path has a delta pipeline."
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
          { app: 'Replication', title: 'Set the load strategy (full / delta, schedule)', detail: 'For replication you choose initial load behaviour and whether deltas run. This is where Lesson 2.3 (CDC) plugs in. Snapshot has no schedule — it is frozen.', path: 'Remote Table › Replication › Load' },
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
       SUM(i.NETWR)            AS item_value
FROM   VBAK h
JOIN   VBAP i ON i.VBELN = h.VBELN
WHERE  h.MANDT = '300'
GROUP  BY h.VKORG
ORDER  BY item_value DESC;

-- (2) SNAPSHOT: identical result, but computed once and stored.
--     Same SQL — the difference is WHERE it runs, not WHAT it says.
SELECT i.MATKL, SUM(i.NETWR) AS value
FROM   VBAP i
GROUP  BY i.MATKL;

-- (3) OPEN ORDERS: ordered vs billed — the gap a fresh replication keeps current
SELECT i.MATNR,
       SUM(i.KWMENG) - SUM(i.WMENG) AS open_qty
FROM   VBAP i
GROUP  BY i.MATNR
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
          ['Reference / config data that never changes', 'Snapshot', 'Frozen copy is enough; no schedule needed'],
          ['Audit / point-in-time reporting', 'Snapshot', 'You want the value as-of a date, not current'],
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
SELECT VKORG, SUM(NETWR) FROM VBAP GROUP BY VKORG;   -- conceptual: runs on source

-- SNAPSHOT / REPLICATION: the rows are copied in FIRST.
-- Afterwards this runs entirely inside Datasphere; the source is untouched.
SELECT VKORG, SUM(NETWR) FROM LOCAL_VBAP GROUP BY VKORG;`}
      </Code>
    </Section>

    <Section title="Watch-outs">
      <Code lang="bash" title="Before you pick a mode">
{`# Virtual
#  - source load per query — measure it, don't assume
#  - fails when the tunnel/link is down (fail-closed)
#  - fine for small, current, occasional lookups

# Snapshot
#  - stale by design — document the as-of semantics
#  - good for reference/config/audit data

# Replication
#  - needs a schedule + delta monitoring (see Lesson 2.3)
#  - a dropped feed = silent staleness — alarm on it
#  - storage cost scales with table size`}
      </Code>
    </Section>

    <Callout kind="tip" title="One-liner">
      "Virtual pushes the query to the source and stores nothing. Snapshot freezes a copy. Replication keeps a copy
      fresh with deltas. I pick by access pattern — current-and-small is virtual, heavy-and-repeated is replication —
      and I usually prototype virtual, then promote."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What are the three remote table types in SAP Datasphere and when do you use each?',
    a: [
      '<b>Virtual</b> — reads at query time via pushdown, stores nothing. Use for small, must-be-current, occasionally-read data.',
      '<b>Snapshot</b> — a point-in-time copy. Use for reference, config or audit data where staleness is acceptable.',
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
      '<b>Answer: Snapshot.</b> An audit needs a frozen, point-in-time value that must not shift when the source later changes.',
      '<b>Why not virtual:</b> it would reflect the source as it is today, so the "audit" number would drift — the opposite of what an audit requires.',
      '<b>Why not replication:</b> it keeps updating, so again the figure would change. Freshness is the enemy here, not the goal.',
      '<b>Senior note:</b> "I would also record the as-of timestamp on the snapshot so the audit trail is self-documenting."'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Design the remote-table strategy for a landscape where some data must be real-time, some is heavy analytics, and some is regulatory history that must be immutable.',
    a: [
      '<b>Real-time, small:</b> virtual remote tables — pushdown, zero storage, always current.',
      '<b>Heavy analytics:</b> replication with CDC — protect the source, query locally, keep near-real-time freshness (deltas covered in the next lesson).',
      '<b>Immutable regulatory history:</b> snapshots, ideally partitioned by period, with the as-of semantics documented — immutability is a feature here, not a limitation.',
      '<b>Governance:</b> name each table with its mode and freshness SLA so nobody mistakes a snapshot for a live number, and alarm on replication feeds going stale.',
      '<b>Why senior:</b> it shows you treat the three modes as serving three different promises — currency, cost, and immutability — and you match each requirement to the promise it actually needs.'
    ],
    followup: 'Expect "what if a virtual table\'s source goes down?" — fail-closed; that is why anything business-critical and always-on should be replicated, not virtual.'
  }
]

export default {
  id: 'm2l1',
  title: 'Remote Tables: Virtual, Snapshot & Replication Types',
  subtitle: 'Window, Polaroid, or live feed — the three ways Datasphere sees remote data, and the pushdown-vs-copy decision behind them.',
  duration: '20 min',
  tags: ['ETL', 'Remote Tables', 'Pushdown'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}