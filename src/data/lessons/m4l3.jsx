/**
 * Module 4, Lesson 3 — HANA Data Lake Files (HDL Files)
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the office fridge versus the deep freezer">
      <p>
        HANA Cloud gives you two kinds of cold space, and knowing which to open is a cost-and-latency decision:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Hot: in-memory HANA Cloud tables.</b> The office fridge — everything within reach,
          instant, expensive per byte. You keep what is queried constantly and needs transactional speed here.
        </li>
        <li>
          <b className="text-good">Cold: HANA Data Lake Files (HDL Files).</b> The deep freezer — cloud object storage
          backed by <Term def="Apache Parquet: an open, columnar file format optimized for analytical scans.">Parquet/Delta</Term>{' '}
          files. Cheap per byte, built for scans and archives, not for millisecond point reads.
        </li>
      </ul>
      <p className="mt-2">
        HDL Files is the <b>cloud object storage layer of HANA Cloud</b>: staging areas for ingestion, archival of
        history nobody queries live, and the open-format landing zone that Spark and open readers can consume without
        proprietary extraction. The skill is <b>partitioning by date</b> so that old, cold partitions age out of the hot
        tier automatically instead of bloating it.
      </p>
      <Callout kind="gotcha" title="The two mistakes">
        <b>1.</b> Leaving five years of order history in hot in-memory tables "because queries might need it" — paying
        memory prices for archive data. <b>2.</b> Archiving data that consumers still query live — the query now pays
        object-storage latency and the business calls it "slow". Partition by access pattern first, move second.
      </Callout>
    </Analogy>

    <Section n={1} title="What HDL Files actually is">
      <p>
        A managed object-storage integration inside HANA Cloud: files (Parquet/Delta) stored cheaply, still <em>reachable
        from SQL</em> — you can read them with external/virtual table access and pushdown where supported, and Spark
        reads the same files natively. It is the bridge between "database" and "data lake" that does not require
        exporting anything.
      </p>
    </Section>

    <Section n={2} title="Hot vs. cold — the decision">
      <CompareTable
        columns={['', 'Hot (HANA Cloud tables)', 'Cold (HDL Files)']}
        rows={[
          ['Storage', 'In-memory / columnar, premium', 'Object storage, cheap per byte'],
          ['Latency', 'Milliseconds, point reads fine', 'Scan-optimized; point reads are the wrong tool'],
          ['Format', 'HANA-managed', 'Open Parquet / Delta — Spark-readable'],
          ['Best for', 'Current period, dashboards, joins in models', 'History, archival, staging, ML batch reads'],
          ['Access pattern', 'Frequent, low-latency, semantic', 'Occasional, bulk, analytical'],
          ['Migration tool', '—', 'Partition-by-date + tiering rules']
        ]}
      />
    </Section>
  </>
)

const visuals = (
  <>
    <Section title="Order history aging from hot to cold, by partition">
      <Mermaid
        chart={`flowchart LR
  subgraph HOT["Hot tier - HANA Cloud tables"]
    P24[Partition 2026<br/>current + recent]
    P25[Partition 2025]
  end
  subgraph COLD["Cold tier - HDL Files (Parquet/Delta)"]
    P23[Partition 2023]
    P22[Partition 2022]
    P19[Partition 2019<br/>archive]
  end
  P25 -->|"age-out rule:<br/>older than 12 months"| P23
  P23 -->|"age-out rule:<br/>older than 3 years"| P22
  SPARK[SAP Databricks / open readers] -->|reads cold directly| COLD
  style HOT fill:#E8F1FF,stroke:#4FA8FF
  style COLD fill:#EAFBF3,stroke:#3DD68C`}
        caption="Partitioning by order date is what makes tiering mechanical: whole partitions move, queries route to the right tier, and nothing is exported — the files stay open-format."
      />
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

    <Callout kind="note" title="Access patterns you will actually use">
      SQL-side: virtual/external table access over the lake files (read what is there without loading it into HANA).
      Spark-side: read the same Parquet/Delta natively. CLI-side: manage and inspect via the platform tooling. The
      constant: <b>the files are the contract</b> — open format, one copy, many readers.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m4l3-lab"
    goal="Simulate hot/cold partitioning of VBAK by order date. Part 1: the HOT tier — current-period orders (2026) that stay in HANA tables. Part 2: the COLD tier — the 'archived' partitions (ERDAT before 2026) as if they were Parquet files in HDL: same columns, same query shape, but note how the result would be a bulk scan. Part 3: the UNION that a consumer sees as one logical table. Write all three; the check rewards the union with the year split."
    starterSql={`-- Part 1: HOT tier (stays in HANA Cloud tables)
SELECT 'HOT' AS tier, SUBSTR(ERDAT, 1, 4) AS year_, COUNT(*) AS orders, SUM(NETWR) AS revenue
FROM   VBAK
WHERE  MANDT = '300' AND ERDAT >= '2026-01-01'
GROUP  BY SUBSTR(ERDAT, 1, 4);

-- Part 2: COLD tier (HDL Files, Parquet partitions)
SELECT 'COLD' AS tier, SUBSTR(ERDAT, 1, 4) AS year_, COUNT(*) AS orders, SUM(NETWR) AS revenue
FROM   VBAK
WHERE  MANDT = '300' AND ERDAT < '2026-01-01'
GROUP  BY SUBSTR(ERDAT, 1, 4);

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
WHERE  order_year = 2024;          -- partition pruning matters

-- Spark side: the SAME files, read natively (open format contract)
--   spark.read.format("delta").load("abfss://.../orders/year=2024/")

-- dsp CLI side: manage/inspect lake-file integrations and
--   monitor the tiering jobs that age partitions out of the hot tier.

-- RULE: partition by date so tiering is mechanical —
--   whole partitions move; nothing is exported; files stay open.`}</Code>
    </Section>

    <Section title="Tiering decision table">
      <CompareTable
        columns={['Data age / access', 'Tier', 'Why']}
        rows={[
          ['Current period, queried live daily', 'Hot — HANA tables', 'Latency + semantic queries need it'],
          ['Recent 12–36 months, queried monthly', 'Warm/cold — HDL Files', 'Scan-optimized, cheap, still reachable from SQL'],
          ['Archival history, queried twice a year', 'HDL Files (archive partitions)', 'Object-storage pricing; compliance retained'],
          ['Staging for a migration, used once', 'HDL Files (staging) — then delete', 'Staging is a stop, not a home']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "HDL Files is HANA Cloud on object storage — Parquet/Delta partitions that SQL can still reach and Spark reads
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
  id: 'm4l3',
  title: 'HANA Data Lake Files',
  subtitle: 'The deep freezer — object storage in Parquet/Delta that SQL still reaches and Spark reads natively. Partition by date, tier by access, bill at two prices.',
  duration: '20 min',
  tags: ['HANA Cloud', 'Storage', 'Tiering'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}