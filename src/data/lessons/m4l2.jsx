/**
 * Module 4, Lesson 2 — BDC Foundation Layer vs. Datasphere Object Store
 * Converted to the flow format (m2l1 template): same id `m4l2`, so the hash
 * URL, completedLessons.m4l2 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the divergence scenario in "Practice", cheat sheet +
 * interview in Reference.
 */
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service — the governed workshop layer whose spaces host the [[Object Store]], modelling, [[DAC]] and exposure.' },
  { term: 'Object Store', def: 'HANA-backed tables inside governed [[SAP Datasphere]] spaces — where modelling, [[DAC]] and exposure happen. The workshop shelf: built for working.' },
  { term: 'Foundation Layer', def: 'Open columnar storage managed by [[BDC]] (Delta Lake / [[Parquet]]) where published data products live for Spark-scale scans and sharing. The shared vault: built for distributing.' },
  { term: 'Delta Lake', def: 'Open columnar table format with transactional history — what the Foundation Layer stores so Spark and open-protocol readers scan it efficiently without proprietary coupling.' },
  { term: 'Parquet', def: 'The columnar file format underneath Delta Lake — open, scan-optimised, engine-neutral.' },
  { term: 'BDC', def: 'SAP Business Data Cloud — the managed layer whose Foundation Layer is the vault; see Lesson 4.1.' },
  { term: 'Data Product', def: 'The publication unit: a versioned, governed bundle published from the Object Store to the Foundation Layer. Publication is a decision with an owner and a consumer — not a storage habit.' },
  { term: 'Publication Boundary', def: 'The one deliberate point where governed Object Store content is published as a Data Product — everything beyond it is a copy with a deletion policy attached.' },
  { term: 'DAC', def: 'Data Access Control — row-level security that lives in Datasphere spaces (Lesson 3.4); foundation storage does not host it.' },
  { term: 'Data Lake Files', def: 'Cold storage tier for history nobody queries — pushing cold data there is consolidation by architecture, not by copy.' },
  { term: 'Drift', def: 'What every unexplained copy becomes: two "live" implementations diverging until numbers disagree. One canonical home per dataset; everything else is a copy with a deletion policy attached.' }
]

