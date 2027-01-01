/**
 * Module 3, Lesson 4 — Data Access Controls (row-level security)
 * Interactive DAC Filter Simulator: toggle VKORG / LAND1 permissions, live-filter VBAK ⋈ KNA1.
 */
import { useState, useMemo } from 'react'
import { ShieldCheck, ShieldOff } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'
import { VBAK, KNA1 } from '../../lib/samples.js'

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

const concept = (
  <>
    <Analogy title="the building badge system">
      <p>
        Row-level security in Datasphere works like a corporate badge system, not a padlock on the file room:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          The <b className="text-brand">exposed view</b> is the building — everyone authorised can walk in.
        </li>
        <li>
          The <b className="text-accent">permission entity</b> (a small table of allowed values per user/team, e.g.{' '}
          <code>DAC_VKORG</code> listing sales orgs a user may see) is the badge reader — it checks who you are against
          what you are allowed.
        </li>
        <li>
          The <b className="text-good">DAC filter</b> is the rule on the reader: "badges with VKORG 1010 open doors on
          this floor". Applied <em>at query time</em>, automatically, on every consumer — SAC, SQL, everything.
        </li>
      </ul>
      <Callout kind="gotcha" title="The most common DAC incident">
        Building the permission entity and the filter perfectly — then <b>forgetting to attach the DAC to the exposed
        view</b>. The data is filtered nowhere, every consumer sees everything, and nobody notices until an audit. Rule:{' '}
        <em>a DAC that is not on the exposed object is a DAC that does not exist.</em>
      </Callout>
    </Analogy>

    <Section n={1} title="Why permission entities instead of WHERE clauses">
      <p>
        A <Term def="A dedicated table listing which values (VKORG, LAND1, …) a user or team is allowed to see.">permission entity</Term>{' '}
        keeps the <em>who-sees-what</em> data out of the model logic. Security updates become row inserts in a table an
        admin maintains — not code changes to every view. One DAC definition, attached to the exposed object, applies to
        every consumer consistently.
      </p>
    </Section>

    <Section n={2} title="How it works under the hood">
      <p>
        At consumption time the platform rewrites the query: the exposed view's rows are intersected with the user's
        permission-entity rows before anything is returned. The consumer's SQL never changes and cannot opt out — the
        filter is a property of the <b>exposed object + user</b>, enforced below the consumer layer.
      </p>
    </Section>
  </>
)

const visuals = (
  <>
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

    <Section title="Interactive DAC Filter Simulator">
      <p className="mb-3 text-sm text-slate-400">
        Toggle the user's VKORG and LAND1 permissions and watch the live VBAK ⋈ KNA1 result filter instantly — exactly
        what happens when the DAC is attached to the exposed view.
      </p>
      <DacSimulator />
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
--   DAC_VKORG   : SALES_EU -> 1010
--   DAC_COUNTRY : SALES_EU -> DE

-- The platform rewrites the consumer's query, effectively:
SELECT * FROM z_sales_exposed v
WHERE  v.VKORG IN (SELECT VKORG FROM DAC_VKORG   WHERE user = CURRENT_USER)
  AND  v.LAND1 IN (SELECT LAND1 FROM DAC_COUNTRY WHERE user = CURRENT_USER);

-- You never write that WHERE clause. You never can.
-- It is enforced below the consumer layer, on the exposed object.`}</Code>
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
  id: 'm3l4',
  title: 'Data Access Controls',
  subtitle: 'Badge access for rows — permission entities, query-time enforcement, and the attachment step everyone forgets. Live simulator included.',
  duration: '20 min',
  tags: ['Security', 'Row-Level', 'Governance'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}