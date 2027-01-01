/**
 * Module 1, Lesson 4 — Interactive Decision Matrix:
 * Remote Tables vs. Data Flows vs. Replication Flows
 */
import ChoiceMatrix from '../../components/ChoiceMatrix.jsx'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="four ways to handle a stack of mail">
      <p>
        Imagine your head office (Datasphere) needs information that lives in a branch office (S/4HANA, SQL Server).
        There are exactly four sensible ways to deal with it, and SAP's objects map onto them one-to-one:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Read it over the phone when asked</b> — <b>Virtual Remote Table</b>. Nothing is
          copied. Always current. Fine for a quick question; terrible if a hundred people ask the same question a
          thousand times a day.
        </li>
        <li>
          <b className="text-accent">Photocopy it once and file it</b> — <b>Snapshot</b>. A point-in-time copy. Cheap,
          fast to read, and <em>stale by definition</em>.
        </li>
        <li>
          <b>Reshape it into a summary report</b> — <b>Data Flow</b>. An ETL job that joins, filters and aggregates.
          Powerful, but it is a <em>transformation</em> tool, not a sync tool.
        </li>
        <li>
          <b>Keep a courier bringing only the pages that changed</b> — <b>Replication Flow</b>. Initial copy, then
          deltas only, driven by CDC. This is the object SAP wants you to use for keeping data current.
        </li>
      </ul>
      <Callout kind="gotcha" title="The single most expensive mistake in this lesson">
        Building <b>CDC/delta logic inside a classic Data Flow</b> because "it already does everything else". Data Flows
        are transformation-oriented; <b>Replication Flows</b> are the CDC/delta successor. Using the wrong one means you
        end up re-loading whole tables, or hand-rolling delta logic that the platform already does — and then wondering
        why the load window keeps growing.
      </Callout>
    </Analogy>

    <Section n={1} title="Why SAP split the objects instead of building one">
      <p>
        One object that does everything sounds simpler, but it forces every workload to pay for the others. SAP split
        them so each has one job and one failure mode:
      </p>
      <CompareTable
        columns={['Object', 'One job', 'Chosen when']}
        rows={[
          ['Remote Table · Virtual', 'Expose remote data without copying', 'Low volume, must be current, tolerates remote latency'],
          ['Remote Table · Snapshot', 'Freeze a point-in-time copy', 'Audit/reference copies, stable dimension data'],
          ['Remote Table · Replication', 'Keep a local copy fresh', 'You want a stored copy without building a flow'],
          ['Data Flow', 'Transform and reshape', 'Joins across sources, heavy cleaning, non-SAP ingestion'],
          ['Replication Flow', 'Sync with deltas (CDC)', 'Repeated analytics on volume, near-real-time freshness needed']
        ]}
      />
    </Section>

    <Section n={2} title="How it works under the hood — the delta mechanisms">
      <p>
        The reason Replication Flow exists is delta capture. Your notes name four mechanisms, and knowing which one
        applies to which source is what separates a senior answer from a memorised one:
      </p>
      <CompareTable
        columns={['Mechanism', 'What it is', 'Typical source', 'Monitor']}
        rows={[
          ['CDC', 'Change Data Capture — log-based where supported; trigger-based CDC for ABAP CDS views (not all CDC reads DB logs)', 'S/4HANA, HANA', 'DHCDCMON (ABAP source)'],
          ['APE', 'Application/event-based extraction — the source raises events', 'ABAP application layer', 'Extraction monitor / LTRC'],
          ['RDB', 'Relational-database delta capture — capture at the database level', 'Non-SAP / relational sources', 'DHRDBMON (ABAP-source RDB buffer)'],
          ['ODQ', 'Operational Delta Queue — S/4HANA\'s queue on ODQ-based extractor paths', 'S/4HANA extractors', 'ODQMON (that path only)']
        ]}
        caption="Choose per source capability, not per fashion. DHCDCMON and DHRDBMON run on the ABAP source system; DHRDBMON monitors the RDB buffer, not non-SAP sources. ODQMON is not the default check for a Replication Flow. (Unverified)"
      />
      <Callout kind="deprecation" title="Direction of travel (from your OneNote notes — preserve exactly)">
        <b>Data Flows vs. Replication Flows:</b> Replication Flows are the successor for CDC/delta workloads. Data Flows
        remain fully supported for transformation-heavy and non-SAP ingestion — this is a <em>direction</em>, not a
        removal. Do not build new CDC logic in classic Data Flows, and do not tell a customer Data Flows are dead.
      </Callout>
    </Section>

    <Section n={3} title="The decision rule, compressed">
      <ul className="list-disc space-y-1.5 pl-5">
        <li><b>Must it be current?</b> Yes + low volume → <b>Virtual</b>. Yes + volume → <b>Replication Flow (CDC)</b>.</li>
        <li><b>Does it need reshaping?</b> Joins/cleaning across sources → <b>Data Flow</b> (on top of replicated or virtual sources).</li>
        <li><b>Can it be stale?</b> Yes → <b>Snapshot</b> or a scheduled load. Never pay for CDC on data that changes weekly.</li>
        <li><b>Is the source non-SAP?</b> For a SQL Server remote table use DP Agent + SDI; for an on-premise Replication Flow or Data Flow use Cloud Connector. Delta depends on source support.</li>
      </ul>
    </Section>
  </>
)

