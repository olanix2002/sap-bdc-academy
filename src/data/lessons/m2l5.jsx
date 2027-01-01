/**
 * Module 2, Lesson 5 — The Connectivity Tool Chest
 * SLT, SDI, BODS, Open Connector, Open SQL Schema, HDI Connectivity
 * Converted to the flow format (m2l1 template): same id `m2l5`, so the hash
 * URL, completedLessons.m2l5 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), a ClearSpring scenario in "Practice" (no lab in the
 * original), cheat sheet + interview in Reference.
 */
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'SLT', def: 'SAP Landscape Transformation — the real-time replication engine. It reads SAP tables\' logs and replicates them into HANA continuously: the classic on-prem→HANA CDC tool. A replication product, not an adapter engine.' },
  { term: 'SDI', def: 'Smart Data Integration — the adapter family that reads many source types (including non-SAP databases) and streams them in. It is the engine the [[DP Agent]] runs: one runs inside the other, not rivals.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — the runtime (Docker/K8s) that hosts and executes [[SDI]] adapters for non-SAP sources such as SQL Server.' },
  { term: 'BODS', def: 'SAP Data Services (BusinessObjects Data Services) — the heavy ETL suite: complex transformations, profiling, cleansing across many sources. The "chef with a full kitchen"; overkill for single-table replication.' },
  { term: 'Open Connector', def: 'The open, API-based ingestion approach for bringing external/cloud data in without proprietary coupling.' },
  { term: 'Open SQL Schema', def: 'Exposing a SQL-accessible schema so tools that speak SQL can read the data directly, rather than through a proprietary API.' },
  { term: 'HDI Connectivity', def: 'HANA Deployment Infrastructure connectivity — in-database access from HDI containers to external sources, keeping compute close to the data.' },
  { term: 'HANA', def: 'SAP\'s in-memory database. SLT replicates SAP tables into it; [[HDI Connectivity]] keeps compute inside it.' },
  { term: 'CDC', def: 'Change Data Capture — recording inserts, updates and deletes as they happen. SLT is a purpose-built real-time CDC engine for SAP→HANA.' },
  { term: 'Replication Flow', def: 'The Datasphere object that keeps a target in sync with deltas — where you meet SLT-style [[CDC]] effects in Datasphere (Lesson 2.3).' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system — ClearSpring\'s operational core on HANA, and the source SLT-style replication starts from.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service. You rarely configure SLT/BODS by hand in it, but you meet their effects: replication flows deliver SLT-style CDC, and the [[DP Agent]] runs [[SDI]] for non-SAP sources.' }
]

