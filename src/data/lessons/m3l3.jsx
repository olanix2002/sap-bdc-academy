/**
 * Module 3, Lesson 3 — Hierarchies & Intelligent Lookup
 * Converted to the flow format (m2l1 template): same id `m3l3`, so the hash
 * URL, completedLessons.m3l3 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the interactive MatchLab in "Practice", cheat sheet +
 * interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'
import { G } from '../../components/Glossary.jsx'
import { KNA1 } from '../../lib/samples.js'

const glossary = [
  { term: 'Hierarchy', def: 'A [[Semantic Type]] of ordered parent-child or level structure (product → group → division). Enables roll-up aggregation and level-based navigation — consumers ask "revenue by division", not "revenue by 4,000 material groups".' },
  { term: 'Parent-Child Hierarchy', def: 'Each node names its parent directly — flexible, tree-shaped, depth varies freely. Used for real structures like BOMs or cost centres that get reorganised.' },
  { term: 'Level-Based Hierarchy', def: "Fixed levels with position codes — '01-030' means division 01, group 030. Rigid, but reporting-friendly: every node's roll-up path is encoded in its address. Shatters under weekly churn." },
  { term: 'Roll-up', def: "Aggregating through a hierarchy's levels (revenue by division) instead of grouping on the leaf. The whole point of a hierarchy — leaf-level grouping throws it away." },
  { term: 'Intelligent Lookup', def: 'The receptionist: it matches messy external records (vendor CSVs, CRM exports) to clean SAP master-data keys, learns from matches, and flags genuinely unmatched records for human review instead of dropping them.', note: 'Hand-rolled LIKE-based fuzzy SQL silently drops or mis-attaches the unmatched — the review queue is what makes it production-grade.' },
  { term: 'Master Data', def: 'SAP master data tables: KNA1 (customers), MARA (materials) — the clean records messy external keys are matched against.' },
  { term: 'Review Queue', def: 'Where Intelligent Lookup routes records with no plausible match, so a human decides once and the mapping is reused — never guessed, never silently dropped.' },
  { term: 'Match Rate', def: 'A data-quality KPI: a falling match rate means the feed changed — an alert, not a surprise.' },
  { term: 'MATKL', def: 'The S/4 material-group field (RM, HLB, FERT, HIBE, VERP…) — a real hierarchy would group these under divisions; coded addresses make roll-up a single query.' },
  { term: 'Semantic Type', def: 'What a column declares it means — the [[Hierarchy]] is one of the five semantic types in Datasphere modelling.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service; it supports both hierarchy shapes, and the choice changes how consumers navigate.' },
  { term: 'AlaSQL', def: 'The matching lab below uses seeded KNA1 sample rows — a simulation, not a real lookup service.' }
]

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
    <Section title="Parent-child vs. level-based — pick by how the structure behaves">
      <p className="mb-3 text-sm text-slate-300">
        <b>Parent-child</b> fits structures that genuinely vary in depth — a bill of materials, a cost-centre tree that
        gets reorganised. <b>Level-based</b> fits reporting structures with a stable number of levels — material group →
        division → segment — where every node's "address" encodes its roll-up path. SAP classic BW used level-based
        hierarchies heavily; Datasphere supports both shapes, and the choice changes how consumers navigate.
      </p>
    </Section>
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
    <Callout kind="gotcha" title="The two mistakes">
      <b>1.</b> Building a hierarchy and then aggregating on the leaf — the whole point is <G>Roll-up</G>; leaf-level grouping
      throws the hierarchy away. <b>2.</b> Hand-rolling fuzzy matching in SQL (LIKE, soundex hacks) when a lookup
      service exists — brittle, slow, and it silently drops the unmatched instead of routing them to a <G>Review Queue</G>.
    </Callout>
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
-- 02-* (all of "Materials") aggregates every MATKL below it:
SELECT hier.level_01 AS division,
 SUM(i.NETWR) AS net_revenue
FROM hierarchy h
JOIN vbap i ON i.MATNR = h.leaf_material
GROUP BY hier.level_01;

-- Parent-child equivalent: walk NODE_PARENT until the root,
-- then aggregate at any level. Depth may vary — that is the point.`}
      </Code>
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
  format: 'flow',
  id: 'm3l3',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Hierarchies & Intelligent Lookup',
  subtitle: 'Org charts for data (parent-child vs level-based roll-ups) and a receptionist for messy records (match to clean KNA1/MARA, route the rest).',
  duration: '20 min',
  prerequisites: ['m3l2'],
  objectives: [
    'Choose between parent-child and level-based hierarchies by how the structure behaves',
    'Roll up through hierarchy levels instead of grouping on the leaf',
    'Explain Intelligent Lookup: match to clean master data, learn from decisions, route the unmatched',
    'Treat a falling match rate as a feed-change alert, not a surprise'
  ],
  problem: {
    title: 'The vendor feed that silently dropped 12% of spend',
    situation: 'ClearSpring Water\'s vendor onboarding feed arrives with names spelled "Acme Industrial GMBH, Muenchen" — close to the clean [[Master Data]] record "Acme Industrial GmbH, Munich", but not equal. Last month a team "just inner-joined" the messy feed to KNA1 and moved on; 12% of records matched nothing and vanished with no trace. Finance will find the missing invoices eventually. Two modelling ideas fix this class of problem: [[Hierarchy]]s for roll-up navigation, and [[Intelligent Lookup]] — the receptionist — for messy records.',
    predict: 'What should happen to a record with no plausible match?',
    choices: [
      { id: 'queue', label: 'It goes to a review queue — a human decides once, the mapping is reused', hint: 'Hold that thought. A guesser would attach it to someone; an inner join drops it silently.' },
      { id: 'drop', label: 'The inner join drops it — that is normal', hint: 'Hold that thought. Dropping 12% of spend with no trace is how trust in reporting dies.' },
      { id: 'guess', label: 'Fuzzy SQL guesses the closest name', hint: 'Hold that thought. Hand-rolled LIKE matching silently drops or mis-attaches — that is the failure mode.' }
    ],
    hint: 'The unmatched are routed, not dropped. That is the whole difference between a lookup service and a WHERE clause.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: shape and reception',
    instruction: 'Tap one answer per question. Wrong answers explain why.',
    decisions: [
      {
        id: 'shape', question: 'A bill of materials whose depth genuinely varies per product. Which hierarchy shape?',
        options: [
          { id: 'pc', label: 'Parent-child', correct: true, why: 'Each node names its parent; depth varies freely — fits real structures like BOMs or reorganised cost centres.' },
          { id: 'lb', label: 'Level-based', hint: 'Fixed levels with coded addresses shatter when depth varies — and under weekly churn.' },
          { id: 'none', label: 'No hierarchy — query the raw table', hint: 'Without a hierarchy every consumer re-implements the roll-up; the shape decision is about navigation.' }
        ],
        reveal: 'Right — parent-child when depth varies, level-based when reporting levels are stable.'
      },
      {
        id: 'rollup', question: 'A consumer asks "revenue by division". What does a level-based hierarchy do?',
        options: [
          { id: 'rollup', label: 'One roll-up query aggregates every leaf under each division address', correct: true, why: 'Coded addresses ("02-*") make division-level aggregation a single platform behaviour instead of N report-side CASE statements.' },
          { id: 'leaf', label: 'Group by the leaf material group and let reports re-aggregate', hint: 'That is the mistake that ages badly: leaf-level grouping throws the hierarchy away.' },
          { id: 'manual', label: 'Maintain a division column manually per material', hint: 'Manual columns drift; the hierarchy address encodes the roll-up path once.' }
        ],
        reveal: 'Right — hierarchies exist to roll up. Expose them as navigable dimensions.'
      },
      {
        id: 'lookup', question: '"UNKNOWN CORP XYZ" matches nothing plausible in KNA1. What should Intelligent Lookup do?',
        options: [
          { id: 'route', label: 'Route it to the review queue — never guess, never drop', correct: true, why: 'Humans resolve the tail once; the mapping is reused and match decisions are logged.' },
          { id: 'attach', label: 'Attach it to the closest fuzzy name', hint: 'A guess mis-attaches spend to the wrong customer — worse than routing it.' },
          { id: 'drop', label: 'Drop it — the inner join decides', hint: 'Silent drops are exactly the failure mode the review queue exists to prevent.' }
        ],
        reveal: 'Right — match to clean keys, learn from decisions, route the unmatchables. That is production-grade lookup.'
      }
    ],
    success: 'Both ideas now have their shape: hierarchies by structure behaviour, lookup by routing discipline.'
  },
  explanation: {
    analogy: {
      title: 'the org chart and the receptionist',
      text: 'Two ideas, two everyday objects. <b>Hierarchies are the org chart:</b> a company can be navigated two ways — by [[Parent-Child Hierarchy]] (every node points at its boss) or by [[Level-Based Hierarchy]] (every node carries its position in a fixed-level address). [[Roll-up]], "revenue by division", and drill-down all depend on which structure you chose. <b>Intelligent Lookup is the receptionist:</b> a visitor arrives spelled "Acme Industrial GMBH, Muenchen" — close enough, but not equal to the master-data record "Acme Industrial GmbH, Munich". The receptionist knows the clean [[Master Data]] (KNA1, MARA) and matches the messy visitor to it, without you writing the fuzzy-SQL yourself. That is what Intelligent Lookup does for external records against clean SAP master data.',
      breaksDown: 'The two mistakes: 1) building a hierarchy and then aggregating on the leaf — the whole point is roll-up; 2) hand-rolling fuzzy matching in SQL (LIKE, soundex hacks) when a lookup service exists — brittle, slow, and it silently drops the unmatched instead of routing them to a review queue.'
    },
    why: 'Parent-child fits structures that genuinely vary in depth — a bill of materials, a cost-centre tree that gets reorganised. Level-based fits reporting structures with a stable number of levels — material group → division → segment — where every node\'s address encodes its roll-up path. SAP classic BW used level-based hierarchies heavily; Datasphere supports both shapes, and the choice changes how consumers navigate.',
    how: 'External data (a vendor CSV, an IoT feed, a CRM export) arrives with names that almost match SAP master data: abbreviations, transliterations, trailing spaces, legacy codes. Writing fuzzy-match SQL by hand is a trap — it never covers every misspelling and it fails silently. Intelligent Lookup maintains the mapping between messy external keys and clean master-data keys, learns from matches, and flags the genuinely unmatched for human review instead of dropping them. Track match rate as a data-quality KPI: a falling match rate means the feed changed — an alert, not a surprise. (Lookup behaviour is configuration-dependent; Unverified against current SAP documentation.)',
    sapTerms: [
      'Two hierarchy shapes: [[Parent-Child Hierarchy]] (varying depth) vs [[Level-Based Hierarchy]] (coded addresses, stable levels).',
      'Roll up through levels; never aggregate on the leaf and re-implement roll-up per report.',
      '[[Intelligent Lookup]]: match → learn → route; the [[Review Queue]] is the feature that makes it production-grade.',
      'When NOT to build a hierarchy: consumers never roll up, the "tree" is really a many-to-many bridge, or structure churns weekly.'
    ],
    alasqlNote: 'The Practice lab is an interactive matching exercise over seeded KNA1 sample rows — a simulation, not a real lookup service.'
  },
  visuals,
  practice: {
    title: 'Work ticket: onboarding the messy vendor feed',
    complaint: 'ClearSpring\'s procurement feed arrives with customer names spelled variously — "ACME IND GMBH", "PACIFIC MANUFACTURING LIMITED", "NORDIC ENERGY A/B" — and one record ("UNKNOWN CORP XYZ") that matches nothing. The team must map every record to clean KNA1 keys before spend can be reported, and finance warns that last month\'s inner join silently dropped 12%.',
    data: 'Six messy external records and five clean KNA1 customer rows (100001–100005) as seeded samples. This lab is a simulation of what Intelligent Lookup automates — not a real lookup service.',
    task: 'For each messy external record, pick the KNA1 customer it should map to — or "No match (review queue)". Then read the reasons: abbreviation, suffix expansion, transliteration, mangled country codes.',
    hint: 'None of these should be a plain LIKE match. Ask: is there a plausible clean record here, or does this belong in the review queue?',
    answer: 'Five records map to 100001–100005 for the stated reasons; "UNKNOWN CORP XYZ" has no plausible match and belongs in the review queue — never guessed, never dropped. That routing discipline (match, learn, route) is exactly what a lookup service encodes.',
    impact: 'Matched spend flows automatically; the unmatchable tail gets one human decision that is reused and logged. A falling match rate becomes an alert that the feed changed, instead of 12% of spend vanishing into an inner join.',
    lab
  },
  failureScenario: {
    title: 'The inner join that ate 12% of spend',
    setup: 'ClearSpring\'s team inner-joins a messy vendor onboarding feed to clean [[Master Data]] (KNA1) "and moves on" — records that do not match exactly simply disappear from the result.',
    breakAction: '12% of records match nothing and are dropped silently: no review queue, no logged decisions, no match-rate alert. A guesser\'s fuzzy SQL would be worse still — mis-attaching spend to the wrong customer.',
    consequence: 'Finance finds missing invoices weeks later; spend reporting understates procurement; trust in the feed dies because nothing marks the gap. (Behaviour depends on the join; the silent-drop pattern is the point.)',
    fix: 'Route unmatched records through [[Intelligent Lookup]]\'s [[Review Queue]]: humans resolve the tail once, mappings are reused and logged, and match rate is tracked as a data-quality KPI so a feed change is an alert. Roll hierarchy reporting up through levels, not leaves.'
  },
  assessment: {
    scenario: 'A ClearSpring-style team must model material-group revenue ("revenue by division") and onboard a vendor feed where 12% of names match no KNA1 record. The junior engineer proposes leaf-level grouping and an inner join.',
    questions: [
      {
        id: 'q1', q: 'What is wrong with the two proposals?',
        options: [
          { id: 'a', label: 'Leaf-level grouping throws the [[Hierarchy]] roll-up away (every consumer re-implements it), and the inner join silently drops the 12% unmatched', hint: '' },
          { id: 'b', label: 'Nothing — both are standard practice' },
          { id: 'c', label: 'Only the inner join is wrong; leaf grouping is fine' }
        ],
        correct: 'a',
        why: 'The hierarchy exists so roll-up is one platform behaviour; the lookup exists so the unmatched are routed, not dropped.'
      },
      {
        id: 'q2', q: 'What should replace them?',
        options: [
          { id: 'a', label: 'Expose the hierarchy as a navigable dimension for roll-up, and route unmatched feed records to a review queue with a tracked match rate' },
          { id: 'b', label: 'Add CASE statements per division in every report, and fuzzy-SQL the rest' },
          { id: 'c', label: 'Skip hierarchies entirely — the tree is just data shape' }
        ],
        correct: 'a',
        why: 'Roll-up becomes one behaviour instead of N report-side reimplementations; unmatched data becomes a routing problem with an owner and a KPI.'
      }
    ],
    modelAnswer: 'Model [[Hierarchy]]s for the questions people actually ask: [[Level-Based Hierarchy]] for stable reporting levels (material group → division), [[Parent-Child Hierarchy]] for varying-depth structures; roll up through levels, never on leaves. For messy external records use [[Intelligent Lookup]]: match to clean KNA1/MARA keys, learn from decisions, route the unmatched to a [[Review Queue]], and track match rate as a KPI. (Lookup and hierarchy behaviour Unverified against current SAP documentation.)',
    rubric: [
      'I can pick parent-child vs level-based by how the structure behaves.',
      'I roll up through levels and can explain why leaf grouping loses the point.',
      'I can describe match → learn → route and why the review queue matters.',
      'I know when NOT to build a hierarchy.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Hierarchy shapes (parent-child, level-based), roll-up semantics, and Intelligent Lookup match/learn/route behaviour — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}