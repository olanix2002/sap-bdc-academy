/**
 * Module 2, Lesson 3 — CDC Delta Simulation
 * Converted to the flow format (m2l1 template): same id `m2l3`, so the hash
 * URL, completedLessons.m2l3 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the simulator + SQL sandbox in "Practice", cheat sheet
 * + interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import CdcSimulator from '../../components/CdcSimulator.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'CDC', def: 'Change Data Capture — recording inserts, updates and deletes as they happen: log-based where the source supports it, or [[Trigger-based CDC]] for ABAP CDS views. Not all CDC reads database logs. (Unverified against current SAP docs.)' },
  { term: 'Trigger-based CDC', def: 'The [[CDC]] approach for ABAP CDS views: change triggers capture inserts, updates and deletes on the CDS view rather than reading the database log directly. (Unverified against current SAP docs.)' },
  { term: 'After-image', def: 'The explicit "this key was deleted" record [[CDC]] must capture. Without it a deleted row has no timestamp left to find by, and the target keeps a ghost row.' },
  { term: 'Delta', def: 'Only the rows that changed since the last load, instead of the whole table. Makes the load proportional to change, not to size.' },
  { term: 'Full load', def: 'Re-copying the entire table every run. Stops fitting in the batch window as the table grows — the reason deltas exist.' },
  { term: 'Timestamp delta', def: 'Finding changed rows by a timestamp column. Finds inserts and updates, but a deleted row has no timestamp left — deletes never propagate. NOT real [[CDC]].' },
  { term: 'ODQ', def: 'Operational Delta Queue — S/4HANA\'s queue of pending delta records on ODQ-based extractor paths. Carries the delete records. Watched with ODQMON on that path only.' },
  { term: 'APE', def: 'Application/event-based extraction — the source raises events at the ABAP application layer. Trace with LTRC.' },
  { term: 'RDB', def: 'Relational-database delta capture at the database level. DHRDBMON monitors the RDB delta buffer on the ABAP source — not non-SAP sources.' },
  { term: 'DHCDCMON', def: 'Monitor on the ABAP source system for [[CDC]] capture: log-based commit position / retention, or trigger-based state for ABAP CDS views. (Unverified against current SAP docs.)' },
  { term: 'DHRDBMON', def: 'Monitor on the ABAP source system for the [[RDB]] delta buffer — NOT a non-SAP source monitor. (Unverified against current SAP docs.)' },
  { term: 'ODQMON', def: 'Monitor for the [[ODQ]] delta queue — relevant only on an ODQ-based extractor path, NOT the default first check for a [[Replication Flow]].' },
  { term: 'DHADM', def: 'Datasphere administration cockpit: spaces, connections, landscape health. (Unverified against current SAP docs.)' },
  { term: 'LTRC', def: 'S/4 runtime trace: which extraction method and delta mode are actually used versus configured. (Unverified against current SAP docs.)' },
  { term: 'SJOBREPO', def: 'Basis transaction: did the backing job actually run and complete? (Unverified against current SAP docs.)' },
  { term: 'Replication Flow', def: 'The Datasphere object that keeps a target in sync using [[Delta]]s — the CDC/delta successor. Start diagnosis with its run/monitor, not with a source T-code.' },
  { term: 'ABAP CDS view', def: 'An ABAP-compiled semantic view on S/4HANA. [[Trigger-based CDC]] captures changes on CDS views rather than reading database logs.' },
  { term: 'Cloud Connector', def: 'The outbound tunnel for ABAP/HTTP/RFC traffic — carries on-premise Replication Flows and Data Flows.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — runs SDI adapters for non-SAP remote tables such as SQL Server.' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system — the ABAP source in this lesson, where [[CDC]] capture is watched with DHCDCMON.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where the replicated target tables and dashboards\' source models live.' },
  { term: 'Data Flow', def: 'The Datasphere object for transformation-oriented ETL: join, filter, aggregate, reshape. Not the [[CDC]] successor — that is the [[Replication Flow]] job.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by the sandbox below. It is a simulation and differs from SAP HANA SQL.' }
]

const visuals = (
  <>
    <Section title="Why deltas exist">
      <p className="mb-3 text-sm text-slate-300">
        Re-loading a multi-billion-row table every night stops fitting in the batch window eventually. Deltas make the
        load proportional to <em>change</em>, not to <em>size</em>. That single idea is why CDC-driven replication scales
        where full loads do not.
      </p>
    </Section>
    <Section title="The four delta mechanisms — know which source uses which">
      <CompareTable
        columns={['Mechanism', 'What it is', 'Source', 'Monitor', 'Handles deletes?']}
        rows={[
          ['CDC', 'Log-based where supported (HANA); trigger-based CDC for ABAP CDS views — NOT all CDC reads DB logs', 'S/4HANA, HANA', 'DHCDCMON (ABAP source)', 'Yes — delete information must be captured'],
          ['APE', 'Application/event-based extraction; source raises events', 'ABAP application layer', 'LTRC / extraction monitor', 'Depends on the event'],
          ['RDB', 'Relational-database delta capture at the DB level', 'Non-SAP / relational (SQL Server, Oracle)', 'DHRDBMON (ABAP-source RDB buffer)', 'Depends on capture config'],
          ['ODQ', 'Operational Delta Queue — S/4\'s queue of pending delta records on ODQ-based extractor paths', 'S/4HANA extractors', 'ODQMON (that path only)', 'Carries the delete records']
        ]}
        caption="Choose per source capability. DHCDCMON and DHRDBMON run on the ABAP source system; DHRDBMON monitors the RDB delta buffer, not non-SAP sources. ODQMON is only for ODQ-based extractor paths, not the default check for a Replication Flow. (Unverified against current SAP docs.)"
      />
    </Section>
    <Section title="The CDC pipeline — source, queue, target">
      <Mermaid
        chart={`flowchart LR
SRC[("Source table / CDS view<br/>VBAK on S/4")] -->|"log-based CDC OR trigger-based CDC (CDS views)"| LOG[("Change records")]
LOG -->|"Replication Flow applies"| TGT[("Target replica<br/>in Datasphere")]
LOG -.->|"DHCDCMON on ABAP source"| SRC
style LOG fill:#FFF6DE,stroke:#F0AB00
style TGT fill:#EAFBF3,stroke:#3DD68C`}
        caption="Simplified teaching model: inserts, updates and deletes need explicit delete information; otherwise the target keeps a ghost row. CDC may be log-based or trigger-based (ABAP CDS views). (Unverified)"
      />
    </Section>
    <Section title="After-image vs. no-after-image — the delete problem, visually">
      <Mermaid
        chart={`flowchart TD
D([Row deleted on source]) --> Q{After-image captured?}
Q -->|Yes - true CDC| A["Queue records: DELETE key<br/>Target removes the row"]
Q -->|No - timestamp only| B["Delete leaves no timestamp<br/>Target keeps a ghost row"]
B --> C["Silent drift:<br/>replica > source, no alarm"]
style A fill:#EAFBF3,stroke:#3DD68C
style C fill:#FFE8E8,stroke:#FF6B6B`}
        caption="This is exactly what the simulator's after-image toggle demonstrates. Timestamp deltas cannot see deletes."
      />
    </Section>
    <Section title="Diagnosis decision tree">
      <Mermaid
        chart={`flowchart TD
S([Deltas stalled / target stale]) --> Q1{"Replication Flow run<br/>and SJOBREPO OK?"}
Q1 -->|No| A3[Check flow run history / abort reason]
Q1 -->|Yes| Q2{"DHCDCMON on ABAP source:<br/>CDC capture active?"}
Q2 -->|No| A2[Delta history lost / trigger inactive<br/>re-initialize or re-enable capture]
Q2 -->|Yes| Q3{"ODQ-based extractor path?<br/>(ODQMON only here)"}
Q3 -->|Yes - no deltas| A1[Extractor / ODQ subscription problem]
Q3 -->|No or OK| A4[Target should be fresh —<br/>recheck the model]`}
        caption="Start with the flow, then ABAP-source capture (DHCDCMON / DHRDBMON); ODQMON is only for an ODQ-based extractor path. (Unverified)"
      />
    </Section>
    <Callout kind="note" title="How the pieces can fit on S/4HANA">
      Where an ODQ-based extractor is used, it writes change records into the <b>ODQ</b> (watch with{' '}
      <span className="mono">ODQMON</span> on that path). CDC is either log-based where supported or{' '}
      <b>trigger-based for ABAP CDS views</b> (watch capture with <span className="mono">DHCDCMON</span> on the ABAP
      source); <span className="mono">DHRDBMON</span> monitors the RDB delta buffer on that source. Start with the
      Replication Flow run/monitor, then trace source-side capture only if needed.
    </Callout>
    <Callout kind="tip" title="A defensible diagnosis order (Unverified)">
      Replication Flow run/monitor (start here, not ODQMON) → <span className="mono">DHCDCMON</span> on the ABAP source
      (CDC capture; log retention only for log-based CDC, trigger/buffer state for CDS views) →{' '}
      <span className="mono">DHRDBMON</span> for the ABAP-source RDB buffer → <span className="mono">ODQMON</span> only
      for an ODQ-based extractor path → <span className="mono">DHADM</span> for landscape/health. If delta history is
      gone, the table must be <b>re-initialized</b> — say that plainly rather than silently retrying.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-6">
    <div>
      <h3 className="mb-2 text-lg font-bold text-white">Part 1 — Interactive CDC Delta Simulator</h3>
      <p className="mb-3 text-sm text-slate-400">
        Mutate the source, watch the change record land in the simplified delta queue, then process the delta into the target.
        Toggle <b>after-image</b> off and try a delete — watch the target keep a ghost row.
      </p>
      <CdcSimulator labId="m2l3-sim" />
    </div>
    <div>
      <h3 className="mb-2 text-lg font-bold text-white">Part 2 — Read the raw change log with SQL</h3>
      <SqlSandbox
        labId="m2l3-sql"
        goal="VBAK_LOG is a raw CDC change log (CHANGEPOINTER 1=Insert, 2=Update, 3=Delete). DELTA_QUEUE is the ODQ-style extract. (1) Count changes by type. (2) Find which documents were updated more than once. (3) Spot the delete and confirm the target would drop that key."
        starterSql={`-- (1) Change profile of the log
SELECT CHANGEPOINTER, CHANGEDMODE, COUNT(*) AS records
FROM VBAK_LOG
GROUP BY CHANGEPOINTER, CHANGEDMODE
ORDER BY CHANGEPOINTER;

-- (2) Documents touched more than once (these need careful delta merge)
SELECT VBELN, COUNT(*) AS changes
FROM VBAK_LOG
GROUP BY VBELN
HAVING COUNT(*) > 1;

-- (3) The deletes CDC must propagate
SELECT VBELN, CHANGEDMODE, CHGTIME
FROM VBAK_LOG
WHERE CHANGEPOINTER = '3';`}
        hint="Query (2) should show 0012345679 appearing multiple times — an insert, several updates, then a delete. Query (3) finds that delete. In the simulator above, a DELETE with after-image off is exactly the ghost-row case query (3) represents."
        check={(sql, res) => {
          if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
          const usesLog = /vbak_log/i.test(sql)
          const grouped = /group\s+by|changepointer\s*=\s*'3'/i.test(sql)
          if (usesLog && grouped) return { ok: true, message: `Good — you are reading the change log directly (${res.rows.length} rows). CHANGEPOINTER 3 is the delete CDC must carry; without an after-image it never reaches the target.` }
          return { ok: false, message: 'Query VBAK_LOG (group by CHANGEPOINTER, or filter CHANGEPOINTER = \'3\').' }
        }}
        tables={['VBAK_LOG', 'DELTA_QUEUE', 'VBAK']}
      />
    </div>
  </div>
)

const cheat = (
  <>
    <Section title="T-code diagnosis cheat sheet">
      <CompareTable
        columns={['T-code', 'Side', 'What it tells you', 'When to open it']}
        rows={[
          ['ODQMON', 'S/4 (ODQ path)', 'Delta Queue: subscription status, pending entries per extractor', 'Only for an ODQ-based extractor path — NOT the default Replication Flow check'],
          ['DHCDCMON', 'ABAP source', 'CDC capture (log-based where supported; trigger-based for ABAP CDS views)', 'Source-side check for CDC capture'],
          ['DHRDBMON', 'ABAP source', 'RDB delta buffer monitor — NOT a non-SAP source monitor', 'Source-side RDB buffer checks'],
          ['DHADM', 'Datasphere', 'Administration cockpit: spaces, connections, health', 'Landscape-level checks'],
          ['LTRC', 'S/4 runtime', 'Extraction method / delta mode actually used', 'Confirming APE / delta behaviour'],
          ['SJOBREPO', 'Basis', 'Did the backing job run / complete?', 'Flow run history']
        ]}
      />
    </Section>
    <Section title="The trace, in order">
      <Code lang="bash" title="Stalled-delta diagnosis">
        {`# 1. FLOW side — start here (not ODQMON)
# Replication Flow run / monitor, SJOBREPO for backing job

# 2. ABAP SOURCE — CDC capture
DHCDCMON # log-based: commit position / log retention
# ABAP CDS views: trigger-based CDC state

# 3. ABAP SOURCE — RDB delta buffer
DHRDBMON # buffer packages (NOT a non-SAP source monitor)

# 4. ODQ EXTRACTOR PATH ONLY (not the default Replication Flow check)
ODQMON # subscription active? pending entries? last delta ts?

# 5. LANDSCAPE health
DHADM # connection / space / system health

# If delta history is purged/lost -> re-initialize the table.
# Say it plainly; do not silently retry. (Unverified)`}
      </Code>
    </Section>
    <Section title="Delta mechanism selection">
      <Code lang="bash" title="Pick the mechanism per source">
        {`# S/4HANA tables / ABAP CDS views -> CDC (log-based or trigger-based;
# DHCDCMON on the ABAP source)
# ODQ-based extractor path -> ODQMON (that path only)
# ABAP application events -> APE (LTRC)
# SQL Server remote tables -> DP Agent (remote table)
# On-premise Replication/Data Flow -> Cloud Connector
# RDB delta buffer monitoring -> DHRDBMON on the ABAP source
# Timestamp-only source -> NOT real CDC; deletes will be missed

# Rule: freshness is bounded by what the SOURCE can emit.
# You cannot choose your way into CDC on a source that has no CDC. (Unverified)`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner">
      "CDC captures inserts, updates and deletes — log-based where supported, and trigger-based for ABAP CDS views.
      Start with the Replication Flow run/monitor, then DHCDCMON on the ABAP source (DHRDBMON for the RDB buffer);
      ODQMON only on an ODQ-based extractor path. If delta history is gone I re-initialize rather than pretend a retry
      fixed it. The one thing I never trust is a timestamp-only delta, because it cannot see deletes. (Unverified)"
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is CDC, and why is it better than re-loading a table every night?',
    a: [
      '<b>Plain English:</b> Change Data Capture records what changed — inserts, updates, deletes — as it happens, so downstream systems process only the change.',
      '<b>Why it beats full reloads:</b> the load becomes proportional to change, not table size, so it keeps fitting in the batch window as data grows.',
      '<b>The nuance to add:</b> "The hard part is deletes — an update leaves a new value, but a delete leaves nothing unless you capture the after-image."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Name the delta mechanisms you know and which sources they apply to.',
    a: [
      '<b>CDC</b> — log-based where supported (HANA), trigger-based for ABAP CDS views; DHCDCMON runs on the ABAP source.',
      '<b>APE</b> — application/event-based; ABAP layer. Trace with LTRC.',
      '<b>RDB</b> — relational-database capture; DHRDBMON monitors the RDB delta buffer on the ABAP source, not non-SAP sources.',
      '<b>ODQ</b> — S/4 Operational Delta Queue on ODQ-based extractor paths; ODQMON is not the default Replication Flow check.',
      '<b>Senior framing:</b> "I pick per source capability, and I verify with the matching monitor before I claim a delta problem is solved."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why can a timestamp-based delta miss deletes, and how does CDC avoid that?',
    a: [
      '<b>The problem:</b> a timestamp column finds new and updated rows, but a deleted row has no timestamp left — nothing to find it by. The replica keeps the row.',
      '<b>How CDC fixes it:</b> it captures the after-image — an explicit "this key was deleted" record — so the target can remove the row.',
      '<b>Consequence to state:</b> "Timestamp-only delta is fine for append-only data, but for anything with deletes it produces silent drift. That is a correctness argument for CDC, not a performance one."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A replicated S/4 table is stale since last night. Connectivity is fine. Walk me through the diagnosis.',
    a: [
      '<b>Step 1 — Replication Flow run/monitor (and SJOBREPO):</b> did the flow run and complete? Start here, not ODQMON.',
      '<b>Step 2 — DHCDCMON on the ABAP source:</b> is CDC capturing? For log-based CDC check commit position/log retention; for ABAP CDS views check trigger-based capture state. DHRDBMON covers the RDB delta buffer on that source; ODQMON only on an ODQ-based extractor path.',
      '<b>Result to state plainly:</b> if delta history is gone, the table must be re-initialized. I would say that explicitly — a silent retry hides a data-loss decision from the customer.',
      '<b>Anti-pattern:</b> reinstalling the connector or blindly restarting the flow. Neither addresses lost delta history.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Your replica has drifted — it contains rows the source no longer has, and nobody raised an alarm. How did it happen and how do you prevent it?',
    a: [
      '<b>How it happened:</b> almost certainly a delete that CDC did not propagate — either a timestamp-only delta, or after-image capture disabled, or the delete happened while the feed was down and was skipped.',
      '<b>Immediate fix:</b> re-initialize the affected table so the replica matches the source, rather than hand-deleting rows.',
      '<b>Prevention:</b> enable after-image CDC on changing tables; alarm on replication-feed staleness (a silent feed is worse than a loud failure); and reconcile source-vs-target row counts on a schedule so drift is detected, not assumed absent.',
      '<b>Why senior:</b> it shows you treat drift as a monitoring and correctness problem with a detection strategy, not just a one-off cleanup — and that you would rather re-initialize than patch by hand.'
    ],
    followup: 'Expect "how often do you reconcile?" — answer with a scheduled source-vs-target count/checksum comparison, because drift is silent by nature.'
  }
]

export default {
  format: 'flow',
  id: 'm2l3',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'CDC Delta Simulation',
  subtitle: 'CDC, APE, RDB and ODQ in plain English — plus an interactive simulator that shows why timestamp deltas miss deletes.',
  duration: '20 min',
  prerequisites: ['m1l4', 'm2l2'],
  objectives: [
    'Explain why deltas exist: load proportional to change, not to size',
    'Name the four delta mechanisms and which source and monitor belongs to each',
    'Show why a timestamp-only delta misses deletes and what an after-image fixes',
    'Diagnose a stalled delta in order: flow run, then ABAP-source capture, then ODQ only on an ODQ path'
  ],
  problem: {
    title: 'ClearSpring\'s replica keeps a ghost order',
    situation: 'ClearSpring Water replicates its [[SAP S/4HANA]] sales orders into [[SAP Datasphere]] so dashboards query locally. One morning the analyst notices the replica still contains order CS-90000211 — an order the plant cancelled last week. Nobody raised an alarm; the pipeline "works". The team\'s delta job, it turns out, only compares a timestamp column.',
    predict: 'Why does a timestamp-based delta keep the cancelled order?',
    choices: [
      { id: 'perf', label: 'The delta job is too slow and skipped the row', hint: 'Hold that thought. Speed has nothing to do with it — a deleted row leaves nothing for a timestamp to find.' },
      { id: 'delete', label: 'A deleted row has no timestamp left to find by — only an after-image records that a row was removed', hint: 'Hold that thought. Try the delete in the simulator with after-image switched off.' },
      { id: 'flow', label: 'The Replication Flow was never configured', hint: 'Hold that thought. The flow runs — inserts and updates arrive fine. Which kind of change is missing?' }
    ],
    hint: 'An insert and an update are easy to notice. The hard part of CDC is deletes.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: changes, mechanisms and monitors',
    instruction: 'Tap one answer per question. Wrong answers explain why.',
    decisions: [
      {
        id: 'ghost', question: 'ClearSpring\'s timestamp-only delta keeps rows the source deleted. What makes a delta true CDC?',
        options: [
          { id: 'after', label: 'Capturing the after-image — an explicit "this key was deleted" record', correct: true, why: 'Without the after-image a deleted row has no timestamp left; the target keeps a ghost row forever.' },
          { id: 'freq', label: 'Running the delta more often', hint: 'Frequency does not help: the delete leaves no trace for a timestamp comparison to find, no matter how often you run.' },
          { id: 'bigger', label: 'A bigger batch window', hint: 'A longer window for full reloads is a workaround, not CDC — and the load still grows with table size.' }
        ],
        reveal: 'Right — [[After-image]] capture is the delete information true [[CDC]] must carry. Timestamp-only deltas are fine for append-only data, nothing else.'
      },
      {
        id: 'monitor', question: 'An S/4 replicated table is stale. Connectivity is fine. Where do you look first?',
        options: [
          { id: 'flow', label: 'The Replication Flow run/monitor — then DHCDCMON on the ABAP source', correct: true, why: 'Start with the flow (and SJOBREPO for the backing job), then source-side CDC capture. ODQMON only on an ODQ-based extractor path.' },
          { id: 'odq', label: 'ODQMON — it is the default delta check', hint: 'ODQMON is only for an ODQ-based extractor path — not the default Replication Flow check.' },
          { id: 'reinstall', label: 'Reinstall Cloud Connector', hint: 'Connectivity is fine — reinstalling a healthy agent wastes the night. Deltas are a capture problem, not a tunnel problem.' }
        ],
        reveal: 'Right — flow run first, then [[DHCDCMON]] on the ABAP source ([[DHRDBMON]] for the RDB buffer). If delta history is gone, re-initialize and say so plainly.'
      },
      {
        id: 'oracle', question: 'An Oracle source cannot enable CDC and the business wants near-real-time. What is true?',
        options: [
          { id: 'force', label: 'A Replication Flow can force CDC on any source', hint: 'You cannot choose your way into CDC — if the source cannot produce deltas, there is nothing to capture.' },
          { id: 'bounded', label: 'Freshness is bounded by what the source can emit: offer a scheduled load with an explicit staleness SLA', correct: true, why: 'State the constraint plainly, negotiate capture on the source, and document the SLA — an undocumented one becomes an incident.' },
          { id: 'odqora', label: 'Use ODQ subscriptions for Oracle', hint: 'ODQ is S/4HANA\'s Operational Delta Queue. Oracle has no ODQ.' }
        ],
        reveal: 'Right — freshness is bounded by the source. Negotiate: enable capture, or accept scheduled loads with a written SLA.'
      }
    ],
    success: 'Deltas now have their mechanism per source, their monitor per mechanism, and their honest answer where the source cannot emit changes.'
  },
  explanation: {
    analogy: {
      title: 'the bank statement vs. the SMS notification',
      text: 'Your bank keeps a full statement (the [[Full load]]). But you do not want to re-download the whole statement every time your balance changes — you want a notification the moment something happens. That notification is a [[Delta]]: only what changed since you last looked. [[CDC]] is the machinery that produces those notifications reliably. The hard part is not "what changed" — it is <b>deletes</b>. An insert and an update are easy to notice. A delete leaves nothing behind unless the system explicitly records <em>that a row was removed</em> (the [[After-image]]). Miss that, and your replica keeps rows the source deleted — silently, forever.',
      breaksDown: 'The trap this lesson exists to teach: a [[Timestamp delta]] is NOT [[CDC]]. A timestamp column can find new and updated rows, but a deleted row has no timestamp left to find it by. If your pipeline only uses timestamps, deletes never propagate. That is why you toggle after-image off in the simulator and watch the target keep a ghost row.'
    },
    why: 'Re-loading a multi-billion-row table every night stops fitting in the batch window eventually. Deltas make the load proportional to change, not to size — that single idea is why CDC-driven replication scales where full loads do not. And deletes are a correctness argument, not a performance one: a timestamp-only replica drifts silently.',
    how: 'Four delta mechanisms, chosen per source capability: [[CDC]] — log-based where supported (HANA), [[Trigger-based CDC]] for ABAP CDS views (not all CDC reads database logs; watch capture with DHCDCMON on the ABAP source); [[APE]] — application/event-based extraction at the ABAP layer (trace with LTRC); [[RDB]] — relational-database delta capture (DHRDBMON monitors the RDB buffer on the ABAP source, not non-SAP sources); [[ODQ]] — S/4HANA\'s Operational Delta Queue on ODQ-based extractor paths (ODQMON on that path only — not the default check for a [[Replication Flow]]). Where the pieces fit on S/4HANA: an ODQ-based extractor writes change records into the ODQ; CDC is log-based or trigger-based for CDS views; start with the flow run/monitor, then trace source-side capture only if needed. Diagnosis order (Unverified): flow run → DHCDCMON → DHRDBMON → ODQMON (ODQ path only) → DHADM for landscape health. If delta history is purged, the table must be re-initialized — say that plainly rather than silently retrying.',
    sapTerms: [
      '[[CDC]] captures inserts, updates and deletes — log-based where supported, trigger-based for [[ABAP CDS view]]s.',
      'Mechanism per source: [[CDC]] (S/4, HANA) · [[APE]] (ABAP events) · [[RDB]] (relational) · [[ODQ]] (S/4 extractors).',
      'Monitor per mechanism: DHCDCMON and DHRDBMON run on the ABAP source; ODQMON only on an [[ODQ]] path; LTRC confirms what actually runs.',
      'A [[Timestamp delta]] cannot see deletes — for anything with deletes it produces silent drift.',
      'Freshness is bounded by what the SOURCE can emit — you cannot choose your way into [[CDC]].'
    ],
    alasqlNote: 'Both Practice parts are simulations: the CDC simulator is a simplified teaching model, and the SQL sandbox runs [[AlaSQL]], which differs from SAP HANA SQL. T-code behaviour is marked Unverified against current SAP documentation.'
  },
  visuals,
  practice: {
    title: 'Work ticket: "the replica has an order the plant cancelled"',
    complaint: 'ClearSpring\'s analyst reports that the Datasphere replica of S/4 sales orders still contains an order cancelled last week — and the pipeline dashboard shows green. The team suspects the delta job but cannot see inside the change log.',
    data: 'Part 1: an interactive CDC simulator (source mutations → simplified delta queue → target) with an after-image toggle. Part 2: VBAK_LOG (a raw change log: CHANGEPOINTER 1=Insert, 2=Update, 3=Delete), DELTA_QUEUE and VBAK as seeded tables. Both are simulations — not real SAP Datasphere, and [[AlaSQL]] differs from SAP HANA SQL.',
    task: 'Part 1: mutate the source, process a delta into the target, then toggle after-image OFF and perform a delete — watch the ghost row survive. Part 2: count changes by type, find documents touched more than once, and spot the delete CDC must propagate.',
    hint: 'Query (2) should show 0012345679 appearing multiple times — an insert, several updates, then a delete. Query (3) finds that delete. In the simulator, a DELETE with after-image off is exactly the ghost-row case query (3) represents.',
    answer: 'A DELETE with after-image off never reaches the target — the ghost row persists silently. In the change log, CHANGEPOINTER = \'3\' is the delete record CDC must carry. Re-initializing the table (or enabling after-image capture) is the fix; a silent retry hides a data-loss decision.',
    impact: 'A replica that keeps deleted rows overstates sales and inventory in every downstream report — and nobody raises an alarm because the pipeline looks green. Drift is silent by nature: reconcile source-vs-target counts on a schedule so it is detected, not assumed absent.',
    lab
  },
  failureScenario: {
    title: 'After-image switched off — the silent ghost row',
    setup: 'ClearSpring\'s [[Replication Flow]] delivers inserts and updates reliably; the batch window is comfortable. Nobody re-checked the delete handling when the flow was configured.',
    breakAction: 'A timestamp-style delta (or after-image disabled) means the cancelled order\'s delete never propagates: no timestamp exists on a deleted row, so nothing tells the target to remove it.',
    consequence: 'The replica keeps a ghost order forever. Sales reports overstate June revenue; the plant controller reconciles against a number that exists only in the replica. The pipeline stays green — silent drift is worse than a loud failure.',
    fix: 'Enable [[After-image]] [[CDC]] capture on changing tables; alarm on replication-feed staleness; reconcile source-vs-target row counts on a schedule. When drift is found, re-initialize the affected table rather than hand-deleting rows — and state the data-loss decision plainly. (Capture behaviour depends on source configuration; Unverified.)'
  },
  assessment: {
    scenario: 'A customer\'s nightly replication load now takes nine hours and is about to fall out of the batch window; separately, their replica contains rows the source deleted months ago. Both teams want a quick fix tonight.',
    questions: [
      {
        id: 'q1', q: 'What is the most likely cause of the growing load window?',
        options: [
          { id: 'a', label: 'Full reloads instead of deltas — the load is proportional to table size, not to change' },
          { id: 'b', label: 'The tunnel is too slow' },
          { id: 'c', label: 'The batch window needs more compute' }
        ],
        correct: 'a',
        why: 'A load that used to be short and is now long is the classic sign of re-loading instead of capturing deltas. Adding compute buys time once; the window grows again.'
      },
      {
        id: 'q2', q: 'What is the right response to the ghost rows?',
        options: [
          { id: 'a', label: 'Hand-delete the drifted rows from the replica tonight' },
          { id: 'b', label: 'Re-initialize the affected table so the replica matches the source, enable after-image capture, and alarm on staleness so drift is detected rather than assumed absent' },
          { id: 'c', label: 'Ignore it — the pipeline dashboard is green' }
        ],
        correct: 'b',
        why: 'Hand-deleting patches today and drifts again tomorrow; a green dashboard says nothing about deletes. Re-initialize, fix capture, add detection.'
      }
    ],
    modelAnswer: 'Growing window → move sync to a [[Replication Flow]] with source-supported [[CDC]] (delta loads are proportional to change); keep genuine transformation in a [[Data Flow]] on top. Ghost rows → re-initialize the table, enable [[After-image]] capture, alarm on staleness, and schedule source-vs-target reconciliation. Freshness is bounded by what the source can emit; say so plainly. (Configuration-dependent behaviour Unverified against current SAP docs.)',
    rubric: [
      'I can explain why deltas exist in one sentence: load proportional to change, not size.',
      'I can name the four mechanisms and their monitors, and which one ODQMON does NOT belong to by default.',
      'I can show why timestamp deltas miss deletes and what an after-image fixes.',
      'I diagnose stalled deltas starting at the flow run — and re-initialize rather than silently retry.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'CDC log-based / trigger-based behaviour, DHCDCMON / DHRDBMON / ODQMON / LTRC / SJOBREPO roles, and the delta-mechanism selection table — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}