/**
 * Module 4, Lesson 3 — HANA Data Lake Files (HDL Files)
 * Converted to the flow format (m2l1 template): same id `m4l3`, so the hash
 * URL, completedLessons.m4l3 and bookmarks stay connected. Diagrams in
 * "Name it", the HOT/COLD/UNION tiering exercise in "Practice" (SQL sandbox
 * kept — it teaches the union that makes tiering invisible), cheat sheet +
 * interview in Reference.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'HANA Data Lake Files', def: 'HDL Files — the cloud object storage layer of [[HANA Cloud]]: [[Parquet]]/[[Delta Lake]] files stored cheaply, still reachable from SQL and readable natively by Spark. The deep freezer of the storage tiers.' },
  { term: 'HANA Cloud', def: 'SAP\'s in-memory database platform — the hot tier for dashboards, model joins and semantic queries; premium per byte.' },
  { term: 'Hot tier', def: 'In-memory / columnar HANA Cloud tables: milliseconds, point reads fine, best for current period, dashboards and joins in models. Everything within reach — expensive per byte.' },
  { term: 'Cold tier', def: 'HDL Files object storage: cheap per byte, scan-optimised, built for history, archival, staging and ML batch reads — not for millisecond point reads.' },
  { term: 'Partition', def: 'A slice of a table by date (or another key). The enabling design for tiering: whole partitions age out of the hot tier mechanically, queries prune to the tier they need, and GDPR deletion becomes a partition operation.' },
  { term: 'Partition pruning', def: 'Query routing: a query touching only recent partitions never pays cold-tier latency because the planner skips older partitions entirely. Explicit partition filters keep dashboards from scanning beyond what they display.' },
  { term: 'Parquet', def: 'Apache Parquet: an open, columnar file format optimised for analytical scans — what HDL Files stores so one copy serves many readers.' },
  { term: 'Delta Lake', def: 'Open table format with transactional history over Parquet files — what Spark and open readers consume natively from HDL Files without proprietary extraction.' },
  { term: 'Virtual table access', def: 'SQL-side pattern: lake files appear as a table-like object you can read without loading them into HANA (external/virtual tables, pushdown where supported). Names vary by release.' },
  { term: 'Spark', def: 'SAP Databricks / open Spark engines reading the same Parquet/Delta files natively — the open-format contract: the files are the bridge, not an export.' }
]

const visuals = (
  <>
    <Section title="Order history aging from hot to cold, by partition">
      <p className="mb-3 text-sm text-slate-300">
        <G>HANA Cloud</G> gives you two kinds of cold space, and knowing which to open is a cost-and-latency decision.
        The <b><G>Hot tier</G></b> — in-memory tables — is the office fridge: everything within reach, instant,
        expensive per byte. The <b><G>Cold tier</G></b> — <G>HANA Data Lake Files</G> — is the deep freezer: <G>Parquet</G>/<G>Delta Lake</G>
        files on object storage, cheap per byte, built for scans and archives. Partitioning by order date is what makes
        tiering mechanical: whole <G>Partition</G> move, <G>Spark</G> reads the cold side directly, and nothing
        is exported — the files stay open-format.
      </p>
    </Section>
    <Section title="How a query experiences the tiers">
      <Mermaid
        chart={`flowchart TD
Q[Consumer query:<br/>revenue by year] --> P{Which partitions<br/>does it touch?}
P -->|2025-2026| HT[Read hot tables<br/>milliseconds]
P -->|2019-2024| CT[Read HDL Files<br/>scan-optimized, slower per row]
HT --> R[Union view:<br/>one answer, two tiers]
CT --> R
style R fill:#FFF6DE,stroke:#F0AB00`}
        caption="The consumer sees one logical table; the platform routes each partition to its tier. This is why partitioning by date is the enabling design — not an optimization afterthought."
      />
    </Section>
    <Section title="Hot vs cold — the decision">
      <CompareTable
        columns={['', 'Hot (HANA Cloud tables)', 'Cold (HDL Files)']}
        rows={[
          ['Storage', 'In-memory / columnar, premium', 'Object storage, cheap per byte'],
          ['Latency', 'Milliseconds, point reads fine', 'Scan-optimised; point reads are the wrong tool'],
          ['Format', 'HANA-managed', 'Open Parquet / Delta — Spark-readable'],
          ['Best for', 'Current period, dashboards, joins in models', 'History, archival, staging, ML batch reads'],
          ['Access pattern', 'Frequent, low-latency, semantic', 'Occasional, bulk, analytical'],
          ['Migration tool', '—', 'Partition-by-date + tiering rules']
        ]}
      />
    </Section>
    <Section title="The tiering decision table">
      <CompareTable
        columns={['Data age / access', 'Tier', 'Why']}
        rows={[
          ['Current period, queried live daily', 'Hot — HANA tables', 'Latency + semantic queries need it'],
          ['Recent 12–36 months, queried monthly', 'Warm/cold — HDL Files', 'Scan-optimised, cheap, still reachable from SQL'],
          ['Archival history, queried twice a year', 'HDL Files (archive partitions)', 'Object-storage pricing; compliance retained'],
          ['Staging for a migration, used once', 'HDL Files (staging) — then delete', 'Staging is a stop, not a home']
        ]}
      />
    </Section>
  </>
)

const lab = (
  <SqlSandbox
    labId="m4l3-lab"
    goal="Simulate hot/cold partitioning of VBAK by order date. Part 1: the HOT tier — current-period orders (2026) that stay in HANA tables. Part 2: the COLD tier — the 'archived' partitions (ERDAT before 2026) as if they were Parquet files in HDL: same columns, same query shape, but note how the result would be a bulk scan. Part 3: the UNION that a consumer sees as one logical table. Write all three; the check rewards the union with the year split."
    starterSql={`-- Part 1: HOT tier (stays in HANA Cloud tables)
SELECT 'HOT' AS tier, SUBSTR(ERDAT, 1, 4) AS year_, COUNT(*) AS orders, SUM(NETWR) AS revenue
FROM VBAK
WHERE MANDT = '300' AND ERDAT >= '2026-01-01'
GROUP BY SUBSTR(ERDAT, 1, 4);

-- Part 2: COLD tier (HDL Files, Parquet partitions)
SELECT 'COLD' AS tier, SUBSTR(ERDAT, 1, 4) AS year_, COUNT(*) AS orders, SUM(NETWR) AS revenue
FROM VBAK
WHERE MANDT = '300' AND ERDAT < '2026-01-01'
GROUP BY SUBSTR(ERDAT, 1, 4);

-- Part 3: the union a consumer sees as ONE logical table
SELECT tier, year_, orders, revenue FROM (
 SELECT 'HOT' AS tier, SUBSTR(ERDAT, 1, 4) AS year_, COUNT(*) AS orders, SUM(NETWR) AS revenue
 FROM VBAK WHERE MANDT = '300' AND ERDAT >= '2026-01-01'
 GROUP BY SUBSTR(ERDAT, 1, 4)
 UNION ALL
 SELECT 'COLD', SUBSTR(ERDAT, 1, 4), COUNT(*), SUM(NETWR)
 FROM VBAK WHERE MANDT = '300' AND ERDAT < '2026-01-01'
 GROUP BY SUBSTR(ERDAT, 1, 4)
)
ORDER BY tier, year_;`}
    hint="The sample data is all 2026, so the COLD tier comes back empty — that is the point of a young dataset. In production the cold partitions hold the history. The union (Part 3) is what makes tiering invisible to consumers."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const union = /union\s+all/i.test(sql)
      const tiered = /'HOT'/i.test(sql) && /'COLD'/i.test(sql)
      const partitioned = /erdat/i.test(sql) && (/substr/i.test(sql) || />=|</i.test(sql))
      if (union && tiered && partitioned) return { ok: true, message: `${res.rows.length} tier rows. That is the whole pattern: partition by date, tier the partitions, union the tiers — consumers see one table, storage sees two prices.` }
      return { ok: false, message: 'Split by date partition (HOT vs COLD) and UNION ALL the tiers.' }
    }}
    tables={['VBAK', 'VBAP']}
  />
)

const cheat = (
  <>
    <Section title="Access patterns cheat sheet">
      <Code lang="sql" title="Reading lake files from SQL and from Spark">
        {`-- SQL side: virtual/external table access (read without loading)
-- The lake files appear as a table-like object; pushdown applies
-- where supported. Pattern (names vary by release):
SELECT * FROM "HDL_FILES_SCHEMA"."orders_2024_parquet"
WHERE order_year = 2024; -- partition pruning matters

-- Spark side: the SAME files, read natively (open format contract)
-- spark.read.format("delta").load("abfss://.../orders/year=2024/")

-- dsp CLI side: manage/inspect lake-file integrations and
-- monitor the tiering jobs that age partitions out of the hot tier.

-- RULE: partition by date so tiering is mechanical —
-- whole partitions move; nothing is exported; files stay open.`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner">
      "HDL Files is <G>HANA Cloud</G> on object storage — Parquet/Delta partitions that SQL can still reach and Spark reads
      natively. Partition by date, tier by access pattern, and consumers keep seeing one logical table while storage
      bills at two prices."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What are HANA Data Lake Files, in plain English?',
    a: [
      '<b>Definition:</b> the cloud object-storage layer of HANA Cloud — Parquet/Delta files stored cheaply, still reachable from SQL and readable natively by Spark.',
      '<b>Use it for:</b> cold/archival history, staging areas, and open-format landing zones — not for hot transactional tables.',
      '<b>The constant:</b> the files are the contract — open format, one copy, many readers.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'When do you keep data in hot HANA tables versus moving it to HDL Files?',
    a: [
      '<b>Hot:</b> current period, low-latency queries, joins inside models — anything a dashboard touches daily.',
      '<b>Cold:</b> history queried occasionally or for compliance — object-storage pricing, scan-optimized access.',
      '<b>The mechanism:</b> partition by date so entire partitions age out — tiering is a rule, not a manual migration project.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why does partitioning by date matter so much for hot/cold tiering?',
    a: [
      '<b>Mechanical movement:</b> whole partitions move between tiers — no row-by-row extraction, no export step.',
      '<b>Query routing:</b> a query touching only recent partitions never pays cold-tier latency; partition pruning does the work.',
      '<b>The failure without it:</b> unpartitioned tables force "move everything or move nothing" — which is why five years of history sit in hot memory.',
      '<b>Land it:</b> "Partitioning is not an optimization here; it is the enabling design for tiering at all."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'After archiving two years of orders to HDL Files, the finance dashboard that unions current and historical revenue got noticeably slower. What happened and how do you fix it?',
    a: [
      '<b>Diagnosis:</b> the union now scans object storage for the historical side — expected latency profile, not a bug. The question is whether the query shape still suits it.',
      '<b>Fix 1 — pre-aggregate the cold side:</b> keep a small aggregated (year/month/plant) summary in the hot tier; the dashboard reads aggregates, not raw archived rows.',
      '<b>Fix 2 — pruning discipline:</b> ensure the dashboard filters partitions explicitly so it never scans beyond what it displays.',
      '<b>Fix 3 — renegotiate freshness:</b> if finance needs millisecond answers over 5 years of raw rows, that requirement belongs in the hot tier (or a dedicated semantic layer), not in archive storage.',
      '<b>Why senior:</b> you name the trade-off you created, then fix it with aggregation and pruning — not by undoing the tiering.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How would you design a storage strategy for a 10-year order-history dataset with daily dashboards, quarterly audits, and an ML team?',
    a: [
      '<b>Segment by consumer, not by age alone:</b> daily dashboards = hot (current + recent, pre-aggregated beyond that); quarterly audits = cold archive partitions in HDL Files; ML = foundation/open-format tables that Spark scans natively.',
      '<b>Partition everywhere:</b> date-partitioned from day one so tiering, pruning and compliance retention are all mechanical.',
      '<b>One copy per purpose:</b> the archived partitions are the audit source of truth; the ML copy is a published product, not a second archive.',
      '<b>Why senior:</b> it shows storage strategy is a consumer-routing design — and that "where does it live" is answered per workload, with partitioning as the invariant.'
    ],
    followup: 'Expect "what about GDPR deletion?" — answer with partition-level deletes/retention rules: date partitioning makes right-to-be-forgotten a partition operation, not a table rewrite.'
  }
]

export default {
  format: 'flow',
  id: 'm4l3',
  level: 'Module 4 · Business Data Cloud',
  title: 'HANA Data Lake Files',
  subtitle: 'The deep freezer — object storage in Parquet/Delta that SQL still reaches and Spark reads natively. Partition by date, tier by access, bill at two prices.',
  duration: '20 min',
  prerequisites: ['m4l1', 'm4l2'],
  objectives: [
    'Define HDL Files: HANA Cloud\'s object storage layer in Parquet/Delta — reachable from SQL, native to Spark',
    'Contrast hot (in-memory HANA tables) vs cold (object storage) by latency, format, cost and workload',
    'Explain why partition-by-date is the enabling design for tiering: whole partitions move, pruning routes queries, retention becomes a partition operation',
    'Fix a slowed union dashboard with pre-aggregation, pruning discipline and freshness renegotiation — without undoing the tiering'
  ],
  problem: {
    title: 'The archive that made the dashboard slow — and the fridge that never empties',
    situation: 'ClearSpring\'s HANA Cloud keeps five years of order history in hot in-memory tables "because queries might need it" — paying memory prices for archive data. When the team finally archives two years to [[HANA Data Lake Files]], the finance dashboard that unions current and historical revenue gets noticeably slower, and the business calls it "slow". The two tiers exist — but nobody decided which data opens which door.',
    predict: 'Why does partitioning by date matter so much for tiering?',
    choices: [
      { id: 'mech', label: 'It makes tiering mechanical — whole partitions move, pruning routes queries, nothing is exported', hint: 'Hold that thought. Unpartitioned tables force "move everything or move nothing".' },
      { id: 'fast', label: 'Partitioning is just a query-speed optimisation', hint: 'Hold that thought. It is not an optimisation here — it is the enabling design for tiering at all.' },
      { id: 'cosmetic', label: 'It is a naming convention for files', hint: 'Hold that thought. Partitions decide cost, latency routing and GDPR deletion.' }
    ],
    hint: 'Partition by access pattern first, move second.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which door does this data open?',
    instruction: 'Tap one answer per dataset. Wrong answers explain why.',
    decisions: [
      {
        id: 'current', question: 'Current-period orders feeding daily dashboards and joins in models. Which tier?',
        options: [
          { id: 'hot', label: 'Hot — in-memory HANA Cloud tables', correct: true, why: 'Frequent, low-latency, semantic workloads need milliseconds — the office fridge is exactly for this.' },
          { id: 'cold', label: 'Cold — HDL Files, cheaper', hint: 'Dashboards touching data daily pay object-storage latency and the business calls it slow.' },
          { id: 'both', label: 'Both tiers — write to HDL Files and replicate back', hint: 'One copy per purpose; the current period lives where the latency lives.' }
        ],
        reveal: 'Right — hot for what is queried constantly and needs transactional speed.'
      },
      {
        id: 'audit', question: 'Archived sales documents queried twice a year by audit. Which tier?',
        options: [
          { id: 'cold', label: 'Cold — HDL Files archive partitions', correct: true, why: 'Occasional, bulk, analytical access: object-storage pricing with compliance retained, still reachable from SQL.' },
          { id: 'hot', label: 'Hot — keep it with the live tables, queries might need it', hint: 'Paying memory prices for archive data is the classic mistake — partition by access pattern first.' },
          { id: 'none', label: 'Delete it — audits are rare', hint: 'Compliance-retained history is a legal obligation, not a cache.' }
        ],
        reveal: 'Right — cold for history nobody queries live; the freezer keeps it cheap and reachable.'
      },
      {
        id: 'ml', question: 'An ML team batch-reads two years of orders for feature engineering with Spark. Which tier?',
        options: [
          { id: 'cold', label: 'Cold — Spark reads the HDL Files Parquet/Delta partitions natively', correct: true, why: 'The open-format contract: Spark reads the same files natively, no proprietary extraction, no export step.' },
          { id: 'hot', label: 'Hot — Spark should query HANA tables directly', hint: 'Scanning history on the premium tier grows hot-tier cost against a bulk workload the freezer was built for.' },
          { id: 'copy', label: 'Export the rows to a separate ML store', hint: 'Exports break the one-copy contract — the files are the bridge.' }
        ],
        reveal: 'Right — the files are the contract: open format, one copy, many readers.'
      },
      {
        id: 'staging', question: 'A vendor CSV is staged once for a migration, then never needed again. Which tier?',
        options: [
          { id: 'staging', label: 'HDL Files staging — then delete after use', correct: true, why: 'Staging is a stop, not a home; copies without expiry become drift (Lesson 4.2).' },
          { id: 'archive', label: 'HDL Files archive partitions — keep forever', hint: 'Keeping used-once staging forever is storage with no consumer.' },
          { id: 'hot', label: 'Hot tables — it is small', hint: 'Size is not the reason; consumers are. A used-once file has no consumer after the migration.' }
        ],
        reveal: 'Right — staging is a stop, not a home; delete after use.'
      }
    ],
    success: 'Partition by access pattern first, move second: hot for daily semantic work, cold for history/audit/ML batch, staging with an expiry.'
  },
  explanation: {
    analogy: {
      title: 'the office fridge versus the deep freezer',
      text: 'HANA Cloud gives you two kinds of cold space, and knowing which to open is a cost-and-latency decision. <b>[[Hot tier]]</b> — the office fridge: everything within reach, instant, expensive per byte; you keep what is queried constantly and needs transactional speed here. <b>[[Cold tier]]</b> — the deep freezer: cloud object storage backed by [[Parquet]]/[[Delta Lake]] files, cheap per byte, built for scans and archives, not for millisecond point reads. HDL Files is the cloud object-storage layer of [[HANA Cloud]]: staging areas for ingestion, archival of history nobody queries live, and the open-format landing zone that [[Spark]] and open readers consume without proprietary extraction.',
      breaksDown: 'Two mistakes. <b>1.</b> Leaving five years of order history in hot in-memory tables "because queries might need it" — paying memory prices for archive data. <b>2.</b> Archiving data that consumers still query live — the query now pays object-storage latency and the business calls it "slow". Partition by access pattern first, move second — and partition by [[Partition]] so that old, cold partitions age out of the hot tier automatically instead of bloating it.'
    },
    why: 'HDL Files is a managed object-storage integration inside HANA Cloud: files (Parquet/Delta) stored cheaply, still reachable from SQL — you can read them with external/virtual table access and pushdown where supported, and Spark reads the same files natively. It is the bridge between "database" and "data lake" that does not require exporting anything. Without date partitioning, tiering forces "move everything or move nothing" — which is why five years of history sits in hot memory.',
    how: 'Partition by [[Partition]] from day one, then tier by access pattern: current period, low-latency queries, joins inside models → [[Hot tier]]; history queried occasionally, compliance, staging, ML batch reads → [[Cold tier]]. [[Partition pruning]] routes each query to the tier it touches, so a dashboard over 2025–2026 never pays cold-tier latency. The files are the contract: SQL side reads them via [[Virtual table access]] (names vary by release); [[Spark]] reads the same Parquet/Delta natively; CLI-side tooling manages and inspects the lake-file integrations and monitors the tiering jobs. When a union dashboard slows after archiving, fix it with pre-aggregation of the cold side, explicit partition filters, and freshness renegotiation — not by undoing the tiering. (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      '[[HANA Data Lake Files]] = HANA Cloud\'s object storage: Parquet/Delta, reachable from SQL, native to Spark.',
      'Partition by date is the enabling design for tiering — whole partitions move, pruning routes queries, nothing is exported.',
      'Hot for current-period dashboards and model joins; cold for history, audit, staging and ML batch reads.',
      'Slow union after archiving? Pre-aggregate the cold side, prune explicitly, renegotiate freshness.'
    ],
    alasqlNote: 'The sandbox simulates tiered access on one synthetic VBAK/VBAP set: HOT = current period, COLD = "archived" partitions, UNION = the view a consumer sees. It is a simulation of the pattern, not a real HDL Files integration — the sample data is all 2026, so the cold tier comes back empty.'
  },
  visuals,
  practice: {
    title: 'Lab: tier VBAK by order date — HOT, COLD, UNION',
    complaint: 'The Practice sandbox is an exercise in simulating hot/cold tiering on ClearSpring\'s synthetic order data.',
    data: 'One table set ([VBAK/VBAP]) standing in for two storage tiers.',
    task: 'Write all three parts: 1) the HOT tier — 2026 orders staying in HANA tables; 2) the COLD tier — "archived" partitions (ERDAT before 2026) with the same query shape; 3) the UNION a consumer sees as one logical table, with the year split.',
    hint: 'The sample data is all 2026, so the COLD tier comes back empty — that is the point of a young dataset. The union (Part 3) is what makes tiering invisible to consumers.',
    answer: 'Filter by ERDAT with SUBSTR for the year split, tag each side \'HOT\'/\'COLD\', and UNION ALL the two aggregations. Run it to confirm.',
    impact: 'Consumers see one table; storage sees two prices. That separation is the whole pattern — and it is why partitioning is the enabling design, not an optimisation.',
    lab
  },
  failureScenario: {
    title: 'The fridge that never empties — and the archive nobody asked for',
    setup: 'ClearSpring keeps five years of order history in hot in-memory HANA Cloud tables "because queries might need it". When a cost review finally forces an archive, two years move to HDL Files in one bulk operation — no partitions, no aggregates, no pruning filters.',
    breakAction: 'The finance dashboard that unions current and historical revenue scans object storage for the whole historical side. It gets noticeably slower, and the business calls it "slow" — while the hot tier still carries archive data nobody queries.',
    consequence: 'Both mistakes land at once: memory prices for archive data, and object-storage latency for a live dashboard. Trust in the archive collapses and the tiering project is rolled back.',
    fix: 'Partition by date first so tiering is mechanical; keep a small pre-aggregated (year/month/plant) summary in the hot tier; give the dashboard explicit partition filters; renegotiate freshness — millisecond answers over five years of raw rows belong in the hot tier or a semantic layer, not in archive storage. Name the trade-off you created, then fix it with aggregation and pruning — not by undoing the tiering.'
  },
  assessment: {
    scenario: 'ClearSpring\'s CDO wants a storage strategy for a 10-year order-history dataset with daily dashboards, quarterly audits and an ML team — and asks why partitioning keeps coming up.',
    questions: [
      {
        id: 'q1', q: 'How do you segment the data?',
        options: [
          { id: 'a', label: 'Segment by consumer, not by age alone: dashboards hot (current + recent, pre-aggregated beyond), audits cold archive partitions, ML foundation/open-format tables Spark scans natively' },
          { id: 'b', label: 'Segment by age: everything older than 2 years goes cold' },
          { id: 'c', label: 'Keep it all hot — latency is more important than cost' }
        ],
        correct: 'a',
        why: '"Where does it live" is answered per workload, with partitioning as the invariant.'
      },
      {
        id: 'q2', q: 'Why is partitioning the invariant?',
        options: [
          { id: 'a', label: 'It makes tiering, pruning and compliance retention mechanical — whole partitions move and GDPR deletion becomes a partition operation' },
          { id: 'b', label: 'It is only a query-speed optimisation' },
          { id: 'c', label: 'It is a file-naming convention' }
        ],
        correct: 'a',
        why: 'Partitioning is not an optimisation here; it is the enabling design for tiering at all.'
      }
    ],
    modelAnswer: '[[HANA Data Lake Files]] is the deep freezer: Parquet/Delta partitions on object storage that SQL still reaches and [[Spark]] reads natively. Partition by date, tier by access pattern — hot for daily semantic work, cold for history/audit/ML batch, staging with an expiry — and consumers keep seeing one logical table while storage bills at two prices. (Platform specifics Unverified against current SAP documentation.)',
    rubric: [
      'I can contrast hot vs cold by latency, format, cost and workload.',
      'I can explain why partition-by-date is the enabling design for tiering.',
      'I can place dashboards, audit and ML data into the right tier.',
      'I can fix a slowed union dashboard without undoing the tiering.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'HDL Files roles, hot/cold decision table, partitioning rationale and the slowed-union fixes — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}