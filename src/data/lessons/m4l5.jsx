/**
 * Module 4, Lesson 5 — SAP Databricks Notebooks
 * Python/PySpark + SQL over BDC data, without brittle ETL exports. Code-heavy lesson.
 */
import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

/* ---------------- Quick-check quiz ---------------- */
const QUIZ = [
  {
    q: 'A PySpark job needs the latest sales semantics. What does it read?',
    options: ['A nightly CSV export from Datasphere', 'The published Delta Data Product directly', 'A direct SQL view onto the source system', 'A manually uploaded Excel snapshot'],
    answer: 1,
    why: 'Data Products are Delta tables on the foundation — Spark reads them natively. Exports are copies that drift.'
  },
  {
    q: 'Why is "export to CSV, then read the CSV" the brittle pattern?',
    options: ['CSV files are too large', 'It is a copy with no schema, no governance, and a silent-breakage schedule', 'PySpark cannot read CSV', 'It costs too much memory'],
    answer: 1,
    why: 'An export is an unowned copy: schema changes upstream break it silently, and nobody monitors a file.'
  },
  {
    q: 'Where do you write the curated output of a Spark feature pipeline?',
    options: ['Back into the Bronze raw tables', 'Into a personal notebook folder', 'Into a curated Silver/Gold Delta table or a new Data Product', 'Into the source S/4 system'],
    answer: 2,
    why: 'Curated output belongs in the layer it earns — Silver/Gold Delta tables, published if consumers need it.'
  },
  {
    q: 'What makes SAP Databricks "SAP" rather than generic Databricks?',
    options: ['It runs on Windows', 'Native integration with BDC data products, SAP-tuned runtime and governance', 'It only supports Scala', 'It replaces Datasphere modelling'],
    answer: 1,
    why: 'The integration is the product: first-class access to BDC data, SAP runtime/governance, and no export step.'
  },
  {
    q: 'A model team wants unstructured data (support tickets, documents) joined to sales facts. What is the right pattern?',
    options: ['Load documents into HANA tables as BLOBs', 'Process unstructured data in Databricks, join with the shared Delta facts there', 'Export facts to CSV for the document team', 'Reject the requirement — SAP cannot do unstructured'],
    answer: 1,
    why: 'Unstructured + ML workloads are Databricks-native; the facts arrive as shared Delta products, so the join happens once, in one place.'
  }
]