const visuals = (
  <>
    <Section title="Decision tree — walk it top to bottom">
      <Mermaid
        chart={`flowchart TD
  START([Requirement]) --> Q1{Must the data be current<br/>at query time?}
  Q1 -->|No, weekly is fine| SNAP[Snapshot or scheduled load<br/>cheapest, stale by design]
  Q1 -->|Yes| Q2{Volume & repeat analytics?}
  Q2 -->|Low volume, occasional| VIRT[Virtual Remote Table<br/>zero copy, always current]
  Q2 -->|High volume, repeated| Q3{Source produces<br/>CDC deltas?}
  Q3 -->|Yes - S/4, HANA| RF[Replication Flow + source CDC<br/>flow run first, then DHCDCMON]
  Q3 -->|No - non-SAP DB| RDB[Cloud Connector for on-prem flow;<br/>DP Agent for SQL Server remote table]
  RF --> Q4{Reshape / join<br/>needed?}
  RDB --> Q4
  Q4 -->|Yes| DF[Data Flow on top<br/>transformation only]
  Q4 -->|No| EXP[Model + expose for consumption]
  DF --> EXP
  SNAP --> EXP
  VIRT --> EXP
  style RF fill:#EAFBF3,stroke:#3DD68C
  style DF fill:#FFF6DE,stroke:#F0AB00`}
        caption="Green = the SAP-recommended CDC path. Yellow = transformation, applied on top of a synced source — never as a substitute for CDC."
      />
    </Section>

    <Section title="Where each object lives in the product">
      <Mermaid
        chart={`flowchart LR
  subgraph DS["Data Builder"]
    RT[Remote Table<br/>virtual / snapshot / replication]
    RF2[Replication Flow]
    DF2[Data Flow]
    GV[Graphical / SQL View]
    DAC[Data Access Control]
  end
  SRC[("Source system")] -->|Cloud Connector / DP Agent| RT
  SRC --> RF2
  SRC --> DF2
  RT --> GV
  RF2 --> GV
  DF2 --> GV
  GV --> DAC --> EXPOSE[Expose for consumption<br/>SAC · Power BI]`}
        caption="All four objects feed the same modelling layer. The choice you make here determines freshness, cost and failure modes downstream."
      />
    </Section>

    <Section title="Reveal-and-compare matrix">
      <p className="text-sm text-slate-400">
        The full comparison is in the <b>Hands-On Simulator Lab</b> tab — use the reveal button to test yourself before
        looking, then work the scenario quiz.
      </p>
      <Callout kind="tip" title="How to use this in an interview">
        Do not recite the matrix. State the <b>decision rule</b> (current? volume? reshape? source capability?) and then
        name the object. Interviewers are testing whether you can justify a choice, not whether you memorised a table.
      </Callout>
    </Section>
  </>
)

