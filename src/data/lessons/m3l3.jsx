/**
 * Module 3, Lesson 3 — Hierarchies & Intelligent Lookup
 */
import { useState } from 'react'
import { Check, X, Search } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'
import { KNA1, MARA } from '../../lib/samples.js'

const concept = (
  <>
    <Analogy title="the org chart and the receptionist">
      <p>
        Two ideas, two everyday objects:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Hierarchies = the org chart.</b> A company can be navigated two ways: by{' '}
          <Term def="Each node names its parent directly — flexible, tree-shaped, used for real structures like BOMs or cost centres.">parent-child</Term>{' '}
          (every node points at its boss) or by <Term def="Fixed levels with position codes — '01-030' means division 01, group 030. Rigid, but reporting-friendly.">level-based</Term>{' '}
          structure (every node carries its position in a fixed-level address). Roll-ups, "revenue by division", and
          drill-down all depend on which structure you chose.
        </li>
        <li>
          <b className="text-good">Intelligent Lookup = the receptionist.</b> A visitor arrives spelled "Acme Industrial
          GMBH, Muenchen" — close enough, but not equal to the master-data record "Acme Industrial GmbH, Munich". The
          receptionist knows the clean master data (KNA1, MARA) and matches the messy visitor to it, <em>without you
          writing the fuzzy-SQL yourself</em>. That is what Intelligent Lookup does for external records against clean
          SAP master data.
        </li>
      </ul>
      <Callout kind="gotcha" title="The two mistakes">
        <b>1.</b> Building a hierarchy and then aggregating on the leaf — the whole point is roll-up; leaf-level grouping
        throws the hierarchy away. <b>2.</b> Hand-rolling fuzzy matching in SQL (LIKE, soundex hacks) when a lookup
        service exists — brittle, slow, and it silently drops the unmatched instead of routing them to a review queue.
      </Callout>
    </Analogy>

    <Section n={1} title="Parent-child vs. level-based — pick by how the structure behaves">
      <p>
        <b>Parent-child</b> fits structures that genuinely vary in depth — a bill of materials, a cost-centre tree that
        gets reorganised. <b>Level-based</b> fits reporting structures with a stable number of levels — material group →
        division → segment — where every node's "address" encodes its roll-up path. SAP classic BW used level-based
        hierarchies heavily; Datasphere supports both shapes, and the choice changes how consumers navigate.
      </p>
    </Section>

    <Section n={2} title="Intelligent Lookup — what it actually solves">
      <p>
        External data (a vendor CSV, an IoT feed, a CRM export) arrives with names that <em>almost</em> match SAP master
        data: abbreviations, transliterations, trailing spaces, legacy codes. Writing fuzzy-match SQL by hand is a trap —
        it never covers every misspelling and it fails silently. <b>Intelligent Lookup</b> maintains the mapping between
        messy external keys and clean <Term def="SAP master data tables: KNA1 (customers), MARA (materials).">master data</Term>{' '}
        keys, learns from matches, and flags the genuinely unmatched for human review instead of dropping them.
      </p>
    </Section>
  </>
)

/* ---------------- Interactive matching lab ---------------- */
const MATCHES = [
  { external: 'ACME IND GMBH', target: '100001', reason: 'abbreviation + missing umlaut transliteration' },
  { external: 'PACIFIC MANUFACTURING LIMITED', target: '100002', reason: 'suffix expansion (Ltd → Limited)' },
  { external: 'MIDWEST TOOL AND DIE', target: '100003', reason: 'ampersand → AND, truncated suffix' },
  { external: 'NORDIC ENERGY A/B', target: '100004', reason: 'country-code suffix mangled (AB → A/B)' },
  { external: 'GULF PETRO SVCS', target: '100005', reason: 'abbreviation (Services → SVCS)' },
  { external: 'UNKNOWN CORP XYZ', target: null, reason: 'no plausible match → review queue, never guessed' }
]

