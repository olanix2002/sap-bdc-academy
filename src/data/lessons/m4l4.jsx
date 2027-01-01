/**
 * Module 4, Lesson 4 — Medallion Architecture: Bronze → Silver → Gold
 * Converted to the flow format (m2l1 template): same id `m4l4`, so the hash
 * URL, completedLessons.m4l4 and bookmarks stay connected. The interactive
 * layer classifier (LayerLab) and the three-stage SQL sandbox move into
 * "Practice" (both are simulations of the pattern, not real SAP Datasphere);
 * pipeline diagram in "Name it", cheat sheet + interview in Reference.
 */
import { useState } from 'react'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Check, X, RotateCcw } from 'lucide-react'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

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

const glossary = [
  { term: 'Medallion Architecture', def: 'The Bronze → Silver → Gold layer discipline: land raw and immutable, cleanse and conform, then publish business-ready semantics. Not a new tool — the discipline of what each existing object is allowed to touch.' },
  { term: 'Bronze', def: 'The raw landing layer: faithful, immutable copies of source data — full table copies, raw event streams. No cleansing, no opinions; schema-on-arrival, auditable. If the source was wrong, Bronze shows that it was wrong.' },
  { term: 'Silver', def: 'The cleansed and conformed layer: bad rows filtered, keys standardized, meanings agreed across sources — dedupe, typing, validation. Where data becomes trustworthy. One definition of a clean order.' },
  { term: 'Gold', def: 'The business-ready layer: analytic models, restricted measures, published [[Data Product]]s. Fast and semantic — consumers get answers, not rows, and never handle ore.' },
  { term: 'Layer violation', def: 'A Gold consumer reading Bronze directly "because it is faster" — the cleansing rules then live in one dashboard only, and every other consumer reinvents them or ships the raw bug. Layers are a contract: each layer trusts the one below and improves it.' },
  { term: 'Replication Flow', def: 'The object that fills Bronze: faithful as-is ingest of source tables and streams — schema-on-arrival, no cleansing yet.' },
  { term: 'Transformation Flow', def: 'The object that fills Silver: cleansing, dedupe, typing, conforming joins — the rules live here.' },
  { term: 'Analytic Model', def: 'A Gold object: facts, dimensions, restricted measures — business-ready aggregates and semantics for consumption.' },
  { term: 'Data Product', def: 'A Gold object: the curated, published face of the data that consumers actually touch — SAC stories, partners, Spark/ML.' },
  { term: 'Task Chain', def: 'The orchestration that runs the whole Bronze→Silver→Gold chain with step-level retry, so consumers see a complete night or the previous complete night.' }
]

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
  </>
)

const lab = (
  <>
    <LayerLab />
    <div className="pt-3">
      <SqlSandbox
        labId="m4l4-lab"
        goal="Push VBAK/VBAP through all three medallion stages in one session. BRONZE: select the raw records as-is (including the rejected order — keep it; Bronze does not judge). SILVER: apply cleansing rules — drop rejected/cancelled rows (ABGRU set), dedupe by latest log value, filter to valid materials. GOLD: the business-ready aggregate — revenue by material group, the shape a Data Product would publish. Run each stage, then compare row counts: Bronze > Silver > Gold is the pattern."
        starterSql={`-- BRONZE: raw, as-is, no opinions (keep everything)
SELECT h.VBELN, i.POSNR, i.MATNR, i.NETWR, h.ABGRU
FROM VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE h.MANDT = '300';

-- SILVER: cleansing rules — drop rejected rows, keep valid items
SELECT h.VBELN, i.POSNR, i.MATNR, i.NETWR
FROM VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE h.MANDT = '300'
 AND (h.ABGRU IS NULL OR h.ABGRU = '') -- not rejected
 AND i.NETWR > 0; -- drop cancellations/credits

-- GOLD: business-ready aggregate (the published shape)
SELECT i.MATKL, COUNT(DISTINCT h.VBELN) AS orders, SUM(i.NETWR) AS net_revenue
FROM VBAK h JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
WHERE h.MANDT = '300' AND (h.ABGRU IS NULL OR h.ABGRU = '') AND i.NETWR > 0
GROUP BY i.MATKL
ORDER BY net_revenue DESC;`}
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
    </div>
  </>
)

