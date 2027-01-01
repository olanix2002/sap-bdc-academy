/**
 * Module 1, Lesson 1 — Evolution of SAP Data Warehousing
 * Full template depth: analogy, visuals + click path, interactive lab, cheat sheet, interview prep.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the company archive room">
      <p>
        Imagine a 50-year-old manufacturer. For decades every report was built inside the factory office itself — the
        finance shelf, the sales shelf, the production shelf. Each shelf kept its own photocopies of the same invoices.
        Nobody knew which copy was current, and "group revenue" meant arguing about whose shelf to read.
      </p>
      <p className="mt-2">
        SAP's data warehouse story is that archive room slowly being redesigned: first into one central filing room
        (BW), then into a filing room bolted onto the factory (Native HANA), then into reports generated <em>inside</em>
        the factory office where the work happens (S/4HANA Embedded Analytics), and finally into a
        <strong> data fabric</strong> — a shared floor plan that lets you reach into the factory, the warehouse, AWS and
        Databricks without dragging copies around (Datasphere + BDC).
      </p>
    </Analogy>

    <Section n={1} title="Why it exists — the problem each generation solved">
      <p>
        Every generation of SAP data warehousing exists because of a specific complaint from a specific decade. Learn the
        complaint and the architecture stops feeling arbitrary.
      </p>
      <CompareTable
        columns={['Generation', 'Era', 'The complaint it answered', 'What actually changed']}
        rows={[
          ['SAP BW (Business Warehouse)', '2000s', '"Reporting on live ERP kills the ERP."', 'A separate, optimised warehouse database (initially BIA/DB2/Oracle, later HANA) with star schemas and InfoCubes.'],
          ['BW on HANA', '~2011', '"The ETL and the modelling are two disconnected jobs."', 'Modelling moved into HANA calculation views (CEs); BW became a semantic layer on top of HANA.'],
          ['Native HANA / BW/4HANA', '2015+', '"BW is too heavy to run in the cloud."', 'BW/4HANA: simplified data model, ADSo (Advanced Data Store for Operational DSOs), open operational services, cloud-deployable.'],
          ['S/4HANA Embedded Analytics', '2015+', '"Why move the data at all? The DB is already HANA."', 'CDS views + analytic queries run directly on the S/4HANA database. Reports are pushed down; no warehouse hop for core transactions.'],
          ['SAP Datasphere', '2021+', '"Embedded analytics only sees S/4. Our data is everywhere."', 'A data fabric: virtualise remote sources, replicate what needs speed, model with business semantics, expose to any consumer.'],
          ['SAP Business Data Cloud (BDC)', '2024+', '"Datasphere can\'t do Spark, ML, or huge unstructured volumes."', 'BDC adds the Databricks foundation (Delta tables, object store) plus SAP-owned data products, with Datasphere as the semantics/consumption layer.']
        ]}
        caption="Generations are ADDITIVE, not replacements. BW/4HANA still runs in production. Embedded analytics still runs inside S/4. Datasphere does not delete them."
      />
    </Section>

    <Section n={2} title="How it works under the hood">
      <p>
        Three mechanisms matter, and they still matter in Datasphere even though the product names changed:
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <Term def="A column-optimised, in-memory database that computes aggregations instead of storing pre-summed cubes.">Pushdown</Term> —
          BW pre-aggregated data into InfoCubes because 1990s databases were row stores. HANA changed that: a calculation
          view can aggregate billions of rows in seconds, so pre-aggregation became optional.
        </li>
        <li>
          <Term def="The semantic layer: business names, units, currencies, hierarchies and restrictions that sit on top of physical tables.">Semantics layer</Term> —
          BW's InfoObjects (info objects, characteristics, key figures) became HANA attributes/measures, and in Datasphere
          they are Dimensions, Facts, and semantic types on your tables and views.
        </li>
        <li>
          <Term def="Delta extraction: only pulling rows that changed since the last successful load, instead of a full reload.">Delta & CDC</Term> —
          BW used update rules + Delta DSOs (after-image extraction). Datasphere uses Replication Flows with CDC and the
          Delta mechanisms from your notes: CDC, APE, RDB and ODQ (covered in Module 2).
        </li>
      </ul>
      <Callout kind="note" title="The one-sentence version interviewers want">
        SAP data warehousing moved from <b>storing pre-aggregated copies</b> (BW cubes) to <b>computing semantics at
        runtime on a fast database</b> (HANA / S/4 embedded analytics) to <b>virtually reaching across systems and
        engines</b> (Datasphere + BDC data fabric).
      </Callout>
    </Section>

    <Callout kind="gotcha">
      <b>"Datasphere replaces BW/4HANA" is wrong, and interviewers listen for it.</b> SAP's position is coexistence:
      Datasphere is the strategic target for new data fabric workloads, but BW/4HANA remains supported, embedded analytics
      remains inside S/4HANA, and the <b>BW Bridge</b> / <b>BW model transfer</b> paths exist precisely so existing BW
      models keep working. Saying "everything old is deprecated" is the fastest way to look junior.
    </Callout>

    <Callout kind="deprecation">
      <b>What <em>is</em> genuinely winding down (from your OneNote notes — preserve exactly):</b>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li><b>Data Intelligence (DI)</b> — end of maintenance. Do not build new DI landscapes.</li>
        <li><b>Business Builder</b> — deprecated. It lives in the Datasphere shell for legacy SAC-style business-layer content, but new work goes to <b>Data Builder</b>.</li>
        <li><b>Classic Data Flows</b> — the old ETL object. <b>Replication Flows</b> is the successor for CDC/delta workloads; Data Flows remains for non-SAP and transformation-heavy jobs.</li>
      </ul>
      These are deprecations, not deletions — know the direction, don't overstate the deadline.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section n={null} title="The timeline, as an architecture">
      <Mermaid
        chart={`flowchart LR
  subgraph G1["2000s · BW"]
    A1[ERP / R3] -->|ETL, update rules| A2[(BW Cube<br/>InfoCube / DSO)]
    A2 --> A3[BW Query / BEx]
  end
  subgraph G2["~2011 · BW on HANA"]
    B1[ERP] -->|SLT / ETL| B2[("HANA DB<br/>+ Calc views")]
    B2 --> B3[BW semantics layer]
  end
  subgraph G3["2015+ · Embedded"]
    C1[("S/4HANA<br/>CDS views")] -->|pushdown, no copy| C2[Analytic queries]
  end
  subgraph G4["2021+ · Datasphere + BDC"]
    D1[(Remote sources<br/>virtual)] --> D2[Datasphere<br/>model & govern]
    D3[(S3 / Databricks<br/>Delta tables)] --> D2
    D2 --> D4[SAC · Power BI<br/>Insight apps]
  end
  G1 -.-> G2 -.-> G3 -.-> G4`}
        caption="Each generation kept the previous one's data path alive. Datasphere adds reach, it does not delete the earlier paths."
      />
    </Section>

    <Section title="What is physically copied today vs. virtually read">
      <Mermaid
        chart={`flowchart TD
  S1[("S/4HANA on-prem")] -->|"Cloud Connector (remote table, Replication/Data Flow)"| V{How do I get it into Datasphere?}
  V -->|Remote Table · Virtual| RT1[Read at query time<br/>0 bytes copied]
  V -->|Remote Table · Snapshot| RT2[Point-in-time copy<br/>copied once]
  V -->|Remote Table · Replication| RT3[Copied + kept fresh<br/>CDC / delta]
  V -->|Replication Flow| RF[Copied to<br/>Datasphere tables]
  V -->|Data Flow| DF[Transformed copy<br/>SAP or non-SAP]
  RT1 --> M[Graphical / SQL View<br/>+ semantics + access control]
  RT2 --> M
  RT3 --> M
  RF --> M
  DF --> M
  M --> C[Expose for consumption<br/>SAC · Power BI · Insight apps]`}
        caption="The four ways data enters Datasphere. Only two of them actually copy bytes — and the decision rule is Module 1 Lesson 4."
      />
    </Section>

    <Section title="Click path — where this shows up in the product today">
      <ClickPath
        steps={[
          { app: 'BTP Cockpit', title: 'Open your trial account and note the global account / directory / subaccount trio', detail: 'Everything in Datasphere is scoped to a subaccount. Your expired trial is a subaccount under a global account — knowing this vocabulary is half of Module 1 Lesson 2.', path: 'BTP Cockpit › Account', mock: <DsShell active="Welcome"><p className="text-slate-400">Global Account › Directory › <span className="text-brand">Subaccount</span> (your Datasphere lives here)</p></DsShell> },
          { app: 'Datasphere', title: 'Data Builder → New → Table (or View)', detail: 'This is where the old BW "modelling" work now happens. Business Builder is deprecated for new work; Data Builder is the only place you should build.', path: 'Datasphere › Data Builder', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">+ New</span> → Table · Remote Table · View · Transformation Flow</p></DsShell> },
          { app: 'Data Builder', title: 'Pick a source type — this is the generational decision', detail: 'Remote sources (virtual), replicated tables, or a view over either. The "evolution" is literally a dropdown here.', path: 'Data Builder › New › Remote Table' },
          { app: 'Data Builder', title: 'Expose for Consumption', detail: 'Right-click the view → Expose for Consumption, then pick SAC, Power BI, or an Insight App. This is the modern equivalent of "release the InfoProvider".', path: 'View › ⋯ › Expose for Consumption' }
        ]}
      />
    </Section>

    <Callout kind="tip" title="Memory hook">
      <b>BW copied. HANA computed. Embedded stayed put. Datasphere reached out. BDC added an engine.</b>
      Five generations, five verbs. If you can say that in one breath you have the whole module.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m1l1-lab"
    goal="Prove to yourself that 'pushdown' is real: the same aggregation you would have pre-built in a BW InfoCube is just a GROUP BY on the source tables. Run query 1, then rewrite it to aggregate by material group instead of customer."
    starterSql={`-- BW pre-aggregated this into a cube.
-- HANA / Datasphere just compute it. Try it:
SELECT v.KUNNR,
       k.NAME1,
       COUNT(DISTINCT v.VBELN) AS orders,
       SUM(i.NETWR)            AS item_value
FROM   VBAK v
JOIN   VBAP i ON i.VBELN = v.VBELN
LEFT JOIN KNA1 k ON k.KUNNR = v.KUNNR
WHERE  v.MANDT = '300' AND v.AUART = 'OR'
GROUP BY v.KUNNR, k.NAME1
ORDER BY item_value DESC`}
    hint="Start from the starter query. Replace v.KUNNR / k.NAME1 in both SELECT and GROUP BY with i.MATKL (material group). Notice the row count collapses — that is pre-aggregation intuition."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query that returns rows first.' }
      const hasMatkl = /matkl/i.test(sql)
      const grouped = /group\s+by/i.test(sql)
      const oneCol = res.cols.length <= 3
      if (hasMatkl && grouped && oneCol) return { ok: true, message: `Grouped by material group — ${res.rows.length} rows instead of per-customer. That collapse is exactly what a BW aggregate table used to do for you.` }
      return { ok: false, message: 'Group by i.MATKL (material group) and keep the SELECT list short. You are looking for fewer, larger buckets.' }
    }}
    tables={['VBAK', 'VBAP', 'KNA1', 'MARA']}
  />
)

const cheat = (
  <>
    <Section title="Vocabulary map — old name → new name">
      <CompareTable
        columns={['BW / HANA term', 'Datasphere equivalent', 'Notes']}
        rows={[
          ['InfoCube / DSO', 'Table or View (Data Builder)', 'No cubes; tables + views only.'],
          ['InfoObject / Characteristic', 'Dimension', 'Semantic type + attribute set.'],
          ['Key Figure', 'Fact / Measure', 'Aggregation behaviour defined on the fact.'],
          ['Open Hub / Standard DSO', 'Replicated table + view chain', 'Layering is a naming + governance convention now.'],
          ['Transformation / DTP', 'Data Flow or Replication Flow', 'Replication Flows add CDC/delta.'],
          ['BEx / Analysis Authorization', 'Data Access Control + team-based roles', 'Row-level security, not query-level.'],
          ['Query / InfoProvider', 'Exposed semantic model for SAC / Power BI', '"Expose for Consumption".']
        ]}
      />
    </Section>

    <Section title="Read the lineage like an architect">
      <Code lang="sql" title="SQL — the whole 'warehouse' in one readable query">
{`-- Every generation of SAP warehousing boils down to this shape:
-- source → join → filter → aggregate → expose.
SELECT m.MATKL,
       m.MTART,
       COUNT(DISTINCT i.VBELN) AS orders,
       SUM(i.NETWR)            AS net_value
FROM   VBAP i
JOIN   MARA m  ON m.MATNR = i.MATNR AND m.MANDT = '300'
JOIN   VBAK h  ON h.VBELN = i.VBELN
WHERE  h.LFSTA IN ('B','C')          -- fully/partially delivered
GROUP  BY m.MATKL, m.MTART
ORDER  BY net_value DESC;`}
      </Code>
    </Section>

    <Section title="If you still have an old tenant, check what you actually run">
      <Code lang="sql" title="S/4HANA — embedded analytics reality check">
{`-- In S/4HANA (ABAP SQL / CDS), embedded analytics needs NO warehouse:
SELECT FROM I_ProsalesOrdHblVw
  FIELDS SalesDocument, SoldToParty, NetAmount, Currency
  WHERE LifecycleStatus <> 'X'
  INTO TABLE @DATA(lt_open).

-- The CDS view above IS the semantic layer. No BW, no extract, no delta.`}
      </Code>
    </Section>

    <Callout kind="tip" title="Say this in an interview">
      "I think of the generations as a change of <em>where compute happens</em>: BW moved compute into a warehouse database,
      HANA moved it into the source database, embedded analytics removed the copy entirely, and Datasphere/BDC moved it into
      a federation layer that can also drop into Spark when the workload needs an engine."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between SAP BW and SAP Datasphere?',
    a: [
      '<b>Plain English:</b> BW is a warehouse — it stores an optimised copy of your data. Datasphere is a data fabric — it can read data where it lives and only copy what genuinely needs copying.',
      '<b>SAP specifics:</b> BW stores data in cubes/ADSOs inside a HANA database and serves it through BW queries. Datasphere virtualises remote sources (S/4, HANA Cloud, S3, non-SAP DBs), replicates selectively, and models with Dimensions/Facts and Data Access Controls, exposing to SAC, Power BI and Insight Apps.',
      '<b>Close with:</b> "They coexist — BW/4HANA is still supported, and Datasphere has a BW Bridge and model-transfer path for migrating existing models."'
    ],
    followup: 'They may ask "so should I migrate?" Answer: not automatically — migrate when you need non-SAP sources, Spark/ML workloads, or a single governance layer across systems.'
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why did SAP build embedded analytics into S/4HANA if BW already existed?',
    a: [
      '<b>Plain English:</b> because the database got fast enough that copying data out just to report on it became wasteful.',
      '<b>SAP specifics:</b> S/4HANA runs on HANA, so CDS-based analytic queries can aggregate live transactional data with pushdown — no extract, no delta, no staleness. It also means one security model and one data model for operational and analytical reporting.',
      '<b>Trade-off to name:</b> heavy cross-system analytics still needs Datasphere, because embedded analytics only sees S/4.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A customer says "we already have embedded analytics, why do we need Datasphere?" How do you answer?',
    a: [
      '<b>Lead with scope:</b> embedded analytics answers questions about S/4HANA only. Datasphere answers questions that cross systems.',
      '<b>Give three concrete triggers:</b> (1) they need to combine S/4 with non-SAP (Salesforce, SQL Server, S3 logs); (2) they need Spark/ML or very large volumes → BDC/Databricks; (3) they need one governed semantic layer so "revenue" means the same thing in SAC and Power BI.',
      '<b>Be honest about cost:</b> Datasphere adds a licensing and administration layer. If all reporting is S/4-internal, embedded analytics is the right answer and you should say so.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Your client runs BW/4HANA today and asks whether to move to Datasphere or BDC next quarter. What do you recommend?',
    a: [
      '<b>STAR-ish structure — Situation:</b> existing BW/4HANA investment, stable reporting, no immediate non-SAP need.',
      '<b>Task:</b> decide the strategic target without breaking what works.',
      '<b>Action:</b> keep BW/4HANA for existing cubes; stand up Datasphere alongside for the new cross-system use case; use the BW Bridge / model transfer only where a specific model must move; evaluate BDC only if Spark, data products, or Databricks workloads are on the roadmap.',
      '<b>Result:</b> no big-bang migration, no stranded investment, and the new capability arrives where it is actually needed.',
      '<b>Anti-pattern to call out:</b> "migrating everything to Datasphere because it is the new product" — that is a re-platforming project disguised as a strategy.'
    ],
    followup: 'Expect "what about cost?" — answer with consumption-based pricing and the fact that virtual access avoids replicating data you never query.'
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Which SAP data management products are genuinely being deprecated, and how do you handle a customer who heard "everything old is dead"?',
    a: [
      '<b>Name them precisely (from your notes):</b> Data Intelligence (DI) is at end of maintenance; Business Builder is deprecated in favour of Data Builder; classic Data Flows are superseded by Replication Flows for CDC/delta workloads.',
      '<b>Correct the overstatement:</b> BW/4HANA, embedded analytics and classic Data Flows are still supported and still run in production. Deprecation has a direction and a timeline, not an immediate shutdown date.',
      '<b>Give the customer a rule:</b> "no new builds in the deprecated path; existing builds get a migration plan tied to a real trigger, not to the announcement."',
      '<b>Why this scores:</b> it shows you track SAP direction without selling fear — which is exactly what an architect is hired for.'
    ]
  }
]

export default {
  id: 'm1l1',
  title: 'Evolution of SAP Data Warehousing',
  subtitle: 'Why five generations of SAP data warehousing exist, what each one actually changed, and which parts are genuinely being retired.',
  duration: '25 min',
  tags: ['History', 'Architecture', 'Strategy'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}