function MatchLab() {
  const [guesses, setGuesses] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const options = KNA1.map(k => ({ value: k.KUNNR, label: `${k.KUNNR} — ${k.NAME1}` }))
  const score = MATCHES.filter((m, i) => (guesses[i] ?? '') === (m.target ?? 'NONE')).length
  return (
    <div className="card p-4">
      <p className="mb-3 text-sm text-slate-400">
        For each messy external record, pick the KNA1 customer it should map to — or "No match (review queue)". This is
        what Intelligent Lookup automates: match to clean master data, route the unmatchables to a human, never guess.
      </p>
      <div className="space-y-2">
        {MATCHES.map((m, i) => {
          const picked = guesses[i] ?? ''
          const correct = submitted && picked === (m.target ?? 'NONE')
          const wrong = submitted && picked !== (m.target ?? 'NONE')
          return (
            <div key={i} className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm ${wrong ? 'border-bad/50 bg-bad/5' : correct ? 'border-good/50 bg-good/5' : 'border-edge'}`}>
              <span className="w-56 shrink-0 font-mono text-xs text-slate-300">"{m.external}"</span>
              <select
                className="min-w-0 flex-1 rounded border border-edge bg-ink px-2 py-1 text-xs text-slate-200"
                value={picked}
                onChange={e => setGuesses(g => ({ ...g, [i]: e.target.value }))}
                disabled={submitted}
              >
                <option value="">— choose —</option>
                {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                <option value="NONE">No match (review queue)</option>
              </select>
              {submitted && (
                <span className="flex items-center gap-1 text-xs">
                  {correct ? <Check size={13} className="text-good" /> : <X size={13} className="text-bad" />}
                  <span className="text-slate-400">{m.target ? `→ ${m.target}` : '→ review'} ({m.reason})</span>
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        {!submitted ? (
          <button className="btn-primary !py-1.5 !text-xs" onClick={() => setSubmitted(true)} disabled={Object.keys(guesses).length < MATCHES.length}>
            Check matches
          </button>
        ) : (
          <>
            <span className="text-sm font-semibold text-white">{score}/{MATCHES.length} matched correctly</span>
            <button className="btn-ghost !py-1.5 !text-xs" onClick={() => { setSubmitted(false); setGuesses({}) }}>Reset</button>
          </>
        )}
      </div>
    </div>
  )
}

const visuals = (
  <>
    <Section title="Two hierarchy shapes — same data, different navigation">
      <Mermaid
        chart={`flowchart TD
  subgraph PC["Parent-child (varying depth)"]
    D1["Division: Machinery"] --> G1["Group: Pumps"]
    G1 --> M1["FG-3000"]
    G1 --> M2["FG-3001"]
    D1 --> G2["Group: Spares"]
    G2 --> M3["SP-4000"]
  end
  subgraph LB["Level-based (fixed levels, coded addresses)"]
    L1["01 Machinery"] --> L2["01-030 Pumps"]
    L2 --> L3["01-030-3000"]
    L1 --> L4["01-040 Spares"]
  end
  style PC fill:#E8F1FF,stroke:#4FA8FF
  style LB fill:#EAFBF3,stroke:#3DD68C`}
        caption="Parent-child: nodes point at parents, depth varies. Level-based: every node carries its roll-up address. Material-group data (MATKL: RM, HLB, FERT, HIBE, VERP…) maps cleanly to level-based."
      />
    </Section>

    <Section title="Intelligent Lookup — messy in, clean out">
      <Mermaid
        chart={`flowchart LR
  E[("Messy external records<br/>vendor CSV, CRM export")] --> IL[Intelligent Lookup<br/>match + learn + route]
  MD[("Clean SAP master data<br/>KNA1 / MARA")] --> IL
  IL -->|confident match| K[clean key e.g. KUNNR 100001]
  IL -->|no plausible match| R[Review queue<br/>human decides]
  style IL fill:#EAFBF3,stroke:#3DD68C
  style R fill:#FFF6DE,stroke:#F0AB00`}
        caption="The unmatched are routed, not dropped. A hand-rolled LIKE join drops them silently — that is the failure mode to name."
      />
    </Section>

    <Section title="Our sample data as hierarchy material">
      <CompareTable
        columns={['MATKL (material group)', 'Meaning', 'Level-based address example']}
        rows={[
          ['RM', 'Raw materials', '02-010'],
          ['HLB', 'Semi-finished', '02-020'],
          ['FERT', 'Finished products', '02-030'],
          ['HIBE', 'Spare parts', '02-040'],
          ['VERP', 'Packaging', '02-050']
        ]}
        caption="A real hierarchy would group these under divisions; the coded addresses are what make 'revenue by division' a single roll-up query."
      />
    </Section>
  </>
)

const lab = (
  <div className="space-y-5">
    <MatchLab />
    <Callout kind="note" title="Read the reasons">
      Every matched row shows <em>why</em> it matched — abbreviation, suffix expansion, transliteration. That vocabulary
      is what a lookup service encodes; notice none of these is a plain <code>LIKE '%...%'</code>, which is why
      hand-rolled fuzzy SQL breaks on row six ("UNKNOWN CORP XYZ" — a guesser would attach it to someone; a lookup
      routes it).
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Hierarchy cheat sheet">
      <Code lang="sql" title="Level-based roll-up vs leaf grouping">
{`-- WRONG: aggregate on the leaf, hierarchy ignored
SELECT MATKL, SUM(NETWR) FROM vbap GROUP BY MATKL;

-- RIGHT: roll up through the hierarchy address
--   02-* (all of "Materials") aggregates every MATKL below it:
SELECT hier.level_01            AS division,
       SUM(i.NETWR)             AS net_revenue
FROM   hierarchy h
JOIN   vbap i ON i.MATNR = h.leaf_material
GROUP  BY hier.level_01;

-- Parent-child equivalent: walk NODE_PARENT until the root,
-- then aggregate at any level. Depth may vary — that is the point.`}</Code>
    </Section>

    <Section title="Intelligent Lookup vs hand-rolled fuzzy SQL">
      <CompareTable
        columns={['', 'Intelligent Lookup', 'Hand-rolled fuzzy SQL']}
        rows={[
          ['Unmatched records', 'Routed to review queue', 'Silently dropped (inner join) or mis-attached'],
          ['Learns from decisions', 'Yes — repeats improve', 'No — same misses every run'],
          ['Maintenance', 'Maintain mappings in UI', 'Regex forever'],
          ['Auditability', 'Match decisions logged', 'WHERE clause archaeology']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Hierarchies exist to roll up — parent-child when depth varies, level-based when the reporting levels are fixed.
      And messy external data goes through Intelligent Lookup, which matches to clean KNA1/MARA keys and routes the
      unmatchables to a human instead of dropping them."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a parent-child and a level-based hierarchy?',
    a: [
      '<b>Parent-child:</b> each node names its parent; depth can vary freely. Fits real structures like BOMs or cost centres.',
      '<b>Level-based:</b> fixed levels with coded addresses ("01-030-3000"); every node\'s roll-up path is encoded in its position.',
      '<b>Practical line:</b> "Reporting structures with stable levels — product group → division — suit level-based; genuinely varying trees suit parent-child."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What problem does Intelligent Lookup solve?',
    a: [
      '<b>The problem:</b> external records (vendor CSVs, CRM exports) are spelled slightly differently from clean SAP master data — abbreviations, transliterations, legacy codes.',
      '<b>The solution:</b> it matches messy external keys to clean KNA1/MARA keys, learns from decisions, and routes genuine non-matches to a review queue.',
      '<b>Contrast:</b> "Hand-rolled LIKE-based fuzzy SQL silently drops or mis-attaches the unmatched — the review queue is the feature that makes it production-grade."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why is aggregating on hierarchy leaves a mistake?',
    a: [
      '<b>The point of a hierarchy</b> is roll-up: consumers ask "revenue by division", not "revenue by 4,000 material groups".',
      '<b>The mistake:</b> grouping on the leaf forces every consumer to re-implement the roll-up in their own report — and each re-implementation can differ.',
      '<b>The fix:</b> expose the hierarchy as a navigable dimension so roll-up is one platform behaviour, not N report-side CASE statements.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A vendor onboarding feed produces 12% of records that match no customer in KNA1. The team wants to "just inner-join and move on". What do you say?',
    a: [
      '<b>Name the silent failure:</b> an inner join drops 12% of spend with no trace — finance will find the missing invoices eventually, and trust dies.',
      '<b>The right pattern:</b> Intelligent Lookup routes unmatched records to a review queue; matched ones flow automatically. Humans resolve the tail once; the mapping is reused.',
      '<b>Metric to offer:</b> track match rate as a data-quality KPI — a falling match rate means the feed changed, which is an alert, not a surprise.',
      '<b>Why senior:</b> you treat unmatched data as a routing problem with an owner, not a join condition to ignore.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'When would you NOT use a hierarchy, even though the data has a natural tree structure?',
    a: [
      '<b>When consumers never roll up:</b> a hierarchy adds maintenance (structure changes, re-organisation) with no consumer payoff.',
      '<b>When the "tree" is really a many-to-many bridge:</b> forcing it into a hierarchy hides valid cross-cutting analysis; model it as a bridge table instead.',
      '<b>When structure changes weekly:</b> level-based hierarchies shatter under churn; parent-child absorbs some, but heavy re-org suggests a different modelling shape.',
      '<b>Why senior:</b> it shows hierarchies are a consumption decision, not a data-shape decision — you model for the questions people actually ask.'
    ],
    followup: 'Expect "how do you handle mid-year reorganisation?" — answer: versioned hierarchy nodes or effective-dated structures, and never rewrite history under closed periods.'
  }
]

export default {
  id: 'm3l3',
  title: 'Hierarchies & Intelligent Lookup',
  subtitle: 'Org charts for data (parent-child vs level-based roll-ups) and a receptionist for messy records (match to clean KNA1/MARA, route the rest).',
  duration: '20 min',
  tags: ['Semantics', 'Hierarchies', 'Master Data'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}