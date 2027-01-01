/**
 * Module 2, Lesson 6 — Concept Cards: BW Bridge & Premium Outbound
 * Concept-only. Interactive expandable cards + Beginner→Senior Q&A.
 */
import { useState } from 'react'
import { ChevronDown, Archive, Waypoints, ArrowLeftRight, Upload, Database } from 'lucide-react'
import { Analogy, Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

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

const concept = (
  <>
    <Analogy title="the renovation bridge, the movers, and the export crate">
      <p>
        This lesson is four <b>concept-only</b> pieces of vocabulary that come up when an organisation with an existing
        BW investment moves toward Datasphere/BDC. Four analogies:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b className="text-brand">BW Bridge</b> — a temporary <em>footbridge</em> over a construction site, so people can still cross while the building is being rebuilt. It is not the finished building.</li>
        <li><b className="text-accent">BW/4HANA model transfer</b> — the <em>movers</em> who carry your furniture into the new place, one box at a time, when you decide to move it.</li>
        <li><b>Premium Outbound connection</b> — the source <em>shipping</em> goods to you on a supported carrier route, instead of you going to collect them.</li>
        <li><b>BW on HANA PCE data product generator</b> — an <em>export crate</em> that packs your existing BW holdings so they can be shipped and consumed as BDC data products.</li>
      </ul>
      <Callout kind="note" title="Why these are concept-only">
        You will not click through these in a trial tenant, and you should not pretend to have. But an architect is
        regularly asked "we have a big BW investment — what happens to it?" Naming these correctly, and knowing they are
        transition/packaging tools rather than endpoints, is exactly what separates a senior answer from a vague one.
      </Callout>
    </Analogy>

    <Section n={1} title="The one question they all answer">
      <p>
        Every one of these exists to answer: <b>"what happens to the BW investment we already have?"</b> The honest
        answer is coexistence and gradual movement — not deletion, and not a big-bang migration. These four capabilities
        are the vocabulary for that conversation.
      </p>
    </Section>

    <Callout kind="deprecation" title="Related direction-of-travel notes (from your OneNote set)">
      BW/4HANA remains supported; Datasphere/BDC is the strategic target for new workloads. Adjacent deprecations to keep
      straight: <b>Business Builder</b> is deprecated (build in Data Builder) and <b>Data Intelligence</b> is at end of
      maintenance. None of the four cards above is "deprecated" — they are transition and packaging capabilities. Say the
      difference precisely.
    </Callout>
  </>
)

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

    <Section title="Interactive concept cards">
      <p className="mb-3 text-sm text-slate-400">Expand each card for the plain-English positioning and the gotcha to avoid.</p>
      <Cards />
    </Section>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson is concept-only — the lab is a recall exercise">
      There is nothing to click in a tenant and no SQL to run. The lab is: close the cards, and for each of the four
      capabilities, say aloud (1) what it is, (2) when it is relevant, and (3) the gotcha. If you can do that for all
      four, you are ready for the question.
    </Callout>
    <Section title="Self-check table — cover the right column and recall">
      <CompareTable
        columns={['Capability', 'One-line "when relevant"', 'Gotcha to avoid']}
        rows={[
          ['BW Bridge', 'Reaching BW content from the new stack during transition', 'Not an endpoint — a permanent bridge is debt'],
          ['BW/4HANA model transfer', 'Moving a specific model over, tied to a trigger', 'Bulk "migrate everything" is re-platforming in disguise'],
          ['Premium Outbound', 'Source pushes data via a supported outbound route', 'Direction ≠ delta mechanism; they are orthogonal'],
          ['PCE data product generator', 'Packing existing BW-on-HANA PCE content as BDC data products', 'A generator/packager, not a modelling tool']
        ]}
      />
    </Section>
  </div>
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
#   pull  -> Datasphere reads from the source (default)
#   push  -> Premium Outbound: source sends data out

# AXIS 2 — MECHANISM (how changes are captured)
#   CDC / APE / RDB / ODQ  (Lesson 2.3)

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
  id: 'm2l6',
  title: 'Concept Cards: BW Bridge & Premium Outbound',
  subtitle: 'Concept-only vocabulary for the BW-investment conversation — BW Bridge, model transfer, Premium Outbound, and the PCE data product generator.',
  duration: '15 min',
  tags: ['Concept-only', 'Migration', 'BW'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}