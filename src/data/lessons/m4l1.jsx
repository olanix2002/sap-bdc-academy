/**
 * Module 4, Lesson 1 — BDC Architecture: Foundation Services & Data Products
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the airport authority above three terminals">
      <p>
        Datasphere, SAC and SAP Databricks are three excellent terminals — but each was built to serve its own passengers.
        <b className="text-brand"> SAP Business Data Cloud (BDC)</b> is the airport authority above them: one managed
        foundation that makes all three operate as a single system instead of three products glued by exports.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-accent">Foundation Services</b> — the runways and control tower: the managed platform layer
          (identity, tenant integration, the governed data foundation) that BDC operates <em>for</em> you. You do not
          run it; it runs under everything.
        </li>
        <li>
          <b className="text-good">Data Products</b> — the cargo manifests: a packaged, governed, versioned unit of data
          with its semantics — published once, consumed by many. This is the currency that moves between the terminals.
        </li>
        <li>
          <b>Insight Apps</b> — the passenger services: the ready-to-use analytical applications (and embedded SAP
          content) built on top of Data Products, so business users consume outcomes rather than raw tables.
        </li>
      </ul>
      <Callout kind="gotcha" title="The mental model to avoid">
        BDC is <b>not a fourth silo you integrate</b> — it is the managed layer that makes Datasphere, SAC and Databricks
        behave as one platform. If your design has "BDC" as yet another ETL hop, you have missed the point: Data Products
        are the hand-off, Foundation Services are the substrate, and consumers read what is published.
      </Callout>
    </Analogy>

    <Section n={1} title="Why SAP packaged it this way">
      <p>
        The historical pain: three SAP data products, each with its own storage, its own copies, and CSV/FTP bridges
        between them. BDC inverts that: a <Term def="The managed BDC layer — identity, tenant integration and the governed data foundation that services Datasphere, SAC and Databricks.">Foundation</Term>{' '}
        that all three share, with <Term def="A packaged, governed, versioned unit of data + semantics, published once and consumed by many.">Data Products</Term>{' '}
        as the only sanctioned currency between them. One governed definition of a fact; every consumer agrees.
      </p>
    </Section>

    <Section n={2} title="How it fits with what you already know">
      <p>
        Datasphere still does the modelling and governance you learned in Module 3 (spaces, DAC, analytic models).
        Databricks still does the heavy Spark/ML work (Module 4, lessons 4.4–4.5). What changes is the <b>hand-off</b>:
        instead of exporting tables between platforms, a Data Product is published from the foundation and read by
        whichever consumer needs it — which is also where the honest "zero-copy" caveats live (Lesson 4.6).
      </p>
    </Section>
  </>
)

const visuals = (
  <>
    <Section title="The BDC stack — apps, foundation, products, consumers">
      <Mermaid
        chart={`flowchart TD
  subgraph APPS["SAP applications & content"]
    IA[Insight Apps<br/>ready-to-use analytics]
    BB[BW content & migration paths]
  end
  subgraph FS["Foundation Services (managed by BDC)"]
    ID[Identity & tenant integration]
    DP[(Data Products<br/>governed, versioned, packaged)]
  end
  subgraph CONS["Consumers"]
    DS[Datasphere<br/>modelling & governance]
    DB[SAP Databricks<br/>Spark, ML, unstructured]
    SC[SAC<br/>planning & visualization]
  end
  IA --> FS
  BB --> FS
  DP --> DS
  DP --> DB
  DP --> SC
  FS --> DP
  style FS fill:#E8F1FF,stroke:#4FA8FF
  style DP fill:#EAFBF3,stroke:#3DD68C
  style IA fill:#FFF6DE,stroke:#F0AB00`}
        caption="SAP apps and content sit on Foundation Services; Data Products are the published currency; Datasphere, Databricks and SAC are consumers of the same governed definitions — not three silos bridged by exports."
      />
    </Section>

    <Section title="The three layers, defined">
      <CompareTable
        columns={['Layer', 'What it is', 'You touch it when…']}
        rows={[
          ['Foundation Services', 'The managed platform substrate: identity, tenant integration, governed data foundation', 'You provision/integrate the BDC tenant — you do not operate it'],
          ['Data Products', 'Packaged, governed, versioned data + semantics, published once', 'You publish from Datasphere/BDC content, or consume as a reader'],
          ['Insight Apps', 'Ready-to-use analytics built on Data Products', 'You want outcomes (dashboards, embedded content) without modelling them']
        ]}
      />
    </Section>

    <Callout kind="note" title="What BDC is NOT">
      It is not a replacement for Datasphere modelling (Module 3 still stands), not a Spark runtime (that is Databricks),
      and not a visualization tool (that is SAC). It is the managed layer that makes those three behave as one platform
      — and the governance boundary where Data Products are published.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson is architecture — the lab is a placement check">
      For each statement below, decide: <b>Foundation Services</b>, <b>Data Product</b>, <b>Insight App</b>, or <b>none of the above</b> (it belongs to Datasphere/SAC/Databricks proper). Be ready to defend each in an interview.
    </Callout>
    <Section title="Placement self-check">
      <CompareTable
        columns={['Statement', 'Belongs to']}
        rows={[
          ['The managed identity + tenant integration layer under everything', 'Foundation Services'],
          ['A versioned, governed bundle of sales semantics published for reuse', 'Data Product'],
          ['A ready-to-run analytics application on published products', 'Insight App'],
          ['Row-level security rules for a space', 'None — Datasphere (Lesson 3.4)'],
          ['A PySpark feature pipeline over shared tables', 'None — SAP Databricks (Lesson 4.5)']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Architecture cheat sheet">
      <Code lang="bash" title="Say it in one breath">
{`# BDC = the managed layer above Datasphere + SAC + Databricks.
#
#   Foundation Services -> the substrate (identity, tenant integration)
#   Data Products       -> the published currency (governed, versioned)
#   Insight Apps        -> ready-to-use outcomes on top
#
# Consumers (Datasphere, Databricks, SAC) read Data Products.
# There is no CSV hop, no fourth silo, no parallel ETL stack.`}</Code>
    </Section>

    <Section title="One-breath explanation">
      <CompareTable
        columns={['If asked…', 'Answer shape']}
        rows={[
          ['What is BDC?', 'A unified managed platform layer above Datasphere, SAC and Databricks — Foundation Services + Data Products + Insight Apps'],
          ['What is a Data Product?', 'A packaged, governed, versioned unit of data + semantics — published once, consumed by many'],
          ['How does it differ from Datasphere alone?', 'Datasphere is one of the consumers/modelling surfaces; BDC is the shared foundation and the publication boundary between platforms']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "BDC is the airport authority: Foundation Services is the runway, Data Products are the cargo manifests, Insight
      Apps are the passenger services — and Datasphere, Databricks and SAC are terminals that finally speak one language."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is SAP Business Data Cloud, in one paragraph?',
    a: [
      '<b>Definition:</b> a unified, managed platform layer that sits above Datasphere, SAC and SAP Databricks so they operate as one system.',
      '<b>Three parts:</b> Foundation Services (the managed substrate), Data Products (governed, versioned data packages), Insight Apps (ready-to-use analytics).',
      '<b>The point:</b> it replaces export-and-reimport bridges between the three products with a single governed publication layer.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is a Data Product?',
    a: [
      '<b>Plain English:</b> a packaged unit of data plus its semantics — governed and versioned, published once.',
      '<b>Why it matters:</b> it is the only sanctioned currency between Datasphere, Databricks and SAC — consumers read what is published, so definitions agree by construction.',
      '<b>Contrast:</b> a table export is a copy with no governance; a Data Product is a contract with consumers.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How does BDC relate to Datasphere — does it replace it?',
    a: [
      '<b>Direct answer:</b> no. Datasphere remains the modelling and governance surface — spaces, DAC, analytic models all stand.',
      '<b>The relationship:</b> Datasphere becomes one of the consumers/producers around Foundation Services; Data Products are published from it and read by Databricks/SAC.',
      '<b>The shift:</b> what changes is the hand-off — no more exporting tables between platforms; the publication boundary moves into BDC.',
      '<b>Land it:</b> "BDC standardises the plumbing between the three; Datasphere still owns the modelling."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'An enterprise has Datasphere, SAC and a separate data-warehouse team pushing CSVs into Databricks daily. They propose "buy BDC to fix it". What do you assess first?',
    a: [
      '<b>Assess the data contracts, not the product:</b> what are the daily CSVs actually carrying — raw copies, or curated semantics that should be a Data Product?',
      '<b>Check tenant foundation:</b> BDC assumes an integrated BTP/BDC foundation (identity, tenancy) — confirm that exists before promising a lift.',
      '<b>Scope the migration:</b> the CSV bridges become Data Product publications; existing Datasphere models are kept and republished, not rebuilt.',
      '<b>Why senior:</b> you evaluate BDC as a governance and platform decision first — a product purchase does not fix a process that exports semantics-free copies.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Where does governance live in a BDC architecture, and why does that matter for a regulated industry?',
    a: [
      '<b>Where:</b> at the publication boundary — Data Products carry the governed definitions (semantics, access, versioning), and Foundation Services carries identity/tenant integration underneath.',
      '<b>Why it matters:</b> in a regulated industry the question is never "who can see this table" but "which published, versioned definition was a consumer entitled to, and when" — Data Products answer that with lineage and versions.',
      '<b>What to warn about:</b> teams that treat BDC as storage and keep side-channels (direct grants, ad-hoc exports) re-create the ungoverned path the platform exists to remove.',
      '<b>Why senior:</b> it locates governance at a boundary you can audit, and names the anti-pattern that quietly defeats it.'
    ],
    followup: 'Expect "what about row-level security inside a Data Product?" — DAC/semantic governance still applies in Datasphere; the product publishes what is permitted, consumers cannot bypass the boundary.'
  }
]

export default {
  id: 'm4l1',
  title: 'BDC Architecture: Foundation Services & Data Products',
  subtitle: 'The airport authority above three terminals — Foundation Services, Data Products and Insight Apps, and why BDC is a layer, not a fourth silo.',
  duration: '25 min',
  tags: ['BDC', 'Architecture'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}