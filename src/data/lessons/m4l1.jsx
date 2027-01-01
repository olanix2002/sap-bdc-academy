/**
 * Module 4, Lesson 1 — BDC Architecture: Foundation Services & Data Products
 * Converted to the flow format (m2l1 template): same id `m4l1`, so the hash
 * URL, completedLessons.m4l1 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the placement check in "Practice", cheat sheet +
 * interview in Reference.
 */
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'BDC', def: 'SAP Business Data Cloud: the managed layer above [[SAP Datasphere]], [[SAC]] and [[SAP Databricks]] — Foundation Services plus Data Products plus Insight Apps. A layer that makes three platforms behave as one, not a fourth silo.' },
  { term: 'Foundation Services', def: 'The managed substrate of [[BDC]]: identity, tenant integration, governed data foundation. You provision and integrate the tenant; you do not operate it.' },
  { term: 'Data Product', def: 'A packaged, governed, versioned bundle of data plus semantics, published once and consumed by many. The publication boundary between platforms — published currency, not a copy of everything.' },
  { term: 'Insight App', def: 'Ready-to-use analytics built on published Data Products — outcomes (dashboards, embedded content) without modelling them.' },
  { term: 'SAP Datasphere', def: 'The modelling and governance surface: a consumer of Data Products, not a replacement for [[BDC]]. Module 3 still stands.' },
  { term: 'SAC', def: 'SAP Analytics Cloud — planning and visualization; a consumer of Data Products and the home of Insight Apps.' },
  { term: 'SAP Databricks', def: 'The Spark/ML engine of the foundation (Lesson 4.5) — a consumer of Data Products; PySpark pipelines live there, not in [[BDC]] proper.' },
  { term: 'Semantic Governance', def: 'One governed definition per metric, published through Data Products — consumers cannot bypass the boundary; DAC and semantic rules still apply in Datasphere.' },
  { term: 'DAC', def: 'Data Access Control — row-level security in Datasphere (Lesson 3.4); it still applies when a model is published as a Data Product.' },
  { term: 'Silo (anti-pattern)', def: 'Rebuilding the same data for each platform with CSV exports and parallel ETL — the thing [[BDC]] exists to remove: no CSV hop, no fourth silo.' }
]

