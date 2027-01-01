/**
 * Module 3, Lesson 4 — Data Access Controls (row-level security)
 * Interactive DAC Filter Simulator: toggle VKORG / LAND1 permissions, live-filter VBAK ⋈ KNA1.
 * Converted to the flow format (m2l1 template): same id `m3l4`, so the hash
 * URL, completedLessons.m3l4 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the DAC simulator in "Practice", cheat sheet +
 * interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import { useState, useMemo } from 'react'
import { ShieldCheck, ShieldOff } from 'lucide-react'
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'
import { VBAK, KNA1 } from '../../lib/samples.js'

const glossary = [
  { term: 'Data Access Control', def: 'DAC — row-level security in [[SAP Datasphere]]: a rule that filters which rows a user sees, applied at query time on the exposed view. Badge access for rows.', note: 'A DAC that is not on the exposed object is a DAC that does not exist.' },
  { term: 'Permission Entity', def: 'A dedicated table listing which values (VKORG, LAND1, …) a user or team is allowed to see — e.g. DAC_VKORG. Security updates become row inserts an admin maintains, not code changes to every view.' },
  { term: 'Exposed View', def: 'The object consumers actually query (SAC story, SQL consumer). The [[Data Access Control]] must be attached HERE — a DAC on an internal view only lets consumers of the exposed object bypass it.' },
  { term: 'Query-Time Enforcement', def: 'At consumption the platform rewrites the query: exposed-view rows are intersected with the user\'s permission-entity rows before anything returns. Consumer SQL never changes and cannot opt out.' },
  { term: 'VKORG', def: 'The S/4 sales-organisation field (1010 Germany, 1020 Americas, 2010 APAC) — a classic DAC filter column.' },
  { term: 'LAND1', def: 'The customer country field (DE, US, SG, SE, MX) — a second classic DAC filter column.' },
  { term: 'DAC Intersection', def: 'Multiple attached DACs combine with AND — a row must satisfy every one. More DACs are always stricter, never looser; widening means editing the permission entity, not adding filters.' },
  { term: 'Mandant (MANDT)', def: 'The SAP client field — the simulator filters MANDT 300 like a real tenant query would.' },
  { term: 'Waiver', def: 'An explicit, signed "this view is public" record. The process design answer: no view is exposed without a recorded DAC decision — waiver or attached filter.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where [[Data Access Control]]s are defined in Data Builder and attached to exposed objects.' },
  { term: 'AlaSQL', def: 'The DAC simulator uses seeded VBAK/KNA1 sample rows — a simulation, not a real tenant query.' }
]

const VKORG_NAMES = { '1010': 'Germany Sales', '1020': 'Americas Sales', '2010': 'APAC Sales' }
const LAND1_NAMES = { DE: 'Germany', US: 'United States', SG: 'Singapore', SE: 'Sweden', MX: 'Mexico' }
const ALL_VKORG = Object.keys(VKORG_NAMES)
const ALL_LAND = Object.keys(LAND1_NAMES)

function DacSimulator() {
  const [vkorgOn, setVkorgOn] = useState(true)
  const [landOn, setLandOn] = useState(false)
  const [vkorgAllowed, setVkorgAllowed] = useState(['1010'])
  const [landAllowed, setLandAllowed] = useState(['DE'])

  const toggle = (arr, setArr, v) =>
    setArr(a => (a.includes(v) ? a.filter(x => x !== v) : [...a, v]))

  const rows = useMemo(() => {
    const kna1ByKunnr = Object.fromEntries(KNA1.map(k => [k.KUNNR, k]))
    return VBAK.filter(h => {
      if (h.MANDT !== '300') return false
      if (vkorgOn && !vkorgAllowed.includes(h.VKORG)) return false
      if (landOn) {
        const k = kna1ByKunnr[h.KUNNR]
        if (!k || !landAllowed.includes(k.LAND1)) return false
      }
      return true
    }).map(h => ({ ...h, LAND1: kna1ByKunnr[h.KUNNR]?.LAND1 ?? '?', CUST: kna1ByKunnr[h.KUNNR]?.NAME1 ?? h.KUNNR }))
  }, [vkorgOn, landOn, vkorgAllowed, landAllowed])

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-edge bg-ink/60 px-4 py-2.5 text-xs font-semibold text-slate-400">
        <ShieldCheck size={14} className="text-good" /> DAC Filter Simulator — permissions apply at query time, on the exposed view
      </div>
      <div className="grid gap-4 p-4 lg:grid-cols-[260px_1fr]">
        {/* Permission controls */}
        <div className="space-y-4 text-sm">
          <div>
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-white">
              <input type="checkbox" checked={vkorgOn} onChange={e => setVkorgOn(e.target.checked)} />
              DAC on VKORG (sales org)
            </label>
            {vkorgOn && (
              <div className="mt-2 space-y-1">
                {ALL_VKORG.map(v => (
                  <label key={v} className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                    <input type="checkbox" checked={vkorgAllowed.includes(v)} onChange={() => toggle(vkorgAllowed, setVkorgAllowed, v)} />
                    {v} — {VKORG_NAMES[v]}
                  </label>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-white">
              <input type="checkbox" checked={landOn} onChange={e => setLandOn(e.target.checked)} />
              DAC on LAND1 (customer country)
            </label>
            {landOn && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ALL_LAND.map(l => (
                  <button
                    key={l}
                    onClick={() => toggle(landAllowed, setLandAllowed, l)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${landAllowed.includes(l) ? 'bg-good/20 text-good' : 'bg-edge text-slate-400'}`}
                  >
                    {l} {LAND1_NAMES[l]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            These checkboxes are the user's rows in the DAC permission entities (DAC_VKORG, DAC_COUNTRY). Toggling them
            re-runs the "query" — the same way Datasphere applies row filters when the exposed view is consumed.
          </p>
        </div>

        {/* Live result table */}
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-400">
            {rows.length === VBAK.filter(v => v.MANDT === '300').length
              ? <><ShieldOff size={13} className="text-bad" /> No restriction — user sees ALL orders (this is the incident)</>
              : <><ShieldCheck size={13} className="text-good" /> {rows.length} of {VBAK.filter(v => v.MANDT === '300').length} orders visible</>}
          </div>
          <div className="max-h-72 overflow-auto rounded-lg border border-edge">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-ink text-slate-400">
                <tr>
                  <th className="px-2 py-1.5">VBELN</th>
                  <th className="px-2 py-1.5">VKORG</th>
                  <th className="px-2 py-1.5">LAND1</th>
                  <th className="px-2 py-1.5">Customer</th>
                  <th className="px-2 py-1.5 text-right">NETWR</th>
                  <th className="px-2 py-1.5">WAERK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge">
                {rows.map(r => (
                  <tr key={r.VBELN} className="text-slate-200">
                    <td className="px-2 py-1.5 font-mono">{r.VBELN}</td>
                    <td className="px-2 py-1.5">{r.VKORG}</td>
                    <td className="px-2 py-1.5">{r.LAND1}</td>
                    <td className="px-2 py-1.5">{r.CUST}</td>
                    <td className="px-2 py-1.5 text-right">{r.NETWR.toLocaleString('en-US', { minimumFractionDigits: 1 })}</td>
                    <td className="px-2 py-1.5">{r.WAERK}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={6} className="px-2 py-3 text-center text-slate-500">No rows — permissions are stricter than the data (also a classic misconfiguration).</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

const visuals = (
  <>
    <Section title="Why permission entities instead of WHERE clauses">
      <p className="mb-3 text-sm text-slate-300">
        A <G>Permission Entity</G> keeps the <em>who-sees-what</em> data out of the model logic. Security updates become row
        inserts in a table an admin maintains — not code changes to every view. One <G>Data Access Control</G> definition,
        attached to the exposed object, applies to every consumer consistently.
      </p>
    </Section>
    <Section title="How it works under the hood">
      <p className="mb-3 text-sm text-slate-300">
        At consumption time the platform rewrites the query: the exposed view's rows are intersected with the user's
        permission-entity rows before anything is returned. The consumer's SQL never changes and cannot opt out — the
        filter is a property of the <b>exposed object + user</b>, enforced below the consumer layer.
      </p>
    </Section>
    <Section title="Anatomy of a DAC — entity, filter, attachment">
      <Mermaid
        chart={`flowchart LR
U[User: SALES_EU] --> PE1[("Permission entity<br/>DAC_VKORG: 1010")]
U --> PE2[("Permission entity<br/>DAC_COUNTRY: DE")]
PE1 --> DAC["DAC Filter<br/>VKORG IN (…) AND LAND1 IN (…)"]
PE2 --> DAC
DAC --> EV[Exposed view<br/>z_sales_exposed]
EV --> C1[SAC story]
EV --> C2[SQL consumer]
MISS["DAC NOT attached here<br/>= no enforcement, anywhere"] -.-> EV
style DAC fill:#FFF6DE,stroke:#F0AB00
style EV fill:#E8F1FF,stroke:#4FA8FF
style MISS fill:#3f1d1d,stroke:#FF6B6B,stroke-dasharray: 5 5,color:#f8fafc`}
        caption="Users → permission entities → DAC filter → attached to the exposed view. Break the attachment and the whole chain enforces nothing."
      />
    </Section>
    <Section title="Click path — where DAC lives">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'Create the permission entity', detail: 'A small table (e.g. DAC_VKORG) with one column of allowed values, maintained per user/team. Keep it out of the fact model — it is security data, not business data.', path: 'Data Builder › Create › Table (DAC_*)', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">Create</span> → Table → DAC_VKORG (VKORG)</p></DsShell> },
          { app: 'Model', title: 'Define the Data Access Control', detail: 'Map the permission entity to the column on the model (VBAK.VKORG → DAC_VKORG.VKORG) and to the users/teams allowed the values.', path: 'Object › Security › Data Access Control' },
          { app: 'Exposed view', title: 'ATTACH the DAC to the exposed object', detail: 'The step everyone skips. Open the security settings of the exposed view and attach the DAC. Without this, rows are unfiltered for every consumer.', path: 'Exposed object › Security › Attach DAC' },
          { app: 'Test', title: 'Consume as the restricted user', detail: 'Query the exposed view as (or impersonating) the restricted user and confirm the row count matches their permissions — before go-live, every time.', path: 'Test as user › row count check' }
        ]}
      />
    </Section>
    <Callout kind="deprecation" title="Gotchas to carry into every project">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>Unattached DAC</b> — the #1 incident: perfect filter, zero enforcement.</li>
        <li><b>DAC on the internal view but not the exposed one</b> — consumers of the exposed object bypass it.</li>
        <li><b>Empty permission entity</b> — stricter than intended: user sees nothing and files a "data is broken" ticket.</li>
        <li><b>DAC tested only in the builder preview</b> — the builder may run as a privileged user; test as the real restricted user.</li>
      </ul>
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <DacSimulator />
    <Callout kind="note" title="Drive the simulator deliberately">
      1) Turn <b>both</b> DACs off — note "user sees ALL orders" (the incident state). 2) Enable VKORG=1010 only — the
      classic sales-rep restriction. 3) Add LAND1=DE on top — notice order 0012345678 (DE customer, but check: is it
      still visible? VKORG 1010 + DE customer → yes). 4) Empty the VKORG list — the "stricter than intended" failure.
      Each state maps to a real DAC misconfiguration you will meet in a project.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="DAC cheat sheet">
      <Code lang="sql" title="What the platform does at query time">
        {`-- You author: permission entity + DAC + attach to exposed view
-- Permission entity (admin-maintained):
-- DAC_VKORG : SALES_EU -> 1010
-- DAC_COUNTRY : SALES_EU -> DE

-- The platform rewrites the consumer's query, effectively:
SELECT * FROM z_sales_exposed v
WHERE v.VKORG IN (SELECT VKORG FROM DAC_VKORG WHERE user = CURRENT_USER)
AND v.LAND1 IN (SELECT LAND1 FROM DAC_COUNTRY WHERE user = CURRENT_USER);

-- You never write that WHERE clause. You never can.
-- It is enforced below the consumer layer, on the exposed object.`}
      </Code>
    </Section>
    <Section title="Pre-go-live DAC checklist">
      <CompareTable
        columns={['Check', 'Why']}
        rows={[
          ['DAC attached to the EXPOSED object (not just the internal view)', 'The #1 incident — unattached = unenforced'],
          ['Tested as the restricted user, not the builder', 'Builder preview may run privileged'],
          ['Permission entity has the right rows (not empty, not over-broad)', 'Empty = user sees nothing; over-broad = leak'],
          ['Every exposed view in the space has a DAC decision on record', 'The forgotten view is the one that leaks']
        ]}
      />
    </Section>
    <Callout kind="tip" title="One-liner">
      "DAC is badge access for rows: permission entities hold who-sees-what, the filter applies it at query time to every
      consumer — but only if it is attached to the exposed view. A DAC not on the exposed object is a DAC that does not
      exist."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is a Data Access Control in Datasphere?',
    a: [
      '<b>Plain English:</b> row-level security — a rule that filters which rows a user sees, applied when they consume an exposed view.',
      '<b>Mechanism:</b> a permission entity (table of allowed values per user/team) plus a DAC filter mapped to model columns, e.g. VKORG.',
      '<b>Key property:</b> enforcement is at query time on the exposed object — consumers cannot opt out, and their own SQL never changes.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why use a permission entity table instead of writing WHERE clauses in views?',
    a: [
      '<b>Separation of concerns:</b> who-sees-what is security data maintained by admins — row inserts, not code changes.',
      '<b>Consistency:</b> one DAC definition applies to every consumer of the exposed view; per-view WHERE clauses drift and get forgotten.',
      '<b>Auditability:</b> "who can see sales org 1010?" is one SELECT on a small table, not a code search across views.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A user reports "the SAC story shows no data" after a DAC was added. What are the likely causes?',
    a: [
      '<b>Most likely:</b> the rows for that user are missing from the permission entity — the filter is stricter than intended (empty result, not a bug).',
      '<b>Also:</b> the DAC maps to a column that the legitimate rows of that user do not satisfy (wrong value domain, e.g. country codes vs. sales orgs).',
      '<b>Verify:</b> check the rows for that user in the permission entity first — it is almost always data, not the filter logic.',
      '<b>Contrast:</b> if the user sees TOO MUCH data, that is the attachment problem — DAC not on the exposed object.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'An audit finds that one exposed view leaked cross-region sales data because "someone forgot to attach the DAC". Redesign the process so this cannot recur.',
    a: [
      '<b>Design rule:</b> no view is exposed without a recorded DAC decision — attached filter OR an explicit, signed "public" waiver. Make the waiver the exception, not the default.',
      '<b>Tooling:</b> an inventory check (space audit) listing every exposed object and its DAC attachment status; run it in CI/CD or weekly.',
      '<b>Testing:</b> automated row-count assertions per restricted user against known permission sets — the simulator logic, scripted.',
      '<b>Why senior:</b> you do not blame the person; you change the process so the mistake is impossible to ship silently.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Two DACs on the same exposed view — one on VKORG, one on LAND1. How do they combine, and when does that surprise people?',
    a: [
      '<b>Combination:</b> they intersect (AND) — a row must satisfy every attached DAC. More DACs = stricter, never looser.',
      '<b>The surprise:</b> teams add a second DAC expecting it to widen access ("add country DAC so the APAC team sees more") — it can only narrow. Widening means editing the permission entity, not adding filters.',
      '<b>Debug implication:</b> "user sees nothing" with two DACs means check BOTH permission entities; the culprit is usually the newer one.',
      '<b>Why senior:</b> it shows you reason about filter composition, not just individual filters — and that composition direction (AND-only) drives the whole troubleshooting model.'
    ],
    followup: 'Expect "can you OR two DACs?" — not as separate attachments; model OR within one DAC definition (single filter expression), or combine values in the permission entity.'
  }
]

export default {
  format: 'flow',
  id: 'm3l4',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Data Access Controls',
  subtitle: 'Badge access for rows — permission entities, query-time enforcement, and the attachment step everyone forgets. Live simulator included.',
  duration: '20 min',
  prerequisites: ['m3l3'],
  objectives: [
    'Explain the DAC chain: permission entity → filter → attached to the exposed view',
    'State the #1 incident rule: a DAC that is not on the exposed object is a DAC that does not exist',
    'Diagnose "sees nothing" (permission data) vs "sees too much" (attachment) correctly',
    'Know that multiple DACs intersect (AND) — they can only narrow, never widen'
  ],
  problem: {
    title: 'The audit that found the unattached filter',
    situation: 'ClearSpring Water\'s audit finds an [[Exposed View]] leaking cross-region sales data: the [[Data Access Control]] was built perfectly — a [[Permission Entity]] table listing allowed [[VKORG]] values per user, the filter mapped to the model — but nobody attached it to the exposed object. Every consumer sees everything, and nobody noticed until now. Row-level security works like a badge system: the building is the exposed view, the badge reader is the permission entity, and the rule on the reader is the DAC — applied at query time, automatically, on every consumer.',
    predict: 'What is the most common DAC incident?',
    choices: [
      { id: 'attach', label: 'Building the filter perfectly, then forgetting to attach it to the exposed view', hint: 'Hold that thought. Perfect filter, zero enforcement — the data is filtered nowhere.' },
      { id: 'logic', label: 'The filter logic is usually wrong', hint: 'Hold that thought. Logic errors are rare; the attachment step is the one everyone skips.' },
      { id: 'perf', label: 'Row filters slow queries down until teams remove them', hint: 'Hold that thought. Performance is a trade-off, but the classic incident is silent over-exposure.' }
    ],
    hint: 'A DAC that is not on the exposed object is a DAC that does not exist.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: incident states and fixes',
    instruction: 'Tap one answer per scenario. Wrong answers explain why.',
    decisions: [
      {
        id: 'none', question: 'A user sees ALL orders including other regions. What is the most likely cause?',
        options: [
          { id: 'unattached', label: 'The DAC is not attached to the exposed object', correct: true, why: 'Too much data = attachment problem: the filter exists but nothing enforces it on the exposed view.' },
          { id: 'empty', label: 'The permission entity is empty', hint: 'An empty permission entity makes the filter stricter than intended — the user would see NOTHING, not everything.' },
          { id: 'wrong', label: 'The user has a privileged role', hint: 'Possible, but the classic incident shape is the unattached DAC — check attachment first.' }
        ],
        reveal: 'Right — unattached = unenforced. The #1 DAC incident.'
      },
      {
        id: 'emptyview', question: 'After a DAC was added, a user\'s SAC story shows no data. Most likely cause?',
        options: [
          { id: 'perm', label: 'The user\'s rows are missing from the permission entity — stricter than intended', correct: true, why: 'Check the permission-entity rows for that user first: it is almost always data, not the filter logic.' },
          { id: 'attach', label: 'The DAC was not attached', hint: 'Unattached means NO filtering — the user would see everything, not nothing.' },
          { id: 'bug', label: 'A platform bug in query rewriting', hint: 'Rare. Wrong value domain (country codes vs sales orgs) or missing rows are the usual culprits.' }
        ],
        reveal: 'Right — "sees nothing" is permission data; "sees too much" is attachment. The two incidents have opposite shapes.'
      },
      {
        id: 'and', question: 'A team adds a second DAC (LAND1) expecting the APAC team to see MORE data. What happens?',
        options: [
          { id: 'narrow', label: 'DACs intersect (AND) — the second filter can only narrow, never widen', correct: true, why: 'Widening means editing the permission entity, not adding filters. More DACs = stricter, always.' },
          { id: 'widen', label: 'Adding a DAC widens access for teams with country rows', hint: 'That is the surprise teams hit: a row must satisfy EVERY attached DAC.' },
          { id: 'or', label: 'Two separate DACs OR together', hint: 'Not as separate attachments — model OR within one DAC definition, or combine values in the permission entity.' }
        ],
        reveal: 'Right — composition is AND-only; "user sees nothing" with two DACs means check BOTH permission entities.'
      }
    ],
    success: 'The badge system now makes sense: building = exposed view, reader = permission entity, rule = DAC — and the attachment step is the one nobody skips again.'
  },
  explanation: {
    analogy: {
      title: 'the building badge system',
      text: 'Row-level security in [[SAP Datasphere]] works like a corporate badge system, not a padlock on the file room. The <b>exposed view</b> is the building — everyone authorised can walk in. The <b>permission entity</b> (a small table of allowed values per user/team, e.g. DAC_VKORG listing sales orgs a user may see) is the badge reader — it checks who you are against what you are allowed. The <b>DAC filter</b> is the rule on the reader: "badges with VKORG 1010 open doors on this floor". Applied at query time, automatically, on every consumer — SAC, SQL, everything.',
      breaksDown: 'The most common DAC incident: building the permission entity and the filter perfectly — then forgetting to attach the DAC to the exposed view. The data is filtered nowhere, every consumer sees everything, and nobody notices until an audit. Rule: a DAC that is not on the exposed object is a DAC that does not exist.'
    },
    why: 'A permission entity keeps the who-sees-what data out of the model logic. Security updates become row inserts in a table an admin maintains — not code changes to every view. One DAC definition, attached to the exposed object, applies to every consumer consistently.',
    how: 'At consumption time the platform rewrites the query: the exposed view\'s rows are intersected with the user\'s permission-entity rows before anything is returned. The consumer\'s SQL never changes and cannot opt out — the filter is a property of the exposed object + user, enforced below the consumer layer. Multiple attached DACs intersect (AND): a row must satisfy every one, so more DACs are always stricter, never looser — widening means editing the permission entity. The four steps: create the permission entity, define the DAC mapped to model columns, ATTACH it to the exposed object, and test as the restricted user (the builder preview may run privileged).',
    sapTerms: [
      'The chain: [[Permission Entity]] → [[Data Access Control]] → attached to the [[Exposed View]] → enforced at [[Query-Time Enforcement]].',
      'Incident shapes: sees TOO MUCH = attachment problem; sees NOTHING = permission-entity data problem.',
      'Composition is AND-only; OR lives inside one DAC definition or in the permission entity.',
      'Pre-go-live: DAC on the exposed object, tested as the restricted user, permission rows right, every exposed view has a recorded DAC decision (or a signed waiver).'
    ],
    alasqlNote: 'The DAC simulator uses seeded VBAK/KNA1 sample rows with a MANDT 300 filter — a simulation, not a real tenant query.'
  },
  visuals,
  practice: {
    title: 'Work ticket: lock down the sales-rep view before go-live',
    complaint: 'ClearSpring\'s EU sales rep SALES_EU must see only Germany sales-org orders (VKORG 1010), and later only DE customers — while the audit team wants proof the restriction actually holds on the exposed view. The builder wants to "test it in the preview" and move on.',
    data: 'Seeded VBAK (orders with VKORG, NETWR, WAERK) and KNA1 (customers with LAND1) sample rows, filtered to MANDT 300. The simulator stands in for query-time row filtering on the exposed view. This lab is a simulation, not a real tenant.',
    task: 'Drive the DAC simulator deliberately: 1) turn both DACs off — note "user sees ALL orders" (the incident state); 2) enable VKORG=1010 only — the classic sales-rep restriction; 3) add LAND1=DE on top and check whether order 0012345678 stays visible; 4) empty the VKORG list — the "stricter than intended" failure.',
    hint: 'Each state maps to a real DAC misconfiguration: unattached (too much), single filter (correct), intersection (stricter), empty permission entity (nothing visible).',
    answer: 'Off = the incident (all orders visible). VKORG=1010 alone = the correct sales-rep restriction. Adding LAND1=DE intersects — a row must satisfy both. Emptying VKORG shows zero rows: stricter than intended, which files a "data is broken" ticket. The real fix is attaching the DAC to the exposed view and testing as the restricted user, not in the privileged builder preview.',
    impact: 'Row-level security only exists where it is attached. The pre-go-live checklist — attached to the exposed object, tested as the real user, permission rows verified, every exposed view has a recorded decision — is what turns the simulator states into a shipped control.',
    lab
  },
  failureScenario: {
    title: 'The perfect filter nobody attached',
    setup: 'ClearSpring\'s team builds DAC_VKORG and DAC_COUNTRY permission entities, defines the filter, and celebrates — but the DAC is defined on the internal view and never attached to the exposed object.',
    breakAction: 'Consumers of the exposed view bypass the filter entirely: every SAC story and SQL query sees every region\'s orders. The builder preview even "passes" because it may run as a privileged user.',
    consequence: 'Cross-region sales data leaks silently until an audit finds it; trust in the platform\'s security story collapses; and the remediation is a process redesign, not a blame assignment.',
    fix: 'Attach the DAC to the exposed object and test as the restricted user. Then redesign the process: no view is exposed without a recorded DAC decision — attached filter or an explicit, signed public waiver; a space-audit inventory of attachment status run weekly/CI; automated row-count assertions per restricted user. (Platform behaviour Unverified against current SAP documentation.)'
  },
  assessment: {
    scenario: 'After go-live, two tickets arrive for ClearSpring\'s sales view: the APAC team says it sees MORE than before (a second DAC was added), and a new hire says the story shows NO data at all.',
    questions: [
      {
        id: 'q1', q: 'Why did adding the second DAC not widen APAC\'s access?',
        options: [
          { id: 'a', label: 'DACs intersect (AND) — a row must satisfy every attached DAC; widening means editing the permission entity' },
          { id: 'b', label: 'The second DAC must have been attached to the internal view instead' },
          { id: 'c', label: 'DACs OR together by default' }
        ],
        correct: 'a',
        why: 'Composition is AND-only. OR lives inside one DAC definition or in combined permission-entity values — never as separate attachments.'
      },
      {
        id: 'q2', q: 'What do you check first for the new hire seeing nothing?',
        options: [
          { id: 'a', label: 'The new hire\'s rows in BOTH permission entities — empty or wrong-domain rows make the filter stricter than intended' },
          { id: 'b', label: 'Whether the DAC is attached to the exposed view' },
          { id: 'c', label: 'The query performance of the row filter' }
        ],
        correct: 'a',
        why: '"Sees nothing" is permission data; "sees too much" is attachment. With two DACs, check both entities — the culprit is usually the newer one.'
      }
    ],
    modelAnswer: 'DACs intersect (AND): more filters are always stricter; widen by editing permission entities, not by adding DACs. "No data" means check the user\'s rows in every attached permission entity (and the value domain); "too much data" means the attachment step. Process answer: recorded DAC decision per exposed view, attachment inventory, restricted-user testing — not builder-preview testing. (Configuration-dependent; Unverified.)',
    rubric: [
      'I can draw the DAC chain: entity → filter → exposed view → query time.',
      'I can distinguish the two incident shapes (too much vs nothing).',
      'I know composition is AND-only and what widening actually means.',
      'I can redesign the process so an unattached DAC cannot ship silently.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'DAC mechanics (permission entities, query-time rewriting, attachment requirement) — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}