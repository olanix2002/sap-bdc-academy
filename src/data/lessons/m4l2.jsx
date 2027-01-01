/**
 * Module 4, Lesson 2 — BDC Foundation Layer vs. Datasphere Object Store
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the vault and the workshop shelf">
      <p>
        Two places to keep materials, for two different jobs:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">The Datasphere Object Store = the workshop shelf.</b> Where the modelling work
          happens: HANA-backed tables and spaces that Datasphere governs, secures (DAC) and exposes. Fast, transactional,
          semantic — it is where you <em>work</em>.
        </li>
        <li>
          <b className="text-accent">The BDC Foundation Layer = the shared vault.</b> Open, columnar storage (Delta Lake /
          Parquet on the foundation) that Databricks, SAC and partners read directly. It is built for <em>sharing and
          scale</em>: big analytical scans, Spark compute, open formats — not for hosting your modelling workspace.
        </li>
      </ul>
      <p className="mt-2">
        The confusion — and it is the single most common BDC architecture mistake — is treating the vault as a second
        workshop: copying modelling artefacts into it "for safekeeping", or rebuilding Datasphere semantics inside Spark.
        The shelf is for work; the vault is for distribution. Data that lives in both, without a reason, is duplicated
        data — and duplicated data drifts.
      </p>
      <Callout kind="gotcha" title="The duplication trap">
        Every byte copied from the Object Store into the Foundation Layer (or back) is a copy that needs a pipeline, a
        schedule, a monitor and a deletion policy. The mature pattern keeps <b>one canonical home per dataset</b> and
        publishes deliberately — not "keep everything everywhere".
      </Callout>
    </Analogy>

    <Section n={1} title="Why the two stores exist at all">
      <p>
        Because the workloads are opposites. Datasphere workloads are semantic, secured, per-space, and served to
        consumers through governed objects. Foundation workloads are open-format, columnar, scan-heavy, and served to
        Spark engines and open-protocol readers. One store optimized for both would be bad at both — hence two, with a
        deliberate publication path between them.
      </p>
    </Section>

    <Callout kind="note" title="The phrase to use carefully">
      People say data "lives in the Foundation Layer". More precisely: <b>published data products live there in open
      format; the working models stay in the Datasphere Object Store.</b> When you say "zero-copy" (Lesson 4.6), you are
      talking about this boundary — know exactly which side of it a copy sits on.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="Side-by-side comparison">
      <CompareTable
        columns={['', 'Datasphere Object Store', 'BDC Foundation Layer']}
        rows={[
          ['Purpose', 'Modelling workspace: governed spaces, semantic objects, exposure', 'Shared foundation: open storage for analytics, sharing, Spark scale'],
          ['File formats', 'HANA-backed tables and platform-managed storage', 'Delta Lake / Parquet (open columnar formats)'],
          ['Governance', 'Spaces, roles, DAC row-level security, published objects', 'Foundation-level identity + Data Product publication boundary'],
          ['Primary compute', 'Datasphere engine (pushdown, federation, flows)', 'SAP Databricks / open engines scanning columnar data'],
          ['Workload shape', 'Semantic queries, governed exposure, modelling runs', 'Large analytical scans, ML reads, open-protocol sharing'],
          ['When to use', 'Anything being modelled, secured or exposed to SAC', 'Data products being shared, scanned at scale, or consumed outside Datasphere']
        ]}
        caption="Two stores, two jobs. The mistake is not the split — it is copying without a reason."
      />
    </Section>

    <Section title="Decision flow — where should this dataset live?">
      <Mermaid
        chart={`flowchart TD
  D([Dataset / artefact]) --> Q1{Is it being modelled,<br/>secured or exposed<br/>to consumers?}
  Q1 -->|Yes| OS[Datasphere Object Store<br/>canonical home]
  Q1 -->|No| Q2{Is it shared, scanned at scale,<br/>or consumed by Spark/ML<br/>or open-protocol readers?}
  Q2 -->|Yes| FL[BDC Foundation Layer<br/>published as Data Product]
  Q2 -->|No| Q3{Is it cold, archival,<br/>or staging?}
  Q3 -->|Yes| DL[HANA Data Lake Files<br/>Lesson 4.3]
  Q3 -->|No| REV[Re-examine: you may not need a new store]
  OS -->|publish deliberately| FL
  style OS fill:#E8F1FF,stroke:#4FA8FF
  style FL fill:#EAFBF3,stroke:#3DD68C
  style DL fill:#FFF6DE,stroke:#F0AB00`}
        caption="One canonical home per dataset; the Foundation Layer receives deliberate publications, notEverything 'for safekeeping'."
      />
    </Section>

    <Section title="Common gotchas around duplication">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>Safekeeping copies:</b> mirroring Object Store tables into the Foundation Layer "just in case" — now two homes, one schedule to monitor, zero consumers of the copy.</li>
        <li><b>Rebuilding semantics in Spark:</b> re-implementing Datasphere model logic as PySpark transformations — two definitions of the same business fact, guaranteed to drift.</li>
        <li><b>Reverse ETL creep:</b> copying foundation data back into HANA tables without a consumer requirement — pay storage twice, govern it twice.</li>
        <li><b>The audit question that catches it:</b> "which of these two tables is canonical, and what breaks if we delete the other?" — if the answer is "nothing, but we are scared", delete it.</li>
      </ul>
    </Section>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="Placement exercise — one canonical home each">
      Assign each dataset to its canonical home (Object Store / Foundation Layer / Data Lake Files) and state the reason.
      The interview tab grades exactly this judgement.
    </Callout>
    <Section title="Placement self-check">
      <CompareTable
        columns={['Dataset', 'Canonical home', 'Reason']}
        rows={[
          ['Sales semantics modelled with DAC for SAC stories', 'Datasphere Object Store', 'Being modelled, secured, exposed — that is the workshop'],
          ['2 years of order history scanned nightly by a Spark churn model', 'Foundation Layer (Delta/Parquet)', 'Scan-heavy ML workload, open format, Spark compute'],
          ['Archived 2019 sales documents, queried twice a year', 'HANA Data Lake Files', 'Cold/archival — cheap object storage, not hot tables'],
          ['A vendor CSV staged once for migration, then discarded', 'Staging (temporary) — delete after use', 'Staging is a stop, not a home; copies without expiry are drift']
        ]}
      />
    </Section>
    <Callout kind="tip" title="The audit sentence">
      "Which of these two tables is canonical, and what breaks if we delete the other?" — every duplication debate ends
      there. If both answers are uncomfortable, the copy was never needed.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Storage placement cheat sheet">
      <Code lang="bash" title="Where things live, and why">
{`# Datasphere Object Store  -> HANA-backed, governed, semantic
#   modelling, spaces, DAC, exposure.  The workshop shelf.
#
# BDC Foundation Layer     -> Delta Lake / Parquet, open, shared
#   data products, Spark scans, open-protocol reads.  The vault.
#
# HANA Data Lake Files     -> object storage, Parquet/Delta, cold
#   archival + staging.  (Lesson 4.3)
#
# RULE: one canonical home per dataset.
#       Copies need a consumer, a schedule, a monitor, a deletion policy.
#       "For safekeeping" is not a consumer.`}</Code>
    </Section>

    <Section title="Gotcha quick-fire">
      <CompareTable
        columns={['Situation', 'Verdict']}
        rows={[
          ['Mirror a table to the Foundation Layer with no consumer', 'Delete the mirror'],
          ['Same business rule implemented in Datasphere and PySpark', 'One definition — the other is drift waiting to happen'],
          ['Foundation data copied back to HANA "just in case"', 'Pay storage + governance twice; justify or remove'],
          ['Publish a Data Product for external Spark consumers', 'Correct use of the Foundation Layer']
        ]}
      />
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
  id: 'm4l2',
  title: 'BDC Foundation Layer vs. Datasphere Object Store',
  subtitle: 'The workshop shelf vs. the shared vault — HANA-backed governed storage versus open Delta/Parquet foundation, and why every unexplained copy is drift.',
  duration: '20 min',
  tags: ['BDC', 'Gotcha'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}