/**
 * Module 4, Lesson 4 — Medallion Architecture: Bronze → Silver → Gold
 * Interactive layer classifier + three-stage AlaSQL lab.
 */
import { useState } from 'react'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Check, X, RotateCcw } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

/* ---------------- Layer classifier lab ---------------- */
const ITEMS = [
  { id: 'raw', label: 'Replication Flow raw ingest of VBAK/VBAP (as-is copies)', layer: 'Bronze', why: 'Faithful, immutable copies of the source — schema-on-arrival, no cleansing yet' },
  { id: 'streamed', label: 'Delta-streamed raw events parked in Delta tables', layer: 'Bronze', why: 'Raw landing zone — everything enters here first, in its original shape' },
  { id: 'cleanse', label: 'Transformation Flow that dedupes, types and filters bad rows', layer: 'Silver', why: 'Cleansed + conformed: validated, deduplicated, business-typed' },
  { id: 'joined', label: 'Cleansed order-item table joined with customer master', layer: 'Silver', why: 'Conformed integration — consistent keys and meanings across sources' },
  { id: 'model', label: 'Analytic Model: facts, dimensions, restricted measures', layer: 'Gold', why: 'Business-ready aggregates and semantics for consumption' },
  { id: 'product', label: 'Published Data Product for SAC and partners', layer: 'Gold', why: 'The curated, published face of the data — what consumers actually touch' }
]

