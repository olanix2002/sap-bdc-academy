/**
 * Module 2, Lesson 2 — Data Flows vs. Replication Flows
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="a courier vs. a chef">
      <p>
        Two jobs, two tools, and the confusion is treating them as interchangeable:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-good">Replication Flow = the courier.</b> Its only job is to <em>move</em> data and keep it
          current: take the initial load, then bring over only what changed (deltas). It does not cook anything. It
          delivers, faithfully, and stays in sync.
        </li>
        <li>
          <b className="text-accent">Data Flow = the chef.</b> Its job is to <em>transform</em>: take ingredients from
          several kitchens (SAP and non-SAP sources), join them, clean them, reshape them into a dish. It changes the
          data on purpose.
        </li>
      </ul>
      <p className="mt-2">
        A courier who also tries to cook is bad at both. A chef who insists on delivering is slow and fragile. SAP split
        the objects precisely so each does one thing well — and the biggest mistake in this lesson is asking the chef to
        be the courier.
      </p>
      <Callout kind="gotcha" title="The classic mistake">
        Building <b>CDC / delta logic inside a classic Data Flow</b>. Data Flows are transformation-oriented;{' '}
        <b>Replication Flows are the successor for delta workloads</b>. The symptom is a nightly load that re-reads whole
        tables and keeps getting slower — because you are re-cooking instead of re-delivering.
      </Callout>
    </Analogy>

    <Section n={1} title="Why SAP split them">
      <p>
        One "do-everything" flow would force every workload to carry the others' complexity and failure modes. Splitting
        them gives each a single job and a single thing to monitor:
      </p>
      <CompareTable
        columns={['', 'Replication Flow', 'Data Flow']}
        rows={[
          ['Core job', 'Move + keep current', 'Transform + reshape'],
          ['Changes the data?', 'No — faithful copy', 'Yes — by design'],
          ['Delta / CDC', 'Yes — its main strength', 'Full or timestamp-based; not true CDC'],
          ['Multiple sources / joins', 'Single-source oriented', 'Yes — joins across SAP + non-SAP'],
          ['Monitoring', 'Delta health (is the feed fresh?)', 'Run success + output correctness'],
          ['Direction of travel', 'Successor for delta workloads', 'Retained for transformation + non-SAP']
        ]}
      />
    </Section>

    <Section n={2} title="How it works under the hood">
      <p>
        A <b>Replication Flow</b> does an initial full load, then relies on a delta mechanism to pull only changes —{' '}
        <Term def="Change Data Capture — log-based where supported, trigger-based for ABAP CDS views; not all CDC reads database logs.">CDC</Term> for
        S/4/HANA, or relational capture for non-SAP. Because it never reshapes the data, it can apply deltas cheaply and
        keep a target in sync near-real-time. (Mechanics are the whole of Lesson 2.3.)
      </p>
      <p>
        A <b>Data Flow</b> reads one or more sources, runs transformations (join, filter, aggregation, lookup,
        projection), and writes a target. It is the right tool when the <em>shape</em> of the data must change — combining
        a SQL Server customer table with S/4 orders, cleansing, deriving columns. It can run on a schedule, but it is not
        built to be a CDC engine.
      </p>
      <Callout kind="note" title="They compose — that is the real answer">
        The mature pattern is <b>Replication Flow to bring data in and keep it fresh, then a Data Flow (or a view) to
        transform it</b>. They are not competitors; they are sequential. The mistake is forcing one to do the other's job.
      </Callout>
    </Section>

    <Callout kind="deprecation" title="Deprecations & limitations to state precisely (from your OneNote notes)">
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b>Replication Flows are the successor for delta/CDC workloads.</b> Do not build new CDC logic in classic Data Flows.</li>
        <li><b>Data Flows are NOT deprecated.</b> They remain fully supported for transformation-heavy and non-SAP ingestion. Say "direction of travel", never "removed".</li>
        <li><b>Limitation:</b> a Data Flow doing full reloads will not scale to high-change volumes — that is a workload mismatch, not a bug.</li>
        <li><b>Business Builder</b> (the old modelling surface) is deprecated; build in <b>Data Builder</b>. <b>Data Intelligence</b> is at end of maintenance. Both are adjacent, not part of this comparison, but they come up in the same conversations.</li>
      </ul>
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="Lineage — the two patterns, side by side">
      <Mermaid
        chart={`flowchart TD
  subgraph RF["Replication Flow pattern — courier"]
    S1[("S/4 VBAK")] -->|initial + CDC deltas| RFT[Replication Flow]
    RFT --> RT1[("Replicated table<br/>faithful copy")]
    RT1 --> V1[View / model]
  end
  subgraph DF["Data Flow pattern — chef"]
    S2[("S/4 orders")] --> DFT[Data Flow<br/>join + transform]
    S3[("SQL Server customers")] --> DFT
    DFT --> DT1[("Cleansed target")]
    DT1 --> V2[View / model]
  end
  style RFT fill:#EAFBF3,stroke:#3DD68C
  style DFT fill:#FFF6DE,stroke:#F0AB00`}
        caption="Left: move + keep fresh, no reshaping. Right: combine + transform across sources. Note they solve different problems."
      />
    </Section>

    <Section title="The mature composition — they work in sequence">
      <Mermaid
        chart={`flowchart LR
  SRC[("Remote sources<br/>S/4 + non-SAP")] -->|Replication Flow<br/>bring in + keep fresh| REP[("Replicated tables")]
  REP -->|Data Flow / view<br/>join + transform| MOD[("Modeled target")]
  MOD --> EXPOSE[Expose for consumption]
  style REP fill:#EAFBF3,stroke:#3DD68C
  style MOD fill:#FFF6DE,stroke:#F0AB00`}
        caption="Green step = sync (Replication Flow). Yellow step = transform (Data Flow). Sequential, not competing — this is the pattern to defend in an interview."
      />
    </Section>

    <Section title="Decision flow">
      <Mermaid
        chart={`flowchart TD
  START([Ingestion need]) --> Q1{Does the data need<br/>reshaping / joining<br/>across sources?}
  Q1 -->|No, just move + keep fresh| RF[Replication Flow<br/>CDC deltas]
  Q1 -->|Yes| Q2{Does it also need<br/>to stay current?}
  Q2 -->|Yes| BOTH[Replication Flow first,<br/>then Data Flow / view]
  Q2 -->|No, batch is fine| DF[Data Flow<br/>schedule + transform]
  style RF fill:#EAFBF3,stroke:#3DD68C
  style BOTH fill:#EDE9FE,stroke:#C084FC
  style DF fill:#FFF6DE,stroke:#F0AB00`}
        caption="Purple = the composed pattern. The trap is answering 'Data Flow' to a question that is really about staying current."
      />
    </Section>

    <Callout kind="tip" title="How to say it in an interview">
      "Replication Flow is for moving and staying current; Data Flow is for transforming. When a workload needs both —
      fresh data that also has to be reshaped — I run a Replication Flow to ingest and a Data Flow or view to transform.
      I do not put CDC logic in a Data Flow; that is the classic mismatch and it shows up as a growing load window."
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a reasoning exercise">
      There is no SQL to run here — the skill is choosing the right object. Work the lineage diagrams above, then answer
      the interview questions as if out loud. The comparison matrix in Lesson 1.4 and the CDC simulator in Lesson 2.3 are
      the hands-on counterparts.
    </Callout>
    <Section title="Self-check: which object, and why">
      <CompareTable
        columns={['Requirement', 'Object', 'Reasoning to say out loud']}
        rows={[
          ['Keep an S/4 table current with near-real-time deltas', 'Replication Flow', 'Move + stay fresh; CDC is its strength'],
          ['Combine SQL Server customers with S/4 orders into one master', 'Data Flow', 'Cross-source join + transform is its job'],
          ['Fresh customer master that is ALSO cleansed', 'Replication Flow → Data Flow', 'Sequential: sync first, transform second'],
          ['One-off migration of legacy data, batch is fine', 'Data Flow', 'No ongoing freshness requirement'],
          ['High-change table getting slower every night', 'Move CDC to Replication Flow', 'Full reloads do not scale; deltas do']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Object cheat sheet">
      <Code lang="bash" title="Replication Flow vs Data Flow — quick reference">
{`# REPLICATION FLOW  (courier)
#  - job: move + keep current
#  - delta: CDC (S/4/HANA), relational capture (non-SAP)
#  - start with the flow run; DHCDCMON on the ABAP source for CDC capture
#    (ODQMON only on an ODQ-based extractor path)
#  - use: high-change tables, near-real-time replicas
#  - do NOT: use it to reshape data

# DATA FLOW  (chef)
#  - job: transform (join, filter, aggregate, lookup)
#  - sources: SAP + non-SAP, multi-source
#  - delta: full / timestamp — NOT true CDC
#  - monitors: run history (SJOBREPO for backing job)
#  - use: cross-source cleansing, one-off migration
#  - do NOT: use it for CDC/delta sync`}
      </Code>
    </Section>

    <Section title="The composed pattern, written out">
      <Code lang="bash" title="Mature ingestion architecture">
{`# Step 1 — SYNC (Replication Flow)
#   S/4 VBAK/VBAP  -> replicated tables, kept fresh by CDC
#   SQL Server     -> remote table via DP Agent; on-prem flow via Cloud Connector

# Step 2 — TRANSFORM (Data Flow / view)
#   join replicated tables -> cleansed, conformed target

# Step 3 — MODEL & EXPOSE
#   view + access control -> expose for SAC / Power BI

# Rule: freshness lives in step 1, transformation in step 2.
# Never merge them into one Data Flow with hand-rolled deltas.`}
      </Code>
    </Section>

    <Section title="Deprecation & limitation notes (state precisely)">
      <CompareTable
        columns={['Item', 'Status', 'What to say']}
        rows={[
          ['Replication Flow (CDC)', 'Recommended for deltas', 'Use it for new CDC/delta workloads'],
          ['Data Flow', 'Supported', 'Use for transformation + non-SAP; not deprecated'],
          ['CDC inside Data Flow', 'Anti-pattern', 'Migrate to Replication Flow; keep transform separate'],
          ['Business Builder', 'Deprecated', 'Build in Data Builder'],
          ['Data Intelligence', 'End of maintenance', 'No new DI landscapes']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Courier or chef. Replication Flow delivers and stays fresh; Data Flow cooks and reshapes. Fresh-and-reshaped means
      both, in sequence — and I never put CDC in a Data Flow."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a Data Flow and a Replication Flow in Datasphere?',
    a: [
      '<b>Replication Flow</b> moves data and keeps it current using deltas — its strength is CDC. It does not reshape.',
      '<b>Data Flow</b> transforms: joins, filters, aggregates across SAP and non-SAP sources. It changes the data by design.',
      '<b>The line to land:</b> "Replication Flow is the courier, Data Flow is the chef. They are sequential, not interchangeable."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why would you not just use one flow for everything?',
    a: [
      '<b>Plain English:</b> because a tool that does everything does each thing poorly and is hard to monitor.',
      '<b>Specifics:</b> a Replication Flow optimised for cheap delta application is bad at complex multi-source transforms; a Data Flow optimised for transformation re-reads whole tables and does not scale for high-change deltas.',
      '<b>Close:</b> "Splitting them gives each a single job and a single thing to watch — delta freshness vs. output correctness."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A customer has delta logic inside a Data Flow and the nightly load keeps getting slower. What do you recommend?',
    a: [
      '<b>Diagnose:</b> the growing load window is the signature of full reloads instead of delta capture.',
      '<b>Recommend:</b> move the CDC/delta capture to a Replication Flow, and keep any genuine transformation in the Data Flow on top of the synced table.',
      '<b>Result:</b> delta loads scale with change, not table size, so the window stops growing.',
      '<b>Be precise:</b> "Data Flows are not deprecated — they are being used for the wrong job here. I would migrate the CDC part, not tear everything down."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'You must produce a cleansed customer master by combining on-prem SQL Server customers with S/4HANA orders, refreshed nightly. Design the flow.',
    a: [
      '<b>Step 1 — sync:</b> Replication Flow for S/4 orders over Cloud Connector (CDC keeps them fresh); SQL Server remote table via DP Agent, or on-premise flow via Cloud Connector.',
      '<b>Step 2 — transform:</b> Data Flow (or a view) joins the replicated tables, cleanses addresses, conforms keys, and writes the customer master.',
      '<b>Why split:</b> freshness is a step-1 concern (deltas), transformation is a step-2 concern (joins). Merging them into one flow would mean hand-rolled deltas that do not scale.',
      '<b>Middleware note:</b> SQL Server remote tables use DP Agent; on-premise Replication Flows and Data Flows use Cloud Connector. Match the middleware to the object.',
      '<b>Senior flag:</b> document the freshness SLA per source; "nightly" means something different to each stakeholder.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'When would you deliberately choose a Data Flow over a Replication Flow, even though Replication Flow is "the modern option"?',
    a: [
      '<b>When the job is transformation, not sync:</b> cross-source joins, heavy cleansing, deriving columns, one-off migrations — Data Flow is genuinely the better tool.',
      '<b>When there is no ongoing freshness requirement:</b> a batch migration does not need a delta pipeline; adding one is cost without benefit.',
      '<b>When the source cannot emit deltas:</b> then CDC is not available and a scheduled Data Flow is the honest choice — say the constraint plainly.',
      '<b>Why senior:</b> it shows you pick the tool for the workload rather than following the "modern" label, and that you can justify a non-CDC decision without apologising for it.'
    ],
    followup: 'Expect "how do you handle deletes in that case?" — timestamp-based loads miss deletes; that is a real correctness argument for moving to CDC when the data does change.'
  }
]

export default {
  id: 'm2l2',
  title: 'Data Flows vs. Replication Flows',
  subtitle: 'Courier vs. chef — when to move-and-sync, when to transform, and why the mature pattern runs them in sequence.',
  duration: '25 min',
  tags: ['ETL', 'CDC', 'Gotcha'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}