const visuals = (
  <>
    <Section title="Why so many tools exist">
      <p className="mb-3 text-sm text-slate-300">
        Because data integration is not one problem. It is four: <b>move it</b> (replication), <b>read many source types</b>
        (adapters), <b>transform it heavily</b> (ETL suites), and <b>expose it accessibly</b> (open APIs / SQL schemas).
        Each tool owns one of those, and the modern Datasphere/BDC stack composes them rather than replacing them wholesale.
      </p>
    </Section>
    <Section title="How they relate — the layers">
      <CompareTable
        columns={['Tool', 'Layer / role', 'Best for', 'Not for']}
        rows={[
          ['SLT', 'Real-time replication engine (SAP → HANA)', 'Continuous CDC from SAP tables into HANA', 'Heavy cross-source transformation'],
          ['SDI', 'Adapter family / streaming engine', 'Reading many source types, incl. non-SAP DBs; runs under DP Agent', 'Being a standalone ETL designer'],
          ['BODS', 'Full ETL / data integration suite', 'Complex transforms, profiling, cleansing, many sources', 'Lightweight single-table replication'],
          ['Open Connector', 'Open API-based ingestion', 'Bringing external/cloud data in without proprietary coupling', 'Low-level real-time SAP log capture'],
          ['Open SQL Schema', 'SQL-accessible exposure', 'Letting SQL-speaking tools read directly', 'Writing/complex ETL'],
          ['HDI Connectivity', 'In-database (HDI container) access', 'Keeping compute near HANA data, in-DB access to externals', 'Non-HANA source ingestion']
        ]}
        caption="Layers, not rivals. SDI is an engine; SLT is a replication product; BODS is a suite; the others are access/exposure patterns."
      />
    </Section>
    <Callout kind="note" title="How this maps to Datasphere today">
      In the Datasphere world you rarely configure SLT/BODS by hand — but you meet their <em>effects</em>: replication
      flows deliver what SLT-style CDC would, SDI is what the DP Agent runs for non-SAP sources, and BODS remains the
      choice for genuinely heavy, multi-source transformation that Datasphere's own flows do not cover. Knowing the
      underlying tool tells you <em>why</em> a Datasphere feature behaves the way it does.
    </Callout>
    <Section title="The toolbox, mapped to jobs">
      <Mermaid
        chart={`flowchart TD
NEED([Integration job]) --> Q1{What is the job?}
Q1 -->|Real-time CDC from SAP to HANA| SLT[SLT]
Q1 -->|Read many / non-SAP source types| SDI[SDI adapters<br/>runs under DP Agent]
Q1 -->|Heavy multi-source transformation| BODS[BODS / Data Services]
Q1 -->|Bring external cloud data in, open| OC[Open Connector]
Q1 -->|Expose data to SQL-speaking tools| OSS[Open SQL Schema]
Q1 -->|In-database access from HDI container| HDI[HDI Connectivity]
style SLT fill:#E8F1FF,stroke:#4FA8FF
style SDI fill:#FFF6DE,stroke:#F0AB00
style BODS fill:#EAFBF3,stroke:#3DD68C`}
        caption="Each tool owns one job. The architect's skill is naming the job correctly before naming the tool."
      />
    </Section>
    <Section title="How SDI and the DP Agent relate (the part people confuse)">
      <Mermaid
        chart={`flowchart LR
DPA[DP Agent] -->|hosts / runs| SDIA[SDI adapters]
SDIA -->|reads| SRC[("Non-SAP source<br/>SQL Server, Oracle")]
SDIA -->|streams into| DST[("Datasphere table")]
NOTE["SDI is the engine.<br/>DP Agent is the runtime<br/>that runs it."]
DPA -.-> NOTE`}
        caption="SDI is the adapter engine; the DP Agent is the container/runtime that executes those adapters. They are not alternatives — one runs inside the other."
      />
    </Section>
    <Section title="Decision guide — which tool, in one view">
      <CompareTable
        columns={['If the requirement is…', 'Reach for', 'Why']}
        rows={[
          ['Continuous replication of SAP tables into HANA', 'SLT', 'Purpose-built real-time CDC engine'],
          ['Reading a non-SAP database into the platform', 'SDI (via DP Agent)', 'Adapter family covers many source types'],
          ['Complex cleansing/profiling across 5+ sources', 'BODS', 'Full ETL suite built for heavy transformation'],
          ['Ingesting external/cloud data with open APIs', 'Open Connector', 'Avoids proprietary coupling'],
          ['Letting a SQL tool read the data directly', 'Open SQL Schema', 'Standard SQL access, no custom API'],
          ['Keeping compute inside a HANA container', 'HDI Connectivity', 'In-database access, data gravity respected']
        ]}
      />
    </Section>
    <Callout kind="tip" title="Memory hook">
      <b>SLT replicates, SDI adapts, BODS transforms, Open Connector ingests, Open SQL Schema exposes, HDI stays in-database.</b>{' '}
      Six verbs, six tools. Name the verb first.
    </Callout>
  </>
)