const scenarios = [
  {
    id: 'e1',
    requirement: 'Finance wants daily-updated general ledger balances from S/4HANA for a SAC story. The data changes several times a day and the story is opened dozens of times.',
    tags: ['S/4HANA', 'Volume', 'CDC'],
    options: [
      { id: 'virt', label: 'Virtual Remote Table', why: 'Every story open would hit S/4 over the tunnel. Doable at low volume, but dozens of opens against a transactional system is exactly what replication exists to prevent.' },
      { id: 'rf', label: 'Replication Flow with CDC', why: 'High volume, repeated analytics, and the source produces CDC deltas — so replicate once and keep it fresh with deltas rather than re-reading the source.' },
      { id: 'snap', label: 'Snapshot Remote Table', why: 'A snapshot can be stale, and "several times a day" rules that out.' },
      { id: 'df', label: 'Classic Data Flow with a full reload each night', why: 'The classic mistake: a full reload every night instead of deltas. It works, but the load window grows until it stops fitting overnight.' }
    ],
    correct: 'rf',
    bestPractice: 'Check the Replication Flow run/monitor first; use DHCDCMON on the ABAP source for CDC capture, and ODQMON only on an ODQ-based extractor path.'
  },
  {
    id: 'e2',
    requirement: 'You must combine on-prem SQL Server customer records with S/4HANA sales orders, clean the addresses, and produce one customer master table.',
    tags: ['Non-SAP', 'Transformation', 'Join'],
    options: [
      { id: 'rf', label: 'Replication Flow only', why: 'Replication Flow syncs; it does not reshape across two different sources and engines. You would still need a transformation step.' },
      { id: 'df', label: 'Data Flow (Cloud Connector for on-prem flows; DP Agent for SQL Server remote table)', why: 'This is genuinely a transformation job across two source types — Data Flow is the right object, with the right middleware per object.' },
      { id: 'virt', label: 'Two virtual remote tables joined in a view', why: 'Technically possible, but you would be re-joining and re-cleaning on every query, with no place to persist the cleansed result.' },
      { id: 'snap', label: 'Snapshots of both, then join', why: 'Snapshots give you copies but no transformation — you still need the Data Flow step.' }
    ],
    correct: 'df',
    bestPractice: 'Match the middleware to the object: DP Agent + SDI for a SQL Server remote table; Cloud Connector for on-premise Replication Flows and Data Flows.'
  },
  {
    id: 'e3',
    requirement: 'A dashboard needs the current list of cost centres from S/4HANA. Roughly 200 rows, opened twice a day, and it must never be stale.',
    tags: ['Low volume', 'Real-time', 'Cost-benefit'],
    options: [
      { id: 'virt', label: 'Virtual Remote Table', why: '200 rows, twice a day, must never be stale — a virtual read is exactly right and costs you nothing to maintain.' },
      { id: 'rf', label: 'Replication Flow with CDC', why: 'Over-engineering. You would build and monitor a delta pipeline to serve 400 reads a day of 200 rows.' },
      { id: 'snap', label: 'Hourly snapshot', why: 'A snapshot can be stale, which contradicts "never stale".' },
      { id: 'df', label: 'Data Flow to a target table', why: 'Adds a schedule and a failure mode for no benefit.' }
    ],
    correct: 'virt',
    bestPractice: 'Cost-benefit is part of architecture. The cheapest sufficient object beats the most capable one.'
  },
  {
    id: 'e4',
    requirement: 'An Oracle database must feed Datasphere. It has no CDC capability configured, and the team wants near-real-time freshness.',
    tags: ['Oracle', 'No CDC', 'Constraint'],
    options: [
      { id: 'rf', label: 'Replication Flow with CDC', why: 'You cannot choose your way into CDC. If the source cannot produce deltas, a CDC-based flow has nothing to capture.' },
      { id: 'rdb', label: 'DP Agent + RDB delta capture (DHRDBMON)', why: 'Oracle is a relational source reached via DP Agent/SDI for a remote table, and RDB is a relational delta mechanism; DHRDBMON monitors the RDB delta buffer on the ABAP source system, not Oracle directly.' },
      { id: 'ape', label: 'APE-based extraction', why: 'APE is application/event-based extraction for ABAP-style sources, not an Oracle database path.' },
      { id: 'odq', label: 'ODQ subscription', why: 'ODQ is S/4HANA\'s Operational Delta Queue. Oracle has no ODQ.' }
    ],
    correct: 'rdb',
    bestPractice: 'State the constraint plainly: freshness is bounded by what the source can emit. Then negotiate — enable capture on the source, or accept scheduled loads.'
  },
  {
    id: 'e5',
    requirement: 'An existing customer built CDC-style delta logic inside a classic Data Flow. It works but is fragile and the load window keeps growing. What do you recommend?',
    tags: ['Deprecation', 'Migration', 'Best practice'],
    options: [
      { id: 'keep', label: 'Keep it — it works', why: 'It works today and is fragile tomorrow. Growing load windows are the symptom of re-loading instead of capturing deltas.' },
      { id: 'move', label: 'Migrate the CDC logic to a Replication Flow; keep the Data Flow for the transformation step', why: 'Split the two jobs: Replication Flow owns delta capture/sync, Data Flow keeps doing what it is good at — transforming. That is the direction of travel, without a big-bang rewrite.' },
      { id: 'rewrite', label: 'Rewrite everything in SQL views', why: 'Views are a modelling object, not an ingestion object. This confuses layers.' },
      { id: 'disable', label: 'Disable deltas and do full loads', why: 'That is the opposite direction — it makes the growing load window worse.' }
    ],
    correct: 'move',
    bestPractice: 'Migrate when the object next changes materially, not as a bulk exercise. Data Flows are not deprecated — they are being used for the wrong job here.'
  }
]

