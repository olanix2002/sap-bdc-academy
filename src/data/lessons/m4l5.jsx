/**
 * Module 4, Lesson 5 — SAP Databricks Notebooks
 * Converted to the flow format (m2l1 template): same id `m4l5`, so the hash
 * URL, completedLessons.m4l5 and bookmarks stay connected. The interactive
 * design-review quiz (kept verbatim, no sandbox — deliberately) moves into
 * "Practice"; notebook lifecycle diagram in "Name it"; annotated PySpark/SQL
 * + gotcha quick-fire and interview in Reference.
 */
import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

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

const glossary = [
  { term: 'SAP Databricks', def: 'The Databricks workspace integrated natively with [[BDC]] — Spark, ML and unstructured workloads running against the shared foundation. The kitchen built inside the building: ingredients (BDC [[Data Product]]s) already on the shelf, cooking where they live. Not a replacement for Datasphere modelling; a companion engine reading the same published products.' },
  { term: 'Notebook', def: 'The SAP Databricks work unit: Python/PySpark for ML and unstructured data, SQL for analytical shaping — same cluster, same governance. Notebooks open Delta Data Products directly (typed, governed, versioned) — no CSV step.' },
  { term: 'PySpark', def: 'The Python Spark API notebooks use for feature engineering, ML pipelines and large-scale enrichment — transforms live in code review, not in a spreadsheet.' },
  { term: 'Data Product', def: 'What notebooks read: published Delta tables on the foundation — schema and semantics owned upstream, so a schema change is a product event, not a silent file change.' },
  { term: 'Delta table', def: 'The open table format on the BDC foundation that both sides read natively — the whole notebook loop is Delta-to-Delta: no export, no file hop, no unowned copy.' },
  { term: 'CSV export', def: 'The failure mode this architecture exists to delete: an unowned copy with no schema contract, no governance and no monitor — schema changes upstream break it silently, and every export becomes a de-facto interface nobody documented. If a proposal contains the word "export", the answer is a Data Product read.' },
  { term: 'Curated table', def: 'Where notebook output lands: a Silver/Gold Delta table it earns its layer in, catalog-registered and layer-classified — or published as a new Data Product if consumers need it. Not Bronze (immutable landing), not a personal folder.' },
  { term: 'Medallion Architecture', def: 'The Bronze → Silver → Gold layer discipline (Lesson 4.4): land raw, cleanse and conform, publish business-ready. Notebook output earns its layer — Silver for conformed features, Gold for business aggregates.' },
  { term: 'Unstructured data', def: 'Documents, support tickets, logs — Databricks-native workloads. The pattern: process unstructured data in Databricks, join with the shared Delta facts there, so the join happens once, in one place.' },
  { term: 'Catalog', def: 'The governance surface: catalog-enforced read access to published products, catalog-registered curated tables. Storage-level credentials scoped to catalog-managed paths keep the workspace enriching the platform instead of becoming a shadow IT zone.' },
  { term: 'BDC', def: 'SAP Business Data Cloud — the foundation whose shared Delta tables, identity and governance span both sides, so the "integration step" deletes itself.' }
]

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
  </>
)