const visuals = (
  <>
    <Section title="The airport — the metaphor that carries the whole architecture">
      <p className="mb-3 text-sm text-slate-300">
        Think of <b><G>BDC</G></b> as an airport authority that sits above three terminals. <b>Foundation Services</b> is the
        shared infrastructure: runways, fuel, customs, security — the things no terminal builds twice. <b>Data Products</b>{' '}
        are the cargo manifests: standardised, governed, tracked shipments that any terminal can pick up without
        renegotiating. <b>Insight Apps</b> are the passenger services: ready-made, built on top of the cargo, sold to
        end users.
      </p>
    </Section>
    <Section title="The layers on one page">
      <Mermaid
        chart={`flowchart TD
subgraph TOP["Business layer"]
IA[Insight Apps<br/>ready-to-use analytics]
end
subgraph MID["Publication layer"]
BB[Data Products<br/>governed + versioned]
end
subgraph FOUND["Foundation Services"]
FS[Identity · tenant integration · governed data foundation]
end
subgraph CONS["Consumers"]
DS[SAP Datasphere<br/>modelling & governance]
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
# Foundation Services -> the substrate (identity, tenant integration)
# Data Products -> the published currency (governed, versioned)
# Insight Apps -> ready-to-use outcomes on top
#
# Consumers (Datasphere, Databricks, SAC) read Data Products.
# There is no CSV hop, no fourth silo, no parallel ETL stack.`}
      </Code>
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
    q: 'What is SAP Business Data Cloud (BDC), in one breath?',
    a: [
      '<b>One breath:</b> a managed platform layer that sits above SAP Datasphere, SAC and Databricks — Foundation Services plus Data Products plus Insight Apps — so the three behave as one platform.',
      '<b>Why it exists:</b> before BDC, integrating these three meant exports, parallel ETL and duplicated definitions; BDC makes governed definitions the currency.',
      '<b>What it is NOT:</b> not a Datasphere replacement, not a Spark runtime, not a visualization tool.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is a Data Product?',
    a: [
      '<b>Plain English:</b> a packaged unit of data + semantics that is governed, versioned, and published once for many consumers.',
      '<b>Why versioning matters:</b> consumers pin a version; a breaking change is a published event, not a surprise — the contract is explicit.',
      '<b>Analogy:</b> a cargo manifest — standardised, tracked, picked up by any terminal without renegotiation.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How does BDC differ from just using Datasphere?',
    a: [
      '<b>Scope:</b> Datasphere is one modelling/governance surface; BDC spans Datasphere + SAC + Databricks with a shared managed foundation.',
      '<b>Publication boundary:</b> BDC introduces Data Products as the governed publication currency between platforms; Datasphere alone keeps consumption inside its own spaces/exposures.',
      '<b>When you need BDC:</b> when Databricks workloads, ready-made Insight Apps, or cross-platform consumption of one definition are on the table.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A client says "we already have Datasphere — why would we buy BDC?" Give a balanced answer.',
    a: [
      '<b>Validate the premise:</b> if all consumption is inside Datasphere spaces and SAC, BDC adds little today — say so honestly.',
      '<b>Name the triggers:</b> Spark/ML at scale (Databricks workloads), ready-made Insight Apps instead of custom dashboards, and governed cross-platform publication of one definition.',
      '<b>Frame the cost:</b> BDC is a managed-layer commitment (tenant, provisioning, consumption model) — it pays when the three-platform problem is real.',
      '<b>Why senior:</b> you do not sell the layer; you price it against the triggers that make it worth owning.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How would you governance-model Data Products across domains — who publishes, who consumes, and how do breaking changes get handled?',
    a: [
      '<b>Publishing ownership:</b> a domain owns its product (Sales publishes sales semantics); publication is a deliberate act with a named owner, not a side effect.',
      '<b>Consumption contract:</b> consumers pin versions; the product documents its semantics (metrics, dimensions, DAC inheritance) so consumers know exactly what they get.',
      '<b>Breaking changes:</b> versioned deliberately — new major version, consumers migrate on their schedule; no silent semantics swaps under a pinned version.',
      '<b>Governance boundary:</b> DAC and access rules still apply at consumption; publishing a product does not publish around security.',
      '<b>Why senior:</b> it treats Data Products as contracts with owners and versioning — the platform mechanism only works if the organisation decides who owns the boundary.'
    ]
  }
]

export default {
  format: 'flow',
  id: 'm4l1',
  level: 'Module 4 · Business Data Cloud',
  title: 'BDC Architecture: Foundation Services & Data Products',
  subtitle: 'The airport authority above three terminals — Foundation Services, Data Products and Insight Apps, and why BDC is a layer, not a fourth silo.',
  duration: '25 min',
  prerequisites: ['m3l7'],
  objectives: [
    'Name the three BDC layers and what you touch when: Foundation Services, Data Products, Insight Apps',
    'Define a Data Product: packaged, governed, versioned data + semantics, published once',
    'State what BDC is NOT: not a Datasphere replacement, not Spark, not visualization',
    'Place statements correctly between BDC layers and Datasphere/SAC/Databricks proper'
  ],
  problem: {
    title: 'Three terminals, three languages',
    situation: 'ClearSpring Water runs [[SAP Datasphere]] for modelling, [[SAC]] for dashboards, and is about to add Spark/ML on [[SAP Databricks]]. Each platform already has its own copy of "revenue", its own export pipeline, and its own definition of the same metric — three terminals speaking three languages, bridged by CSV files. The vendor\'s answer is [[BDC]]: an airport authority above the terminals, where [[Data Product]]s are the cargo manifests every terminal can pick up.',
    predict: 'What does BDC replace in this picture?',
    choices: [
      { id: 'csv', label: 'The CSV exports and parallel ETL between platforms — governed definitions become the shared currency', hint: 'Hold that thought. No CSV hop, no fourth silo — but each terminal still does its own job.' },
      { id: 'ds', label: 'SAP Datasphere modelling', hint: 'Hold that thought. Module 3 still stands — BDC is not a Datasphere replacement.' },
      { id: 'sac', label: 'SAC visualization', hint: 'Hold that thought. SAC is a consumer of Data Products, not something BDC deletes.' }
    ],
    hint: 'BDC is a layer that makes three platforms behave as one — not a fourth silo.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which layer, and what belongs where',
    instruction: 'Tap one answer per statement. Wrong answers explain why.',
    decisions: [
      {
        id: 'substrate', question: 'The managed identity and tenant-integration layer under everything. Which BDC layer?',
        options: [
          { id: 'fs', label: 'Foundation Services', correct: true, why: 'The substrate: identity, tenant integration, governed data foundation — you provision it, you do not operate it.' },
          { id: 'dp', label: 'Data Products', hint: 'Data Products are published content, not the managed substrate underneath.' },
          { id: 'none', label: 'None — it is BTP\'s job', hint: 'BTP hosts the tenant, but Foundation Services is the BDC-managed layer above it.' }
        ],
        reveal: 'Right — the runway: no terminal builds it twice.'
      },
      {
        id: 'currency', question: 'A versioned, governed bundle of sales semantics published for reuse by SAC, Databricks and Datasphere. Which layer?',
        options: [
          { id: 'dp', label: 'Data Product', correct: true, why: 'Packaged, governed, versioned data + semantics — published once, consumed by many.' },
          { id: 'ia', label: 'Insight App', hint: 'Insight Apps are ready-to-use outcomes built ON products — not the published currency itself.' },
          { id: 'ds', label: 'A Datasphere exposed view', hint: 'A Datasphere exposure stays inside Datasphere; publishing across platforms is the Data Product boundary.' }
        ],
        reveal: 'Right — the cargo manifest: standardised, tracked, picked up without renegotiation.'
      },
      {
        id: 'pyspark', question: 'A PySpark feature pipeline over shared tables. Which layer?',
        options: [
          { id: 'none', label: 'None — SAP Databricks proper (Lesson 4.5)', correct: true, why: 'BDC is not a Spark runtime; the pipeline lives in Databricks and consumes Data Products.' },
          { id: 'fs', label: 'Foundation Services', hint: 'Foundation Services is the managed substrate — not where customer pipelines run.' },
          { id: 'dp', label: 'A Data Product', hint: 'The product is the published currency; the pipeline that consumes it lives in Databricks.' }
        ],
        reveal: 'Right — terminals do their own work; the manifests let them speak one language.'
      }
    ],
    success: 'The airport now makes sense: runway (Foundation Services), cargo manifests (Data Products), passenger services (Insight Apps) — and terminals that finally speak one language.'
  },
  explanation: {
    analogy: {
      title: 'the airport authority',
      text: '<b>[[BDC]]</b> is an airport authority that sits above three terminals. <b>Foundation Services</b> is the shared infrastructure: runways, fuel, customs, security — the things no terminal builds twice. <b>[[Data Product]]s</b> are the cargo manifests: standardised, governed, tracked shipments that any terminal can pick up without renegotiating. <b>Insight Apps</b> are the passenger services: ready-made, built on top of the cargo, sold to end users.',
      breaksDown: 'The mental model that breaks at interviews: treating BDC as a fourth silo or a Datasphere replacement. It is the layer that makes Datasphere, SAC and Databricks behave as one platform — and the governance boundary where Data Products are published. The [[Silo (anti-pattern)]] was three terminals bridged by CSV exports and parallel ETL; the manifests remove the bridge, not the terminals.'
    },
    why: 'Before BDC, integrating Datasphere, SAC and Databricks meant exports, parallel ETL and duplicated definitions. BDC makes governed definitions the shared currency: one revenue metric, published once, consumed everywhere.',
    how: 'Foundation Services is the managed substrate (identity, tenant integration, governed data foundation) — you provision and integrate the tenant, you do not operate it. Data Products are packaged, governed, versioned bundles of data plus semantics, published once for many consumers — consumers pin versions, so breaking changes are published events, not surprises. Insight Apps are ready-to-use analytics on top of products. Consumers — Datasphere, Databricks, SAC — read Data Products: there is no CSV hop, no fourth silo, no parallel ETL stack. What BDC is NOT: not a Datasphere replacement (Module 3 still stands), not a Spark runtime (that is Databricks), not a visualization tool (that is SAC). (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      'Three layers: [[Foundation Services]] (substrate), [[Data Product]] (published currency), [[Insight App]] (ready-made outcome).',
      'Consumers read products: [[SAP Datasphere]], [[SAP Databricks]], [[SAC]] — one language, no exports.',
      'Versioning is the contract: consumers pin versions; breaking changes are published events.',
      'BDC ≠ silo: it is the managed layer + governance boundary where products are published.'
    ],
    alasqlNote: 'Architecture lesson: the Practice lab is a placement check over five statements — a simulation of interview defence, not a real tenant.'
  },
  visuals,
  practice: {
    title: 'Work ticket: sort ClearSpring\'s five architecture statements',
    complaint: 'ClearSpring\'s architecture review must place five statements before buying anything: the managed identity layer, a versioned sales-semantics bundle, a ready-to-run analytics app, space row-level security, and a PySpark feature pipeline. Teams disagree about which are BDC layers and which belong to Datasphere, SAC or Databricks proper.',
    data: 'Five statements and the placement table (statement → belongs to). No sandbox: the deliverable is correct placement plus a defence line for each.',
    task: 'For each statement decide: Foundation Services, Data Product, Insight App, or none of the above (Datasphere/SAC/Databricks proper). Be ready to defend each in an interview.',
    hint: 'Ask two questions per statement: is it the managed substrate under everything? is it published content with an owner and a version? Or is it a consumer platform\'s own job?',
    answer: 'Identity/tenant layer → Foundation Services. Versioned governed sales bundle → Data Product. Ready-to-run analytics → Insight App. Row-level security for a space → none, Datasphere DAC (Lesson 3.4). PySpark pipeline → none, SAP Databricks (Lesson 4.5).',
    impact: 'Correct placement is the difference between buying a layer that removes the CSV bridges and building a fourth silo — and in an interview it shows you know what BDC is not.',
    lab
  },
  failureScenario: {
    title: 'The fourth silo — BDC as "just another platform"',
    setup: 'ClearSpring treats [[BDC]] as a fourth silo: modelling teams publish to it, but each platform keeps its own definitions, exports keep flowing, and nothing pins a version.',
    breakAction: 'Three terminals, three languages, and a new airport that nobody speaks: revenue is redefined per platform, updates arrive silently, and the "unified" layer becomes another bridge to maintain.',
    consequence: 'The organisation pays for a managed layer and still maintains duplicate definitions — the exact CSV/parallel-ETL problem BDC exists to remove, now with one more system attached.',
    fix: 'Make [[Data Product]]s the currency: one owner per product, pinned versions for consumers, published breaking changes, and DAC/semantic governance still applying at consumption. The layer only works if the organisation decides who owns the boundary.'
  },
  assessment: {
    scenario: 'A client says: "we already have Datasphere and SAC — why would we buy [[BDC]]?" and another asks "is BDC replacing our Datasphere modelling?"',
    questions: [
      {
        id: 'q1', q: 'What is the balanced answer to the first question?',
        options: [
          { id: 'a', label: 'Validate the premise: if all consumption stays inside Datasphere/SAC, BDC adds little today; its triggers are Databricks workloads, Insight Apps, and governed cross-platform publication' },
          { id: 'b', label: 'BDC is always worth it — it is the new platform' },
          { id: 'c', label: 'BDC replaces Datasphere, so the question is moot' }
        ],
        correct: 'a',
        why: 'You price the layer against the triggers that make it worth owning — not sell it unconditionally.'
      },
      {
        id: 'q2', q: 'What is the answer to the second question?',
        options: [
          { id: 'a', label: 'Yes — modelling moves entirely into BDC' },
          { id: 'b', label: 'No — Module 3 still stands: Datasphere remains the modelling and governance surface; BDC is the foundation and publication boundary above it', hint: '' },
          { id: 'c', label: 'Only for Insight Apps' }
        ],
        correct: 'b',
        why: 'BDC is not a Datasphere replacement, not a Spark runtime, not a visualization tool — it is the managed layer that makes the three behave as one.'
      }
    ],
    modelAnswer: 'BDC = the managed layer above Datasphere + SAC + Databricks: [[Foundation Services]] (substrate), [[Data Product]]s (governed, versioned published currency), [[Insight App]]s (ready-made outcomes). Consumers read products — no CSV hop, no fourth silo. It is not a Datasphere replacement; it pays when Spark/ML, Insight Apps or cross-platform governed publication are real triggers, and it only works if products have owners and pinned versions. (Unverified against current SAP documentation.)',
    rubric: [
      'I can name the three layers and what you touch when.',
      'I can define a Data Product and explain versioning as the contract.',
      'I can state what BDC is NOT and name the silo anti-pattern.',
      'I can place statements between BDC layers and Datasphere/SAC/Databricks.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'BDC layer model (Foundation Services, Data Products, Insight Apps) and consumer relationships — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}