const matrix = {
  title: 'Remote Tables vs. Data Flows vs. Replication Flows',
  rowLabel: 'Dimension',
  columns: ['Remote Table · Virtual', 'Remote Table · Snapshot / Replication', 'Data Flow', 'Replication Flow'],
  bestColumn: 3,
  hiddenWhen: (cell) => typeof cell === 'string' && cell.startsWith('⚠'),
  caption: 'Test yourself first, then reveal. The green column is the SAP-recommended path for CDC-driven replication.',
  rows: [
    {
      label: 'Purpose',
      cells: [
        'Read remote data at query time — nothing copied.',
        'Copy locally: snapshot = point-in-time, replication = kept fresh.',
        'Transformation-oriented ETL: join, filter, aggregate, reshape.',
        'Keep a target in sync using deltas (CDC). The CDC successor.'
      ]
    },
    {
      label: 'Copies bytes?',
      cells: ['No', 'Yes', 'Yes', 'Yes — initial load, then deltas only']
    },
    {
      label: 'Middleware',
      cells: [
        'Cloud Connector (ABAP/RFC/OData)',
        'Cloud Connector (S/4) · DP Agent (SQL Server remote tables)',
        'Cloud Connector for on-premise Data Flows',
        'Cloud Connector for on-premise Replication Flows (DP Agent for SQL Server remote tables)'
      ]
    },
    {
      label: 'Delta mechanism',
      cells: [
        'None — current by definition',
        'None (snapshot) · CDC/ODQ (replication)',
        'Full or timestamp-based; not true CDC',
        'CDC · APE · RDB · ODQ — per source capability'
      ]
    },
    {
      label: 'Freshness',
      cells: ['Real-time at query time', 'As fresh as the last run', 'As fresh as the last run', 'Near-real-time via CDC']
    },
    {
      label: 'Cost profile',
      cells: ['Remote system load per query', 'Storage, no repeated extraction', 'Compute per run, grows with volume', 'Storage + small delta loads']
    },
    {
      label: 'Failure mode',
      cells: ['Tunnel down = no data', 'Silent staleness', 'Long load windows', 'Stalled CDC / purged log segments']
    },
    {
      label: 'Status & caveat',
      cells: [
        'Current. Watch performance on large remote tables.',
        'Current. Snapshot is stale by design.',
        '⚠ Using it for CDC is the classic mistake. Still right for transforms and non-SAP ingestion.',
        '⚠ SAP-recommended for CDC. Do not build new CDC logic in classic Data Flows.'
      ]
    }
  ]
}

