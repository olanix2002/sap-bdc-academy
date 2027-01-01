/**
 * Module 3, Lesson 7 — Mixed Modeling with HANA Cloud & Business Content
 * Converted to the flow format (m2l1 template): same id `m3l7`, so the hash
 * URL, completedLessons.m3l7 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the placement exercise in "Practice", cheat sheet +
 * interview in Reference.
 */
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'HDI', def: 'HANA Deployment Infrastructure — the container system inside [[HANA Cloud]] where [[SQLScript calculation view]]s and procedures are built, versioned and deployed (CD-able, testable in the HANA toolchain).' },
  { term: 'HANA Cloud', def: 'SAP\'s cloud database — the "annex building" where in-database compute lives. Datasphere composes with it via [[Open SQL Schema]] and [[HDI Connectivity]], it does not hide it.' },
  { term: 'HDI Connectivity', def: 'The Datasphere↔HANA Cloud bridge: lets Datasphere objects reference HANA Cloud artefacts in-database instead of duplicating them (Lesson 2.5).' },
  { term: 'Open SQL Schema', def: 'The SQL-accessible exposure pattern: lets SQL-speaking tools/consumers read data without a custom API (Lesson 2.5).' },
    { term: 'SQLScript calculation view', def: 'In-database modelling built with SQLScript in an [[HDI]] container — the right place for heavy set logic and DB-lifecycle reuse. Not a Datasphere [[SQL View]].' },
  { term: 'SQL View', def: 'A hand-written SELECT in Datasphere (Lesson 3.1) — not a HANA [[SQLScript calculation view]].' },
  { term: 'Data Gravity', def: 'Keeping computation where the data lives instead of moving data to the computation. Heavy aggregation over 10B in-database rows belongs at the data — in [[HDI]].' },
  { term: 'Business Content', def: 'SAP-delivered, SAP-maintained models and analytics content. The "furnished apartment": move in and renovate what you need — never knock out load-bearing walls.' },
  { term: 'Copy-and-Extend', def: 'The only safe way to adapt [[Business Content]]: copy delivered objects into your own namespace, extend by association/inheritance — never edit delivered objects in place.', note: 'In-place edits get overwritten or block the next update.' },
  { term: 'Duplication', def: 'Rebuilding a delivered SAP model inside Datasphere "because it was easier" — now you maintain SAP\'s logic by hand and lose every future update.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service — the governed, space-scoped consumption layer on top: views, [[Analytic Model]], exposure, [[DAC]].' },
  { term: 'Analytic Model', def: 'The consumption-ready semantic object exposed to [[SAC]] (Lesson 3.6) — the governed surface HDI logic feeds, never replaces.' },
  { term: 'DAC', def: 'Data Access Control — row-level security that must apply centrally in Datasphere, below every consumer. Never inside HDI calc views.' },
  { term: 'SAC', def: 'SAP Analytics Cloud — consumes the governed Datasphere layer; stories needing DAC security belong there, not in HDI.' },
  { term: 'Federation', def: 'Cross-source joins (S/4 + non-SAP) in Datasphere flows/views — the federation layer is exactly what it is for.' }
]

const visuals = (
  <>
    <Section title="How the two layers interoperate">
      <p className="mb-3 text-sm text-slate-300">
        <G>SAP Datasphere</G> does not hide <G>HANA Cloud</G> — it composes with it. <b><G>Open SQL Schema</G></b> and <b><G>HDI Connectivity</G></b>
        (Lesson 2.5) let Datasphere objects reference HANA Cloud artefacts and external sources in-database; the <G>HDI</G>
        container hosts <G>SQLScript calculation view</G> logic where that is the better engine; and Datasphere keeps the
        governance, spaces and consumption layer on top. Mixed modeling is choosing per-artefact, not per-project.
      </p>
    </Section>
    <Section title="Business Content — import, adapt, stay updatable">
      <p className="mb-3 text-sm text-slate-300">
        SAP delivers <G>Business Content</G> (models, analytics content) so you start from a working baseline instead of a
        blank space. The discipline that keeps it updatable: <b>copy delivered objects into your own namespace before
        changing them</b>, reference them by association rather than editing them, and treat SAP updates as upgrades you
        accept — not conflicts you resolve by hand, every time.
      </p>
    </Section>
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
      <b><G>HDI</G></b> = HANA Deployment Infrastructure (the container system in <G>HANA Cloud</G>). <b><G>Open SQL Schema</G></b> = the
      SQL-accessible exposure pattern. <b><G>Business Content</G></b> = SAP-delivered, SAP-maintained content. Mixed modeling
      does not mean "half and half randomly" — it means a deliberate placement decision per artefact, with Datasphere
      as the governed consumption layer on top.
    </Callout>
    <Callout kind="gotcha" title="The two failure modes">
      <b>1. <G>Duplication</G>:</b> rebuilding a Business Content model inside Datasphere "because it was easier" — now you
      maintain SAP's logic by hand and lose every future update. <b>2. Adaptation vandalism:</b> editing delivered
      content in place, so the next content update either fails or silently overwrites your changes. Rule:{' '}
      <b><G>Copy-and-Extend</G>, never by in-place edits</b> of delivered objects.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a placement exercise">
      For each artefact below, decide: <b>Datasphere</b>, <b>HDI container</b>, or <b>Business Content (copy + extend)</b>
      — and be ready to defend it. The Prove it tab tests exactly this with scenario questions.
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
-- Built & deployed in the HDI container; referenced from Datasphere.
-- Use when: heavy compute at the data, DB-lifecycle deployment.

-- 2) Open SQL Schema: SQL-accessible exposure
-- Lets SQL-speaking tools/consumers read without a custom API.
-- Use when: standard SQL access is the requirement.