function LayerLab() {
  const [assign, setAssign] = useState({})
  const [checked, setChecked] = useState(false)
  const score = ITEMS.filter(i => assign[i.id] === i.layer).length
  const set = (id, layer) => { setAssign(a => ({ ...a, [id]: layer })); setChecked(false) }
  const reset = () => { setAssign({}); setChecked(false) }
  return (
    <div className="card p-4">
      <p className="mb-3 text-sm text-slate-400">
        Classify each Datasphere/BDC object into its medallion layer. Ask: does it <b>land raw</b> (Bronze), get{' '}
        <b>cleansed and conformed</b> (Silver), or become <b>business-ready and published</b> (Gold)?
      </p>
      <div className="space-y-2">
        {ITEMS.map(item => {
          const picked = assign[item.id]
          const ok = checked && picked === item.layer
          const bad = checked && picked && picked !== item.layer
          return (
            <div key={item.id} className={`rounded-lg border px-3 py-2 text-sm ${bad ? 'border-bad/50 bg-bad/5' : ok ? 'border-good/50 bg-good/5' : 'border-edge'}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex-1 text-[13px] text-slate-200">{item.label}</span>
                {['Bronze', 'Silver', 'Gold'].map(l => (
                  <button
                    key={l}
                    onClick={() => set(item.id, l)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${picked === l ? (l === 'Bronze' ? 'bg-amber-700/40 text-amber-200' : l === 'Silver' ? 'bg-slate-500/40 text-slate-100' : 'bg-yellow-500/30 text-yellow-200') : 'bg-edge text-slate-400 hover:text-white'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {checked && (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-400">
                  {ok ? <Check size={13} className="mt-0.5 shrink-0 text-good" /> : bad ? <X size={13} className="mt-0.5 shrink-0 text-bad" /> : null}
                  <span><b className="text-slate-300">{item.layer}:</b> {item.why}</span>
                </p>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        {!checked ? (
          <button className="btn-primary !py-1.5 !text-xs" onClick={() => setChecked(true)} disabled={Object.keys(assign).length < ITEMS.length}>
            Check layers
          </button>
        ) : (
          <span className="text-sm font-semibold text-white">{score}/{ITEMS.length} correctly layered</span>
        )}
        <button className="btn-ghost !py-1.5 !text-xs" onClick={reset}><RotateCcw size={12} /> Reset</button>
      </div>
    </div>
  )
}

const concept = (
  <>
    <Analogy title="raw ore, refined metal, jewelry">
      <p>
        The medallion architecture processes data the way a workshop processes metal:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-amber-300">Bronze = raw ore.</b> Everything lands as it arrived: full copies of source
          tables, raw event streams. No cleansing, no opinions — <Term def="The raw landing layer: faithful, immutable copies of source data.">immutable and auditable</Term>. If the source was wrong, Bronze shows that it was wrong.
        </li>
        <li>
          <b className="text-slate-200">Silver = refined metal.</b> Cleansed, deduplicated, typed and conformed: bad rows
          filtered, keys standardized, meanings agreed across sources. This is where data becomes <em>trustworthy</em>.
        </li>
        <li>
          <b className="text-yellow-300">Gold = jewelry.</b> Business-ready aggregates and semantics: analytic models,
          restricted measures, published Data Products. This is what consumers wear — they never handle ore.
        </li>
      </ul>
      <Callout kind="gotcha" title="The rule that keeps it honest">
        <b>Never skip a layer, and never mix layers.</b> The classic violation: a Gold consumer reads Bronze directly
        "because it is faster" — now the cleansing rules live in one dashboard only, and every other consumer reinvents
        them (or ships the raw bug). Layers are a contract: each layer trusts the one below and improves it.
      </Callout>
    </Analogy>

    <Section n={1} title="Why three layers and not one">
      <p>
        Because the three jobs have opposite requirements: Bronze must be <b>cheap and complete</b> (reprocessing is
        allowed — the source of truth is the source), Silver must be <b>correct and conformed</b> (one definition of a
        clean order), Gold must be <b>fast and semantic</b> (consumers get answers, not rows). One layer doing all three
        is either a raw dump nobody trusts or a curated model nobody can rebuild.
      </p>
    </Section>

    <Callout kind="note" title="Mapping to the SAP objects you know">
        Replication Flows and streaming ingest fill Bronze. Data/Transformation Flows, cleansing and conformed joins
        fill Silver. Analytic Models and published Data Products fill Gold. The medallion pattern is not a new tool —
        it is the <b>discipline</b> of what each existing object is allowed to touch.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="The pipeline — ore to jewelry">
      <Mermaid
        chart={`flowchart LR
  SRC[("Sources<br/>S/4, SQL Server, streams")] --> B["BRONZE<br/>raw, immutable<br/>Replication Flow ingest"]
  B --> S["SILVER<br/>cleansed, conformed<br/>Transformation Flows"]
  S --> G["GOLD<br/>business-ready<br/>Analytic Models + Data Products"]
  G --> C1[SAC stories]
  G --> C2[Spark / ML]
  G --> C3[Partners via sharing]
  B -.->|"reprocess when rules change"| S
  style B fill:#78350f,stroke:#f59e0b,color:#fde68a
  style S fill:#334155,stroke:#94a3b8,color:#e2e8f0
  style G fill:#713f12,stroke:#facc15,color:#fef9c3`}
        caption="Each layer trusts the one below and improves it. The dashed edge is the point of Bronze: when Silver rules change, you rebuild Silver from Bronze instead of begging the source."
      />
    </Section>

    <Section title="Interactive: classify the objects">
      <LayerLab />
    </Section>

    <Callout kind="tip" title="Layer tests to ask of any object">
      <b>Bronze test:</b> could you rebuild it by re-reading the source? (If yes, it is Bronze.) <b>Silver test:</b>
      does it add rules — dedupe, type, conform? (If yes, Silver.) <b>Gold test:</b> would a business user consume it
      directly? (If yes, Gold.) An object that fails all three tests is a layer violation in disguise.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m4l4-lab"
    goal="Push VBAK/VBAP through all three medallion stages in one session. BRONZE: select the raw records as-is (including the rejected order — keep it; Bronze does not judge). SILVER: apply cleansing rules — drop rejected/cancelled rows (ABGRU set), dedupe by latest log value, filter to valid materials. GOLD: the business-ready aggregate — revenue by material group, the shape a Data Product would publish. Run each stage, then compare row counts: Bronze > Silver > Gold is the pattern."
    starterSql={`-- BRONZE: raw, as-is, no opinions (keep everything)
SELECT h.VBELN, i.POSNR, i.MATNR, i.NETWR, h.ABGRU
FROM   VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE  h.MANDT = '300';

-- SILVER: cleansing rules — drop rejected rows, keep valid items
SELECT h.VBELN, i.POSNR, i.MATNR, i.NETWR
FROM   VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE  h.MANDT = '300'
  AND  (h.ABGRU IS NULL OR h.ABGRU = '')      -- not rejected
  AND  i.NETWR > 0;                           -- drop cancellations/credits

-- GOLD: business-ready aggregate (the published shape)
SELECT i.MATKL, COUNT(DISTINCT h.VBELN) AS orders, SUM(i.NETWR) AS net_revenue
FROM   VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE  h.MANDT = '300' AND (h.ABGRU IS NULL OR h.ABGRU = '') AND i.NETWR > 0
GROUP  BY i.MATKL
ORDER  BY net_revenue DESC;`}
    hint="Compare the three result row counts: Bronze keeps the rejected order 0012345682 (ABGRU = 01) and the negative credit line; Silver removes them; Gold aggregates what survives. If your Silver count equals Bronze, your rules are not filtering — tighten them."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const stages = (sql.match(/SELECT/gi) || []).length >= 3
      const bronzeRaw = /bronze/i.test(sql)
      const silverRules = /abgru/i.test(sql) && /netwr\s*>\s*0/i.test(sql)
      const goldAgg = /group\s+by/i.test(sql) && /matkl/i.test(sql)
      if (stages && bronzeRaw && silverRules && goldAgg) return { ok: true, message: `${res.rows.length} Gold rows from ${'full'} Bronze input. Bronze kept the rejected order and the credit line; Silver applied rules; Gold aggregated. That funnel — wide, then filtered, then aggregated — IS the medallion pattern.` }
      return { ok: false, message: 'Write three stages: raw select, cleansing rules (ABGRU + positive NETWR), and a GROUP BY aggregate.' }
    }}
    tables={['VBAK', 'VBAP', 'MARA', 'VBAK_LOG']}
  />
)

const cheat = (
  <>
    <Section title="Medallion cheat sheet">
      <Code lang="sql" title="The three layers in one file">
{`-- BRONZE: faithful + immutable. No WHERE clauses of opinion.
INSERT INTO bronze.orders SELECT * FROM source.vbak;   -- as-is

-- SILVER: rules live here. Dedupe, type, conform, filter.
INSERT INTO silver.orders
SELECT ... FROM bronze.orders
WHERE  rejection_flag IS NULL AND amount > 0;          -- the rules

-- GOLD: business semantics. Aggregate, model, publish.
CREATE VIEW gold.revenue_by_material AS
SELECT material_group, SUM(net_amount) AS revenue ...; -- the product

-- VIOLATION to avoid in review:
--   Gold consumer reading Bronze directly "for speed"
--   -> cleansing rules now live in one dashboard only`}
      </Code>
    </Section>

    <Section title="Layer quick-reference">
      <CompareTable
        columns={['', 'Bronze', 'Silver', 'Gold']}
        rows={[
          ['Job', 'Land faithfully', 'Cleanse + conform', 'Serve business questions'],
          ['SAP objects', 'Replication Flows, streaming ingest', 'Data / Transformation Flows', 'Analytic Models, Data Products'],
          ['Trust level', 'None — raw', 'Validated', 'Published'],
          ['Rebuildable?', 'Yes, from source', 'Yes, from Bronze', 'Yes, from Silver'],
          ['Consumers', 'Nobody directly', 'Silver-to-Gold pipelines', 'Humans, SAC, ML, partners']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Bronze lands it raw and immutable, Silver cleanses and conforms it, Gold publishes it as business-ready semantics.
      Consumers touch Gold only — and when rules change, Silver rebuilds from Bronze instead of anyone begging the source."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What are the three medallion layers, and what happens in each?',
    a: [
      '<b>Bronze:</b> raw landing — faithful, immutable copies of source data. No cleansing.',
      '<b>Silver:</b> cleansed and conformed — deduplicated, typed, validated, keys standardized.',
      '<b>Gold:</b> business-ready — aggregates, semantics, published products. Consumers never touch the layers below.',
      '<b>One line:</b> "Raw ore, refined metal, jewelry — each layer trusts the one below and improves it."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why keep the raw Bronze layer if it is "bad" data?',
    a: [
      '<b>Reproducibility:</b> when Silver rules change, you rebuild Silver from Bronze instead of re-extracting from the source (which may be locked, slow, or gone).',
      '<b>Auditability:</b> Bronze proves what the source actually said — including when the source was wrong.',
      '<b>Cost:</b> raw storage is cheap; re-extraction is not. Bronze is insurance priced per gigabyte.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A dashboard team reads Bronze tables directly because "Silver is slow to build". How do you handle it?',
    a: [
      '<b>Name the violation:</b> the cleansing rules now live in one dashboard — every other consumer will reinvent them or ship the raw bug.',
      '<b>Fix the cause, not the symptom:</b> if Silver is slow to build, that is a pipeline problem (incremental processing, right tooling) — not a licence to skip it.',
      '<b>Interim compromise, explicitly:</b> a governed Silver view over Bronze with the minimal rules, so the dashboard reads a contract instead of raw ore.',
      '<b>Why senior:</b> you protect the layer contract while solving the performance complaint — skipping the layer is never the fix.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Design a Bronze/Silver/Gold plan for S/4 sales data that must feed SAC dashboards, a Spark churn model, and an external partner — with nightly freshness.',
    a: [
      '<b>Bronze:</b> Replication Flow ingest of VBAK/VBAP/KNA1 (CDC deltas — Lesson 2.3), immutable, nightly.',
      '<b>Silver:</b> Transformation Flow cleanses (dedupe, reject flags, currency typing), conforms keys across sources; incremental so nightly stays fast.',
      '<b>Gold:</b> analytic model for SAC (restricted measures, DAC applied); published Data Product for the partner and the Spark model — one published definition, three consumers.',
      '<b>Freshness:</b> the whole chain runs inside one Task Chain (Lesson 3.5) with step-level retry; consumers see a complete night or the previous complete night.',
      '<b>Why senior:</b> each consumer is served from the layer that suits it, with one canonical path — not three parallel pipelines.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'When would you deliberately collapse or skip a medallion layer?',
    a: [
      '<b>Genuine case for thin Bronze:</b> a source that is itself immutable and cheap to re-read (an append-only event log with replay) can skip a separate Bronze copy — say why re-readability replaces it.',
      '<b>Genuine case for thin Silver:</b> a tiny, stable reference dataset (a country list) needs no cleansing layer — materializing rules for 40 rows is ceremony.',
      '<b>Never skip Gold:</b> the published semantic boundary is where governance lives; collapsing Gold into Silver re-exposes raw tables to consumers.',
      '<b>Why senior:</b> the pattern serves the workload, not the diagram — but collapsing layers is a documented decision with a stated justification, never a shortcut adopted by default.'
    ],
    followup: 'Expect "who approves the exception?" — the data architecture owner, recorded with the reason; undocumented layer-skips become the next team archaeology.'
  }
]

export default {
  id: 'm4l4',
  title: 'Medallion Architecture: Bronze → Silver → Gold',
  subtitle: 'Raw ore, refined metal, jewelry — the layer discipline behind Replication Flows, cleansing flows and published Data Products. Classifier + 3-stage lab inside.',
  duration: '25 min',
  tags: ['Databricks', 'Architecture', 'Pipeline'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}