const cheat = (
  <>
    <Section title="Medallion cheat sheet">
      <Code lang="sql" title="The three layers in one file">
        {`-- BRONZE: faithful + immutable. No WHERE clauses of opinion.
INSERT INTO bronze.orders SELECT * FROM source.vbak; -- as-is

-- SILVER: rules live here. Dedupe, type, conform, filter.
INSERT INTO silver.orders
SELECT ... FROM bronze.orders
WHERE rejection_flag IS NULL AND amount > 0; -- the rules

-- GOLD: business semantics. Aggregate, model, publish.
CREATE VIEW gold.revenue_by_material AS
SELECT material_group, SUM(net_amount) AS revenue ...; -- the product

-- VIOLATION to avoid in review:
-- Gold consumer reading Bronze directly "for speed"
-- -> cleansing rules now live in one dashboard only`}
      </Code>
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
  format: 'flow',
  id: 'm4l4',
  level: 'Module 4 · Business Data Cloud',
  title: 'Medallion Architecture: Bronze → Silver → Gold',
  subtitle: 'Raw ore, refined metal, jewelry — the layer discipline behind Replication Flows, cleansing flows and published Data Products. Classifier + 3-stage lab inside.',
  duration: '25 min',
  prerequisites: ['m4l1', 'm4l2', 'm4l3'],
  objectives: [
    'State the three layers: Bronze lands faithful and immutable, Silver cleanses and conforms, Gold publishes business-ready semantics',
    'Classify Datasphere/BDC objects into layers with the three tests: rebuildable from source? adds rules? consumed directly?',
    'Name the layer violation and its cost: a Gold consumer reading Bronze puts cleansing rules in one dashboard only',
    'Design a three-consumer plan (SAC, Spark/ML, partner) served from one canonical path with one Task Chain'
  ],
  problem: {
    title: 'The dashboard that reads raw ore — and the cleansing rules it invented',
    situation: 'ClearSpring\'s dashboard team, impatient with "Silver being slow to build", started reading [[Bronze]] tables directly. It worked — fast, even. But the dashboard invented its own dedupe and rejection handling that nobody else knew about, and last quarter two other teams shipped the raw bug the dashboard had quietly fixed. Three consumers (SAC, a Spark churn model, an external partner) now each reimplement the same rules differently.',
    predict: 'What is the classic medallion violation?',
    choices: [
      { id: 'skip', label: 'A Gold consumer reading Bronze directly — the cleansing rules then live in one dashboard only', hint: 'Hold that thought. Every other consumer reinvents them or ships the raw bug.' },
      { id: 'merge', label: 'Merging Silver and Gold into one layer', hint: 'Hold that thought. Gold is the published semantic boundary where governance lives.' },
      { id: 'thin', label: 'Making Bronze too expensive', hint: 'Hold that thought. Raw storage is cheap; re-extraction is not.' }
    ],
    hint: 'Never skip a layer, and never mix layers — layers are a contract.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: classify the objects',
    instruction: 'Tap one answer per object. Wrong answers explain why. (The full interactive classifier is in Practice.)',
    decisions: [
      {
        id: 'raw', question: 'A Replication Flow that copies VBAK/VBAP as-is, schema-on-arrival. Which layer?',
        options: [
          { id: 'bronze', label: 'Bronze — faithful, immutable, no cleansing yet', correct: true, why: 'Everything enters here first, in its original shape. If the source was wrong, Bronze shows that it was wrong.' },
          { id: 'silver', label: 'Silver — the copy is already usable', hint: 'A copy without rules is ore, not refined metal — dedupe, typing and validation are Silver\'s job.' },
          { id: 'gold', label: 'Gold — consumers can read it', hint: 'Consumers never handle ore; that is exactly the violation this lesson warns about.' }
        ],
        reveal: 'Right — Bronze test: could you rebuild it by re-reading the source? Then it is Bronze.'
      },
      {
        id: 'cleanse', question: 'A Transformation Flow that dedupes, types and filters bad rows. Which layer?',
        options: [
          { id: 'silver', label: 'Silver — rules live here', correct: true, why: 'Cleansed + conformed: validated, deduplicated, business-typed. One definition of a clean order.' },
          { id: 'bronze', label: 'Bronze — it is still just copying', hint: 'Adding rules is exactly what moves an object out of Bronze — the Bronze test is rebuildability from source alone.' },
          { id: 'gold', label: 'Gold — it is ready for consumption', hint: 'Silver-to-Gold pipelines consume it; a business user does not consume cleansing rules directly.' }
        ],
        reveal: 'Right — Silver test: does it add rules? Then Silver.'
      },
      {
        id: 'product', question: 'A published Data Product for SAC stories and an external partner. Which layer?',
        options: [
          { id: 'gold', label: 'Gold — the curated, published face of the data', correct: true, why: 'Business-ready aggregates and semantics — what consumers actually touch.' },
          { id: 'silver', label: 'Silver — it is already cleansed', hint: 'Cleansed is not published; the semantic boundary where governance lives is Gold.' },
          { id: 'bronze', label: 'Bronze — publish the raw feed for flexibility', hint: 'Re-exposing raw tables to consumers re-invents cleansing rules per dashboard.' }
        ],
        reveal: 'Right — Gold test: would a business user consume it directly? Then Gold.'
      }
    ],
    success: 'Land raw, cleanse and conform, publish business-ready — each layer trusts the one below and improves it.'
  },
  explanation: {
    analogy: {
      title: 'raw ore, refined metal, jewelry',
      text: 'The medallion architecture processes data the way a workshop processes metal. <b>[[Bronze]] = raw ore:</b> everything lands as it arrived — full copies of source tables, raw event streams. No cleansing, no opinions — immutable and auditable. If the source was wrong, Bronze shows that it was wrong. <b>[[Silver]] = refined metal:</b> cleansed, deduplicated, typed and conformed — bad rows filtered, keys standardized, meanings agreed across sources. This is where data becomes <em>trustworthy</em>. <b>[[Gold]] = jewelry:</b> business-ready aggregates and semantics — analytic models, restricted measures, published [[Data Product]]s. This is what consumers wear — they never handle ore.',
      breaksDown: '<b>Never skip a layer, and never mix layers.</b> The classic violation: a Gold consumer reads Bronze directly "because it is faster" — now the cleansing rules live in one dashboard only, and every other consumer reinvents them (or ships the raw bug). Layers are a contract: each layer trusts the one below and improves it. An object that fails all three tests (rebuildable from source? adds rules? consumed directly?) is a [[Layer violation]] in disguise.'
    },
    why: 'The three jobs have opposite requirements: Bronze must be cheap and complete (reprocessing is allowed — the source of truth is the source), Silver must be correct and conformed (one definition of a clean order), Gold must be fast and semantic (consumers get answers, not rows). One layer doing all three is either a raw dump nobody trusts or a curated model nobody can rebuild.',
    how: 'Map the objects you already know onto the layers: Replication Flows and streaming ingest fill [[Bronze]]; Data/Transformation Flows, cleansing and conformed joins fill [[Silver]]; Analytic Models and published [[Data Product]]s fill [[Gold]]. The pattern is not a new tool — it is the discipline of what each existing object is allowed to touch. Bronze is insurance: when [[Silver]] rules change, you rebuild Silver from Bronze instead of re-extracting from a source that may be locked, slow or gone. For multi-consumer freshness, run the whole chain inside one [[Task Chain]] with step-level retry — consumers see a complete night or the previous complete night. Collapsing layers is possible (thin Bronze for an append-only replayable log; thin Silver for a 40-row reference list) but is a documented decision with a stated justification — never a shortcut adopted by default, and never skipping Gold. (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      '[[Bronze]] = Replication Flows / streaming ingest, faithful + immutable; [[Silver]] = Transformation Flows, rules live here; [[Gold]] = Analytic Models + Data Products.',
      'Layer tests: rebuildable from source? adds rules? consumed directly by a business user?',
      'The violation: a Gold consumer reading Bronze puts cleansing rules in one dashboard only.',
      'One canonical path per consumer set, orchestrated by one [[Task Chain]].'
    ],
    alasqlNote: 'Both Practice exercises are simulations: the classifier judges object→layer placement by the three tests, and the SQL sandbox pushes synthetic VBAK/VBAP rows through Bronze→Silver→Gold with a rejected order and a credit line to filter. Neither is a real Datasphere tenant.'
  },
  visuals,
  practice: {
    title: 'Work ticket: classify the objects, then push them through the funnel',
    complaint: 'ClearSpring\'s platform team is standardising on medallion layering. First they need to classify every existing object correctly, then prove the funnel works on the order data: wide at Bronze, filtered at Silver, aggregated at Gold.',
    data: 'Six Datasphere/BDC objects to classify, plus a synthetic VBAK/VBAP set containing a rejected order (ABGRU = 01) and a negative credit line.',
    task: '1) Classify each object Bronze/Silver/Gold with the three tests — land raw? adds rules? consumed directly? 2) In the sandbox, write three stages: raw select (keep everything), cleansing rules (drop ABGRU-set rows and non-positive NETWR), and a GROUP BY aggregate. Compare row counts: Bronze > Silver > Gold is the pattern.',
    hint: 'If your Silver count equals Bronze, your rules are not filtering — tighten them. Bronze keeps the rejected order and the credit line; Silver removes them; Gold aggregates what survives.',
    answer: 'Classifier: raw ingest and Delta-streamed events = Bronze; dedupe/type/filter and conformed joins = Silver; analytic model and published product = Gold. Sandbox: three stages — raw select with no opinion filters, cleansing WHERE on ABGRU + NETWR > 0, then GROUP BY material group. Run it to confirm the funnel.',
    impact: 'Every object has one layer with a stated test, cleansing rules live in exactly one place, and the funnel shape (wide → filtered → aggregated) is visible in row counts — the discipline that stops the next dashboard from reading raw ore.',
    lab
  },
  failureScenario: {
    title: 'The raw-ore dashboard — three teams, one bug',
    setup: 'Impatient with Silver build times, ClearSpring\'s dashboard team reads [[Bronze]] tables directly and invents its own dedupe and rejection handling. A Spark churn model and an external partner feed start the same way.',
    breakAction: 'Each consumer implements the same cleansing rules differently — one drops rejected orders, one keeps them "for audit", one silently ships a negative credit line into revenue.',
    consequence: 'Quarter-end reports disagree across teams; two teams ship the raw bug the dashboard had quietly fixed; nobody can say which implementation is canonical. This is a [[Layer violation]]: rules scattered into consumers instead of living in one layer.',
    fix: 'Name the violation, fix the cause (incremental Silver processing, right tooling) — not by skipping the layer. Interim: a governed [[Silver]] view over [[Bronze]] with the minimal rules, so the dashboard reads a contract instead of raw ore. Never skip [[Gold]]; collapsing layers is a documented decision with a stated justification, approved by the data architecture owner.'
  },
  assessment: {
    scenario: 'ClearSpring\'s CDO asks you to design the Bronze/Silver/Gold plan for S/4 sales data feeding SAC dashboards, a Spark churn model and an external partner — with nightly freshness.',
    questions: [
      {
        id: 'q1', q: 'What does each layer hold?',
        options: [
          { id: 'a', label: 'Bronze: Replication Flow ingest (CDC deltas), immutable, nightly · Silver: Transformation Flow cleansing + conformed keys, incremental · Gold: analytic model for SAC + published Data Product for partner and Spark — one published definition, three consumers' },
          { id: 'b', label: 'Bronze: cleansed tables · Silver: raw copies · Gold: the source systems' },
          { id: 'c', label: 'One layer — all consumers read the same table' }
        ],
        correct: 'a',
        why: 'Each consumer is served from the layer that suits it, with one canonical path — not three parallel pipelines.'
      },
      {
        id: 'q2', q: 'How does nightly freshness survive a failed step?',
        options: [
          { id: 'a', label: 'One Task Chain runs the whole chain with step-level retry — consumers see a complete night or the previous complete night' },
          { id: 'b', label: 'Consumers re-run whatever steps failed themselves' },
          { id: 'c', label: 'Freshness is not a medallion concern' }
        ],
        correct: 'a',
        why: 'The orchestration contract is part of the layer design: a complete night or the previous complete night — never a half-loaded one.'
      }
    ],
    modelAnswer: '[[Bronze]] lands faithful and immutable (Replication Flows, CDC deltas); [[Silver]] cleanses and conforms (Transformation Flows, incremental); [[Gold]] publishes business-ready semantics (analytic models, [[Data Product]]s) with one published definition serving SAC, the Spark model and the partner. One canonical path, orchestrated by one [[Task Chain]]; layer collapses are documented decisions, never shortcuts. (Platform specifics Unverified against current SAP documentation.)',
    rubric: [
      'I can name the three layers and what each holds.',
      'I can classify objects with the three tests.',
      'I can identify and fix a layer violation.',
      'I can design a three-consumer plan with one canonical path.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Medallion layer definitions, object mapping, layer tests, the raw-ore violation and the collapse-exception rules — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}