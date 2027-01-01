/**
 * Module 4, Lesson 7 — Seamless Planning & BDC Cockpit (concept-only)
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the two-way radio, and the airport control room">
      <p>
        Two pieces of vocabulary that close the Module 4 loop:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Seamless Planning</b> — a two-way radio between analytics and planning. SAC Planning
          data connects <em>directly</em> to Datasphere/BDC tables, so plans and actuals stop living in separate worlds
          that someone reconciles by hand. The planner writes back; the analyst reads the same numbers.
        </li>
        <li>
          <b className="text-accent">BDC Cockpit</b> — the airport control room: the administrative surface where you
          manage Data Products, Insight Apps and tenant integrations. Everything from Lesson 4.1 that "just works" has a
          panel here when something needs managing.
        </li>
      </ul>
      <Callout kind="gotcha" title="The loop Seamless Planning deletes">
        The classic pattern: analytics in Datasphere → export actuals to Excel/CSV → planner imports, adjusts, exports
        plan → analyst re-imports plan into analytics → repeat monthly, forever, with version arguments. Seamless
        Planning removes the middle steps: plan and actual live against the same tables, so the reconciliation IS the
        data model, not a person.
      </Callout>
    </Analogy>

    <Section n={1} title="Why planning broke the read-only story">
      <p>
        Everything so far in this course moved data <em>out</em> to consumers. Planning is the first workload that moves
        data <em>back in</em>: plans are human-authored future-state facts that analytics must see next to actuals. That
        reverses the arrow — and a platform that only exports cannot serve it without the export/import loop above.
        Seamless Planning is the sanctioned reverse arrow.
      </p>
    </Section>

    <Callout kind="note" title="Concept-only, on purpose">
      You will not click through these in a trial tenant. But an architect gets asked "how do plans meet actuals?" and
      "where do I manage what BDC publishes?" — knowing that Seamless Planning answers the first and the Cockpit answers
      the second, at the right layer, is the whole test.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="End-to-end: actuals, plans, and the control room">
      <Mermaid
        chart={`flowchart TD
  SRC[("Sources: S/4, non-SAP")] --> RF["Replication Flows<br/>+ flows + models (M2-M3)"]
  RF --> OS[("Datasphere / Foundation<br/>actuals + published Data Products")]
  OS --> SP[Seamless Planning<br/>SAC planning connects directly]
  SP -->|plans written back| OS
  OS --> SAC[SAC analytics<br/>plan vs actual, one model]
  subgraph COCKPIT["BDC Cockpit (admin surface)"]
    DPM[Manage Data Products]
    IAM[Manage Insight Apps]
    TEN[Manage tenant integrations]
  end
  COCKPIT -.->|governs what is published| OS
  style SP fill:#E8F1FF,stroke:#4FA8FF
  style COCKPIT fill:#FFF6DE,stroke:#F0AB00
  style OS fill:#EAFBF3,stroke:#3DD68C`}
        caption="Actuals flow up from sources into published products; Seamless Planning is the sanctioned reverse arrow for plans; the Cockpit is where an admin governs what the foundation publishes and connects."
      />
    </Section>

    <Section title="What lives where">
      <CompareTable
        columns={['Capability', 'Layer', 'One-line job']}
        rows={[
          ['Seamless Planning', 'SAC ↔ Datasphere/BDC connection', 'Plans and actuals against the same tables — no import/export loop'],
          ['BDC Cockpit — Data Products', 'Admin surface', 'Publish, version, and retire what the foundation offers'],
          ['BDC Cockpit — Insight Apps', 'Admin surface', 'Manage the ready-to-use apps built on products'],
          ['BDC Cockpit — tenant integrations', 'Admin surface', 'Connect and monitor the platforms/tenants BDC serves']
        ]}
      />
    </Section>

    <Callout kind="tip" title="The interview sentence">
      "Analytics moves data out; planning moves it back in. Seamless Planning is the sanctioned reverse arrow — plans and
      actuals against the same tables — and the BDC Cockpit is the control room where an admin governs what gets published."
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson is concept-only — the lab is a recall exercise">
      Say aloud, without notes: (1) the export/import loop Seamless Planning deletes, (2) the three things the BDC
      Cockpit manages, and (3) why planning is the workload that "reverses the arrow". If all three come out clean, you
      are ready for the question.
    </Callout>
    <Section title="Self-check">
      <CompareTable
        columns={['Question', 'Answer shape']}
        rows={[
          ['What loop does Seamless Planning delete?', 'Analytics → export → planner edits → re-import → repeat'],
          ['What does planning add that read-only consumption lacks?', 'A sanctioned reverse arrow — human-authored plans become data analytics can join'],
          ['What does the Cockpit manage?', 'Data Products, Insight Apps, tenant integrations'],
          ['Who should own planning data quality?', 'Same governance as actuals — one model, one DAC discipline, not a spreadsheet culture']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Vocabulary cheat sheet">
      <Code lang="bash" title="Close Module 4 in four lines">
{`# Seamless Planning -> SAC planning <-> Datasphere/BDC tables, direct.
#   Deletes: export actuals -> edit in Excel -> re-import plan.
#   Plans + actuals become ONE model — reconciliation is data, not a person.
#
# BDC Cockpit        -> the admin/control surface for BDC:
#   Data Products (publish/version/retire)
#   Insight Apps (manage)
#   Tenant integrations (connect + monitor)
#
# The arrow test:
#   analytics moves data OUT; planning moves it BACK IN.
#   A platform that only exports cannot serve planning without the loop.`}</Code>
    </Section>

    <Section title="Where the pieces meet (Module 4 recap)">
      <CompareTable
        columns={['Lesson', 'One-line takeaway']}
        rows={[
          ['4.1 Architecture', 'BDC is the layer above Datasphere/SAC/Databricks — foundation, products, insight apps'],
          ['4.2 Two stores', 'Object Store is the workshop; Foundation Layer is the vault; one canonical home each'],
          ['4.3 HDL Files', 'Cold data in open Parquet partitions — tier by access, partition by date'],
          ['4.4 Medallion', 'Bronze lands, Silver cleanses, Gold publishes — consumers touch Gold only'],
          ['4.5 Databricks', 'Notebooks read products and write curated tables — the CSV export is the failure mode'],
          ['4.6 Delta Sharing', 'Zero-copy, token-gated reads — a share is an API, not a filing cabinet'],
          ['4.7 This lesson', 'Plans flow back in via Seamless Planning; the Cockpit governs what is published']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Seamless Planning is the two-way radio between analytics and planning — the sanctioned reverse arrow that ends the
      export/import loop — and the BDC Cockpit is the control room where Data Products, Insight Apps and tenant
      integrations get managed."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What problem does Seamless Planning solve?',
    a: [
      '<b>The loop:</b> analytics exports actuals, a planner edits in a spreadsheet, the plan is re-imported — monthly, forever, with version arguments.',
      '<b>The fix:</b> SAC Planning connects directly to Datasphere/BDC tables, so plans and actuals live against the same data.',
      '<b>The result:</b> reconciliation becomes a data-model property instead of a person with two files.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is the BDC Cockpit used for?',
    a: [
      '<b>Definition:</b> the administrative surface for the BDC foundation.',
      '<b>What it manages:</b> Data Products (publish, version, retire), Insight Apps, and tenant integrations.',
      '<b>The analogy:</b> everything in Lesson 4.1 that "just works" has a control panel here when it needs managing.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why can\'t a read-only analytics platform serve planning workloads?',
    a: [
      '<b>The direction change:</b> analytics moves data out to consumers; planning moves human-authored data back in.',
      '<b>Without support:</b> the back-arrow happens via spreadsheets and imports — ungoverned, version-fragile, and invisible to DAC.',
      '<b>The requirement:</b> plans must land as governed data with the same security and lineage discipline as actuals — that is what a direct planning connection provides.',
      '<b>Land it:</b> "Planning reverses the arrow; a platform that only exports forces the loop back into spreadsheets."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A FP&A team keeps their master plan in Excel because "the planning tool was too rigid". Their actuals live in Datasphere. What is your recommendation?',
    a: [
      '<b>Name the real cost:</b> the Excel plan is an ungoverned reverse-arrow — no lineage, no DAC, and every analytics-vs-plan argument restarts from files.',
      '<b>Recommend:</b> move the plan into SAC Planning with a direct connection to the same tables — plan and actuals become one model; the rigidity complaint is usually about workflow, which planning tooling configures rather than Excel solves.',
      '<b>Migration path:</b> keep Excel as an input surface during transition (import once), but make the governed plan the system of record within the quarter.',
      '<b>Why senior:</b> you diagnose the rigidity complaint honestly, then move the system of record — not the convenience copy.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How would you explain the full Module 4 story — sources to shared plans — to a CEO in two minutes?',
    a: [
      '<b>The story:</b> "Data lands from our systems (Bronze), gets cleansed once (Silver), and is published as governed products (Gold). Analytics, AI and partners all read the same published products — no copies, no export pipelines. Planners write future-state back into the same foundation, so plan-versus-actual is one conversation. And one control room governs what is published and to whom."',
      '<b>The proof points:</b> one definition of revenue (4.1/4.2), tiered storage that controls cost (4.3), a pipeline anyone can audit (4.4), AI workloads without data exports (4.5), partner access that is revocable (4.6), and plans that reconcile themselves (4.7).',
      '<b>Why senior:</b> it is a two-minute narrative with a business outcome per layer — architecture vocabulary translated into decisions a CEO can fund.'
    ],
    followup: 'Expect "what does it cost us?" — answer with the copy-elimination angle: fewer pipelines, fewer reconciliations, revocable access — the cost line is the maintenance you stop paying.'
  }
]

export default {
  id: 'm4l7',
  title: 'Seamless Planning & BDC Cockpit',
  subtitle: 'The two-way radio and the control room — plans flowing back into the same governed tables, and the admin surface for everything BDC publishes.',
  duration: '10 min',
  tags: ['Concept-only', 'Planning', 'Admin'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}