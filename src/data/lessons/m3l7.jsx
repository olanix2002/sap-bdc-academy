/**
 * Module 3, Lesson 7 — Mixed Modeling with HANA Cloud & Business Content
 */
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the annex building and the furnished apartment">
      <p>
        Mixed modeling is living in two connected buildings at once:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">The annex = your Datasphere HDI container</b> inside HANA Cloud. Some work belongs
          close to the database engine: in-database calculation views, heavy set logic, anything that benefits from
          <Term def="Keeping computation where the data lives, instead of moving data to the computation.">data gravity</Term>.
          The HDI container is where you build it — with SQLScript and calculation views, not Datasphere nodes.
        </li>
        <li>
          <b className="text-accent">The furnished apartment = SAP Business Content.</b> Pre-built, SAP-maintained
          models and content you move into and adapt. You renovate what you need — but you do not knock out load-bearing
          walls, or the next update floods your kitchen.
        </li>
      </ul>
      <p className="mt-2">
        The platform question is always the same: <b>does this artefact live in Datasphere (governed, space-scoped,
        consumable by SAC) or in the HANA Cloud HDI layer (in-database, SQLScript, calculation views)</b> — and how do
        the two interoperate rather than duplicate each other?
      </p>
      <Callout kind="gotcha" title="The two failure modes">
        <b>1. Duplication:</b> rebuilding a Business Content model inside Datasphere "because it was easier" — now you
        maintain SAP's logic by hand and lose every future update. <b>2. Adaptation vandalism:</b> editing delivered
        content in place, so the next content update either fails or silently overwrites your changes. Rule:{' '}
        <b>adapt by extension (copies, associations, overlays), never by in-place edits</b> of delivered objects.
      </Callout>
    </Analogy>

    <Section n={1} title="How the two layers interoperate">
      <p>
        Datasphere does not hide HANA Cloud — it composes with it. <b>Open SQL Schema</b> and <b>HDI Connectivity</b>{' '}
        (Lesson 2.5) let Datasphere objects reference HANA Cloud artefacts and external sources in-database; the HDI
        container hosts SQLScript/calculation-view logic where that is the better engine; and Datasphere keeps the
        governance, spaces and consumption layer on top. Mixed modeling is choosing per-artefact, not per-project.
      </p>
    </Section>

    <Section n={2} title="Business Content — import, adapt, stay updatable">
      <p>
        SAP delivers Business Content (models, analytics content) so you start from a working baseline instead of a
        blank space. The discipline that keeps it updatable: <b>copy delivered objects into your own namespace before
        changing them</b>, reference them by association rather than editing them, and treat SAP updates as upgrades you
        accept — not conflicts you resolve by hand, every time.
      </p>
    </Section>
  </>
)