const cheat = (
  <>
    <Section title="Tool cheat sheet">
      <Code lang="bash" title="The six verbs">
        {`# SLT -> REPLICATES (real-time SAP -> HANA CDC)
# SDI -> ADAPTS (many source types; engine under DP Agent)
# BODS -> TRANSFORMS (heavy multi-source ETL suite)
# Open Connector -> INGESTS (open API-based external/cloud data)
# Open SQL Schema -> EXPOSES (SQL-accessible schema)
# HDI Connectivity -> STAYS IN-DATABASE (HDI container access)

# Naming the verb first prevents the category errors:
# "SDI instead of SLT" -> engine vs product, not rivals
# "BODS for one table" -> suite overkill for light replication`}
      </Code>
    </Section>
    <Section title="How it shows up in Datasphere/BDC">
      <CompareTable
        columns={['Underlying tool', 'Where you meet it in Datasphere/BDC']}
        rows={[
          ['SLT-style CDC', 'Replication Flows delivering near-real-time deltas (Lesson 2.3)'],
          ['SDI', 'The DP Agent running adapters for non-SAP sources (Lesson 2.4)'],
          ['BODS', 'Heavy transformation that Datasphere flows do not cover'],
          ['Open SQL Schema / HDI', 'In-database modelling and SQL exposure (Module 3, Lesson 7)']
        ]}
        caption="You configure Datasphere objects, but knowing the underlying tool explains why the object behaves as it does."
      />
    </Section>
    <Callout kind="tip" title="One-liner">
      "SLT replicates, SDI adapts, BODS transforms, Open Connector ingests, Open SQL Schema exposes, HDI stays
      in-database. They are layers, not rivals — and in Datasphere I mostly meet their effects through replication flows
      and the DP Agent, but knowing the underlying tool tells me why a feature behaves the way it does."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between SLT and SDI?',
    a: [
      '<b>SLT</b> is a real-time replication <em>product</em> — it reads SAP tables\' logs and replicates continuously into HANA.',
      '<b>SDI</b> is an <em>adapter family / engine</em> that reads many source types, including non-SAP databases; it is what the DP Agent runs.',
      '<b>The line to land:</b> "They are at different layers — SLT is a replication product, SDI is an engine. Saying \'SDI instead of SLT\' is a category error."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'When would you choose BODS (SAP Data Services) over a lighter replication approach?',
    a: [
      '<b>Plain English:</b> when the job is heavy transformation across many sources, not just moving one table.',
      '<b>Specifics:</b> BODS is a full ETL suite — profiling, cleansing, complex joins across five or more sources. For simple single-table replication it is overkill.',
      '<b>Trade-off:</b> "I would use BODS for genuinely heavy, multi-source transformation, and lighter Datasphere flows or replication for simple sync — the suite earns its cost only when the transformation is real."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How does SDI relate to the DP Agent?',
    a: [
      '<b>Relationship:</b> SDI is the adapter <em>engine</em>; the DP Agent is the <em>runtime</em> (Docker/K8s) that executes those adapters.',
      '<b>Practical effect:</b> for a non-SAP database you deploy the DP Agent, and it runs SDI adapters to read the source and stream it in.',
      '<b>Why it matters:</b> "They are not alternatives — one runs inside the other. If a non-SAP connection fails, I check whether the DP Agent is running the right SDI adapter, not whether SDI and something else conflict."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A customer wants to replicate on-prem SAP tables to HANA in real time, separately cleanse customer data from six sources, and let a SQL-based BI tool read the result. Map each to a tool.',
    a: [
      '<b>Real-time SAP → HANA:</b> SLT — the purpose-built real-time CDC engine.',
      '<b>Cleanse six sources:</b> BODS — heavy multi-source ETL with profiling and cleansing.',
      '<b>SQL BI tool reads result:</b> Open SQL Schema — standard SQL access without a custom API.',
      '<b>Why senior:</b> it shows you map each sub-requirement to the tool that owns that job, rather than forcing one product to do all three — and that you understand these are complementary layers.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'A team says "we will just use one integration tool for everything to keep it simple." How do you respond?',
    a: [
      '<b>Reframe:</b> simplicity of <em>tooling</em> is not the same as simplicity of <em>outcome</em>. One tool doing replication, adaptation and heavy transformation usually does all three poorly.',
      '<b>Evidence:</b> a replication product is bad at complex transformation; an ETL suite is heavy for single-table sync; an adapter engine is not a designer.',
      '<b>Balanced answer:</b> "I agree with minimising sprawl, but I compose a few right-sized tools per job rather than one do-everything tool. In Datasphere that often means replication flows for sync, the DP Agent/SDI for non-SAP, and BODS only where transformation is genuinely heavy."',
      '<b>Why senior:</b> it shows architectural judgement — you are optimising for the workloads, not for a tidy diagram.'
    ],
    followup: 'Expect "what is the cost of multiple tools?" — answer with governance and operational overhead, and why it is still usually worth it versus a poor-fit single tool.'
  }
]

export default {
  format: 'flow',
  id: 'm2l5',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'The Connectivity Tool Chest',
  subtitle: 'SLT, SDI, BODS, Open Connector, Open SQL Schema and HDI Connectivity — six tools, six jobs, and why they are layers rather than rivals.',
  duration: '25 min',
  prerequisites: ['m2l4'],
  objectives: [
    'Name the six tools and the one job each owns',
    'Say "SLT replicates, SDI adapts, BODS transforms, Open Connector ingests, Open SQL Schema exposes, HDI stays in-database"',
    'Explain why SDI and the DP Agent are layers (engine inside a runtime), not alternatives',
    'Avoid the category errors: "SDI instead of SLT", "BODS for one table"'
  ],
  problem: {
    title: 'ClearSpring\'s toolbox — six tools, one wrong answer',
    situation: 'ClearSpring Water\'s integration team argues about tools. One says "we will use [[SDI]] instead of [[SLT]] — modern beats legacy". Another wants [[BODS]] for a single-table sync because "it is the full suite". A third asks how the [[DP Agent]] relates to SDI at all. The tools are not rivals: [[SLT]] replicates, [[SDI]] adapts, [[BODS]] transforms, and three more expose or stay in-database.',
    predict: 'Why is "we use SDI instead of SLT" a category error?',
    choices: [
      { id: 'layers', label: 'They sit at different layers: SLT is a replication product, SDI is an adapter engine — different jobs', hint: 'Hold that thought. Name the verb for each tool first, then compare.' },
      { id: 'newer', label: 'SDI is simply newer, so it replaces everything older', hint: 'Hold that thought. Newer does not mean same-job — walk the six verbs.' },
      { id: 'same', label: 'They are the same thing with different product names', hint: 'Hold that thought. SLT reads SAP logs; SDI reads many source types through adapters. Different jobs.' }
    ],
    hint: 'A carpenter does not own one hammer for every job. Name the job, then the tool.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: name the verb, then the tool',
    instruction: 'Tap one answer per ClearSpring requirement. Wrong answers explain why.',
    decisions: [
      {
        id: 'rtc', question: 'Continuously replicate on-prem SAP tables into HANA in real time. Which tool?',
        options: [
          { id: 'slt', label: 'SLT', correct: true, why: 'SLT is the purpose-built real-time CDC engine for SAP→HANA replication.' },
          { id: 'sdi', label: 'SDI', hint: 'SDI adapts many source types — but continuous SAP-log replication into HANA is SLT\'s job.' },
          { id: 'bods', label: 'BODS', hint: 'BODS is a heavy transformation suite — overkill and wrong layer for single-purpose real-time replication.' }
        ],
        reveal: 'Right — SLT replicates. In [[SAP Datasphere]] you mostly meet its effect as Replication Flow deltas (Lesson 2.3).'
      },
      {
        id: 'noncap', question: 'Stream an on-prem SQL Server table into the platform. Which tool — and what runs it?',
        options: [
          { id: 'sdi', label: 'SDI adapters, running inside the DP Agent', correct: true, why: 'SDI is the adapter engine; the DP Agent is the runtime that executes it. One runs inside the other.' },
          { id: 'slt', label: 'SLT', hint: 'SLT reads SAP tables\' logs — a SQL Server mirror is not an SAP source.' },
          { id: 'oss', label: 'Open SQL Schema', hint: 'Open SQL Schema exposes data for SQL-speaking tools to read — it is not an ingestion adapter.' }
        ],
        reveal: 'Right — SDI adapts. If a non-SAP connection fails, check whether the DP Agent is running the right SDI adapter.'
      },
      {
        id: 'heavy', question: 'Cleanse and profile customer data from six sources, then let a SQL BI tool read the result. Which two tools?',
        options: [
          { id: 'bods-oss', label: 'BODS for the transformation, Open SQL Schema for the exposure', correct: true, why: 'BODS owns heavy multi-source ETL; Open SQL Schema lets SQL tools read the result directly — each tool its own job.' },
          { id: 'bods-only', label: 'BODS alone — the suite does everything', hint: 'The suite transforms; exposing to SQL-speaking tools is the Open SQL Schema job. One tool doing all three does each poorly.' },
          { id: 'sdi-only', label: 'SDI alone — it streams anything', hint: 'SDI adapts and streams; profiling and cleansing six sources is BODS territory.' }
        ],
        reveal: 'Right — BODS transforms, Open SQL Schema exposes. Map each sub-requirement to the tool that owns that job.'
      }
    ],
    success: 'Six verbs, six tools: SLT replicates, SDI adapts, BODS transforms, Open Connector ingests, Open SQL Schema exposes, HDI stays in-database.'
  },
  explanation: {
    analogy: {
      title: 'a toolbox, not a toolkit',
      text: 'A carpenter does not own one hammer for every job — they own a toolbox and pick the right tool. SAP\'s data integration world is the same: [[SLT]], [[SDI]], [[BODS]], Open Connector, Open SQL Schema and [[HDI Connectivity]] are six tools, and knowing <em>which one for which job</em> is the entire skill. Beginners reach for whichever name they recognise; architects reach for the one that fits.',
      breaksDown: 'Treating these as competitors when several are complementary is the mistake. [[SDI]] is the <em>engine</em> under a connector; [[SLT]] is a <em>specific real-time replication product</em>; [[BODS]] is a <em>transformation suite</em>. Saying "we use SDI instead of SLT" is a category error — they solve different problems at different layers.'
    },
    why: 'Data integration is not one problem. It is four: move it (replication), read many source types (adapters), transform it heavily (ETL suites), and expose it accessibly (open APIs / SQL schemas). Each tool owns one of those, and the modern Datasphere/BDC stack composes them rather than replacing them wholesale.',
    how: 'In the [[SAP Datasphere]] world you rarely configure [[SLT]]/[[BODS]] by hand — but you meet their effects: [[Replication Flow]]s deliver what SLT-style [[CDC]] would, [[SDI]] is what the [[DP Agent]] runs for non-SAP sources, and BODS remains the choice for genuinely heavy, multi-source transformation that Datasphere\'s own flows do not cover. SDI and the DP Agent are layers, not alternatives: SDI is the adapter engine, the DP Agent is the runtime that executes those adapters — if a non-SAP connection fails, check whether the DP Agent is running the right SDI adapter. Knowing the underlying tool tells you why a Datasphere feature behaves the way it does.',
    sapTerms: [
      'The six verbs: [[SLT]] replicates, [[SDI]] adapts, [[BODS]] transforms, Open Connector ingests, Open SQL Schema exposes, [[HDI Connectivity]] stays in-database.',
      'Engine vs runtime: [[SDI]] runs inside the [[DP Agent]] — they are not alternatives.',
      'Category errors to avoid: "SDI instead of SLT" (engine vs product), "BODS for one table" (suite overkill).',
      'Where you meet them in Datasphere/BDC: replication flows (SLT-style CDC), DP Agent (SDI), heavy transformation (BODS), in-database modelling (Open SQL Schema / HDI, Module 3 Lesson 7).'
    ],
    alasqlNote: 'This lesson has no SQL lab — the skill is mapping a requirement to the right tool. Tool names and roles follow your OneNote notes; current product status is Unverified against SAP documentation.'
  },
  visuals,
  practice: {
    title: 'Work ticket: three ClearSpring requirements, three tools — defend the design',
    complaint: 'ClearSpring\'s CIO forwards three requirements at once: "replicate our S/4 tables to HANA in real time", "the SQL Server mirror must stream into the platform", and "cleanse customer data from six sources so the BI team can query it with plain SQL". The team must name a tool per requirement — and be ready to defend each choice.',
    data: 'No SQL sandbox in this lesson: the data is six requirements and six tools. Work them out loud as if defending a design in an interview.',
    task: 'For each requirement, name the tool and the one-line reason: (1) continuous real-time SAP→HANA replication; (2) streaming an on-prem SQL Server table; (3) heavy multi-source cleansing plus SQL exposure for a BI tool.',
    hint: 'Name the verb first: SLT replicates, SDI adapts, BODS transforms, Open Connector ingests, Open SQL Schema exposes, HDI stays in-database. Requirement 3 is two jobs — say so.',
    answer: '(1) SLT — the purpose-built real-time CDC engine for SAP→HANA. (2) SDI via the DP Agent — adapters read non-SAP DBs; the Agent is the runtime. (3) BODS for the heavy multi-source transformation, then Open SQL Schema to let the SQL BI tool read the result. One tool per job; requirement 3 needs two tools.',
    impact: 'Naming the verb before the tool prevents the two classic category errors — "SDI instead of SLT" and forcing one suite to do replication, adaptation and transformation poorly. Right-sized tools per job beat one do-everything product.',
  },
  failureScenario: {
    title: 'One tool for everything — the do-everything product',
    setup: 'A ClearSpring-style team decides to "just use one integration tool for everything to keep it simple": one replication product asked to adapt non-SAP sources and run heavy six-source cleansing.',
    breakAction: 'The replication product is bad at complex transformation; it is asked to profile and cleanse across six sources; meanwhile the non-SAP SQL Server mirror has no adapter path at all because the chosen tool does not run SDI-style adapters.',
    consequence: 'Simplicity of tooling, complexity of outcome: fragile cleansing pipelines, a stalled non-SAP feed, and a diagram that looks tidy while three jobs are done badly. (Design consequences; product behaviour Unverified.)',
    fix: 'Compose a few right-sized tools per job: replication flows / SLT-style CDC for sync, DP Agent + SDI for non-SAP sources, BODS only where transformation is genuinely heavy, Open SQL Schema / HDI for exposure. Minimise sprawl with governance — but optimise for the workloads, not for a tidy diagram.'
  },
  assessment: {
    scenario: 'ClearSpring\'s new architect proposes: "We standardise on one integration product for replication, adaptation and transformation — one console, one skill set, simpler governance." The CIO asks you to respond.',
    questions: [
      {
        id: 'q1', q: 'What is the strongest response?',
        options: [
          { id: 'a', label: 'Agree — one tool always wins on simplicity' },
          { id: 'b', label: 'Simplicity of tooling is not simplicity of outcome: one tool doing replication, adaptation and heavy transformation usually does all three poorly — compose right-sized tools per job and govern the sprawl' },
          { id: 'c', label: 'Refuse — multiple tools are never justified' }
        ],
        correct: 'b',
        why: 'Architectural judgement: optimise for the workloads, not for a tidy diagram — and answer the cost question honestly with governance and operational overhead.'
      },
      {
        id: 'q2', q: 'A colleague says "let\'s use SDI instead of SLT since it is more modern". What do you say?',
        options: [
          { id: 'a', label: 'Fine — SDI replaces SLT for SAP log replication' },
          { id: 'b', label: 'Category error: SLT is a real-time replication product, SDI is an adapter engine — different layers, different jobs' },
          { id: 'c', label: 'Both are the same product renamed' }
        ],
        correct: 'b',
        why: 'SLT reads SAP tables\' logs and replicates continuously into HANA; SDI adapts many source types and runs inside the DP Agent. Layers, not rivals.'
      }
    ],
    modelAnswer: 'Map each sub-requirement to the tool that owns that job: SLT (or Datasphere replication flows) for real-time SAP→HANA CDC, SDI via the DP Agent for non-SAP sources, BODS for genuinely heavy multi-source transformation, Open SQL Schema / HDI for exposure. Minimise sprawl with governance rather than by forcing one product to do all three jobs poorly. (Product status and lifecycles Unverified against current SAP documentation.)',
    rubric: [
      'I can say the six verbs without looking.',
      'I can explain SDI-vs-DP-Agent as engine-inside-runtime.',
      'I can map a three-part requirement to three tools and defend each.',
      'I can respond to "one tool for everything" without selling either extreme.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Tool roles (SLT, SDI, BODS, Open Connector, Open SQL Schema, HDI Connectivity) and their Datasphere/BDC mapping — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}