const visuals = (
  <>
    <Section title="Workshop shelf vs. shared vault">
      <p className="mb-3 text-sm text-slate-300">
        Same sales data, two homes with different jobs. The <b><G>Object Store</G></b> is the workshop shelf: HANA-backed,
        inside governed <G>SAP Datasphere</G> spaces, where modelling, <G>DAC</G> and exposure happen. The <b><G>Foundation Layer</G></b>{' '}
        is the shared vault: open <G>Delta Lake</G> / <G>Parquet</G> columnar storage managed by <G>BDC</G>, where published
        products live for Spark-scale scans and sharing. Format follows workload — governed semantic queries versus open
        analytical scans.
      </p>
    </Section>
    <Section title="How data flows between the two stores">
      <Mermaid
        chart={`flowchart LR
subgraph DS["Datasphere (workshop)"]
OS[("Object Store<br/>HANA-backed tables<br/>governed spaces")]
MDL[Modelling · DAC · exposure]
end
subgraph FL["BDC Foundation Layer (vault)"]
DPX[("Published Data Products<br/>Delta Lake / Parquet")]
SPK[Spark / ML scans<br/>open-protocol readers]
end
OS --> MDL
MDL -->|"deliberate publication:<br/>Data Product, versioned"| DPX
DPX --> SPK
DPX -.->|"cold history"| DL[("Data Lake Files")]
style OS fill:#E8F1FF,stroke:#4FA8FF
style DPX fill:#EAFBF3,stroke:#3DD68C`}
        caption="One direction that matters: publish from the workshop into the vault. Copies without consumers become drift; cold history gets pushed to Data Lake Files."
      />
    </Section>
    <Section title="Side by side">
      <CompareTable
        columns={['', 'Object Store (Datasphere)', 'Foundation Layer (BDC)']}
        rows={[
          ['Storage format', 'HANA-backed, optimised for the Datasphere engine', 'Delta Lake / Parquet — open columnar'],
          ['Governance', 'Spaces, DAC, exposure — built in', 'Publication boundary: products carry what was governed before publication'],
          ['Workload', 'Semantic queries, pushdown, modelling', 'Spark-scale scans, ML, open-protocol sharing'],
          ['Who writes', 'Modelling/replication inside the space', 'Deliberate Data Product publication from the Object Store'],
          ['Failure mode if misused', 'Running scans here for everything: HANA cost grows', 'Publishing everything "for safekeeping": copies without consumers become drift']
        ]}
      />
    </Section>
    <Section title="Decision tree — where does this dataset live?">
      <Mermaid
        chart={`flowchart TD
Q([Dataset]) --> Q1{Who consumes it?}
Q1 -->|Inside Datasphere / SAC| OS[Object Store<br/>model + expose there]
Q1 -->|Spark / ML / open readers| Q2{Is it published<br/>as a Data Product?}
Q2 -->|Yes| FL[Foundation Layer<br/>consume the product]
Q2 -->|No - 'just in case'| STOP[Do NOT publish<br/>copies without consumers = drift]
Q1 -->|Nobody now, but history must persist| DL[Data Lake Files<br/>cold tier]
style OS fill:#E8F1FF,stroke:#4FA8FF
style FL fill:#EAFBF3,stroke:#3DD68C
style STOP fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
        caption="One canonical home per dataset: workshop for governed work, vault for published consumption, lake files for cold history — and no speculative copies."
      />
    </Section>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a governance exercise">
      Work the scenario in the Prove it tab and the q4 interview question aloud: the same sales model implemented twice,
      both "live". Decide in order — measure divergence, name the canonical home, remediate the duplicate.
    </Callout>
    <Section title="Remediation checklist (self-check)">
      <CompareTable
        columns={['Step', 'What you do', 'Symptom if skipped']}
        rows={[
          ['1. Measure divergence', 'Compare a recent period from both implementations', 'You refactor calmly during an incident'],
          ['2. Name the canonical home', 'The governed semantic definition owns the business rule', 'Two teams argue about whose "revenue" is right'],
          ['3. Remove duplicate derivation', 'Spark consumes the published product; it does not re-derive semantics', 'The next pricing change lands in one store only']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Storage cheat sheet">
      <Code lang="bash" title="One canonical home per dataset">
        {`# Object Store (Datasphere)   -> governed semantic work:
#   modelling, DAC, exposure, SAC consumption
#
# Foundation Layer (BDC)      -> published consumption:
#   Data Products in Delta Lake / Parquet, Spark-scale scans
#
# Data Lake Files             -> cold history nobody queries
#
# Publication rule:
#   a Data Product has an OWNER and a NAMED CONSUMER.
#   "For safekeeping" is not a consumer. Copies without
#   consumers become drift. (Storage-tiering cost angle:
#   hot in HANA where work happens, open columnar where
#   scans happen, object storage for cold.)`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner">
      "The Object Store is the workshop where semantics are built and secured; the Foundation Layer is the vault where
      products are published in open format for scale and sharing. One canonical home per dataset — everything else is
      a copy with a deletion policy attached."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between the Datasphere Object Store and the BDC Foundation Layer?',
    a: [
      '<b>Object Store:</b> HANA-backed tables inside governed Datasphere spaces — where modelling, DAC and exposure happen.',
      '<b>Foundation Layer:</b> open columnar storage (Delta Lake / Parquet) managed by BDC — where published data products live for Spark-scale scans and sharing.',
      '<b>One line:</b> "The workshop shelf versus the shared vault — one is for working, the other is for distributing."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why do the two stores use different file formats?',
    a: [
      '<b>Object Store:</b> HANA-backed formats optimized for the Datasphere engine — semantic queries, pushdown, governed access.',
      '<b>Foundation Layer:</b> Delta Lake / Parquet — open, columnar formats that Spark and open-protocol readers scan efficiently without proprietary coupling.',
      '<b>The principle:</b> format follows workload — governed semantic queries versus open analytical scans.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'When would you publish data from the Object Store into the Foundation Layer?',
    a: [
      '<b>Trigger:</b> a consumer outside Datasphere needs it — Spark/ML workloads, open-protocol sharing, large analytical scans.',
      '<b>The method:</b> deliberate publication as a Data Product — versioned, governed, with a named consumer.',
      '<b>The anti-trigger:</b> "for safekeeping" or "for backup" — those are copies without consumers, and they become drift.',
      '<b>Land it:</b> "Publication is a decision with an owner and a consumer, not a storage habit."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'You discover the same sales model implemented twice: once as Datasphere analytic models, once as PySpark transformations writing to the Foundation Layer. Both are "live". What do you do?',
    a: [
      '<b>First, measure divergence:</b> compare a recent period from both — if numbers already differ, you have an incident, not a refactor.',
      '<b>Name the canonical home:</b> the governed semantic definition (Datasphere) owns the business rule; the Spark copy exists only if a consumer genuinely needs foundation-resident data.',
      '<b>Remediate:</b> keep one definition, publish it deliberately to the Foundation Layer if needed — the Spark side consumes the published product instead of re-deriving semantics.',
      '<b>Why senior:</b> you detect drift first, resolve ownership second, and remove the duplicate derivation third — in that order.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Leadership wants "all data in one place" and proposes consolidating everything into the Foundation Layer. How do you respond?',
    a: [
      '<b>Reframe:</b> "one place" is a governance goal, not a storage goal. Consolidating <em>governance</em> (one publication boundary, one identity) is right; consolidating <em>storage</em> means running governed semantic workloads on scan-optimized open storage — bad at both jobs.',
      '<b>Evidence:</b> DAC row-level security, space governance and exposure semantics live in Datasphere; foundation storage does not host them.',
      '<b>The compromise that works:</b> one canonical home per dataset (decision tree), one publication boundary (Data Products), and cold data pushed to Data Lake Files — consolidation by architecture, not by copy.',
      '<b>Why senior:</b> you agree with the intent, reject the mechanism, and offer the architecture that actually delivers the intent.'
    ],
    followup: 'Expect "what about cost?" — answer with the storage-tiering angle: hot in HANA where work happens, open columnar where scans happen, object storage for cold — cost follows placement, not consolidation.'
  }
]

export default {
  format: 'flow',
  id: 'm4l2',
  level: 'Module 4 · Business Data Cloud',
  title: 'BDC Foundation Layer vs. Datasphere Object Store',
  subtitle: 'The workshop shelf vs. the shared vault — HANA-backed governed storage versus open Delta/Parquet foundation, and why every unexplained copy is drift.',
  duration: '20 min',
  prerequisites: ['m4l1'],
  objectives: [
    'Contrast the two stores: HANA-backed governed Object Store vs open Delta/Parquet Foundation Layer',
    'State the publication rule: a Data Product has an owner and a named consumer — "safekeeping" is not a consumer',
    'Apply the decision tree: one canonical home per dataset, cold data to Data Lake Files',
    'Remediate duplicate implementations in order: measure divergence, name the canonical home, remove the duplicate derivation'
  ],
  problem: {
    title: 'The same sales model, implemented twice — both "live"',
    situation: 'ClearSpring Water\'s sales model now exists in two places: as [[SAP Datasphere]] analytic models in the [[Object Store]], and as PySpark transformations writing to the [[BDC]] [[Foundation Layer]]. Both refresh nightly. Both are "live". Last month the two stores disagreed on June revenue by a rounding that turned out to be a pricing-rule difference — nobody knew which was right. The workshop shelf and the shared vault were doing the same job, badly.',
    predict: 'What is the first step when you find duplicate live implementations?',
    choices: [
      { id: 'measure', label: 'Measure divergence: compare a recent period from both — if numbers differ, it is an incident, not a refactor', hint: 'Hold that thought. Detect drift first, resolve ownership second, remove the duplicate third — in that order.' },
      { id: 'delete', label: 'Delete one immediately', hint: 'Hold that thought. Deleting without measuring divergence hides an incident and breaks a consumer.' },
      { id: 'both', label: 'Keep both — redundancy is good', hint: 'Hold that thought. Two live derivations of one business rule are drift waiting for a pricing change.' }
    ],
    hint: 'Every unexplained copy is drift. One canonical home per dataset.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: where does this dataset live?',
    instruction: 'Tap one answer per dataset. Wrong answers explain why.',
    decisions: [
      {
        id: 'sac', question: 'A dataset consumed only by SAC stories over Datasphere spaces, with row-level security. Where does it live?',
        options: [
          { id: 'os', label: 'Object Store — model, secure (DAC) and expose there', correct: true, why: 'Governed semantic work lives in Datasphere; the Foundation Layer does not host DAC or space governance.' },
          { id: 'fl', label: 'Foundation Layer — publish it there for speed', hint: 'Publishing without a foundation consumer is a copy with no reader — drift, and the scans are not the workload here.' },
          { id: 'both', label: 'Both — publish and keep the original', hint: 'One canonical home per dataset; the publication would need a named Databricks/open-reader consumer that does not exist.' }
        ],
        reveal: 'Right — the workshop shelf for governed work; nothing speculative leaves the building.'
      },
      {
        id: 'spark', question: 'A Spark/ML workload needs sales history for feature engineering, and nobody inside Datasphere needs it at scan scale. Where?',
        options: [
          { id: 'fl', label: 'Foundation Layer — published as a Data Product with the ML team as named consumer', correct: true, why: 'A real consumer outside Datasphere is exactly the publication trigger: versioned, governed, owned.' },
          { id: 'os', label: 'Object Store — Spark can read HANA tables directly', hint: 'Spark-scale scans on the workshop shelf grow HANA cost against data gravity; that is what the vault is for.' },
          { id: 'dl', label: 'Data Lake Files — cold tier', hint: 'Cold storage is for history nobody queries; an active ML consumer needs the scan-optimised published product.' }
        ],
        reveal: 'Right — publication is a decision with an owner and a consumer, not a storage habit.'
      },
      {
        id: 'cold', question: 'Five years of transaction history nobody queries, kept only for compliance. Where?',
        options: [
          { id: 'dl', label: 'Data Lake Files — the cold tier', correct: true, why: 'Cold data pushed to lake files is consolidation by architecture, not by copy — cost follows placement.' },
          { id: 'fl', label: 'Foundation Layer — the vault holds everything', hint: 'The vault is for published consumption; parking cold data there is safekeeping-by-another-name.' },
          { id: 'os', label: 'Object Store — keep it with the live tables', hint: 'HANA is the most expensive place to store history nobody queries.' }
        ],
        reveal: 'Right — hot where work happens, open columnar where scans happen, object storage for cold.'
      }
    ],
    success: 'One canonical home per dataset: workshop for governed work, vault for published consumption, lake files for cold history — and no speculative copies.'
  },
  explanation: {
    analogy: {
      title: 'the workshop shelf and the shared vault',
      text: 'Same sales data, two homes with different jobs. The <b>[[Object Store]]</b> is the workshop shelf: HANA-backed tables inside governed [[SAP Datasphere]] spaces, where modelling, [[DAC]] and exposure happen — built for <em>working</em>. The <b>[[Foundation Layer]]</b> is the shared vault: open [[Delta Lake]] / [[Parquet]] columnar storage managed by [[BDC]], where published products live for Spark-scale scans and sharing — built for <em>distributing</em>. Format follows workload: governed semantic queries versus open analytical scans.',
      breaksDown: 'The trap: publishing to the vault "for safekeeping" or keeping a second implementation "just in case". Every copy without a named consumer becomes [[Drift]] — two live derivations of one business rule, diverging until a pricing change lands in one store only and the numbers disagree. One canonical home per dataset — everything else is a copy with a deletion policy attached.'
    },
    why: 'Leadership\'s "all data in one place" is a governance goal, not a storage goal. Consolidating governance (one publication boundary, one identity) is right; consolidating storage means running governed semantic workloads on scan-optimised open storage — bad at both jobs. DAC, space governance and exposure semantics live in Datasphere; foundation storage does not host them.',
    how: 'One canonical home per dataset, decided by consumer: inside Datasphere/SAC → [[Object Store]] with modelling, [[DAC]] and exposure; Spark/ML/open readers → [[Foundation Layer]], but only as a deliberately published [[Data Product]] with an owner and a named consumer; cold history → [[Data Lake Files]]. Publication flows one way that matters: from workshop to vault, as a versioned product — consumers pin versions, and the product carries what was governed before publication. Duplicate live implementations are remediated in order: measure divergence first (numbers differing = incident, not refactor), name the canonical home (the governed semantic definition owns the business rule), then remove the duplicate derivation (the Spark side consumes the published product instead of re-deriving semantics). (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      '[[Object Store]] = HANA-backed governed workshop; [[Foundation Layer]] = open [[Delta Lake]]/[[Parquet]] vault.',
      'Publication rule: a [[Data Product]] has an owner and a named consumer — "safekeeping" is not a consumer.',
      'One canonical home per dataset; cold history to [[Data Lake Files]]; every unexplained copy is [[Drift]].',
      'Duplicate implementations: measure divergence → name the canonical home → remove the duplicate derivation.'
    ],
    alasqlNote: 'This lesson has no sandbox — the deliverable is the placement decision. The Practice lab is a remediation self-check; a simulation of governance reviews, not a real tenant.'
  },
  visuals,
  practice: {
    title: 'Work ticket: the double-implemented sales model',
    complaint: 'ClearSpring\'s data team discovers the sales model exists twice — Datasphere analytic models AND PySpark transformations writing to the Foundation Layer — both "live", and last month the two disagreed on June revenue. Leadership now wants "all data in one place" and proposes consolidating everything into the Foundation Layer.',
    data: 'The duplicate-implementation scenario plus the remediation checklist and decision tree. No sandbox: the deliverable is the ordered response — measure, name, remediate.',
    task: 'Work the remediation aloud in order: 1) what do you measure first and why; 2) which store owns the business rule and why; 3) what happens to the PySpark derivation; 4) how do you answer leadership\'s consolidation proposal without saying no to the intent.',
    hint: 'Detect drift first, resolve ownership second, remove the duplicate derivation third — in that order. And reframe: "one place" is a governance goal, not a storage goal.',
    answer: '1) Compare a recent period from both stores — numbers differing means incident, not refactor. 2) The governed semantic definition (Datasphere Object Store) owns the business rule; DAC and exposure semantics live there. 3) The Spark side consumes the published Data Product instead of re-deriving semantics — one definition, deliberately published if the foundation consumer genuinely needs it. 4) Agree with the intent, reject the mechanism: one canonical home per dataset, one publication boundary, cold data to Data Lake Files — consolidation by architecture, not by copy.',
    impact: 'Drift is detected before it becomes a board-meeting incident; the vault holds published products with owners, not speculative copies; and cost follows placement — hot in HANA where work happens, open columnar where scans happen, lake files for cold.',
    lab
  },
  failureScenario: {
    title: 'Two live implementations — the June revenue incident',
    setup: 'ClearSpring\'s sales model is implemented twice: Datasphere analytic models and PySpark transformations writing to the Foundation Layer. Both refresh nightly; nobody owns the boundary.',
    breakAction: 'A pricing-rule change lands in one store only. June revenue differs by a rounding that is actually a rule difference — and both dashboards stay "live", each confidently wrong depending on which store it reads.',
    consequence: 'Stakeholders see two numbers for one month; the incident is discovered by accident, not by design; and every future change risks the same split. This is [[Drift]]: copies without a canonical home.',
    fix: 'Measure divergence, name the canonical home (the governed semantic definition owns the rule), and remove the duplicate derivation — the Spark side consumes the published [[Data Product]]. One canonical home per dataset; publication has an owner and a named consumer; cold data goes to [[Data Lake Files]].'
  },
  assessment: {
    scenario: 'ClearSpring\'s CDO says: "Consolidate everything into the [[Foundation Layer]] — one place for all data, simpler governance, lower cost."',
    questions: [
      {
        id: 'q1', q: 'What is the strongest response?',
        options: [
          { id: 'a', label: 'Agree — one storage location simplifies everything' },
          { id: 'b', label: 'Reframe: "one place" is a governance goal — consolidate governance (one publication boundary, one identity), keep one canonical home per dataset by workload: Object Store for governed semantics, Foundation Layer for published scans, Data Lake Files for cold' },
          { id: 'c', label: 'Refuse — consolidation is never right' }
        ],
        correct: 'b',
        why: 'Agree with the intent, reject the mechanism, and offer the architecture that delivers it. DAC and space governance live in Datasphere; foundation storage does not host them.'
      },
      {
        id: 'q2', q: 'What does the storage-tiering answer to "what about cost?" look like?',
        options: [
          { id: 'a', label: 'Hot in HANA where work happens, open columnar where scans happen, object storage for cold — cost follows placement, not consolidation' },
          { id: 'b', label: 'One storage format is always cheapest' },
          { id: 'c', label: 'Cost is not an architecture concern' }
        ],
        correct: 'a',
        why: 'Cost follows placement: the tiers exist because the workloads differ — that is the whole architecture.'
      }
    ],
    modelAnswer: 'One canonical home per dataset, decided by consumer: [[Object Store]] for governed semantic work (modelling, [[DAC]], exposure), [[Foundation Layer]] for deliberately published [[Data Product]]s with named consumers (Spark-scale scans, open sharing), [[Data Lake Files]] for cold history. Duplicates are remediated in order — measure divergence, name the canonical home, remove the duplicate derivation. (Platform specifics Unverified against current SAP documentation.)',
    rubric: [
      'I can contrast the two stores and why the formats differ.',
      'I can state the publication rule: owner + named consumer.',
      'I can apply the decision tree to SAC, Spark and cold data.',
      'I can remediate duplicate implementations in the right order.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Object Store vs Foundation Layer roles, Delta Lake/Parquet formats, publication discipline and storage tiering — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}