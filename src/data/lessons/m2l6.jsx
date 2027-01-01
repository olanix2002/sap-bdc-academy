/**
 * Module 2, Lesson 6 — Concept Cards: BW Bridge & Premium Outbound
 * Concept-only. Interactive expandable cards + Beginner→Senior Q&A.
 * Converted to the flow format (m2l1 template): same id `m2l6`, so the hash
 * URL, completedLessons.m2l6 and bookmarks stay connected. Diagrams and the
 * interactive concept cards live in "Name it" (visuals); the recall exercise
 * is "Practice"; cheat sheet + interview in Reference.
 */
import { useState } from 'react'
import { ChevronDown, Archive, Waypoints, ArrowLeftRight, Upload, Database } from 'lucide-react'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'BW Bridge', def: 'A transition / coexistence mechanism: it lets a [[SAP Datasphere]]/BDC landscape reach existing BW content while the organisation is still mid-migration — without a big-bang cutover. A temporary footbridge, not the finished building.', note: 'Not an endpoint: a permanent bridge becomes technical debt with two ways to do the same thing.' },
  { term: 'BW/4HANA model transfer', def: 'The path for moving BW/4HANA models into the Datasphere/BDC world — planned per model, tied to a real trigger (the model next changes materially), not as a bulk rewrite. The movers who carry your furniture one box at a time.' },
  { term: 'Premium Outbound connection', def: 'An outbound connectivity option: instead of Datasphere pulling from the source, the source pushes data out via a supported outbound route. It changes the direction of arrival — not the modelling, and not a delta mechanism.', note: 'Direction (push vs pull) and change-capture (CDC/ODQ) are orthogonal axes.' },
  { term: 'PCE data product generator', def: 'The BW on HANA PCE (private cloud edition) data product generator: publishes existing BW-on-HANA content as BDC data products, protecting the BW investment without rebuilding it by hand. A generator/packager, not a modelling tool.' },
  { term: 'BW/4HANA', def: 'The simplified, HANA-based BW generation. It remains supported — nothing forces a migration today. The strategic target for new data-fabric workloads is Datasphere/BDC.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service — the strategic target for new data-fabric workloads, and where the bridge, transfer and generator move existing BW content toward.' },
  { term: 'Business Data Cloud', def: 'SAP Business Data Cloud (BDC): the Databricks-foundation layer with SAP data products; the PCE generator publishes BW content into this world.' },
  { term: 'Business Builder', def: 'A deprecated Datasphere builder (new work goes to Data Builder) — an adjacent deprecation to keep straight; none of the four cards in this lesson is deprecated.' },
  { term: 'Data Intelligence', def: 'SAP Data Intelligence — at end of maintenance; another adjacent deprecation, not part of the migration vocabulary above.' },
  { term: 'CDC', def: 'Change Data Capture — how changes are captured (Lesson 2.3). Distinct from Premium Outbound, which describes the direction data arrives.' }
]