function Quiz() {
  const [picked, setPicked] = useState({})
  const checked = Object.keys(picked).length === QUIZ.length
  const score = QUIZ.filter((q, i) => picked[i] === q.answer).length
  return (
    <div className="card p-4">
      <p className="mb-3 text-sm text-slate-400">Five calls you would make in a design review. Pick one per question.</p>
      <div className="space-y-4">
        {QUIZ.map((q, i) => (
          <div key={i}>
            <p className="mb-1.5 text-[13px] font-semibold text-white">Q{i + 1}. {q.q}</p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {q.options.map((o, j) => {
                const sel = picked[i] === j
                const reveal = checked
                const right = j === q.answer
                return (
                  <button
                    key={j}
                    onClick={() => setPicked(p => ({ ...p, [i]: j }))}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs ${reveal && right ? 'border-good/60 bg-good/10 text-good' : sel ? 'border-brand/60 bg-brand/10 text-white' : 'border-edge text-slate-300 hover:border-slate-500'}`}
                  >
                    {o} {reveal && right && <Check size={11} className="inline" />} {reveal && sel && !right && <X size={11} className="inline text-bad" />}
                  </button>
                )
              })}
            </div>
            {checked && <p className="mt-1 text-[11px] text-slate-400">{q.why}</p>}
          </div>
        ))}
      </div>
      {checked && (
        <p className="mt-3 text-sm font-semibold text-white">{score}/{QUIZ.length} correct — {score === QUIZ.length ? 'you would survive a design review.' : 're-read the gotchas above, then reset.'}</p>
      )}
    </div>
  )
}

const concept = (
  <>
    <Analogy title="the on-site kitchen, not the food truck">
      <p>
        Generic Spark platforms visit your data: you export, ship, load, and pray. <b className="text-brand">SAP Databricks</b>{' '}
        is the kitchen built inside the building: the ingredients (BDC Data Products — Delta tables on the foundation) are
        already on the shelf, and the cooking (PySpark, SQL, ML) happens where they live.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b>Read:</b> notebooks open Delta Data Products directly — typed, governed, versioned. No CSV step.</li>
        <li><b>Work:</b> Python/PySpark for ML and unstructured data, SQL for analytical shaping — same cluster, same governance.</li>
        <li><b>Write back:</b> curated output lands as Delta tables (Silver/Gold) or a new Data Product — not a file someone emails.</li>
      </ul>
      <Callout kind="gotcha" title="The pattern that keeps coming back from retirement">
        <b>The CSV export.</b> "Just drop a nightly CSV so the data team can pick it up" is how every brittle pipeline
        starts: an unowned copy, no schema contract, silent breakage when upstream changes, and no monitor watching a
        file. If a proposal contains the word "export", the answer is a Data Product read.
      </Callout>
    </Analogy>

    <Section n={1} title="Why this removes brittle ETL">
      <p>
        Brittle ETL exists because platforms cannot see each other, so humans bridge the gap with files. SAP Databricks
        removes the gap: the foundation already holds the shared Delta tables, identity and governance already span both
        sides, so the "integration step" deletes itself. What remains is actual engineering — transforms, features,
        models — instead of plumbing maintenance.
      </p>
    </Section>

    <Callout kind="note" title="What SAP Databricks is for">
      Heavy Spark workloads, ML/AI pipelines, unstructured data (documents, tickets, logs) joined to structured facts,
      and large-scale enrichment — the workloads Datasphere was never meant to run. It is not a replacement for
      Datasphere modelling; it is the engine room beside it, reading the same published products.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="Notebook lifecycle — read, transform, write back">
      <Mermaid
        chart={`flowchart LR
  DP[("Delta Data Product<br/>on BDC foundation")] -->|spark.read| NB["SAP Databricks notebook<br/>PySpark / SQL"]
  NB --> FT[Feature transform<br/>enrich, join, score]
  FT -->|writeDelta| CUR[("Curated Delta table<br/>Silver / Gold")]
  CUR -->|publish| DP2[New Data Product]
  DP2 --> SAC[SAC / partners / next job]
  style DP fill:#EAFBF3,stroke:#3DD68C
  style NB fill:#E8F1FF,stroke:#4FA8FF
  style CUR fill:#FFF6DE,stroke:#F0AB00`}
        caption="The whole loop is Delta-to-Delta. No export, no file hop, no unowned copy — and the curated output can itself be published as a product."
      />
    </Section>

    <Section title="The three moves, annotated">
      <CompareTable
        columns={['Move', 'API', 'Contract it respects']}
        rows={[
          ['Read a Data Product', 'spark.read.format("delta").table(...) / sql("SELECT ...")', 'The published product — schema and semantics owned upstream'],
          ['Transform', 'PySpark DataFrames / SQL in notebook', 'Rules live in code review, not in a spreadsheet'],
          ['Write back curated', 'df.writeDelta / saveAsTable into Silver-Gold', 'Layer discipline (Lesson 4.4) — output earns its layer']
        ]}
      />
    </Section>

    <Callout kind="tip" title="Design-review one-liner">
      "If the data needs Spark, it reads the product and writes a curated table — the export step is not a simplification,
      it is the failure mode."
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Quiz />
    <Callout kind="note" title="There is no SQL sandbox here — deliberately">
      This lesson runs on a Spark cluster you do not have (and the app stays offline). The lab is judgement, not syntax:
      the five calls above are the ones that decide whether a Databricks integration is a product or a project that
      slowly dies. The cheat tab carries the annotated code you should be able to read cold.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Annotated PySpark — read a product, transform, write back">
      <Code lang="python" title="The canonical notebook pattern">
{`# 1. READ the published Delta Data Product — no export, no file hop
orders = spark.read.format("delta").table("bdc_catalog.sales.orders_v3")
#    ^ typed, governed, versioned: schema changes are a product event,
#      not a silent file change

# 2. FEATURE TRANSFORM — rules in code, under review
from pyspark.sql import functions as F
features = (
    orders
    .withColumn("order_year", F.year("ERDAT"))
    .withColumn("is_large", F.col("NETWR") > 50000)
    .groupBy("KUNNR", "order_year")
    .agg(F.sum("NETWR").alias("annual_value"),
         F.countDistinct("VBELN").alias("order_count"))
)

# 3. WRITE BACK curated output — it earns its layer (4.4)
features.write.mode("overwrite").format("delta") \\
    .saveAsTable("curated.silver.customer_value_features")
#    ...and if consumers need it: publish it as a Data Product,
#    not as a table someone discovers by browsing the catalog`}
      </Code>
    </Section>

    <Section title="Annotated SQL — the same loop for analytical shaping">
      <Code lang="sql" title="SQL notebook cell">
{`-- Read the product, shape it, register the result
CREATE OR REPLACE VIEW curated.gold.revenue_by_customer AS
SELECT o.KUNNR,
       c.NAME1                AS customer_name,
       SUM(o.NETWR)           AS net_revenue,
       COUNT(DISTINCT o.VBELN) AS orders
FROM   bdc_catalog.sales.orders_v3 o
JOIN   bdc_catalog.sales.customers_v2 c ON c.KUNNR = o.KUNNR
GROUP  BY o.KUNNR, c.NAME1;

-- The anti-pattern, for contrast — never write this proposal:
--   EXPORT TO 'abfss://.../orders_backup.csv'   -- unowned copy
--   -- "the data team will pick it up"          -- picked up by nothing`}
      </Code>
    </Section>

    <Section title="Gotcha quick-fire">
      <CompareTable
        columns={['Proposal you will hear', 'Response']}
        rows={[
          ['"Just export a CSV nightly"', 'Read the Delta product; an export is an unowned copy'],
          ['"Load the documents into HANA as BLOBs"', 'Unstructured belongs in Databricks; join facts there'],
          ['"The model team can write to Bronze"', 'Curated output earns Silver/Gold — Bronze is immutable landing'],
          ['"We will rebuild the sales semantics in PySpark"', 'Consume the published model; re-deriving semantics is drift (4.2)']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "SAP Databricks is the kitchen inside the building: notebooks read Delta Data Products natively, transforms live in
      reviewed code, and curated output writes back as Delta tables or new products — the CSV export is the failure mode
      this whole architecture exists to delete."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is SAP Databricks, and what is it for?',
    a: [
      '<b>Definition:</b> the Databricks workspace integrated natively with SAP BDC — Spark, ML and unstructured workloads running against the shared foundation.',
      '<b>What it is for:</b> heavy Spark processing, ML/AI pipelines, documents/logs joined to structured facts — workloads Datasphere was never meant to run.',
      '<b>What it is not:</b> not a replacement for Datasphere modelling; a companion engine reading the same published products.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why is "export to CSV, then load in Spark" considered brittle?',
    a: [
      '<b>It is an unowned copy:</b> no schema contract, no governance, no monitor — when upstream changes, the file changes silently.',
      '<b>It accumulates:</b> every export becomes a de-facto interface nobody documented, and deletion policies nobody owns.',
      '<b>The alternative:</b> read the Delta Data Product directly — typed, versioned, and a schema change is a product event, not a silent file change.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Where should a Spark feature pipeline write its output, and why?',
    a: [
      '<b>Answer:</b> a curated Delta table in the layer it earns — Silver for conformed features, Gold for business aggregates — or published as a Data Product if consumers need it.',
      '<b>Why not Bronze:</b> Bronze is immutable raw landing; writing curated data there violates the layer contract (Lesson 4.4).',
      '<b>Why not a personal folder:</b> unmanaged paths are how shadow pipelines are born; catalog-registered tables are discoverable and governed.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A churn model needs customer facts plus support-ticket text. The data team proposes exporting customer tables to CSV weekly and having the ML team parse tickets separately. Design the better approach.',
    a: [
      '<b>Reframe:</b> two unstructured/structured worlds joined by files is exactly the brittle pattern — it will drift within a quarter.',
      '<b>Better:</b> facts arrive in SAP Databricks as the published Delta product; ticket text is ingested into Databricks (its native unstructured workload); the join and feature engineering happen once, in one reviewed notebook.',
      '<b>Output:</b> curated feature table in Silver/Gold, published if the scoring job consumes it — Delta to Delta, no files.',
      '<b>Why senior:</b> you collapse two fragile pipelines into one governed one, and name why the join must live in a single place.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you govern a Databricks workspace so it enriches the platform instead of becoming a shadow IT zone?',
    a: [
      '<b>Input governance:</b> notebooks read only published Data Products — catalog-enforced, not ad-hoc grants to raw storage.',
      '<b>Output governance:</b> curated tables are catalog-registered and layer-classified (Silver/Gold); anything consumers need is published as a product, with an owner.',
      '<b>Process governance:</b> code review for transforms (rules are code, not spreadsheets), and the export/CSV proposal is a reviewable anti-pattern with a standing "no".',
      '<b>Why senior:</b> governance here is about boundaries — what a workspace may read, what it may write, and who owns each — not about policing individual notebooks.'
    ],
    followup: 'Expect "what stops someone from writing to raw storage directly?" — storage-level credentials scoped to catalog-managed paths; if a human can bypass it, the boundary is a convention, and conventions erode.'
  }
]

export default {
  id: 'm4l5',
  title: 'SAP Databricks Notebooks',
  subtitle: 'The kitchen inside the building — PySpark/SQL notebooks reading Delta Data Products natively, writing curated tables back, and deleting the CSV export.',
  duration: '30 min',
  tags: ['Databricks', 'PySpark', 'ML'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}