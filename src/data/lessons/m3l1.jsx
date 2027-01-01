/**
 * Module 3, Lesson 1 — Graphical Views vs. SQL Views vs. Transformation Flows
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="flowchart, hand-written recipe, batch factory line">
      <p>
        Three ways to build a view, and each is a different working style:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Graphical View = the visual flowchart.</b> You drag entities onto a canvas and wire
          them together: select, join, filter, aggregate nodes. Anyone can read the shape of the logic at a glance, and
          the platform decides how to execute it.
        </li>
        <li>
          <b className="text-accent">SQL View = the hand-written recipe.</b> You write the SELECT yourself, straight
          down, exactly as you would in the database. Maximum control, minimum ceremony — but only one human at a time,
          and the logic is prose, not a picture.
        </li>
        <li>
          <b className="text-good">Transformation Flow = the batch factory line.</b> A persisted pipeline with steps,
          parameters and scheduling. It is not a question you ask the data — it is a product you produce on a schedule.
        </li>
      </ul>
      <Callout kind="gotcha" title="The mistake that ages badly">
        Using a <b>Graphical or SQL View to do transformation work a persisted flow should do</b> — or worse, pushing a
        heavy transformation into a virtual view so every consumer query re-pays the cost. Views answer questions;
        flows produce tables. If the same heavy join runs a thousand times a day, persist it.
      </Callout>
    </Analogy>

    <Section n={1} title="Virtual vs. persisted — the axis that matters most">
      <p>
        Before choosing a tool, choose a <Term def="Computed at query time (virtual) or physically written to storage (persisted).">lifecycle</Term>:
        <b>virtual</b> objects run when someone asks — always fresh, never stored. <b>Persisted</b> objects are materialised
        on a schedule — fast at query time, but only as fresh as the last run. Every object below can lean one way or the
        other, and that choice drives cost, freshness and performance more than syntax ever does.
      </p>
    </Section>

    <Section n={2} title="How it works under the hood — pushdown">
      <p>
        A Graphical View or SQL View is <b>not sent to the database as-is</b>. The engine compiles it and pushes as much
        work down as the source can execute (SQL views via the native engine; graphical views via the federation/pushdown
        layer). A Transformation Flow, by contrast, executes steps in Datasphere/HANA and <b>writes a persisted table</b>.
        So the real question is never "which syntax is prettier" — it is <em>where does the work run, and does the
        result need to exist on its own?</em>
      </p>
      <CompareTable
        columns={['', 'Graphical View', 'SQL View', 'Transformation Flow']}
        rows={[
          ['Style', 'Visual nodes on a canvas', 'Hand-written SELECT', 'Scheduled pipeline of steps'],
          ['Persisted?', 'Virtual or persisted', 'Virtual or persisted', 'Always persisted (writes a table)'],
          ['Readability', 'High — the shape is the logic', 'Medium — prose logic', 'Medium — steps + schedule'],
          ['Control', 'Node-level', 'Full SQL/SQLScript control', 'Step-level + parameters'],
          ['Best for', 'Joins, filters, star-shaped models teams must read', 'Complex set logic, string/date tricks, engineers', 'Heavy repeated transformation, batch windows'],
          ['Watch out', 'Node limits, awkward recursive logic', 'Harder handover, easy to embed heavy logic', 'Stale data between runs; scheduling overhead']
        ]}
      />
    </Section>

    <Callout kind="tip" title="Decision in one sentence">
      <b>One-time or ad-hoc question → a view (graphical if the team must read it, SQL if the logic is gnarly). Repeated
      heavy transformation with a freshness SLA → a Transformation Flow.</b>
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="The three builders, side by side">
      <Mermaid
        chart={`flowchart TD
  Q([I need to prepare data]) --> Q1{Do consumers query it<br/>directly, every day?}
  Q1 -->|Yes| Q2{Will a non-engineer<br/>need to read the logic?}
  Q1 -->|No - it produces a table| FLOW[Transformation Flow<br/>scheduled, persisted]
  Q2 -->|Yes| GV[Graphical View<br/>nodes: select, join, filter, aggregate]
  Q2 -->|No| Q3{Is the logic awkward in nodes?<br/>recursive, string-heavy, set ops}
  Q3 -->|No| GV
  Q3 -->|Yes| SV[SQL View<br/>hand-written SELECT]
  style GV fill:#E8F1FF,stroke:#4FA8FF
  style SV fill:#FFF6DE,stroke:#F0AB00
  style FLOW fill:#EAFBF3,stroke:#3DD68C`}
        caption="Readability pushes you to graphical; expressiveness pushes you to SQL; repeated cost pushes you to a persisted flow."
      />
    </Section>

    <Section title="Virtual vs. persisted — same logic, different lifecycle">
      <Mermaid
        chart={`flowchart LR
  subgraph V["Virtual view"]
    C1[Consumer query] --> P1[Pushdown to source<br/>at query time] --> R1[Result]
  end
  subgraph P["Persisted flow"]
    C2[Consumer query] --> R2[Read stored table]
    S[Schedule] --> RUN[Flow run writes table]
    RUN --> R2
  end
  style V fill:#E8F1FF,stroke:#4FA8FF
  style P fill:#EAFBF3,stroke:#3DD68C`}
        caption="Virtual = always fresh, cost paid per query. Persisted = fast reads, freshness bounded by the schedule."
      />
    </Section>

    <Section title="Click path — where each object lives in Data Builder">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'Create → Graphical View', detail: 'Pick source entities from the space catalog, then add Join, Filter, Aggregate nodes from the palette. The canvas shows the lineage as you wire it.', path: 'Data Builder › Create › Graphical View', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">Create</span> → Graphical View → drag VBAK, VBAP onto canvas</p></DsShell> },
          { app: 'Data Builder', title: 'Create → SQL View', detail: 'Write the SELECT directly. Use it when the logic is genuinely awkward as nodes — deep nesting, string surgery, window functions.', path: 'Data Builder › Create › SQL View' },
          { app: 'Data Builder', title: 'Create → Transformation Flow (persisted)', detail: 'Build the steps (input → transform → output), then set the schedule. The output is a table consumers read instantly, regardless of source load.', path: 'Data Builder › Create › Flow With SQL Editor / Transformation Flow' },
          { app: 'Object', title: 'Check the persisted/virtual toggle on each object', detail: 'Before exposing, confirm you chose the right lifecycle: virtual for freshness-critical light reads, persisted for heavy repeated reads.', path: 'Object properties › Persist / Schedule' }
        ]}
      />
    </Section>

    <Callout kind="note" title="Naming that trips people up">
      "SQL View" in Datasphere is not a HANA <Term def="In HANA, SQLScript-based calculation views built in HDI — a different, lower layer.">SQLScript calculation view</Term>.
      Datasphere SQL Views compile to the platform's execution; HDI/SQLScript lives in the HANA Cloud layer (Lesson 3.7).
      Same words, different floors of the building.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m3l1-lab"
    goal="You are building the 'sales-with-material' view that three teams will query. Write ONE query joining VBAK (header), VBAP (item) and MARA (material master), grouped into an aggregated 'view' result: revenue by material group. This is exactly the shape a Graphical View would produce with Select → Join → Join → Aggregate nodes — but written as a SQL View."
    starterSql={`-- Aggregated view: revenue by material group
-- (Graphical View equivalent: Join VBAP->MARA on MATNR, Join VBAK->VBAP on VBELN, then Aggregate by MATKL)
SELECT m.MATKL,
       COUNT(DISTINCT h.VBELN)          AS order_count,
       SUM(i.NETWR)                     AS net_revenue
FROM   VBAK h
JOIN   VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN   MARA m ON m.MATNR = i.MATNR AND m.MANDT = i.MANDT
WHERE  h.MANDT = '300'
GROUP  BY m.MATKL
ORDER  BY net_revenue DESC;`}
    hint="Note the MANDT guards on every join — in a real multi-client system, joining without the client field silently mixes tenants. Aggregate by MATKL to see the 'view' as consumers would see it."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const grouped = /group\s+by/i.test(sql)
      const three = /vbak/i.test(sql) && /vbap/i.test(sql) && /mara/i.test(sql)
      const sum = /sum\(/i.test(sql)
      if (grouped && three && sum) return { ok: true, message: `${res.rows.length} material-group rows. That SELECT is a SQL View; the identical node chain (Join, Join, Aggregate) is the Graphical View — same result, different authoring style.` }
      return { ok: false, message: 'Join all three tables and aggregate with SUM + GROUP BY.' }
    }}
    tables={['VBAK', 'VBAP', 'MARA', 'MAKT']}
  />
)

const cheat = (
  <>
    <Section title="Choosing in 30 seconds">
      <Code lang="sql" title="The three tools, in one snippet each">
{`-- SQL View: full control, engineer-friendly
CREATE VIEW z_sales_agg AS
SELECT m.MATKL, SUM(i.NETWR) AS net_revenue
FROM   VBAK h
JOIN   VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN   MARA m ON m.MATNR = i.MATNR AND m.MANDT = i.MANDT
GROUP  BY m.MATKL;

-- Graphical View: the same thing as nodes
--   [VBAK] --join VBELN--> [VBAP] --join MATNR--> [MARA]
--   [Aggregate: MATKL, SUM(NETWR)]   (no typing, canvas shows lineage)

-- Transformation Flow: persist the result on a schedule
--   Input(VBAK) -> Join -> Aggregate -> Output table Z_SALES_AGG
--   Schedule: nightly 02:00  (freshness SLA = 1 day)`}</Code>
    </Section>

    <Section title="Decision cheat sheet">
      <CompareTable
        columns={['Signal in your requirement', 'Reach for']}
        rows={[
          ['Team must read/audit the logic', 'Graphical View'],
          ['Window functions, recursive or string-heavy logic', 'SQL View'],
          ['Heavy join consumed thousands of times a day', 'Transformation Flow (persist)'],
          ['Freshness must be seconds/minutes', 'Virtual view (graphical or SQL)'],
          ['Overnight batch with a clear "ready by 06:00"', 'Transformation Flow + schedule']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Views answer questions; flows produce tables. I pick graphical when humans must read the logic, SQL when the
      logic fights the nodes, and a persisted Transformation Flow whenever the same heavy transformation is being re-paid
      over and over."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a Graphical View and a SQL View in Datasphere?',
    a: [
      '<b>Same destination, different authoring:</b> both produce a queryable model object; a Graphical View wires nodes on a canvas, a SQL View is a hand-written SELECT.',
      '<b>Readability:</b> the graphical version shows lineage as a picture — better for handover and audit.',
      '<b>Control:</b> the SQL version handles window functions, deep nesting and string logic more naturally.',
      '<b>Close with:</b> "The choice is about who maintains it and how awkward the logic is — not about performance; both push down."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'When would you persist a view instead of leaving it virtual?',
    a: [
      '<b>Trigger:</b> the same heavy computation is re-executed on every consumer query — persisted means compute once, read many.',
      '<b>Trade-off accepted:</b> freshness is now bounded by the schedule; a virtual view is always current.',
      '<b>Land it:</b> "Freshness-critical and light → virtual. Heavy and repeatedly queried → persist via a Transformation Flow."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Why not just do everything in SQL Views, since SQL is the most expressive?',
    a: [
      '<b>Handover cost:</b> a canvas a business analyst can read beats 300 lines of nested SELECT when someone changes jobs.',
      '<b>Governance:</b> graphical lineage is introspectable by the platform; free-form SQL hides dependencies.',
      '<b>Honest counter:</b> SQL is genuinely better for window functions, recursive logic and string surgery — so the mature answer is "SQL where it earns its keep, graphical where readability pays".'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A dashboard over VBAK+VBAP+MARA times out. The team proposes moving it into a scheduled Transformation Flow. What do you check first?',
    a: [
      '<b>First suspect — pushdown:</b> is the query actually being pushed to the source engine, or is heavy work happening in the federation layer? Fix pushdown before persisting.',
      '<b>Second — the join shape:</b> missing MANDT guards or joins on unindexed columns can make even a pushed query crawl.',
      '<b>Then decide:</b> if the query is light but frequent, persisting via a Transformation Flow with a sane schedule is the right call — and document the freshness SLA change to consumers.',
      '<b>Why senior:</b> you do not accept "it is slow, so persist it" — you diagnose where the time goes first.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Your organisation has 200 SQL Views, most written by one engineer who has left. What is your remediation plan?',
    a: [
      '<b>Triage, not rewrite:</b> catalogue the views by consumer dependency; orphaned views get archived, live ones get documented first.',
      '<b>Rebuild by value:</b> migrate the top-consumed, logic-heavy views to Graphical Views where readability is the risk, keep SQL only where the logic genuinely needs it.',
      '<b>Guard the future:</b> code review + naming conventions + lineage review so no single person is again the only reader of the logic.',
      '<b>Why senior:</b> it shows you manage knowledge risk in a platform, and that you prioritise by blast radius rather than tidiness.'
    ],
    followup: 'Expect "how do you avoid breaking consumers?" — answer: expose through a stable semantic layer (analytic model) so underlying view swaps are invisible.'
  }
]

export default {
  id: 'm3l1',
  title: 'Graphical Views vs. SQL Views vs. Transformation Flows',
  subtitle: 'Flowchart, hand-written recipe, batch factory line — choosing by who reads it, how gnarly the logic is, and how often it runs.',
  duration: '25 min',
  tags: ['Modelling', 'Views', 'Pipelines'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}