const CARDS = [
  {
    id: 'bwb',
    icon: Waypoints,
    title: 'BW Bridge',
    tag: 'Migration / coexistence',
    summary: 'A bridge that lets existing BW models and data be reached from the newer stack during a transition — without a full migration.',
    detail: [
      'The BW Bridge exists for the transition period: it lets a Datasphere/BDC landscape reach BW content while the organisation is still mid-migration, rather than forcing a big-bang cutover.',
      'Position it as a coexistence mechanism, not an endpoint. The strategic target is still Datasphere/BDC; the bridge buys time and reduces risk during the move.',
      'Use it when a specific BW model must keep serving consumers while it is migrated or re-platformed — not as a permanent architecture.'
    ],
    gotcha: 'Do not present the BW Bridge as "how we will run going forward". It is a transition tool; a permanent bridge becomes technical debt with two ways to do the same thing.'
  },
  {
    id: 'transfer',
    icon: ArrowLeftRight,
    title: 'BW/4HANA model transfer',
    tag: 'Migration',
    summary: 'The path for moving BW/4HANA models into the Datasphere/BDC world, planned per model rather than as a bulk rewrite.',
    detail: [
      'Model transfer moves the semantics of a BW/4HANA model into the target stack. The right cadence is per-model, tied to a real trigger (the model next changes materially), not a blanket re-platform.',
      'Because BW/4HANA remains supported, transfer is an option you exercise when there is a reason — a new consumer, a deprecation pressure, a consolidation — not because the product is "new".',
      'Plan the coexistence: during transfer, both the source model and the transferred model may need to serve consumers, so cutover and rollback paths matter.'
    ],
    gotcha: 'A bulk "migrate everything" programme is a re-platforming project in disguise. Tie each transfer to a concrete trigger and keep a rollback path.'
  },
  {
    id: 'outbound',
    icon: Upload,
    title: 'Premium Outbound connection',
    tag: 'Connectivity (outbound)',
    summary: 'An outbound connectivity option for premium scenarios — the source system pushes data out to the consumer via a supported route.',
    detail: [
      'Most Datasphere ingestion is pull-based (you read from the source). A Premium Outbound connection flips that: the source pushes data out through a supported outbound path, which suits scenarios where pull is impractical or where the source initiates.',
      'Position it as an alternative to building your own push pipeline (FTP, custom jobs) when the source offers a supported outbound route — you get a governed path instead of a hand-rolled one.',
      'It is a connectivity decision, not a modelling one: it changes how data arrives, not how you then model or expose it.'
    ],
    gotcha: 'Do not conflate outbound connectivity with delta mechanisms. Outbound describes direction (push vs pull); CDC/ODQ describe how changes are captured. They are orthogonal.'
  },
  {
    id: 'pce',
    icon: Database,
    title: 'BW on HANA PCE data product generator',
    tag: 'BDC / data products',
    summary: 'Generates data products from BW-on-HANA PCE (private cloud edition) landscapes so existing BW content can be published as BDC data products.',
    detail: [
      'A PCE (private cloud edition) BW-on-HANA landscape can hold valuable, established BW content. The generator publishes that content as BDC data products, making it consumable in the BDC world without rebuilding it by hand.',
      'This is the bridge between "we have a big BW investment on PCE" and "we want it available as governed BDC data products" — it protects the investment while moving toward the target architecture.',
      'Concept-only in this course: know it exists, know when it is relevant (existing PCE BW content you want to expose as data products), and that it is a publish/packaging capability rather than a new modelling surface.'
    ],
    gotcha: 'It is a generator, not a modelling tool. It packages existing content as data products; it does not replace designing semantics in Datasphere/BDC.'
  }
]