const lab = (
  <div className="space-y-5">
    <Quiz />
    <Callout kind="note" title="There is no SQL sandbox here — deliberately">
      This lesson runs on a Spark cluster you do not have (and the app stays offline). The lab is judgement, not syntax:
      the five calls above are the ones that decide whether a Databricks integration is a product or a project that
      slowly dies. The Reference tab carries the annotated code you should be able to read cold.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Annotated PySpark — read a product, transform, write back">
      <Code lang="python" title="The canonical notebook pattern">
        {`# 1. READ the published Delta Data Product — no export, no file hop
orders = spark.read.format("delta").table("bdc_catalog.sales.orders_v3")
# ^ typed, governed, versioned: schema changes are a product event,
# not a silent file change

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
# ...and if consumers need it: publish it as a Data Product,
# not as a table someone discovers by browsing the catalog`}
      </Code>
    </Section>
    <Section title="Annotated SQL — the same loop for analytical shaping">
      <Code lang="sql" title="SQL notebook cell">
        {`-- Read the product, shape it, register the result
CREATE OR REPLACE VIEW curated.gold.revenue_by_customer AS
SELECT o.KUNNR,
       c.NAME1 AS customer_name,
       SUM(o.NETWR) AS net_revenue,
       COUNT(DISTINCT o.VBELN) AS orders
FROM bdc_catalog.sales.orders_v3 o
JOIN bdc_catalog.sales.customers_v2 c ON c.KUNNR = o.KUNNR
GROUP BY o.KUNNR, c.NAME1;

-- The anti-pattern, for contrast — never write this proposal:
-- EXPORT TO 'abfss://.../orders_backup.csv' -- unowned copy
-- -- "the data team will pick it up" -- picked up by nothing`}
      </Code>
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
  format: 'flow',
  id: 'm4l5',
  level: 'Module 4 · Business Data Cloud',
  title: 'SAP Databricks Notebooks',
  subtitle: 'The kitchen inside the building — PySpark/SQL notebooks reading Delta Data Products natively, writing curated tables back, and deleting the CSV export.',
  duration: '30 min',
  prerequisites: ['m4l2', 'm4l4'],
  objectives: [
    'State the notebook lifecycle: read a published Delta Data Product, transform in reviewed code, write back a curated Silver/Gold table or a new product',
    'Explain why the CSV export is the failure mode: an unowned copy with no schema, no governance, no monitor',
    'Place unstructured workloads (documents, tickets, logs) in Databricks with the facts joined once, in one place',
    'Govern the workspace by boundaries: catalog-enforced reads, layer-classified catalog-registered writes, standing "no" to export proposals'
  ],
  problem: {
    title: 'The nightly CSV that nobody owns',
    situation: 'ClearSpring\'s data team started a "simple" integration: a nightly CSV export of the sales tables "so the data team can pick it up". Six months later there are nine exports, no documented schema contract, and last week an upstream column rename silently broke three downstream jobs — the files changed and nobody was monitoring a file. Meanwhile the churn model team parses support-ticket text in a separate world, and the two never join cleanly.',
    predict: 'What is the right response to a proposal containing the word "export"?',
    choices: [
      { id: 'product', label: 'A Data Product read — notebooks open the published Delta table directly', hint: 'Hold that thought. Exports are copies that drift; products are typed, versioned and owned.' },
      { id: 'monitor', label: 'Add a monitor that watches the CSV file', hint: 'Hold that thought. You are monitoring the symptom; the unowned copy is the disease.' },
      { id: 'bigger', label: 'Automate the export with a bigger scheduler', hint: 'Hold that thought. Every export becomes a de-facto interface nobody documented, and deletion policies nobody owns.' }
    ],
    hint: 'If a proposal contains the word "export", the answer is a Data Product read.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: five design-review calls',
    instruction: 'Tap one answer per call. Wrong answers explain why. (The full scored quiz is in Practice.)',
    decisions: [
      {
        id: 'read', question: 'A PySpark job needs the latest sales semantics. What does it read?',
        options: [
          { id: 'product', label: 'The published Delta Data Product directly', correct: true, why: 'Data Products are Delta tables on the foundation — Spark reads them natively; a schema change is a product event.' },
          { id: 'csv', label: 'A nightly CSV export from Datasphere', hint: 'An export is an unowned copy: no schema, no governance, silent breakage.' },
          { id: 'excel', label: 'A manually uploaded Excel snapshot', hint: 'A file someone emails is not an interface — it is an incident with a schedule.' }
        ],
        reveal: 'Right — the kitchen is inside the building; the ingredients are already on the shelf.'
      },
      {
        id: 'write', question: 'Where does a Spark feature pipeline write its curated output?',
        options: [
          { id: 'layer', label: 'Into a curated Silver/Gold Delta table or a new Data Product', correct: true, why: 'Curated output belongs in the layer it earns — catalog-registered, layer-classified, discoverable.' },
          { id: 'bronze', label: 'Back into the Bronze raw tables', hint: 'Bronze is immutable landing; writing curated data there violates the layer contract.' },
          { id: 'personal', label: 'Into a personal notebook folder', hint: 'Unmanaged paths are how shadow pipelines are born.' }
        ],
        reveal: 'Right — output earns its layer; anything consumers need gets published with an owner.'
      },
      {
        id: 'unstructured', question: 'A model team wants support-ticket text joined to sales facts. What is the right pattern?',
        options: [
          { id: 'dbx', label: 'Process unstructured data in Databricks, join with the shared Delta facts there', correct: true, why: 'Unstructured + ML workloads are Databricks-native; the join happens once, in one place.' },
          { id: 'blob', label: 'Load documents into HANA tables as BLOBs', hint: 'Documents in BLOBs is the wrong engine for text analytics — that is the kitchen this lesson is about.' },
          { id: 'csv2', label: 'Export facts to CSV for the document team', hint: 'Two worlds joined by files is exactly the brittle pattern — it drifts within a quarter.' }
        ],
        reveal: 'Right — facts arrive as shared Delta products; the join lives in one reviewed notebook.'
      }
    ],
    success: 'Read the product, transform in reviewed code, write back a curated table — Delta to Delta, no export, no file hop, no unowned copy.'
  },
  explanation: {
    analogy: {
      title: 'the on-site kitchen, not the food truck',
      text: 'Generic Spark platforms visit your data: you export, ship, load, and pray. <b>[[SAP Databricks]]</b> is the kitchen built inside the building: the ingredients (BDC [[Data Product]]s — Delta tables on the [[BDC]] foundation) are already on the shelf, and the cooking ([[PySpark]], SQL, ML) happens where they live. Three moves: <b>Read</b> — notebooks open Delta Data Products directly: typed, governed, versioned, no CSV step. <b>Work</b> — Python/PySpark for ML and unstructured data, SQL for analytical shaping, same cluster, same governance. <b>Write back</b> — curated output lands as [[Delta table]]s (Silver/Gold) or a new Data Product, not a file someone emails.',
      breaksDown: '<b>The CSV export keeps coming back from retirement.</b> "Just drop a nightly CSV so the data team can pick it up" is how every brittle pipeline starts: an unowned copy, no schema contract, silent breakage when upstream changes, and no monitor watching a file. If a proposal contains the word "export", the answer is a Data Product read. Brittle ETL exists because platforms cannot see each other, so humans bridge the gap with files — SAP Databricks removes the gap: the foundation already holds the shared Delta tables, identity and governance already span both sides, so the "integration step" deletes itself.'
    },
    why: 'What SAP Databricks is for: heavy Spark workloads, ML/AI pipelines, unstructured data (documents, tickets, logs) joined to structured facts, and large-scale enrichment — the workloads Datasphere was never meant to run. It is not a replacement for Datasphere modelling; it is the engine room beside it, reading the same published products. What makes it "SAP" rather than generic Databricks is the integration itself: first-class access to BDC data, SAP-tuned runtime and governance, and no export step.',
    how: 'The lifecycle is Delta-to-Delta: a notebook reads a published [[Data Product]] via spark.read (typed, governed, versioned — a schema change is a product event, not a silent file change); transforms run as [[PySpark]] DataFrames or SQL with rules in code review, not spreadsheets; curated output writes back as a [[Curated table]] in the [[Medallion Architecture]] layer it earns (Lesson 4.4) or is published as a new Data Product with an owner. Unstructured data follows the same loop: process it in Databricks, join with the shared Delta facts there, so the join happens once, in one place. Governance is about boundaries — catalog-enforced reads of published products, catalog-registered layer-classified writes, code review for transforms, and a standing "no" to export proposals; storage-level credentials scoped to catalog-managed paths keep the workspace from becoming a shadow IT zone. (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      'Read the product, transform in reviewed code, write back a curated [[Delta table]] — Delta to Delta.',
      'The [[CSV export]] is the failure mode this architecture exists to delete.',
      'Unstructured workloads live in [[SAP Databricks]]; facts arrive as shared Delta products.',
      'Workspace governance = boundaries: what a notebook may read, what it may write, who owns each.'
    ],
    alasqlNote: 'No sandbox here — deliberately. This lesson runs on a Spark cluster you do not have (and the app stays offline); the Practice lab is judgement, not syntax: five design-review calls that decide whether a Databricks integration is a product or a project that slowly dies.'
  },
  visuals,
  practice: {
    title: 'Work ticket: survive a design review',
    complaint: 'ClearSpring\'s platform review is deciding how the churn-model team integrates: facts plus support-ticket text. Three proposals are on the table — a nightly CSV export, BLOB loading into HANA, and a Databricks notebook reading the published product. The team has to make five calls before approving anything.',
    data: 'The five design-review calls as an interactive quiz — no sandbox, deliberately.',
    task: 'Pick one answer per call: what a PySpark job reads, why CSV export is brittle, where curated output goes, what makes SAP Databricks "SAP", and the right unstructured-data pattern. Read the explanation after each pick — the whys are the point.',
    hint: 'Exports are copies that drift; curated output earns its layer; unstructured joins facts in one place.',
    answer: '1) The published Delta Data Product directly. 2) An unowned copy with no schema, no governance, silent breakage. 3) A curated Silver/Gold Delta table or a new Data Product. 4) Native BDC integration, SAP-tuned runtime and governance. 5) Process unstructured in Databricks, join with shared Delta facts there.',
    impact: 'Five right calls is what keeps the integration a product instead of a project that slowly dies — and the annotated PySpark/SQL in Reference is the code you should be able to read cold.',
    lab
  },
  failureScenario: {
    title: 'Nine CSVs and a silent rename',
    setup: 'ClearSpring starts with one "simple" nightly CSV export "so the data team can pick it up". It works — for a while. Then nine exports accumulate, each a de-facto interface nobody documented, each with deletion policies nobody owns.',
    breakAction: 'An upstream column rename changes a published schema. The CSV files change silently — nobody monitors a file — and three downstream jobs break at 2 a.m. with no owner for the file format.',
    consequence: 'The churn model runs on stale exports because nobody knows which of nine files is current; the ticket-text world parses in parallel and the two never join cleanly; the "simple integration" becomes a shadow pipeline nobody can decommission.',
    fix: 'Delete the export step: notebooks read the published [[Data Product]] (typed, versioned, a schema change is a product event), ticket text is ingested into [[SAP Databricks]], and the join happens once in one reviewed notebook. Curated output writes back as a [[Curated table]] it earns its layer in, catalog-registered — with a standing "no" to export proposals in review.'
  },
  assessment: {
    scenario: 'ClearSpring\'s CDO asks you to govern the new Databricks workspace so it enriches the platform instead of becoming a shadow IT zone — and to answer the churn-model team\'s CSV proposal.',
    questions: [
      {
        id: 'q1', q: 'What does workspace governance consist of?',
        options: [
          { id: 'a', label: 'Boundaries: catalog-enforced reads of published products, catalog-registered layer-classified writes with owners, code review for transforms, standing "no" to export proposals' },
          { id: 'b', label: 'Policing individual notebooks after the fact' },
          { id: 'c', label: 'A login page and a budget review' }
        ],
        correct: 'a',
        why: 'Governance here is about what a workspace may read, what it may write, and who owns each — not policing notebooks.'
      },
      {
        id: 'q2', q: 'What stops someone writing to raw storage directly, bypassing the catalog?',
        options: [
          { id: 'a', label: 'Storage-level credentials scoped to catalog-managed paths — if a human can bypass it, the boundary is a convention, and conventions erode' },
          { id: 'b', label: 'Nothing — trust the team' },
          { id: 'c', label: 'A weekly report of write attempts' }
        ],
        correct: 'a',
        why: 'A boundary that a human can bypass is a convention — and conventions erode.'
      }
    ],
    modelAnswer: '[[SAP Databricks]] is the kitchen inside the building: notebooks read published [[Data Product]]s natively (spark.read of Delta tables), transforms live in reviewed code, and curated output writes back as a [[Curated table]] earning its [[Medallion Architecture]] layer or a new product — the [[CSV export]] is the failure mode this architecture exists to delete. Governance is boundaries: catalog-enforced reads, catalog-registered writes, owners on everything published. (Platform specifics Unverified against current SAP documentation.)',
    rubric: [
      'I can state the read-transform-writeback lifecycle.',
      'I can explain why the CSV export is brittle.',
      'I can place unstructured workloads and their fact joins correctly.',
      'I can govern the workspace by boundaries, not by policing.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Notebook lifecycle, CSV-export critique, unstructured-data pattern and workspace governance boundaries — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}