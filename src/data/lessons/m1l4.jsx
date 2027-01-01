/**
 * Module 1, Lesson 4 — Interactive Decision Matrix:
 * Remote Tables vs. Data Flows vs. Replication Flows
 * Converted to the flow format (m2l1 template): same id `m1l4`, so the hash
 * URL, completedLessons.m1l4 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the ChoiceMatrix lab in "Practice", cheat sheet +
 * interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import ChoiceMatrix from '../../components/ChoiceMatrix.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Remote Table', def: 'A table in [[SAP Datasphere]] that points to data living in another system, configured as [[Virtual]], [[Snapshot]] or [[Replication]] (the table option).' },
  { term: 'Virtual', def: 'A [[Remote Table]] option: read remote data at query time over the tunnel. Nothing copied, always current — but the source pays for every read and the view fails when the link is down.' },
  { term: 'Snapshot', def: 'A [[Remote Table]] option: a point-in-time copy. Stale by design; a reload replaces the copy (see Lesson 2.1).' },
  { term: 'Replication', def: 'A [[Remote Table]] option that keeps a local copy fresh. Distinct from the [[Replication Flow]] object — do not confuse the table setting with the flow.' },
  { term: 'Replication Flow', def: 'The Datasphere object that keeps a target in sync using deltas — [[CDC]] for S/4/HANA, capture for relational sources. The successor for CDC/delta workloads. On-premise Replication Flows use [[Cloud Connector]].' },
  { term: 'Data Flow', def: 'The Datasphere object for transformation-oriented ETL: join, filter, aggregate, reshape across SAP and non-SAP sources. Not for CDC — that is the [[Replication Flow]] job. Still fully supported for transformation-heavy and non-SAP ingestion.' },
  { term: 'CDC', def: 'Change Data Capture — log-based where supported; trigger-based CDC for ABAP CDS views. Not all CDC reads database logs. Monitored with DHCDCMON on the ABAP source. (Unverified against current SAP docs.)' },
  { term: 'APE', def: 'Application/event-based extraction — the source raises events at the ABAP application layer. Trace with LTRC.' },
  { term: 'RDB', def: 'Relational-database delta capture at the database level. DHRDBMON monitors the RDB delta buffer on the ABAP source system — not non-SAP sources.' },
  { term: 'ODQ', def: 'Operational Delta Queue — S/4HANA\'s queue on ODQ-based extractor paths. ODQMON is relevant only on that path, not the default check for a [[Replication Flow]].' },
  { term: 'Cloud Connector', def: 'The outbound TLS tunnel for ABAP/HTTP/RFC traffic. On-premise Replication Flows and Data Flows use it.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — runs [[SDI]] adapters for non-SAP remote tables (SQL Server, Oracle). Not the middleware for on-premise flows.' },
  { term: 'SDI', def: 'Smart Data Integration — the adapter engine family behind the [[DP Agent]].' },
  { term: 'DHCDCMON', def: 'CDC monitor on the ABAP source system: capture state and, for log-based CDC, source log retention. (Unverified against current SAP docs.)' },
  { term: 'DHRDBMON', def: 'RDB delta buffer monitor on the ABAP source system — not a non-SAP source monitor. (Unverified against current SAP docs.)' },
  { term: 'ODQMON', def: 'Operational Delta Queue monitor on S/4HANA for ODQ-based extractor paths only. (Unverified against current SAP docs.)' },
  { term: 'LTRC', def: 'Runtime / delta trace on S/4: confirms which extraction method is actually running versus configured. (Unverified against current SAP docs.)' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where ClearSpring\'s orders and ledger live — an ABAP source for [[CDC]] deltas.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where remote tables, flows, views and access controls live.' }
]

const visuals = (
  <>
    <Section title="Why SAP split the objects instead of building one">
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
    <Section title="The delta mechanisms — chosen per source capability">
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
    </Section>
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
    <Callout kind="deprecation" title="Direction of travel (from your OneNote notes — preserve exactly)">
      <b>Data Flows vs. Replication Flows:</b> Replication Flows are the successor for CDC/delta workloads. Data Flows
      remain fully supported for transformation-heavy and non-SAP ingestion — this is a <em>direction</em>, not a
      removal. Do not build new CDC logic in classic Data Flows, and do not tell a customer Data Flows are dead.
    </Callout>
    <Callout kind="tip" title="How to use this in an interview">
      Do not recite the matrix. State the <b>decision rule</b> (current? volume? reshape? source capability?) and then
      name the object. Interviewers are testing whether you can justify a choice, not whether you memorised a table.
    </Callout>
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
    tags: ['Cross-source', 'Transformation'],
    options: [
      { id: 'rf', label: 'Replication Flow (Cloud Connector) end to end', why: 'A Replication Flow syncs; it does not reshape across two different sources and engines. You would still need a transformation step.' },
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
# yes + low volume -> Virtual Remote Table
# yes + high volume -> Replication Flow (CDC)
# no -> Snapshot or scheduled load

# 2. DOES IT NEED RESHAPING?
# cross-source join / cleaning -> Data Flow (on top of a synced source)

# 3. WHICH MIDDLEWARE FOR WHICH OBJECT?
# On-premise Replication/Data Flows -> Cloud Connector
# SQL Server / Oracle remote tables -> DP Agent (SDI)
# HANA Cloud, S3, SAC -> none, direct

# 4. WHICH DELTA MECHANISM? (source-dependent)
# S/4HANA / HANA -> CDC log-based or trigger-based (CDS views)
# (DHCDCMON on the ABAP source)
# ABAP events -> APE (LTRC)
# Relational DB -> RDB (DHRDBMON = RDB buffer on ABAP source)
# ODQ extractor path -> ODQ (ODQMON; not the default RF check)`}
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
  format: 'flow',
  id: 'm1l4',
  level: 'Module 1 · Foundations & Setup',
  title: 'Decision Matrix: Remote Tables vs. Data Flows vs. Replication Flows',
  subtitle: 'Click-to-reveal comparison across purpose, middleware, delta mechanism and best practice — plus five enterprise scenarios to choose the right object for.',
  duration: '20 min',
  prerequisites: ['m1l3'],
  objectives: [
    'Apply the four-question decision rule: current? volume? reshape? source capability?',
    'Keep the [[Remote Table]] modes distinct from the [[Replication Flow]] and [[Data Flow]] objects',
    'Name the delta mechanism per source and the monitor that verifies it',
    'Avoid the classic mistake: CDC logic inside a classic Data Flow'
  ],
  problem: {
    title: 'Four ways to handle a stack of mail — ClearSpring picks the wrong one',
    situation: 'ClearSpring Water\'s head office ([[SAP Datasphere]]) needs information that lives in branch offices ([[SAP S/4HANA]], a SQL Server mirror). There are exactly four sensible ways to deal with mail, and SAP\'s objects map onto them one-to-one: read it over the phone when asked ([[Virtual]]), photocopy it once ([[Snapshot]]), reshape it into a summary ([[Data Flow]]), or keep a courier bringing only the pages that changed ([[Replication Flow]] with [[CDC]]). Last quarter a contractor built delta logic inside a classic Data Flow "because it already does everything else" — and the nightly load window keeps growing.',
    predict: 'What is the symptom of CDC-style delta logic inside a classic Data Flow?',
    choices: [
      { id: 'slow', label: 'The load window keeps growing as the tables grow', hint: 'Hold that thought. A full reload is proportional to table size; deltas are proportional to change.' },
      { id: 'fresh', label: 'The data goes stale between runs', hint: 'Hold that thought. Staleness is a snapshot symptom — walk the decision rule first.' },
      { id: 'broken', label: 'The connection fails because the tunnel is wrong', hint: 'Hold that thought. Middleware mistakes are Lesson 1.3 — this is an object-choice mistake.' }
    ],
    hint: 'One object that does everything sounds simpler, but it forces every workload to pay for the others.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: pick the right object for three ClearSpring requirements',
    instruction: 'Tap one answer per requirement. Wrong answers explain why.',
    decisions: [
      {
        id: 'gl', question: 'Finance wants daily-updated general ledger balances from S/4HANA for a SAC story — changing several times a day, opened dozens of times. Which object?',
        options: [
          { id: 'virt', label: 'Virtual Remote Table', hint: 'Every story open would hit S/4 over the tunnel — dozens of opens against a transactional system is exactly what replication exists to prevent.' },
          { id: 'rf', label: 'Replication Flow with CDC', correct: true, why: 'High volume, repeated analytics, and the source produces CDC deltas — replicate once and keep it fresh with deltas.' },
          { id: 'snap', label: 'Snapshot Remote Table', hint: 'A snapshot can be stale, and "several times a day" rules that out.' }
        ],
        reveal: 'Right — check the [[Replication Flow]] run first; DHCDCMON on the ABAP source for [[CDC]] capture, ODQMON only on an ODQ path.'
      },
      {
        id: 'cost', question: 'A dashboard needs the current cost-centre list from S/4HANA: ~200 rows, opened twice a day, never stale. Which object?',
        options: [
          { id: 'virt', label: 'Virtual Remote Table', correct: true, why: '200 rows, twice a day, must never be stale — a virtual read is exactly right and costs nothing to maintain.' },
          { id: 'rf', label: 'Replication Flow with CDC', hint: 'Over-engineering: a delta pipeline to serve 400 reads a day of 200 rows.' },
          { id: 'snap', label: 'Hourly snapshot', hint: 'A snapshot can be stale, which contradicts "never stale".' }
        ],
        reveal: 'Right — cost-benefit is part of architecture: the cheapest sufficient object beats the most capable one.'
      },
      {
        id: 'fragile', question: 'A customer built CDC-style delta logic inside a classic Data Flow. It works but is fragile and the load window keeps growing. What do you recommend?',
        options: [
          { id: 'keep', label: 'Keep it — it works', hint: 'It works today and is fragile tomorrow. Growing load windows are the symptom of re-loading instead of capturing deltas.' },
          { id: 'move', label: 'Migrate the CDC logic to a Replication Flow; keep the Data Flow for the transformation step', correct: true, why: 'Split the two jobs: Replication Flow owns delta capture/sync, Data Flow keeps transforming. Direction of travel, without a big-bang rewrite.' },
          { id: 'disable', label: 'Disable deltas and do full loads', hint: 'The opposite direction — it makes the growing load window worse.' }
        ],
        reveal: 'Right — migrate when the object next changes materially. [[Data Flow]] is not deprecated; it is being used for the wrong job here.'
      }
    ],
    success: 'Decision rule applied: current + low volume = virtual; current + volume = replication with CDC; reshape = Data Flow on top; stale-OK = snapshot.'
  },
  explanation: {
    analogy: {
      title: 'four ways to handle a stack of mail',
      text: 'Imagine your head office ([[SAP Datasphere]]) needs information that lives in a branch office ([[SAP S/4HANA]], SQL Server). There are exactly four sensible ways to deal with it, and SAP\'s objects map onto them one-to-one. <b>Read it over the phone when asked</b> — [[Virtual]] [[Remote Table]]: nothing copied, always current, fine for a quick question, terrible if a hundred people ask the same question a thousand times a day. <b>Photocopy it once and file it</b> — [[Snapshot]]: a point-in-time copy, cheap, fast to read, and stale by definition. <b>Reshape it into a summary report</b> — [[Data Flow]]: an ETL job that joins, filters and aggregates — powerful, but a transformation tool, not a sync tool. <b>Keep a courier bringing only the pages that changed</b> — [[Replication Flow]]: initial copy, then deltas only, driven by [[CDC]]. This is the object SAP wants you to use for keeping data current.',
      breaksDown: 'The single most expensive mistake in this lesson: building CDC/delta logic inside a classic Data Flow because "it already does everything else". Data Flows are transformation-oriented; Replication Flows are the CDC/delta successor. Using the wrong one means re-loading whole tables, or hand-rolling delta logic the platform already does — and then wondering why the load window keeps growing.'
    },
    why: 'One object that does everything sounds simpler, but it forces every workload to pay for the others. SAP split them so each has one job and one failure mode: Virtual exposes without copying (fails when the tunnel is down); Snapshot freezes a point in time (fails silently with staleness); Replication Flow syncs with deltas (fails with stalled CDC or purged logs); Data Flow transforms (fails with long load windows when asked to sync).',
    how: 'The reason [[Replication Flow]] exists is delta capture. Four mechanisms, chosen per source capability: [[CDC]] — log-based where supported, trigger-based for ABAP CDS views (not all CDC reads database logs; DHCDCMON on the ABAP source); [[APE]] — application/event-based extraction at the ABAP layer (LTRC); [[RDB]] — relational-database delta capture (DHRDBMON watches the RDB buffer on the ABAP source, not non-SAP sources); [[ODQ]] — S/4HANA\'s Operational Delta Queue on ODQ-based extractor paths (ODQMON only on that path, not the default check). The decision rule, compressed: must it be current? Yes + low volume → [[Virtual]]; yes + volume → [[Replication Flow]] (CDC); no → [[Snapshot]] or a scheduled load. Does it need reshaping? Cross-source joins/cleaning → [[Data Flow]] on top of a synced source. Is the source non-SAP? For a SQL Server remote table use [[DP Agent]] + [[SDI]]; for on-premise Replication Flows and Data Flows use [[Cloud Connector]]. Never pay for CDC on data that changes weekly.',
    sapTerms: [
      'The [[Remote Table]] modes (virtual / snapshot / replication) are ways a table reads or copies — not the same layer as the [[Replication Flow]] and [[Data Flow]] objects.',
      'Middleware per object: [[Cloud Connector]] for on-premise flows; [[DP Agent]] for SQL Server / Oracle remote tables; none for [[SAP S/4HANA]]-in-cloud, S3 or SAC.',
      'Symptom map: growing nightly load window → Data Flow doing full loads; stale replicated table → flow run then DHCDCMON; green-but-failing connection → Location ID / virtual resource.',
      'Direction, not deletion: Replication Flow succeeds classic Data Flows for CDC; Data Flows remain supported for transformation-heavy and non-SAP ingestion.'
    ],
    alasqlNote: 'This lesson\'s Practice lab is a scenario matrix — a simulation of object choices, not a real tenant. Monitor behaviour is marked Unverified against current SAP documentation.'
  },
  visuals,
  practice: {
    title: 'Work ticket: five ClearSpring requirements, one decision rule each',
    complaint: 'ClearSpring\'s data team has five ingestion requests queued — a SAC story over GL balances, a cleaned cross-source customer master, a 200-row cost-centre dashboard, an Oracle feed without CDC, and a fragile hand-rolled delta job. Each needs the right object before anyone builds.',
    data: 'Five enterprise-style requirements plus a reveal-and-compare matrix across purpose, copying, middleware, delta mechanism, freshness, cost, failure mode and status. This lab is a simulation of object choices, not a real tenant.',
    task: 'For each requirement pick the object (virtual / snapshot / replication / Data Flow / Replication Flow), then reveal the comparison matrix and check the green column — the SAP-recommended path for CDC-driven replication.',
    hint: 'Walk the four questions in order: must it be current? volume? does it need reshaping? can the source emit deltas? The cheapest sufficient object wins.',
    answer: 'GL balances (volume + CDC) → Replication Flow. Cross-source customer master → Data Flow with DP Agent for the SQL Server remote table and Cloud Connector for the on-prem flows. 200 cost centres twice a day → Virtual. Oracle without CDC → DP Agent + RDB capture, with the constraint stated plainly. Hand-rolled deltas in a Data Flow → migrate sync to a Replication Flow, keep the transform. The ⚠ caveats mark the two classic mistakes.',
    impact: 'Each wrong object choice has a named failure mode: re-reading the source per query, silent staleness, a load window that grows with table size, or a stalled CDC path. The matrix makes the trade visible before it becomes an incident.',
    lab
  },
  failureScenario: {
    title: 'CDC logic inside a classic Data Flow — the growing load window',
    setup: 'ClearSpring\'s contractor builds delta-style logic inside a classic [[Data Flow]] "because it already does everything else". It works — for a while.',
    breakAction: 'The flow re-loads far more than the changed rows (full or timestamp-based loads, not true [[CDC]]), so compute per run grows with table volume while the load window creeps toward the batch boundary.',
    consequence: 'A nightly job that used to finish in an hour now takes nine hours and is about to fall out of the window. "Add more compute" buys time once; the window grows again. Deletes may also be missed by timestamp-based loads — a real correctness gap [[CDC]] after-image handles.',
    fix: 'Split the two jobs: migrate delta capture/sync to a [[Replication Flow]] with source-supported [[CDC]] (DHCDCMON on the ABAP source verifies capture), and keep the genuine transformation in a [[Data Flow]] on top of the synced table. Migrate when the object next changes materially — Data Flows are not deprecated, they were being used for the wrong job.'
  },
  assessment: {
    scenario: 'ClearSpring\'s Oracle order-history system cannot enable CDC, and the business still wants "near-real-time" sales analytics. A junior colleague proposes a [[Replication Flow]] with CDC anyway.',
    questions: [
      {
        id: 'q1', q: 'What is wrong with that proposal?',
        options: [
          { id: 'a', label: 'Nothing — a Replication Flow can force CDC on any source' },
          { id: 'b', label: 'You cannot choose your way into CDC: if the source cannot produce deltas, a CDC-based flow has nothing to capture' },
          { id: 'c', label: 'Oracle should use ODQ subscriptions instead' }
        ],
        correct: 'b',
        why: 'Freshness is bounded by what the source can emit. ODQ is S/4HANA\'s queue — Oracle has no ODQ.'
      },
      {
        id: 'q2', q: 'What is the defensible answer to the business?',
        options: [
          { id: 'a', label: 'Promise near-real-time anyway and let the flow retry silently' },
          { id: 'b', label: 'State the constraint plainly: offer a scheduled load with an explicit staleness SLA, and recommend enabling capture on the source so the constraint can be removed later' },
          { id: 'c', label: 'Move the Oracle data into the Data Flow and rebuild it as deltas by hand' }
        ],
        correct: 'b',
        why: 'Negotiate constraints instead of promising freshness the source cannot deliver — and document the SLA, because an undocumented one becomes an incident.'
      }
    ],
    modelAnswer: 'Choose per source capability, not per fashion. Oracle without CDC: [[DP Agent]]/[[SDI]] for the remote table plus RDB-style capture where the engine supports it, a scheduled load with an explicit staleness SLA, and a recommendation to enable capture. High-volume S/4 tables: [[Replication Flow]] with [[CDC]]. Cross-source cleansing: [[Data Flow]] on top. Small current lookups: [[Virtual]]. (Configuration-dependent details Unverified against current SAP docs.)',
    rubric: [
      'I can walk the decision rule in order and name the object it lands on.',
      'I keep remote table modes distinct from flow objects.',
      'I match each delta mechanism to its source and its monitor.',
      'I state freshness constraints plainly instead of promising what the source cannot emit.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Object split (remote tables / Data Flow / Replication Flow), delta mechanisms CDC/APE/RDB/ODQ and their monitors — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}