-- 3) Business Content: adopt, copy, extend
-- IMPORT delivered objects as-is (SAP-owned, updatable)
-- COPY into your namespace for changes
-- EXTEND by association/inheritance -- never edit delivered objects
-- ACCEPT SAP updates as upgrades; re-apply extensions on top`}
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
      '<b>The guarantee:</b> delivered objects are SAP-owned and will receive updates; they must stay untouched to keep receiving them.',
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
  format: 'flow',
  id: 'm3l7',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Mixed Modeling with HANA Cloud & Business Content',
  subtitle: 'Two connected buildings — the HDI annex for in-database compute and the furnished Business Content apartment you adapt without knocking out walls.',
  duration: '20 min',
  prerequisites: ['m3l6'],
  objectives: [
    'Place each artefact deliberately: Datasphere (governance/consumption), HDI container (in-database compute), Business Content (adopt by copy-and-extend)',
    'Name the two failure modes: duplication and in-place edits of delivered content',
    'Explain data gravity and when HDI compute beats a Datasphere view',
    'Keep security and semantics in Datasphere even when compute lives in HDI'
  ],
  problem: {
    title: 'The annex building and the furnished apartment',
    situation: 'ClearSpring Water runs [[HANA Cloud]] with a 10-billion-row material ledger, a team that "just rebuilt" the SAP-delivered sales model inside [[SAP Datasphere]] because the delivered one was awkward — and a pricing bug fix that SAP shipped six months ago will never reach their copy. Mixed modeling means living in two connected buildings: the annex ([[HDI]] container inside HANA Cloud) for in-database compute, and the furnished apartment ([[Business Content]]) you adapt without knocking out load-bearing walls.',
    predict: 'What happens when a team rebuilds delivered Business Content inside Datasphere "because it was easier"?',
    choices: [
      { id: 'fork', label: 'They fork SAP\'s logic: the pricing fix never reaches them, and every future update is a manual diff-and-merge forever', hint: 'Hold that thought. Duplication is invisible debt — it shows up months later.' },
      { id: 'fine', label: 'Nothing — the copy works the same', hint: 'Hold that thought. The copy works today and decays forever: no updates, no fixes, permanent merge cost.' },
      { id: 'security', label: 'Row-level security stops working', hint: 'Hold that thought. DAC stays central in Datasphere — the fork problem is update debt, not security.' }
    ],
    hint: 'The two failure modes are duplication and adaptation vandalism (in-place edits). Both kill upgradability.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: place the artefact, defend the placement',
    instruction: 'Tap one answer per artefact. Wrong answers explain why.',
    decisions: [
      {
        id: 'gravity', question: 'A 10B-row in-database aggregation reused by 5 consumers. Where does the logic live?',
        options: [
          { id: 'hdi', label: 'HDI container — data gravity wins', correct: true, why: 'Heavy computation belongs where the data lives; DB-lifecycle deployment and testability are bonuses.' },
          { id: 'ds', label: 'A Datasphere SQL View', hint: 'Moving data or compute across layers against data gravity pays movement cost for nothing.' },
          { id: 'bc', label: 'Business Content copy', hint: 'Business Content is SAP-delivered models — not the place for your heavy in-database aggregation.' }
        ],
        reveal: 'Right — compute where the data is; the HDI object feeds the Datasphere model.'
      },
      {
        id: 'content', question: 'An SAP-delivered sales analytics model must stay updatable. How do you adapt it?',
        options: [
          { id: 'copy', label: 'Copy into your namespace, extend by association — never edit in place', correct: true, why: 'Delivered objects stay SAP-owned and updatable; your extensions live in your namespace.' },
          { id: 'edit', label: 'Edit the delivered object in place', hint: 'The next content update either fails or silently overwrites your changes — adaptation vandalism.' },
          { id: 'rebuild', label: 'Rebuild it in Datasphere so the team controls it', hint: 'Duplication: you maintain SAP\'s logic by hand and lose every future update.' }
        ],
        reveal: 'Right — adopt by copy-and-extend, never by in-place edit.'
      },
      {
        id: 'dac', question: 'Consumer row-level security for a SAC story over HDI-computed data. Where does the DAC live?',
        options: [
          { id: 'ds', label: 'Centrally in Datasphere — below every consumer', correct: true, why: 'Governance (DAC, exposure) stays in Datasphere even when compute lives in HDI. Never split it.' },
          { id: 'hdi', label: 'Inside the HDI calculation view', hint: 'Security inside calc views is per-consumer and uncentral — the anti-pattern to name in reviews.' },
          { id: 'both', label: 'Both layers, to be safe', hint: 'Splitting security across layers is exactly what the lesson forbids — one central enforcement point.' }
        ],
        reveal: 'Right — HDI for in-database compute; Datasphere for governed consumption — the layers compose, in that order.'
      }
    ],
    success: 'Every artefact now has its building: governed consumption up top, in-database compute in the annex, delivered content adopted by copy-and-extend.'
  },
  explanation: {
    analogy: {
      title: 'the annex building and the furnished apartment',
      text: 'Mixed modeling is living in two connected buildings at once. <b>The annex = your [[HDI]] container</b> inside [[HANA Cloud]]: some work belongs close to the database engine — in-database calculation views, heavy set logic, anything that benefits from [[Data Gravity]]. The HDI container is where you build it — with [[SQLScript calculation view]]s and SQLScript, not Datasphere nodes. <b>The furnished apartment = [[Business Content]]:</b> pre-built, SAP-maintained models you move into and adapt. You renovate what you need — but you do not knock out load-bearing walls, or the next update floods your kitchen.',
      breaksDown: 'The two failure modes. <b>1. Duplication:</b> rebuilding a Business Content model inside Datasphere "because it was easier" — now you maintain SAP\'s logic by hand and lose every future update. <b>2. Adaptation vandalism:</b> editing delivered content in place, so the next content update either fails or silently overwrites your changes. Rule: [[Copy-and-Extend]], never by in-place edits of delivered objects.'
    },
    why: 'The platform question is always the same: does this artefact live in Datasphere (governed, space-scoped, consumable by [[SAC]]) or in the HANA Cloud [[HDI]] layer (in-database, [[SQLScript calculation view]]s)? And how do the two interoperate rather than duplicate each other? Placement is per-artefact, decided by where the change frequency and consumers live — not per-project vibes.',
    how: '[[SAP Datasphere]] does not hide HANA Cloud — it composes with it. [[Open SQL Schema]] and [[HDI Connectivity]] (Lesson 2.5) let Datasphere objects reference HANA Cloud artefacts and external sources in-database; the HDI container hosts SQLScript/calculation-view logic where that is the better engine; and Datasphere keeps the governance, spaces and consumption layer on top. For Business Content: import delivered objects as-is (SAP-owned, updatable), copy into your namespace for changes, extend by association/inheritance, and accept SAP updates as upgrades — reviewing the diff and re-applying extensions on top. Never split the security or semantics of one requirement across layers: [[DAC]], exposure and [[Analytic Model]] semantics stay in Datasphere even when compute lives in HDI. (Platform specifics Unverified against current SAP documentation.)',
    sapTerms: [
      'Three buildings: Datasphere (governed consumption), [[HDI]] container (in-database compute), [[Business Content]] (adopt by [[Copy-and-Extend]]).',
      'Placement tie-breaker: change frequency and consumers — not the author\'s convenience.',
      'Anti-patterns: duplication, in-place edits, security inside HDI calc views, moving data against [[Data Gravity]] without reason.',
      'When two layers seem right: compute in HDI, expose and secure in Datasphere — the layers compose, in that order.'
    ],
    alasqlNote: 'This lesson has no SQL sandbox: the skill is placement. The Practice lab is a placement exercise with defence lines — a simulation of design reviews, not a real tenant.'
  },
  visuals,
  practice: {
    title: 'Work ticket: five ClearSpring artefacts, one placement per artefact',
    complaint: 'ClearSpring\'s architecture board must place five new artefacts before the sprint starts: a SAC sales story with row security, a 10B-row aggregation reused by five consumers, an SAP-delivered analytics model that must stay updatable, a cross-source S/4 + SQL Server join, and a finance-close SQLScript routine. Each team proposes a different building.',
    data: 'Five artefacts and the placement decision table (artefact → live in → why), plus the click path for importing and safely adapting Business Content. This lab is a placement exercise — a simulation of design reviews, not a real tenant.',
    task: 'For each artefact decide: Datasphere, HDI container, or Business Content (copy + extend) — and be ready to defend it with the defence line. Cover the "Placement" column of the self-check and recall before revealing.',
    hint: 'Three questions per artefact: who consumes it (SAC/governed → Datasphere)? where is the data and how heavy (in-database, heavy → HDI)? does SAP already deliver something close (→ Business Content by copy-and-extend)?',
    answer: 'SAC story + DAC → Datasphere (governance, consumption, security live here). 10B-row aggregation → HDI container (data gravity). SAP-delivered model → Business Content, copied + extended (in-place edits break updates). Cross-source join → Datasphere flow/view (federation). SQLScript close routine → HDI container (DB lifecycle, testable in-database).',
    impact: 'Placing per artefact keeps SAP updates flowing, compute at the data, and security central — while duplication and in-place edits stay named anti-patterns in reviews instead of six-month-old pricing-bug debt.',
    lab
  },
  failureScenario: {
    title: 'The silent fork — duplication and the update that never arrives',
    setup: 'ClearSpring\'s team rebuilds the SAP-delivered sales model inside Datasphere "because the delivered one was awkward", and another team edits delivered Business Content objects in place "just for now".',
    breakAction: 'Six months later SAP ships a pricing-bug fix: it never reaches the rebuilt copy, and the in-place edits block the delivered objects\' next content update. Both teams discover the fork during a manual diff-and-merge.',
    consequence: 'Permanent invisible debt: SAP\'s logic maintained by hand, updates resolved by hand forever, and "just for now" edits that silently overwrote someone\'s work or blocked the SAP side.',
    fix: 'Re-baseline on the delivered (updated) content; re-apply only genuine extensions in your own namespace; document why each extension exists. Process fix: a review rule — delivered content is adapted by [[Copy-and-Extend]]; a rebuild requires an explicit decision with an owner for future update costs. Security ([[DAC]]) and semantics never split across layers.'
  },
  assessment: {
    scenario: 'A ClearSpring-style team asks: "our heavy aggregation could live in either an [[HDI]] calc view or a Datasphere view, and our new analytics requirement resembles delivered Business Content but we want to customise it heavily. Where does each go?"',
    questions: [
      {
        id: 'q1', q: 'What is the placement procedure?',
        options: [
          { id: 'a', label: 'Three questions (consumer? data gravity? SAP-delivered already?) plus tie-breakers: change frequency and consumers — compute in HDI, expose and secure in Datasphere, adopt Business Content by copy-and-extend' },
          { id: 'b', label: 'Put everything in Datasphere — one layer is simpler' },
          { id: 'c', label: 'Let each team choose per artefact by preference' }
        ],
        correct: 'a',
        why: 'A repeatable decision procedure with named tie-breakers — and the one thing never split: governance stays in Datasphere.'
      },
      {
        id: 'q2', q: 'The team wants to customise delivered Business Content heavily. What do you allow?',
        options: [
          { id: 'a', label: 'Heavy in-place edits — it is only for now' },
          { id: 'b', label: 'Copy into your namespace and extend by association/inheritance; accept SAP updates as upgrades and re-apply extensions deliberately' },
          { id: 'c', label: 'Rebuild the model entirely in Datasphere and own it forever' }
        ],
        correct: 'b',
        why: 'In-place edits break upgradability; a full rebuild is duplication with permanent merge debt. Copy-and-extend is the only pattern that keeps both your changes and SAP\'s updates.'
      }
    ],
    modelAnswer: 'Per artefact: who consumes it, where is the data and how heavy, does SAP deliver something close. Tie-break on change frequency and consumers. [[HDI]] for in-database compute ([[Data Gravity]]); Datasphere for governed consumption, [[DAC]] and exposure; [[Business Content]] adopted by [[Copy-and-Extend]]. Never split security or semantics across layers; when two layers seem right, compute in HDI and expose in Datasphere — in that order. (Platform specifics Unverified.)',
    rubric: [
      'I can place an artefact with the three questions and defend it.',
      'I know data gravity and when HDI compute beats a Datasphere view.',
      'I adopt Business Content by copy-and-extend and can name the two failure modes.',
      'I keep DAC and semantics central in Datasphere, never inside HDI.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Mixed modeling placement (Datasphere / HDI / Business Content), Open SQL Schema and HDI Connectivity interop, and the copy-and-extend discipline — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}