const lab = (
  <ChoiceMatrix
    labId="m1l4-lab"
    title="Scenario lab — pick the right object for five real enterprise requirements"
    scenarios={scenarios}
    matrix={matrix}
  />
)

const cheat = (
  <>
    <Section title="The decision rule, as a checklist">
      <Code lang="bash" title="Four questions, in order">
{`# 1. MUST IT BE CURRENT?
#    yes + low volume        -> Virtual Remote Table
#    yes + high volume       -> Replication Flow (CDC)
#    no                      -> Snapshot or scheduled load

# 2. DOES IT NEED RESHAPING?
#    cross-source join / cleaning -> Data Flow (on top of a synced source)

# 3. WHICH MIDDLEWARE FOR WHICH OBJECT?
#    On-premise Replication/Data Flows -> Cloud Connector
#    SQL Server / Oracle remote tables -> DP Agent (SDI)
#    HANA Cloud, S3, SAC               -> none, direct

# 4. WHICH DELTA MECHANISM? (source-dependent)
#    S/4HANA / HANA     -> CDC log-based or trigger-based (CDS views)
#                          (DHCDCMON on the ABAP source)
#    ABAP events        -> APE (LTRC)
#    Relational DB      -> RDB (DHRDBMON = RDB buffer on ABAP source)
#    ODQ extractor path -> ODQ (ODQMON; not the default RF check)`}
      </Code>
    </Section>

    <Section title="Object-to-monitor map">
      <CompareTable
        columns={['Symptom', 'Object to suspect', 'Where to look']}
        rows={[
          ['Stale replicated S/4 table', 'Replication Flow / CDC', 'Flow run/monitor → DHCDCMON on ABAP source (ODQMON only on ODQ path)'],
          ['Growing nightly load window', 'Data Flow doing full loads', 'Flow run history + SJOBREPO'],
          ['Connection green but failing', 'Location ID / virtual resource', 'Cloud Connector → Resources'],
          ['RDB buffer not draining', 'RDB delta buffer', 'DHRDBMON on the ABAP source system'],
          ['Users see zero rows', 'Access control, not the flow', 'View → Data Access Control']
        ]}
      />
    </Section>

    <Section title="Say this out loud">
      <Code lang="bash" title="Interview one-liner">
{`"Virtual when it must be current and volume is low. Replication Flow with CDC when
volume is high and the source can emit deltas. Data Flow when the job is genuinely
a transformation — and I do not use it for CDC, because Replication Flow is the
successor for that. Snapshot when staleness is acceptable, which is most of the time."`}
      </Code>
    </Section>

    <Callout kind="deprecation" title="Direction, not deletion">
      Replication Flow is the successor for CDC/delta workloads. Data Flows remain supported for transformation-heavy
      and non-SAP ingestion. Related notes from your OneNote set: <b>Business Builder</b> is deprecated (build in Data
      Builder), and <b>Data Intelligence</b> is at end of maintenance. None of these are same-day removals — say so
      rather than overstating.
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'When would you use a Virtual Remote Table instead of a Replication Flow?',
    a: [
      '<b>Plain English:</b> when the data must be current, the volume is small, and copying it would cost more than reading it.',
      '<b>Specifics:</b> a virtual remote table reads through the tunnel at query time with zero bytes stored — no delta machinery, no schedule, no staleness. A Replication Flow copies and keeps a local table fresh with CDC.',
      '<b>Close with the trade-off:</b> "Virtual puts load on the source system per query, so I reserve it for low-volume lookups and reference data."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is the difference between a Data Flow and a Replication Flow?',
    a: [
      '<b>Data Flow</b> is transformation-oriented ETL: join, filter, aggregate, reshape — across SAP and non-SAP sources.',
      '<b>Replication Flow</b> keeps a target in sync using deltas — CDC for S/4/HANA, RDB capture for relational sources. It is the successor for CDC workloads.',
      '<b>The point to land:</b> "They overlap but they are not interchangeable. Using a Data Flow for CDC is the classic mistake, and the symptom is a load window that keeps growing."'
    ],
    followup: 'If asked whether Data Flows are deprecated: no — direction of travel, not removal.'
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Name the delta mechanisms you have used and how you would tell them apart.',
    a: [
      '<b>CDC</b> — log-based where supported (HANA) and trigger-based for ABAP CDS views; not all CDC reads database logs. DHCDCMON runs on the ABAP source.',
      '<b>APE</b> — application/event-based extraction; the source raises events. ABAP layer. Trace with LTRC.',
      '<b>RDB</b> — relational-database delta capture; DHRDBMON monitors the RDB delta buffer on the ABAP source, not non-SAP databases.',
      '<b>ODQ</b> — S/4HANA\'s Operational Delta Queue on ODQ-based extractor paths; ODQMON is not the default Replication Flow check.',
      '<b>Senior framing:</b> "I pick per source capability, not per preference — and I verify with the matching monitor before I claim a delta problem is solved."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A customer\'s nightly replication load now takes nine hours and is about to fall out of the batch window. What do you do?',
    a: [
      '<b>Situation:</b> a load that used to be short is now long — the classic sign of full reloads instead of deltas.',
      '<b>Diagnose:</b> check whether the flow is doing a full reload each run (Data Flow pattern) versus delta capture, and confirm with SJOBREPO whether the job is even completing.',
      '<b>Action:</b> move delta capture to a Replication Flow with source-supported CDC (log-based or trigger-based for ABAP CDS views; DHCDCMON on the ABAP source), and keep any genuine transformation in a Data Flow on top of the synced table.',
      '<b>Result:</b> delta loads are proportional to change, not to table size, so the window stops growing with data volume.',
      '<b>Anti-pattern:</b> "add more compute" — that buys time once, then the window grows again.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Design the ingestion strategy for a landscape with S/4HANA, on-prem SQL Server, and an Oracle system that cannot enable CDC. Freshness requirements differ per system.',
    a: [
      '<b>S/4HANA:</b> Replication Flow with source-supported CDC (log-based or trigger-based for ABAP CDS views; DHCDCMON on the ABAP source) for high-volume tables via Cloud Connector. Virtual remote tables for small, always-current reference lookups.',
      '<b>SQL Server:</b> DP Agent + SDI for a remote table; RDB delta capture where the engine supports it. DHRDBMON monitors the RDB buffer on the ABAP source, not SQL Server directly. On-premise Replication/Data flows use Cloud Connector.',
      '<b>Oracle without CDC:</b> say the constraint plainly — freshness is bounded by what the source can emit. Offer a scheduled load with an explicit staleness SLA, and separately recommend enabling capture so the constraint can be removed later.',
      '<b>Transformation:</b> any cross-source cleansing lives in a Data Flow on top of the synced tables — never inside the CDC path.',
      '<b>Governance:</b> document the freshness SLA per table, because "near-real-time" means something different to each stakeholder, and an undocumented SLA becomes an incident.',
      '<b>Why senior:</b> it shows you negotiate constraints instead of promising freshness the source cannot deliver.'
    ],
    followup: 'Expect "how do you handle deletes?" — CDC after-image handles them; a timestamp-based load does not, and that is a real correctness argument for CDC.'
  }
]

export default {
  id: 'm1l4',
  title: 'Interactive Decision Matrix: Remote Tables vs. Data Flows vs. Replication Flows',
  subtitle: 'Click-to-reveal comparison across purpose, middleware, delta mechanism and best practice — plus five enterprise scenarios to choose the right object for.',
  duration: '20 min',
  tags: ['Decision', 'Comparison', 'CDC'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}