const visuals = (
  <>
    <Section title="Hybrid architecture — Datasphere space + HANA Cloud HDI container">
      <Mermaid
        chart={`flowchart TD
  subgraph DS["Datasphere space (governance + consumption)"]
    GV[Graphical / SQL Views]
    AM[Analytic Model]
    SACX[Exposed to SAC / consumers]
  end
  subgraph HC["HANA Cloud"]
    HDI["HDI container<br/>SQLScript + Calc Views (in-database)"]
    OS[("Open SQL Schema access")]
  end
  subgraph BC["SAP Business Content"]
    DEL[("Delivered models<br/>SAP-maintained")]
    COP[Your COPIES in your namespace<br/>adapted by extension]
  end
  HDI -->|referenced via HDI connectivity| DS
  OS -->|SQL-accessible exposure| DS
  DEL --> COP --> DS
  GV --> AM --> SACX
  style HDI fill:#EAFBF3,stroke:#3DD68C
  style DS fill:#E8F1FF,stroke:#4FA8FF
  style BC fill:#FFF6DE,stroke:#F0AB00`}
        caption="Three sources feed one governed space: in-database HDI logic (where data gravity wins), Open SQL Schema access, and Business Content adapted by copy — never edited in place."
      />
    </Section>

    <Section title="Where does each artefact live? — the placement decision">
      <CompareTable
        columns={['Artefact', 'Live in', 'Why']}
        rows={[
          ['Space-scoped business view for SAC', 'Datasphere', 'Governance, spaces and consumption are the job of Datasphere'],
          ['Heavy in-database calc logic / set operations', 'HDI container (HANA Cloud)', 'Data gravity — compute where the data is'],
          ['SQLScript procedure reused by many consumers', 'HDI container', 'Managed in the DB lifecycle, deployable via CD'],
          ['SAP-delivered analytics content', 'Business Content, copied + extended', 'Stay updatable; adapt by extension only'],
          ['Cross-source join (S/4 + non-SAP)', 'Datasphere (flow or view)', 'The federation layer is exactly for this'],
          ['Row-level security for consumers', 'Datasphere DAC (Lesson 3.4)', 'Security must apply below every consumer, centrally']
        ]}
      />
    </Section>

    <Section title="Click path — importing and safely adapting Business Content">
      <ClickPath
        steps={[
          { app: 'Catalog', title: 'Browse delivered Business Content', detail: 'Find the delivered content relevant to your domain (e.g. sales analytics). Note its objects and versions before touching anything.', path: 'Catalog › Business Content' },
          { app: 'Import', title: 'Import into your space', detail: 'Import the delivered artefacts as-is. From this moment, treat them as SAP-owned: they will receive updates.', path: 'Catalog › Import to space' },
          { app: 'Data Builder', title: 'Copy, then extend — never edit in place', detail: 'Create your own copies in your namespace for changes. Reference delivered objects by association/inheritance so updates flow through.', path: 'Data Builder › Copy delivered object' },
          { app: 'Review', title: 'Accept SAP updates deliberately', detail: 'When content updates arrive, review the diff and re-apply your extensions on top — the copy-and-extend pattern is what makes this routine instead of a rewrite.', path: 'Content updates › Review & re-apply' }
        ]}
      />
    </Section>

    <Callout kind="note" title="Terminology to keep exact">
      <b>HDI</b> = HANA Deployment Infrastructure (the container system in HANA Cloud). <b>Open SQL Schema</b> = the
      SQL-accessible exposure pattern. <b>Business Content</b> = SAP-delivered, SAP-maintained content. Mixed modeling
      does not mean "half and half randomly" — it means a deliberate placement decision per artefact, with Datasphere
      as the governed consumption layer on top.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a placement exercise">
      For each artefact below, decide: <b>Datasphere</b>, <b>HDI container</b>, or <b>Business Content (copy + extend)</b>
      — and be ready to defend it. The interview tab tests exactly this with scenario questions.
    </Callout>
    <Section title="Placement self-check">
      <CompareTable
        columns={['Requirement', 'Placement', 'Defence line']}
        rows={[
          ['SAC story over sales semantics, with DAC row security', 'Datasphere', 'Governance + consumption + security live here'],
          ['10B-row in-database aggregation reused by 5 consumers', 'HDI container', 'Data gravity — compute at the data'],
          ['SAP-delivered sales analytics model, must stay updatable', 'Business Content, copied + extended', 'In-place edits break future updates'],
          ['Join S/4 orders with an on-prem SQL Server table', 'Datasphere flow/view', 'Federation across sources is exactly what the platform does'],
          ['SQLScript procedure for a finance close routine', 'HDI container', 'DB lifecycle, deployable, testable in-database']
        ]}
      />
    </Section>
    <Callout kind="tip" title="The one-sentence rule">
      Datasphere governs and consumes; HDI computes in-database; Business Content is adopted by copy-and-extend. When an
      artefact could live in two places, put it where its <b>change frequency and consumer</b> live — not where its author is.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Mixed modeling cheat sheet">
      <Code lang="sql" title="The three move-sets">
{`-- 1) HANA Cloud HDI: in-database logic (SQLScript / calc views)
--    Built & deployed in the HDI container; referenced from Datasphere.
--    Use when: heavy compute at the data, DB-lifecycle deployment.

-- 2) Open SQL Schema: SQL-accessible exposure
--    Lets SQL-speaking tools/consumers read without a custom API.
--    Use when: standard SQL access is the requirement.

-- 3) Business Content: adopt, copy, extend
--    IMPORT delivered objects as-is (SAP-owned, updatable)
--    COPY into your namespace for changes
--    EXTEND by association/inheritance  -- never edit delivered objects
--    ACCEPT SAP updates as upgrades; re-apply extensions on top`}
      </Code>
    </Section>

    <Section title="Anti-patterns to name in reviews">
      <CompareTable
        columns={['Anti-pattern', 'Consequence']}
        rows={[
          ['Rebuilding delivered content by hand in Datasphere', 'Lose SAP updates; maintain SAP logic yourself forever'],
          ['Editing delivered objects in place', 'Next update fails or silently overwrites your work'],
          ['Putting consumer security inside HDI calc views', 'DAC must apply centrally in Datasphere, below all consumers'],
          ['Moving data out of HANA Cloud to "model it elsewhere" without reason', 'Paying movement cost against data gravity for nothing']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Mixed modeling is a placement decision per artefact: Datasphere for governed consumption and security, the HDI
      container for in-database compute, and Business Content adopted by copy-and-extend so SAP updates keep flowing.
      The failure modes are duplication and in-place edits — both kill upgradability."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What does "mixed modeling" mean in Datasphere + HANA Cloud?',
    a: [
      '<b>Plain English:</b> deliberately placing each artefact in the right layer — Datasphere for governance/consumption, the HANA Cloud HDI container for in-database logic.',
      '<b>Interop:</b> Open SQL Schema and HDI Connectivity let Datasphere reference HANA Cloud artefacts instead of duplicating them.',
      '<b>The discipline:</b> placement is per-artefact, decided by where the change frequency and consumers live — not per-project vibes.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why must you copy Business Content objects before adapting them?',
    a: [
      '<b>Ownership:</b> delivered objects are SAP-maintained; they receive updates.',
      '<b>The failure:</b> in-place edits get overwritten or block the update — you either lose your work or block the SAP side.',
      '<b>The pattern:</b> copy into your namespace, extend by association/inheritance; updates then flow through and you re-apply extensions deliberately.',
      '<b>One-liner:</b> "Adopt by copy-and-extend, never by in-place edit."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'When would you build logic in an HDI calculation view instead of a Datasphere view?',
    a: [
      '<b>Data gravity:</b> heavy computation over large in-database tables — compute where the data lives.',
      '<b>DB-lifecycle needs:</b> SQLScript procedures, versioned deployments, testability inside the HANA toolchain.',
      '<b>Counterweight:</b> if SAC consumers need governed semantics and DAC security, the consumption surface still belongs in Datasphere — HDI logic feeds it, it does not replace governance.',
      '<b>Land it:</b> "HDI for in-database compute; Datasphere for governed consumption — the HDI object feeds the Datasphere model."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A team rebuilt a delivered SAP sales model inside Datasphere "because the delivered one was awkward". Six months later SAP ships an update fixing a pricing bug. What is the situation, and your remediation?',
    a: [
      '<b>The situation:</b> they have forked SAP logic; the pricing fix will never reach their copy, and every future update is now a manual diff-and-merge forever.',
      '<b>Immediate:</b> inventory what the team actually changed — much of the "awkwardness" may be solved by association/extension rather than rebuild.',
      '<b>Remediation:</b> re-baseline on the delivered (updated) content, re-apply only the genuine extensions in their namespace, and document why each extension exists.',
      '<b>Process fix:</b> a review rule — delivered content is adapted by copy-and-extend; a rebuild requires an explicit decision with an owner for future update costs.',
      '<b>Why senior:</b> you name the invisible debt (permanent manual merge) and convert it into a bounded re-baseline plus a rule that prevents the next fork.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you decide, for a new requirement, whether it belongs in Datasphere, an HDI container, or Business Content?',
    a: [
      '<b>Three questions:</b> Who consumes it (SAC/governed → Datasphere)? Where is the data and how heavy is the compute (in-database, heavy → HDI)? Does SAP already deliver something close (→ adopt Business Content by copy-and-extend)?',
      '<b>Tie-breakers:</b> change frequency and update expectations — artefacts that must track SAP updates go to Business Content; artefacts owned by the release cycle of your team go to HDI or Datasphere.',
      '<b>Never:</b> split the security or semantics of one requirement across layers — governance (DAC, exposure) stays in Datasphere even when compute lives in HDI.',
      '<b>Why senior:</b> it is a repeatable decision procedure with named tie-breakers, not taste — and it names the one thing that must never be split.'
    ],
    followup: 'Expect "what if two layers both seem right?" — compute in HDI, expose and secure in Datasphere; the layers compose, so the answer is usually "both, in that order".'
  }
]

export default {
  id: 'm3l7',
  title: 'Mixed Modeling with HANA Cloud & Business Content',
  subtitle: 'Two connected buildings — the HDI annex for in-database compute and the furnished Business Content apartment you adapt without knocking out walls.',
  duration: '20 min',
  tags: ['HANA Cloud', 'HDI', 'Business Content'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}