function ConceptCard({ card, open, onToggle }) {
  const Icon = card.icon
  return (
    <div className={`card overflow-hidden transition ${open ? 'ring-1 ring-brand/40' : ''}`}>
      <button onClick={onToggle} className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-edge/30">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand"><Icon size={17} /></span>
        <span className="flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-white">{card.title}</span>
            <span className="chip bg-edge text-[10px] text-slate-300">{card.tag}</span>
          </span>
          <span className="mt-0.5 block text-[13px] text-slate-400">{card.summary}</span>
        </span>
        <ChevronDown size={16} className={`mt-1 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-edge bg-ink/40 px-4 py-4 text-[13.5px] leading-relaxed text-slate-300">
          {card.detail.map((p, i) => <p key={i}>{p}</p>)}
          <div className="callout-gotcha !my-2 !py-2.5">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-bad"><Archive size={13} /> Gotcha</div>
            <p className="text-[13px] text-slate-200">{card.gotcha}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Cards() {
  const [open, setOpen] = useState({ bwb: true })
  return (
    <div className="space-y-3">
      {CARDS.map(c => (
        <ConceptCard key={c.id} card={c} open={Boolean(open[c.id])} onToggle={() => setOpen(o => ({ ...o, [c.id]: !o[c.id] }))} />
      ))}
    </div>
  )
}

const visuals = (
  <>
    <Section title="Where each capability sits in the migration story">
      <Mermaid
        chart={`flowchart LR
subgraph OLD["Existing BW investment"]
BW[("BW / BW/4HANA<br/>incl. on HANA PCE")]
end
subgraph TRANSITION["Transition"]
BR[BW Bridge<br/>reach BW from new stack]
MT[Model transfer<br/>move models over]
PCE[PCE data product generator<br/>pack BW as data products]
end
subgraph NEW["Target"]
DS[Datasphere / BDC<br/>model & govern]
OUT[Premium Outbound<br/>source pushes data]
end
BW --> BR --> DS
BW --> MT --> DS
BW --> PCE --> DS
OUT -.->|alternative arrival path| DS
style BR fill:#E8F1FF,stroke:#4FA8FF
style MT fill:#FFF6DE,stroke:#F0AB00
style PCE fill:#EAFBF3,stroke:#3DD68C`}
        caption="Bridge, transfer and the PCE generator all move existing BW content toward Datasphere/BDC. Premium Outbound is an alternative arrival path, not a migration tool."
      />
    </Section>
    <Section title="The one question they all answer">
      <p className="text-sm leading-relaxed text-slate-300">
        Every one of these exists to answer: <b>"what happens to the BW investment we already have?"</b> The honest
        answer is coexistence and gradual movement — not deletion, and not a big-bang migration. These four capabilities
        are the vocabulary for that conversation.
      </p>
    </Section>
    <Section title="Interactive concept cards">
      <p className="mb-3 text-sm text-slate-400">Expand each card for the plain-English positioning and the gotcha to avoid.</p>
      <Cards />
    </Section>
    <Callout kind="deprecation" title="Related direction-of-travel notes (from your OneNote set)">
      BW/4HANA remains supported; Datasphere/BDC is the strategic target for new workloads. Adjacent deprecations to keep
      straight: <b>Business Builder</b> is deprecated (build in Data Builder) and <b>Data Intelligence</b> is at end of
      maintenance. None of the four cards above is "deprecated" — they are transition and packaging capabilities. Say the
      difference precisely.
    </Callout>
  </>
)

const cheat = (
  <>
    <Section title="Vocabulary cheat sheet">
      <CompareTable
        columns={['Term', 'Category', 'Use it when…']}
        rows={[
          ['BW Bridge', 'Transition / coexistence', 'BW content must keep serving while it migrates'],
          ['BW/4HANA model transfer', 'Migration', 'A specific model moves to Datasphere/BDC, with a trigger'],
          ['Premium Outbound connection', 'Connectivity (outbound)', 'The source should push data via a supported route'],
          ['PCE data product generator', 'BDC packaging', 'Existing BW-on-HANA PCE content becomes BDC data products']
        ]}
      />
    </Section>
    <Section title="Distinguish direction from mechanism">
      <Code lang="bash" title="Two axes people confuse">
        {`# AXIS 1 — DIRECTION (how data arrives)
# pull -> Datasphere reads from the source (default)
# push -> Premium Outbound: source sends data out

# AXIS 2 — MECHANISM (how changes are captured)
# CDC / APE / RDB / ODQ (Lesson 2.3)

# These are orthogonal. "Premium Outbound" answers AXIS 1,
# not AXIS 2. Do not describe it as a delta mechanism.`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner for the BW-investment question">
      "Nothing gets deleted. BW/4HANA stays supported. For the transition I would use the BW Bridge to keep existing
      content reachable, transfer specific models over when there is a real trigger, and use the PCE data product
      generator to publish existing BW-on-HANA content as BDC data products. Premium Outbound is just an alternative
      arrival path — direction, not a migration tool."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the BW Bridge for?',
    a: [
      '<b>Plain English:</b> a temporary bridge that lets the newer stack reach existing BW content during a migration, instead of forcing a big-bang cutover.',
      '<b>Specifics:</b> it is a coexistence mechanism for the transition period; the strategic target remains Datasphere/BDC.',
      '<b>Close with the caveat:</b> "It is a transition tool, not an endpoint — a permanent bridge becomes technical debt with two ways to do the same thing."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What does the BW on HANA PCE data product generator do?',
    a: [
      '<b>Plain English:</b> it packs existing BW content from a private-cloud-edition BW-on-HANA landscape so it can be published as BDC data products.',
      '<b>Why it matters:</b> it protects an existing BW investment and makes it consumable in the BDC world without rebuilding by hand.',
      '<b>Caveat:</b> "It is a generator/packager, not a modelling tool — it does not replace designing semantics in Datasphere/BDC."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How is a Premium Outbound connection different from a normal Datasphere connection?',
    a: [
      '<b>Normal:</b> pull-based — Datasphere reads from the source.',
      '<b>Premium Outbound:</b> the source pushes data out through a supported outbound route, suited to scenarios where pull is impractical or the source initiates.',
      '<b>The precise point:</b> "It changes the direction of arrival, not the modelling. And it is not a delta mechanism — direction and change-capture are orthogonal axes."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A customer with a large BW/4HANA investment asks "do we have to migrate everything to Datasphere now?" What do you say?',
    a: [
      '<b>Direct answer:</b> no. BW/4HANA remains supported; nothing is forced to move today.',
      '<b>The plan:</b> keep BW serving current consumers; use the BW Bridge where content must be reachable from the new stack during transition; transfer specific models over when a real trigger appears (new consumer, consolidation, deprecation pressure).',
      '<b>If PCE:</b> the data product generator can publish existing BW-on-HANA content as BDC data products, protecting the investment while moving toward the target.',
      '<b>Why senior:</b> it reframes the question from "migrate or not" to "move what, when, and why" — which is the architect\'s answer.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you keep a migration conversation honest when a vendor or internal team overstates "everything old is deprecated"?',
    a: [
      '<b>Correct precisely:</b> name what is genuinely winding down (Business Builder deprecated, Data Intelligence end of maintenance) versus what remains supported (BW/4HANA, classic Data Flows).',
      '<b>Separate the categories:</b> the BW Bridge, model transfer, Premium Outbound and the PCE generator are transition/packaging capabilities — none is "deprecated".',
      '<b>Give a rule:</b> "No new builds in a deprecated path; existing builds get a migration plan tied to a real trigger, not to an announcement."',
      '<b>Why senior:</b> it shows you track SAP direction without selling fear, and you can hold a nuanced position when someone pushes a sweeping claim.'
    ],
    followup: 'Expect "so what is the deadline?" — answer that deprecations have direction and timelines but are not same-day removals, and you would confirm current dates against SAP\'s official roadmap rather than guess.'
  }
]

export default {
  format: 'flow',
  id: 'm2l6',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'Concept Cards: BW Bridge & Premium Outbound',
  subtitle: 'Concept-only vocabulary for the BW-investment conversation — BW Bridge, model transfer, Premium Outbound, and the PCE data product generator.',
  duration: '15 min',
  prerequisites: ['m1l1'],
  objectives: [
    'Name the four capabilities and the one question they all answer ("what happens to the BW investment?")',
    'Position the BW Bridge as transition/coexistence, not an endpoint',
    'Separate direction (Premium Outbound push vs pull) from change-capture mechanism (CDC/ODQ)',
    'Answer "do we have to migrate everything?" with move-what-when-why, not yes/no'
  ],
  problem: {
    title: 'The CIO asks: "we have a big BW investment — what happens to it?"',
    situation: 'ClearSpring Water\'s group runs a large [[BW/4HANA]] investment (including an on-prem PCE landscape) while the data team moves toward [[SAP Datasphere]] and Business Data Cloud. The CIO hears "everything old is deprecated" in a vendor meeting and asks the architect two questions: do we have to migrate everything now, and what are these four new names — BW Bridge, model transfer, Premium Outbound, PCE data product generator?',
    predict: 'What is the honest answer to "do we have to migrate everything to Datasphere now?"',
    choices: [
      { id: 'no', label: 'No — BW/4HANA remains supported; move what, when and why, with transition vocabulary', hint: 'Hold that thought. The four capabilities are the vocabulary for coexistence and gradual movement.' },
      { id: 'yes', label: 'Yes — the new stack replaces everything, migrate now', hint: 'Hold that thought. A bulk "migrate everything" programme is re-platforming in disguise.' },
      { id: 'bridge', label: 'Run permanently on the BW Bridge', hint: 'Hold that thought. A permanent bridge becomes technical debt with two ways to do the same thing.' }
    ],
    hint: 'These four capabilities answer one question: what happens to the BW investment we already have?'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which capability for which situation?',
    instruction: 'Tap one answer per situation. Wrong answers explain why.',
    decisions: [
      {
        id: 'bridge', question: 'A BW model must keep serving consumers while it is re-platformed. Which capability?',
        options: [
          { id: 'bwb', label: 'BW Bridge', correct: true, why: 'A coexistence mechanism for the transition period — reach BW content from the new stack without a big-bang cutover.' },
          { id: 'transfer', label: 'Model transfer immediately', hint: 'Transfer is per-model with a trigger; a model that must keep serving during re-platforming needs the bridge first.' },
          { id: 'outbound', label: 'Premium Outbound connection', hint: 'Outbound describes how data arrives (push vs pull) — it is not a migration/coexistence tool.' }
        ],
        reveal: 'Right — the [[BW Bridge]] is a temporary footbridge over a construction site. Not the finished building.'
      },
      {
        id: 'pce', question: 'An established BW-on-HANA PCE landscape\'s content should become governed BDC data products without rebuilding by hand.',
        options: [
          { id: 'gen', label: 'PCE data product generator', correct: true, why: 'It packages existing BW-on-HANA PCE content as BDC data products — protecting the investment while moving toward the target.' },
          { id: 'bwb', label: 'BW Bridge', hint: 'The bridge keeps content reachable during transition; publishing it AS data products is the generator\'s job.' },
          { id: 'transfer', label: 'Model transfer', hint: 'Transfer moves a model\'s semantics over; the generator packs existing content into BDC data products.' }
        ],
        reveal: 'Right — the export crate: a generator/packager, not a modelling tool.'
      },
      {
        id: 'outbound', question: 'Pull is impractical and the source must initiate delivery via a supported route. Which capability — and what is it NOT?',
        options: [
          { id: 'po', label: 'Premium Outbound connection — and not a delta mechanism', correct: true, why: 'It answers the direction axis (push vs pull); change capture (CDC/ODQ) is the orthogonal mechanism axis.' },
          { id: 'cdc', label: 'A CDC mechanism', hint: 'Direction and change-capture are orthogonal — Premium Outbound answers AXIS 1, not AXIS 2.' },
          { id: 'ftp', label: 'A hand-rolled FTP push pipeline', hint: 'Premium Outbound is the governed alternative to building your own push pipeline.' }
        ],
        reveal: 'Right — the source ships on a supported carrier route instead of you going to collect.'
      }
    ],
    success: 'The BW-investment conversation now has its vocabulary: bridge for transition, transfer with triggers, generator for PCE packaging, outbound for direction.'
  },
  explanation: {
    analogy: {
      title: 'the renovation bridge, the movers, and the export crate',
      text: 'This lesson is four concept-only pieces of vocabulary for an organisation with an existing BW investment moving toward [[SAP Datasphere]]/BDC. The [[BW Bridge]] is a temporary footbridge over a construction site, so people can still cross while the building is being rebuilt — it is not the finished building. [[BW/4HANA model transfer]] is the movers who carry your furniture into the new place, one box at a time, when you decide to move it. The [[Premium Outbound connection]] is the source shipping goods to you on a supported carrier route, instead of you going to collect them. The [[PCE data product generator]] is an export crate that packs your existing BW holdings so they can be shipped and consumed as BDC data products.',
      breaksDown: 'You will not click through these in a trial tenant, and you should not pretend to have. But an architect is regularly asked "we have a big BW investment — what happens to it?" Naming these correctly, and knowing they are transition/packaging tools rather than endpoints, is exactly what separates a senior answer from a vague one.'
    },
    why: 'Every one of these exists to answer one question: "what happens to the BW investment we already have?" The honest answer is coexistence and gradual movement — not deletion, and not a big-bang migration. These four capabilities are the vocabulary for that conversation.',
    how: 'Use each capability in its lane. The [[BW Bridge]] keeps BW content reachable from the new stack during transition — a coexistence mechanism, not an endpoint. [[BW/4HANA model transfer]] moves a model\'s semantics when a real trigger appears (new consumer, consolidation, deprecation pressure), per model, with cutover and rollback paths — never as a blanket re-platform. The [[PCE data product generator]] publishes existing BW-on-HANA PCE content as [[Business Data Cloud]] data products — packaging, not modelling. The [[Premium Outbound connection]] flips the arrival direction: the source pushes via a supported route instead of Datasphere pulling — a governed alternative to hand-rolled FTP jobs. Keep two axes apart: direction (pull vs push) and mechanism ([[CDC]]/ODQ change capture) are orthogonal; Premium Outbound answers direction only.',
    sapTerms: [
      'None of the four is "deprecated" — they are transition and packaging capabilities.',
      'Adjacent deprecations to keep straight: [[Business Builder]] (build in Data Builder), [[Data Intelligence]] (end of maintenance); [[BW/4HANA]] remains supported.',
      'Rule: no new builds in a deprecated path; existing builds get a migration plan tied to a real trigger, not to an announcement.',
      'Direction ≠ mechanism: Premium Outbound answers push-vs-pull; CDC/ODQ answer change capture.'
    ],
    alasqlNote: 'Concept-only lesson: no sandbox, no tenant clicks. Capability descriptions follow your OneNote notes and are Unverified against current SAP documentation.'
  },
  visuals,
  practice: {
    title: 'Work ticket: defend the migration answer out loud',
    complaint: 'ClearSpring\'s CIO forwards a vendor slide claiming "everything old is deprecated — migrate to Datasphere now" and asks the architect to respond before Monday\'s steering meeting.',
    data: 'No SQL and no tenant clicks — the data is four capabilities and one question. This is a recall exercise: there is nothing to click in a trial tenant, and you should not pretend to have.',
    task: 'Close the concept cards in "Name it", then for each of the four capabilities say aloud (1) what it is, (2) when it is relevant, and (3) the gotcha. Then answer the CIO: does ClearSpring have to migrate everything now?',
    hint: 'Cover the right column of the self-check table and recall: BW Bridge (transition, not an endpoint), model transfer (trigger, not bulk), Premium Outbound (direction, not a delta mechanism), PCE generator (packager, not a modelling tool).',
    answer: 'No — BW/4HANA remains supported; nothing is forced to move today. Keep BW serving current consumers; use the BW Bridge where content must stay reachable during transition; transfer specific models when a real trigger appears; use the PCE generator to publish existing BW-on-HANA content as BDC data products. Premium Outbound is an alternative arrival path — direction, not a migration tool. And correct the slide precisely: Business Builder and Data Intelligence are the deprecations; none of the four capabilities is.',
    impact: 'The steering meeting gets an honest plan instead of a fear-based one: move what, when and why — with rollback paths — rather than a re-platforming project in disguise. (Product lifecycles move; confirm current status against SAP\'s roadmap before committing dates.)',
  },
  failureScenario: {
    title: 'The permanent bridge — and the bulk-migration programme',
    setup: 'ClearSpring\'s team adopts the [[BW Bridge]] as "how we will run going forward" and, inspired by a vendor slide, launches a bulk "migrate everything to [[SAP Datasphere]] now" programme.',
    breakAction: 'The bridge becomes permanent architecture with two ways to do the same thing; meanwhile model transfers happen without triggers, without cutover/rollback plans, and consumers discover half-migrated semantics mid-quarter.',
    consequence: 'Technical debt from the permanent bridge, a re-platforming project in disguise, stranded BW investment and missed triggers — while the genuinely deprecated paths ([[Business Builder]], [[Data Intelligence]]) were never the emergency the slide claimed.',
    fix: 'Bridge for transition only; transfer per model tied to a real trigger with rollback paths; generator for PCE packaging; outbound for direction. No new builds in deprecated paths; existing builds get migration plans tied to triggers, not announcements. Confirm lifecycle dates against SAP\'s official roadmap rather than guessing.'
  },
  assessment: {
    scenario: 'At the steering meeting, a director says: "The vendor said everything old is deprecated. We should cancel the BW Bridge project and migrate all BW/4HANA models to [[SAP Datasphere]] this year."',
    questions: [
      {
        id: 'q1', q: 'What is the accurate correction?',
        options: [
          { id: 'a', label: 'The vendor is right — BW/4HANA is deprecated and everything must move this year' },
          { id: 'b', label: 'BW/4HANA remains supported; the genuine deprecations are Business Builder and Data Intelligence — the bridge, transfer, outbound and generator are transition/packaging capabilities, none deprecated' },
          { id: 'c', label: 'The BW Bridge is itself deprecated, which is why it should be cancelled' }
        ],
        correct: 'b',
        why: 'Correct precisely and separate categories: deprecation has a direction and a timeline, not a same-day shutdown. The four capabilities are not deprecations.'
      },
      {
        id: 'q2', q: 'What replaces "migrate everything" as the plan?',
        options: [
          { id: 'a', label: 'A bulk programme with a hard deadline set by the vendor announcement' },
          { id: 'b', label: 'Move what, when and why: bridge for transition coexistence, per-model transfers tied to real triggers with rollback paths, PCE generator for packaging — dates confirmed against SAP\'s roadmap' },
          { id: 'c', label: 'Cancel all migration work until every product is deprecated' }
        ],
        correct: 'b',
        why: 'It reframes "migrate or not" into "move what, when, and why" — the architect\'s answer, without selling fear or stalling real triggers.'
      }
    ],
    modelAnswer: 'No big-bang migration. BW/4HANA stays supported; use the [[BW Bridge]] for transition coexistence, [[BW/4HANA model transfer]] per model with triggers and rollback, the [[PCE data product generator]] for publishing existing PCE content as BDC data products, and [[Premium Outbound connection]] only as an alternative arrival direction. Name the real deprecations ([[Business Builder]], [[Data Intelligence]]) precisely and confirm lifecycle dates against SAP\'s roadmap.',
    rubric: [
      'I can say the four capabilities and the one question they answer.',
      'I can position the bridge as transition, not endpoint.',
      'I separate direction from mechanism and packaging from modelling.',
      'I answer "migrate everything?" with move-what-when-why and correct deprecation claims precisely.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'BW Bridge, model transfer, Premium Outbound and PCE data product generator descriptions, plus deprecation directions — from your OneNote notes; concept-only, offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}