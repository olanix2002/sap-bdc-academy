/**
 * Module 2, Lesson 5 — The Connectivity Tool Chest
 * SLT, SDI, BODS, Open Connector, Open SQL Schema, HDI Connectivity
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="a toolbox, not a toolkit">
      <p>
        A carpenter does not own one hammer for every job — they own a toolbox and pick the right tool. SAP's data
        integration world is the same: <b>SLT, SDI, BODS, Open Connector, Open SQL Schema and HDI Connectivity</b> are
        six tools, and knowing <em>which one for which job</em> is the entire skill. Beginners reach for whichever name
        they recognises; architects reach for the one that fits.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b className="text-brand">SLT</b> (SAP Landscape Transformation) — the <em>real-time replication engine</em>. It reads SAP tables' logs and replicates them into HANA continuously. The classic on-prem→HANA CDC tool.</li>
        <li><b className="text-accent">SDI</b> (Smart Data Integration) — the <em>adapter family</em> that reads many source types (including non-SAP databases) and streams them in. It is the engine the DP Agent runs.</li>
        <li><b className="text-good">BODS</b> (SAP Data Services / BusinessObjects Data Services) — the <em>heavy ETL suite</em>: complex transformations, profiling, cleansing across many sources. The "chef with a full kitchen".</li>
        <li><b>Open Connector</b> — the <em>open, API-based ingestion</em> approach for bringing external/cloud data in without proprietary coupling.</li>
        <li><b>Open SQL Schema</b> — exposing a <em>SQL-accessible schema</em> so tools that speak SQL can read the data directly, rather than through a proprietary API.</li>
        <li><b>HDI Connectivity</b> — HANA Deployment Infrastructure connectivity: <em>in-database</em> access from HDI containers to external sources, keeping compute close to the data.</li>
      </ul>
      <Callout kind="gotcha" title="The mistake">
        Treating these as competitors when several are complementary. SDI is the <em>engine</em> under a connector; SLT is
        a <em>specific real-time replication product</em>; BODS is a <em>transformation suite</em>. Saying "we use SDI
        instead of SLT" is a category error — they solve different problems at different layers.
      </Callout>
    </Analogy>

    <Section n={1} title="Why so many tools exist">
      <p>
        Because data integration is not one problem. It is four: <b>move it</b> (replication), <b>read many source types</b>
        (adapters), <b>transform it heavily</b> (ETL suites), and <b>expose it accessibly</b> (open APIs / SQL schemas).
        Each tool owns one of those, and the modern Datasphere/BDC stack composes them rather than replacing them
        wholesale.
      </p>
    </Section>

    <Section n={2} title="How they relate — the layers">
      <CompareTable
        columns={['Tool', 'Layer / role', 'Best for', 'Not for']}
        rows={[
          ['SLT', 'Real-time replication engine (SAP → HANA)', 'Continuous CDC from SAP tables into HANA', 'Heavy cross-source transformation'],
          ['SDI', 'Adapter family / streaming engine', 'Reading many source types, incl. non-SAP DBs; runs under DP Agent', 'Being a standalone ETL designer'],
          ['BODS', 'Full ETL / data integration suite', 'Complex transforms, profiling, cleansing, many sources', 'Lightweight single-table replication'],
          ['Open Connector', 'Open API-based ingestion', 'Bringing external/cloud data in without proprietary coupling', 'Low-level real-time SAP log capture'],
          ['Open SQL Schema', 'SQL-accessible exposure', 'Letting SQL-speaking tools read directly', 'Writing/complexe ETL'],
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
  </>
)

const visuals = (
  <>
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

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a tool-selection exercise">
      There is no SQL here — the skill is mapping a requirement to the right tool. Read the decision guide above, then
      work the scenarios in the interview tab out loud as if defending a design.
    </Callout>
    <Section title="Self-check: which tool, and the one-line reason">
      <CompareTable
        columns={['Requirement', 'Tool', 'Reason to say out loud']}
        rows={[
          ['Continuously replicate on-prem SAP tables into HANA', 'SLT', 'Real-time CDC engine, purpose-built for SAP→HANA'],
          ['Stream an on-prem SQL Server table into the platform', 'SDI (DP Agent)', 'SDI adapters read non-SAP DBs; DP Agent runs them'],
          ['Cleanse and profile customer data from six sources', 'BODS', 'Heavy multi-source ETL suite'],
          ['Expose a dataset so a BI tool can read it with plain SQL', 'Open SQL Schema', 'Standard SQL access, no custom API'],
          ['Keep a transformation inside a HANA container near the data', 'HDI Connectivity', 'In-database access respects data gravity'],
          ['Pull external SaaS data in without proprietary coupling', 'Open Connector', 'Open, API-based ingestion']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Tool cheat sheet">
      <Code lang="bash" title="The six verbs">
{`# SLT   -> REPLICATES  (real-time SAP -> HANA CDC)
# SDI   -> ADAPTS      (many source types; engine under DP Agent)
# BODS  -> TRANSFORMS  (heavy multi-source ETL suite)
# Open Connector -> INGESTS (open API-based external/cloud data)
# Open SQL Schema -> EXPOSES (SQL-accessible schema)
# HDI Connectivity -> STAYS IN-DATABASE (HDI container access)

# Naming the verb first prevents the category errors:
#   "SDI instead of SLT"  -> engine vs product, not rivals
#   "BODS for one table"  -> suite overkill for light replication`}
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
  id: 'm2l5',
  title: 'The Connectivity Tool Chest',
  subtitle: 'SLT, SDI, BODS, Open Connector, Open SQL Schema and HDI Connectivity — six tools, six jobs, and why they are layers rather than rivals.',
  duration: '25 min',
  tags: ['Tools', 'Integration', 'Architecture'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}