/**
 * Module 2, Lesson 2 — Replication Flows (rewritten in the new flow).
 * Same id `m2l2`: hash URL, completedLessons.m2l2 and bookmarks stay connected.
 *
 * Level discipline:
 *   First: leave data at the source OR copy it.
 *   Remote table options (virtual / snapshot / replication) are ways a remote
 *   table can be configured — not the same layer as Replication Flows or
 *   Data Flows, which are separate objects.
 *   Delta depends on what the source can emit.
 */
import CdcSimulator from '../../components/CdcSimulator.jsx'
import { CS_REPL_SOURCE } from '../../lib/samples.js'

const glossary = [
  { term: 'Source system', def: 'The system where a business record is originally created. For ClearSpring, the [[Order]] is created in [[SAP S/4HANA]].' },
  { term: 'Order', def: 'A customer\'s confirmed request to buy goods — in ClearSpring\'s case, 40 cases of Still Water for Northgate Grocers.' },
  { term: 'VBAK', def: 'The SAP S/4HANA sales document header table — one row per sales order, with header fields such as customer and total net value. (Unverified against current SAP docs.)' },
  { term: 'VBAP', def: 'The SAP S/4HANA sales document item table — one row per line item of a sales order, keyed by document number plus item number. (Unverified against current SAP docs.)' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system that stores orders, deliveries, inventory and accounting.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service that can read, copy, model and govern data from many systems.' },
  { term: 'Remote table', def: 'A table in Datasphere that points to a table in another system. It can be configured as [[virtual]], [[snapshot]], or [[replication]] — those are remote table options.' },
  { term: 'Virtual', def: 'A [[remote table]] option: Datasphere reads from the source at query time and stores no copy. Current, but depends on the source being reachable and fast.' },
  { term: 'Snapshot', def: 'A [[remote table]] option: a full copy taken at a point in time, refreshed on a schedule. No deltas.' },
  { term: 'Replication', def: 'A [[remote table]] option that keeps a copy updated by deltas when the source supports them. Do not confuse this setting with a [[Replication Flow]] object.' },
  { term: 'Replication Flow', def: 'A separate Datasphere object that copies data from one source and keeps it in sync. The successor for [[CDC]]/delta workloads.' },
  { term: 'Data Flow', def: 'A separate Datasphere object that transforms data: it joins, filters, cleanses and reshapes across sources. Not deprecated.' },
  { term: 'CDC', def: 'Change Data Capture: detects inserts, updates and deletes, including deletes. It is NOT all database-log reading: log-based CDC reads the source log where supported, while ABAP CDS views use trigger-based CDC (change triggers / capture tables). (Unverified against current SAP docs.)' },
  { term: 'Trigger-based CDC', def: 'A [[CDC]] approach for ABAP CDS views: change triggers capture inserts, updates and deletes on the CDS view rather than reading the database log directly. (Unverified against current SAP docs.)' },
  { term: 'Delta', def: 'Only the rows that changed since the last load, instead of the whole table. Whether a delta exists depends on the source.' },
  { term: 'ODQ', def: 'Operational Data Queue: the queue on an S/4 source used by ODQ-based extractor delta paths. Checked with [[ODQMON]] only when that path is in use — not the default check for a [[Replication Flow]].' },
  { term: 'ODQMON', def: 'An S/4HANA transaction for inspecting the [[ODQ]] delta queue on ODQ-based extractor paths; not the default check for [[Replication Flow]] execution.' },
  { term: 'DHCDCMON', def: 'A monitor transaction on the ABAP source system for [[CDC]] capture, including [[Trigger-based CDC]] for ABAP CDS views. (Unverified against current SAP docs.)' },
  { term: 'DHRDBMON', def: 'A monitor transaction on the ABAP source system for the RDB delta buffer — NOT a monitor of non-SAP source databases. (Unverified against current SAP docs.)' },
  { term: 'SLT', def: 'SAP Landscape Transformation — a replication tool that can supply deltas from SAP sources.' },
  { term: 'Cloud Connector', def: 'The on-premise tunnel used for on-premise [[Replication Flow]] and [[Data Flow]] connections (and ABAP/HTTP/RFC access) without exposing systems to the internet.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — used for SQL Server [[remote table]] connections through Smart Data Integration; not the middleware for on-premise [[Replication Flow]] or [[Data Flow]] connections.' },
  { term: 'Business Builder', def: 'A retired/deprecated Datasphere builder; new work is done in Data Builder.' },
  { term: 'Data Intelligence', def: 'SAP Data Intelligence, at end of maintenance — no new landscapes.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by this offline simulator. It is a simulation and differs from SAP HANA SQL.' }
]

export default {
  format: 'flow',
  id: 'm2l2',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'Leave it at the source, or copy it? (Replication Flows)',
  subtitle: 'Start with the business decision, then separate remote table options from Datasphere flow objects.',
  duration: '25 min',
  prerequisites: ['m1l4', 'm2l1'],
  objectives: [
    'Decide first whether ClearSpring should leave order data in S/4HANA or copy it into Datasphere',
    'Keep remote table options (virtual, snapshot, replication) distinct from Replication Flows and Data Flows',
    'Explain why delta availability depends on the source, not on the object name'
  ],
  problem: {
    title: 'ClearSpring\'s daily sales report is slowing the order desk',
    situation: 'Every morning, the ClearSpring sales team opens a report of retailer orders. The report reads [[VBAK]] and [[VBAP]] directly from [[SAP S/4HANA]] through a [[Cloud Connector]] tunnel. As order volume grows, the report gets slower and occasionally times out during the morning order rush. The head of sales wants the report fast without touching the order desk.',
    predict: 'What is the first decision ClearSpring must make before picking any Datasphere object?',
    choices: [
      { id: 'object', label: 'Which flow object to build: Replication Flow or Data Flow', hint: 'Hold that thought. Picking an object before deciding where the data should live skips the real first question.' },
      { id: 'where', label: 'Whether to leave the data at the source or copy it', hint: 'Hold that thought. Everything else follows from that choice.' },
      { id: 'delta', label: 'Which delta mechanism the source supports', hint: 'Hold that thought. Delta matters — but only after you know whether you need a copy at all.' }
    ],
    hint: 'Ask what the report actually needs: current data with no duplication, or a local copy that will not slow the source.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: assemble the decision in the right order',
    instruction: 'Tap one answer per question. A wrong answer explains why it comes too early or mixes up levels.',
    decisions: [
      {
        id: 'level1',
        question: 'Level 1 — Where should the order data live for the sales report?',
        options: [
          { id: 'copy', label: 'Copy it into Datasphere', correct: true },
          { id: 'leave', label: 'Leave it at the source', correct: false, hint: 'Leaving it at the source works when volume is small and the source is fast. Here the source slows during the morning rush — that is the signal to make a local copy.' }
        ],
        reveal: 'Because the source is under load and the report runs repeatedly, ClearSpring chooses to copy. That is the first decision — no object has been named yet.'
      },
      {
        id: 'level2',
        question: 'Level 2 — "Virtual / Snapshot / Replication" — what are those?',
        options: [
          { id: 'rt', label: 'Options on a Remote Table — how a remote table is configured', correct: true },
          { id: 'flows', label: 'Three names for Datasphere flow objects', correct: false, hint: 'Careful: those three words describe how a [[remote table]] behaves. [[Replication Flow]] and [[Data Flow]] are separate objects, not those three options.' }
        ],
        reveal: 'They are [[remote table]] options: [[virtual]] reads live with no copy, [[snapshot]] takes a periodic full copy, and the [[replication]] option keeps a copy updated. They are not flow objects.'
      },
      {
        id: 'level3',
        question: 'Level 3 — Which separate Datasphere object copies and keeps the replica fresh?',
        options: [
          { id: 'rf', label: 'Replication Flow', correct: true },
          { id: 'df', label: 'Data Flow', correct: false, hint: 'A [[Data Flow]] transforms and reshapes across sources; it is not the successor for [[CDC]]/delta sync.' }
        ],
        reveal: 'A [[Replication Flow]] is the separate object for copying and keeping a replica in sync. A [[Data Flow]] is a separate object for transforming data — if you also need to join or cleanse, run it after the replica.'
      },
      {
        id: 'level4',
        question: 'Level 4 — Can every source give ClearSpring deltas for that Replication Flow?',
        options: [
          { id: 'depends', label: 'No — delta depends on what the source supports', correct: true },
          { id: 'always', label: 'Yes — every Replication Flow always gets CDC deltas', correct: false, hint: 'No. [[CDC]] can be log-based or [[Trigger-based CDC]] (for ABAP CDS views); other paths include [[ODQ]] extractors and [[SLT]]. If the source cannot emit deltas, you cannot promise CDC.' }
        ],
        reveal: 'Correct: delta depends on source support — [[CDC]] (log-based where supported, [[Trigger-based CDC]] for ABAP CDS views), [[ODQ]] extractor paths, or [[SLT]]. [[DHCDCMON]] and [[DHRDBMON]] are ABAP-source monitors (DHRDBMON watches the RDB buffer). Verify the source first; never promise [[CDC]] from the object name alone.'
      }
    ],
    success: 'You separated the levels: source-vs-copy → remote table options → separate flow objects → source-dependent delta.'
  },
  explanation: {
    analogy: {
      title: 'a bakery deciding whether to stock flour in its own pantry',
      text: 'ClearSpring\'s S/4HANA is the central warehouse; Datasphere is a small pantry near the reporting desk. First decision: walk to the warehouse every time ([[virtual]] — always fresh, slow at rush hour) or keep flour in the pantry (copy it). If you copy it, you then decide how to replenish: a full weekly delivery ([[snapshot]]), or small daily top-ups of only what changed (deltas). Separately, the delivery van ([[Replication Flow]]) and the baker who mixes ingredients ([[Data Flow]]) are two different jobs.',
      breaksDown: 'Unlike flour, data can be read without depleting the source — the real cost is query load on S/4HANA and network latency, not running out. And a [[remote table]] setting is a configuration, while a [[Replication Flow]] or [[Data Flow]] is an object you deploy and monitor.'
    },
    levels: [
      { name: 'Step 1 — Leave data at the source, or copy it', text: 'This is the first question, before any object name. [[Virtual]] access leaves data at the source and reads at query time: no copy, always current, but every report adds load to S/4HANA. Copying puts a replica in Datasphere: reports no longer slow the order desk, but you must maintain the copy.', example: 'ClearSpring\'s morning sales report runs every day during the order rush, so copying [[VBAK]]/[[VBAP]] out of S/4HANA is the right first call. A one-off lookup of one order can stay virtual.' },
      { name: 'Step 2 — Remote table options (configuration, not separate objects)', text: 'A [[remote table]] can be configured as [[virtual]] (live read, no copy), [[snapshot]] (periodic full copy, no deltas), or [[replication]] (a copy kept current by deltas when the source supports them). These are three settings of a remote table.', example: 'A small, always-current material price lookup can be a [[virtual]] remote table. A nightly full extract of a tiny non-SAP list can be a [[snapshot]].' },
      { name: 'Step 3 — Separate objects: Replication Flow vs. Data Flow', text: 'A [[Replication Flow]] is a separate Datasphere object whose job is to copy and keep a target in sync. It is the successor for [[CDC]]/delta workloads. A [[Data Flow]] is a separate object whose job is transformation: joins, cleansing, aggregation across SAP and non-SAP. Data Flows are NOT deprecated — they are the wrong tool for CDC.', example: 'ClearSpring uses a [[Replication Flow]] to bring S/4 order tables in and keep them fresh, then a [[Data Flow]] (or a view) to join them with retailer master data.' },
      { name: 'Step 4 — Delta depends on source support', text: 'A [[Replication Flow]] can only use a delta mechanism the source can actually emit: [[CDC]] (log-based where supported, or [[Trigger-based CDC]] for ABAP CDS views), [[ODQ]] extractor paths, or [[SLT]]. [[DHCDCMON]] and [[DHRDBMON]] run on the ABAP source system; [[DHRDBMON]] monitors the RDB delta buffer, not non-SAP sources. A source with no delta capability means a full or timestamp-based load — and timestamp loads miss deletes.', example: 'ClearSpring\'s S/4HANA source can emit [[CDC]] deltas including deletes (log-based for supported tables, trigger-based for ABAP CDS views), so its order replica can stay accurate. Verify the exact mechanism with the source team.' }
    ],
    why: 'Mixing these levels is why projects go wrong: someone hears "replication" and assumes a [[remote table]] option is the same as a [[Replication Flow]], or assumes every source can deliver [[CDC]]. Keeping the four levels separate makes every decision checkable.',
    how: 'For ClearSpring: (1) decide copy because the source is loaded; (2) know that [[virtual]]/[[snapshot]]/[[replication]] are [[remote table]] options; (3) deploy a [[Replication Flow]] for sync and, only if reshaping is needed, a [[Data Flow]] afterwards; (4) confirm the delta mechanism with the source team. Start monitoring with the [[Replication Flow]] run/monitor; use [[DHCDCMON]] or [[DHRDBMON]] on the ABAP source when checking source-side capture, and [[ODQMON]] only for an [[ODQ]]-based extractor path.',
    sapTerms: [
      '[[Remote table]] options: [[virtual]], [[snapshot]], [[replication]].',
      'Separate objects: [[Replication Flow]] (sync, [[CDC]] successor) and [[Data Flow]] (transform, not deprecated).',
      'Delta mechanisms depend on source support: [[CDC]] (log-based or [[Trigger-based CDC]] for ABAP CDS views), [[ODQ]] extractor paths, [[SLT]].',
      'On-premise connectivity: [[Cloud Connector]] for on-premise [[Replication Flow]] and [[Data Flow]]; [[DP Agent]] for SQL Server [[remote table]] connections.',
      'Source-side monitors: [[DHCDCMON]] (CDC) and [[DHRDBMON]] (RDB delta buffer) run on the ABAP source system; [[ODQMON]] only for [[ODQ]]-based extractors.',
      'Deprecations to state precisely: [[Business Builder]] deprecated (use Data Builder); [[Data Intelligence]] end of maintenance. [[Data Flow]] is supported.'
    ],
    alasqlNote: 'The Break it simulator below runs on AlaSQL in your browser. AlaSQL is a simulation and differs from SAP HANA SQL — it illustrates insert/update/delete deltas and after-images, not S/4HANA or Datasphere replication internals.'
  },
  glossary,
  failureScenario: {
    title: 'Break it: turn off after-image capture on ClearSpring\'s CDC delta',
    setup: 'ClearSpring replicates its S/4 sales orders ([[VBAK]] header + [[VBAP]] item) into Datasphere using a [[Replication Flow]] with [[CDC]]. In this simulator, that source is represented by a simplified ClearSpring order slice (CS_REPL_SOURCE: orders CS-900001–CS-900003 for Northgate Grocers and two other retailers), and the target is its Datasphere replica. Both start with the same rows.',
    breakAction: 'In the simulator, uncheck "CDC captures after-image", delete a source order, and press "Process Delta".',
    consequence: 'The delete cannot be applied to the target. Datasphere keeps an order that S/4HANA no longer has, so ClearSpring\'s sales report includes a cancelled order. Timestamp-based delta has the same flaw: it cannot see a row that disappeared.',
    fix: 'Keep delete information in the delta (whether from log-based CDC or [[Trigger-based CDC]] on ABAP CDS views). Start with the [[Replication Flow]] run/monitor, then check [[DHCDCMON]] on the ABAP source system until drift returns to zero. Use [[ODQMON]] only if an [[ODQ]]-based extractor path is involved.'
  },
  breakLab: <CdcSimulator labId="m2l2-break" dataset="clearspring" />,
  assessment: {
    scenario: 'ClearSpring now wants a cleansed retailer master that combines S/4HANA order data with a non-SAP SQL Server retailer list, refreshed daily, plus a separate need to keep the high-change order table current near-real-time.',
    questions: [
      { id: 'q1', q: 'First, what must ClearSpring decide before naming objects?', options: [
        { id: 'a', label: 'Leave each dataset at the source or copy it', correct: true },
        { id: 'b', label: 'Which Data Flow to schedule', correct: false },
        { id: 'c', label: 'Whether Business Builder is deprecated', correct: false }
      ], why: 'Source-vs-copy is the first level. Object choice and delta mechanism come after.' },
      { id: 'q2', q: 'Which pair keeps the levels straight for the two needs?', options: [
        { id: 'a', label: 'Replication Flow for S/4 order freshness (CDC); Data Flow after it for the cross-source cleansed master', correct: true },
        { id: 'b', label: 'One Data Flow with hand-rolled CDC for both', correct: false },
        { id: 'c', label: 'A virtual remote table for the high-change order table', correct: false }
      ], why: '[[Replication Flow]] syncs (successor for [[CDC]]); [[Data Flow]] transforms across sources. They are separate objects used in sequence.' },
      { id: 'q3', q: 'What determines whether the S/4 replica can use CDC deltas?', options: [
        { id: 'a', label: 'The source\'s delta capability (e.g. CDC or an ODQ extractor), not the object name alone', correct: true },
        { id: 'b', label: 'Naming the object "Replication Flow"', correct: false },
        { id: 'c', label: 'The number of rows in the table', correct: false }
      ], why: 'Delta depends on source support: [[CDC]] (log-based or [[Trigger-based CDC]] for ABAP CDS views), [[ODQ]] extractor paths, or [[SLT]]. [[DHCDCMON]] and [[DHRDBMON]] are ABAP-source monitors.' }
    ],
    modelAnswer: 'Decide source-vs-copy per dataset first. Keep the high-change S/4 orders in a replica fed by a Replication Flow with source-supported CDC, then run a Data Flow to join and cleanse with the SQL Server retailer list (SQL Server remote table via DP Agent; on-premise Replication/Data flows via Cloud Connector). Verify delta support before promising CDC.',
    rubric: [
      'I explain "leave at the source vs copy" before naming any object.',
      'I state that virtual / snapshot / replication are remote table options, not flow objects.',
      'I state that Replication Flow and Data Flow are separate objects, and Data Flow is not deprecated.',
      'I say delta depends on source support and name log-based CDC, trigger-based CDC for ABAP CDS views, ODQ extractor paths, or SLT.',
      'I can explain why timestamp delta misses deletes and why after-image matters.'
    ]
  },
  optionalLayers: {
    consultant: 'Ask two questions before proposing anything: "How fast must this report be, and how much load can the source tolerate?" If the answer is "no source load and daily is fine", leave it at the source with a [[virtual]] or [[snapshot]] [[remote table]]. Only copy when the business need justifies maintaining a replica.',
    architect: 'Separate the planes: connectivity ([[Cloud Connector]] for on-premise [[Replication Flow]]/[[Data Flow]]; [[DP Agent]] for SQL Server [[remote table]]), remote table options ([[virtual]]/[[snapshot]]/[[replication]]), flow objects ([[Replication Flow]] for sync, [[Data Flow]] for transform), and delta source capability ([[CDC]] log-based or [[Trigger-based CDC]] for ABAP CDS views, [[ODQ]] extractor paths, [[SLT]]). Source-side monitors [[DHCDCMON]]/[[DHRDBMON]] run on the ABAP source; [[ODQMON]] is not the default check for a [[Replication Flow]]. Specify the freshness SLA and delete-handling per source.',
    executive: 'Replication is an operating cost, not a feature. Every copy needs monitoring, storage, and a delta contract with the source team. Copy selectively where report latency or source load hurts the business; leave everything else at the source.'
  },
  reference: {
    cheat: <pre className="code"><code>{`Decision order (do not mix the levels)
1. Leave at source OR copy?
2. Remote table options: virtual | snapshot | replication
3. Separate objects: Replication Flow (sync) | Data Flow (transform)
4. Delta depends on source: CDC (log-based where supported,
   trigger-based for ABAP CDS views), ODQ extractors, SLT;
   timestamp loads miss deletes.

Connectivity
- SQL Server remote tables: DP Agent
- On-premise Replication Flows and Data Flows: Cloud Connector

Monitors (on the ABAP source system; Unverified)
- Check Replication Flow run/monitor first, not ODQMON
- DHCDCMON: CDC capture; DHRDBMON: RDB delta buffer
- ODQMON: only for ODQ-based extractor paths

Deprecations — state precisely
- Replication Flow: successor for CDC/delta workloads
- Data Flow: supported, NOT deprecated (transformation + non-SAP)
- Business Builder: deprecated (use Data Builder)
- Data Intelligence: end of maintenance

ClearSpring source rows used in this lesson: ${CS_REPL_SOURCE.length}
AlaSQL is a simulation and differs from SAP HANA SQL.`}</code></pre>,
    interview: [
      { id: 'q1', level: 'Beginner', q: 'What is the first question you ask before choosing a replication object?', a: ['<b>Plain English:</b> should the data stay where it is, or do we need a copy?', '<b>Specifics:</b> [[virtual]] access reads live with no copy; copying reduces source load at the cost of maintaining a replica.', '<b>Then:</b> only after that do you pick [[remote table]] options, flow objects, and the delta mechanism.'] },
      { id: 'q2', level: 'Intermediate', q: 'Are "virtual, snapshot, replication" the same thing as Replication Flows and Data Flows?', a: ['<b>No.</b> Virtual, snapshot and replication are [[remote table]] options — configurations of how a remote table lives.', '<b>Replication Flow</b> and <b>Data Flow</b> are separate Datasphere objects: one syncs, one transforms.', '<b>Why it matters:</b> conflating the setting with the object leads to designing the wrong pipeline.'] },
      { id: 'q3', level: 'Senior', q: 'A client says "we chose Replication Flow, so we have CDC." What do you push back on?', a: ['<b>Pushback:</b> [[CDC]] depends on what the source can emit, not the object name — and CDC is not always database-log reading: ABAP CDS views use [[Trigger-based CDC]].', '<b>Verify:</b> source-supported CDC ([[DHCDCMON]] on the ABAP source), RDB delta buffer ([[DHRDBMON]], also on the ABAP source), [[ODQ]]-based extractor paths or [[SLT]]; confirm insert, update AND delete support. Start with the flow run, not [[ODQMON]].', '<b>Consequence if wrong:</b> timestamp-only delta misses deletes, leaving stale or cancelled orders in the replica.'] }
    ]
  },
  sources: [
    { label: 'Deprecations and delta mechanisms are grounded in the learner\'s OneNote notes carried into this offline app; no live SAP documentation is available offline.', status: 'Unverified' }
  ],
  lastVerified: ''
}
