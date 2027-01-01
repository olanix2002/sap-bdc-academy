/**
 * Module 6, Lesson 5 — Capstone 2: BDC + SAP Databricks Demand Forecasting
 * Data Products -> Delta Sharing -> PySpark ML -> write-back -> SAC Seamless Planning.
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 This capstone connects the two halves of the course: the governed data foundation (Modules 1–5) and the AI/ML engine (Module 4.5–4.6) into one forecasting project. Business question: predict demand and let planners act on it — without anyone emailing a CSV. You design the full loop: SAP Databricks reads published Data Products, builds a PySpark forecast, writes the result back as a governed product, and SAC planning consumes it through Seamless Planning. The lesson also gives you the ROI story — because a blueprint nobody can justify to finance does not get built.
 </Callout>
 <Analogy title="the shared lab, not the courier service">
 <p>
 The old pattern was a courier service: extract data, ship it to the data-science team, they mail a forecast back,
 someone emails a CSV, finance re-imports it into planning. Every handoff loses fidelity and adds a week.
 </p>
 <p className="mt-2">
 The 2026 pattern is a shared lab: the foundation layer publishes <Term def="Data Product: a governed, owned, versioned bundle of curated data (and its semantics) published from the BDC foundation layer.">governed Data Products</Term>,
 the Databricks workspace reads them <b>zero-copy</b> via BDC Connect / Delta Sharing, scientists build the forecast
 next to the data, and the result is written back into the same foundation — so SAC Seamless Planning combines
 actuals and forecast with no file ever leaving the platform.
 </p>
 </Analogy>

 <Section n={1} title="The pipeline in five stations">
 <ol className="list-decimal space-y-1.5 pl-5">
 <li><b>Publish:</b> the BDC Foundation Layer exposes curated Data Products (demand history, sales actuals, product master) with ownership and governance metadata.</li>
 <li><b>Access zero-copy:</b> Databricks reads the products via BDC Connect / <Term def="Delta Sharing: open protocol for sharing Delta tables across platforms without copying — the consumer reads the shared table directly.">Delta Sharing</Term>. No extract, no copy, no drift.</li>
 <li><b>Forecast:</b> a PySpark notebook does feature engineering and trains the demand model where the compute is.</li>
 <li><b>Write back:</b> forecast rows land as a governed Delta table / Data Product extension — same platform, same governance.</li>
 <li><b>Consume:</b> SAC Seamless Planning joins Actuals + Forecast in one model — no CSV export/import loops, no reconciliation meetings.</li>
 </ol>
 </Section>

 <Callout kind="gotcha" title="The zero-copy nuance you must state out loud">
 Zero-copy means <b>no duplicate movement</b> — it does not mean "free" or "unmanaged". Governance, freshness SLAs,
 and ownership stay with the Data Product publisher; the notebook consumes a contract. If the scientist mutates the
 shared table in place, you have recreated a copy problem with extra steps. Write-back goes to a <b>new</b> governed
 artifact, never into the publisher\'s table.
 </Callout>

 <Section n={2} title="Why planning teams care">
 <p>
 The old loop — export actuals to CSV, email, re-import forecasts — produces version chaos ("which file was the
 board number?") and a reconciliation meeting every month. Seamless Planning removes the loop: actuals and forecast
 are rows in the same planning model, versioned by the platform, and the monthly close stops being a data-plumbing
 exercise. The ROI card in the visuals tab is the executive summary of exactly that.
 </p>
 </Section>
 </>
)

const visuals = (
 <>
 <Section title="End-to-end sequence — from foundation layer to planning number">
 <Mermaid
 chart={`sequenceDiagram
 participant FL as BDC Foundation Layer
 participant SH as Delta Sharing / BDC Connect
 participant NB as Databricks notebook (PySpark)
 participant WB as Forecast write-back (governed Delta)
 participant SAC as SAC Seamless Planning
 FL->>SH: publish Data Products (demand history, actuals, master)
 SH->>NB: zero-copy read of shared tables
 NB->>NB: feature engineering + model training
 NB->>WB: write forecast partition (new artifact, not the source table)
 WB->>SAC: forecast visible as governed rows
 SAC->>SAC: Actuals + Forecast combined, versioned, no CSV loop`}
 caption="Five messages, one platform. The write-back arrow is the one teams get wrong: it writes a NEW governed artifact, never the publisher's table."
 />
 </Section>

 <Section title="Executive ROI summary">
 <div className="grid gap-3 sm:grid-cols-3">
 <div className="card p-4 text-center">
 <p className="mono text-2xl font-bold text-good">0</p>
 <p className="mt-1 text-[12px] text-slate-400">CSV exports per planning cycle — the export/import loop is gone</p>
 </div>
 <div className="card p-4 text-center">
 <p className="mono text-2xl font-bold text-brand">1</p>
 <p className="mt-1 text-[12px] text-slate-400">source of truth for actuals AND forecast — version chaos ends</p>
 </div>
 <div className="card p-4 text-center">
 <p className="mono text-2xl font-bold text-accent">days → hours</p>
 <p className="mt-1 text-[12px] text-slate-400">forecast refresh cycle — zero-copy reads + scheduled write-back</p>
 </div>
 </div>
 <CompareTable
 columns={['Old loop step', 'Cost it hid', 'Replaced by']}
 rows={[
 ['Export actuals to CSV', 'Version chaos, manual reconciliation', 'Zero-copy read of governed Data Products'],
 ['Email/upload to DS team', 'Latency, access-control gaps', 'Delta Sharing with publisher-owned governance'],
 ['Re-import forecast into planning tool', 'CSV import scripts, broken mappings', 'Write-back as governed Delta rows in the planning model']
 ]}
 caption="The ROI is not the ML model — it is the removal of the file-handoff loop around it."
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 The annotated PySpark pattern, step by step — read it as the contract between the data platform and the science team.
 </p>
 <Code lang="python" title="Forecast notebook — annotated (BDC Connect read → features → train → write-back)">
{`from databricks import feature_store  # via BDC Connect / Delta Sharing

# 1. ZERO-COPY READ — governed Data Products, no extract job
demand  = spark.read.table("bdc_products.demand.demand_history")
actuals = spark.read.table("bdc_products.sales.sales_actuals")

# 2. FEATURE ENGINEERING — where the science lives, next to the data
from pyspark.sql import functions as F
feat = (demand
  .withColumn("lag_1",  F.lag("qty").over(
      Window.partitionBy("sku", "region").orderBy("week")))
  .withColumn("roll_4w", F.avg("qty").over(
      Window.partitionBy("sku", "region")
            .orderBy("week").rowsBetween(-3, 0)))
  .withColumn("month", F.month("week")))

# 3. TRAIN + PREDICT (simplified; any MLlib/XGBoost model fits)
train, test = feat.randomSplit([0.8, 0.2], seed=42)
model = ...  # train on train, evaluate on test

# 4. WRITE-BACK — a NEW governed artifact, never the source table
pred = model.transform(feat).select("sku", "region", "week", "forecast_qty")
pred.write.mode("overwrite").partitionBy("week") \\
    .saveAsTable("bdc_products.forecasts.weekly_demand")
#    ^ ownership, lineage and freshness SLA attach HERE, at publication

# 5. CONSUME — SAC Seamless Planning reads actuals + this table in one model.
#    No CSV. No import job. No reconciliation meeting.`}
 </Code>
 <Callout kind="tip" title="The three lines that prove governance">
 Line 1 (read from a <b>published product</b>), line 4's write target (a <b>new</b> table with its own owner), and
 line 4's comment (lineage attaches at publication). A notebook that reads and writes the publisher\'s table is not
 zero-copy architecture — it is a copy with a nicer name.
 </Callout>
</>
)

const cheat = (
 <>
 <Section title="Capstone 2 cheat sheet">
 <Code lang="text" title="Components and their one-line roles">
{`BDC Foundation Layer   -- governed storage + Data Product publication
BDC Connect            -- connection between Datasphere products and Databricks
Delta Sharing          -- zero-copy, permissioned read of shared Delta tables
Notebook (PySpark)     -- feature engineering + model training, next to the data
Forecast write-back    -- NEW governed Delta artifact (partitioned, owned, SLA)
SAC Seamless Planning  -- Actuals + Forecast combined in one planning model`}
 </Code>
 </Section>

 <CompareTable
 columns={['Decision point', 'Zero-copy (this blueprint)', 'Replication (when still right)']}
 rows={[
 ['Data movement', 'None — read shared tables in place', 'Physical copy into DS workspace'],
 ['Governance boundary', 'Publisher owns product; consumer reads contract', 'Consumer owns their copy'],
 ['Freshness', 'As fresh as the product', 'As fresh as the copy job'],
 ['Best for', 'Notebooks, ML, governed analytics', 'Air-gapped needs, heavy local re-shaping, legacy tooling']
 ]}
 />
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'What does "zero-copy" mean in the BDC + Databricks pattern, and what does it NOT mean?',
 a: [
 '<b>Means:</b> Databricks reads governed Data Products in place via Delta Sharing / BDC Connect — no extract jobs, no duplicate copies drifting from the source.',
 '<b>Does NOT mean:</b> free, unmanaged, or mutable-in-place. Governance, freshness SLAs and ownership stay with the publisher; consumers read a contract.',
 '<b>Trap to name:</b> a notebook writing back into the publisher\'s table recreates the copy problem with extra steps.'
 ]
 },
 {
 id: 'q2', level: 'Intermediate',
 q: 'Where does the forecast get written, and why not directly into the source table?',
 a: [
 '<b>Where:</b> a new governed Delta artifact (e.g. forecasts.weekly_demand), partitioned, owned, with lineage and SLA attached at publication.',
 '<b>Why not the source:</b> the source is a contract the publisher controls; mutating it breaks every other consumer and blurs ownership.',
 '<b>Result:</b> SAC Seamless Planning combines actuals and forecast from two governed products — one planning model, zero CSVs.'
 ]
 },
 {
 id: 'q3', level: 'Scenario-Based',
 q: 'The DS team says Delta Sharing is too slow for their training runs. Do you agree?',
 a: [
 '<b>Honest answer:</b> zero-copy reads are scan-optimized; for repeated heavy training over the same slice, a local curated copy CAN be faster — and legitimate.',
 '<b>But frame the trade:</b> a local copy trades speed for a freshness/governance boundary; make it a deliberate, owned artifact with a refresh contract, not an ad-hoc extract.',
 '<b>Senior signal:</b> you can argue for replication when it is right — zero-copy is an architectural default, not a religion.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'Planning says the forecast in SAC and the numbers in the DS team\'s notebook disagree. Where do you look?',
 a: [
 '<b>Version boundary:</b> did the notebook retrain after the write-back partition was produced? Stale partition vs. fresh model is the #1 cause.',
 '<b>Grain mismatch:</b> forecast at sku×region×week vs. planning at product-class×month — aggregation happens somewhere; find where.',
 '<b>Write-back completeness:</b> partition overwrite succeeded but a late-arriving actual changed features post-write. Lineage in the governed artifact answers all three in one view.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'Sell this architecture to a CFO who has never heard of BDC. What is the one-sentence value and the one risk you disclose?',
 a: [
 '<b>Value, one sentence:</b> "Forecast and actuals live in one governed platform, so the planning cycle stops being a file-handoff exercise — measured in removed weeks, not saved cents."',
 '<b>Risk, disclosed:</b> it concentrates governance on the Data Product publisher — if publication discipline lapses, zero-copy turns into ungoverned sprawl. The mitigation is the publication contract (owner, SLA, lineage) as a hard gate.',
 '<b>Why senior:</b> executives fund architectures whose risks you name before they find them.'
 ]
 }
]

export default {
 id: 'm6l5',
 title: 'Capstone 2: BDC + SAP Databricks Demand Forecasting',
 subtitle: '2026 blueprint — governed Data Products, zero-copy Delta Sharing access, PySpark forecast, governed write-back, and SAC Seamless Planning without CSV loops. Includes ROI card.',
 duration: '40 min',
 tags: ['Capstone', 'BDC', 'Databricks'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}