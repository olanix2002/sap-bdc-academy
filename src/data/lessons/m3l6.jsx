/**
 * Module 3, Lesson 6 — Analytic Models: Facts, Dimensions & Calculated Measures
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the restaurant menu, not the kitchen">
      <p>
        An <Term def="The consumption-ready semantic object: facts, dimensions and calculated measures exposed to SAC and other tools.">Analytic Model</Term>{' '}
        is the menu — what a consumer can order — not the kitchen (the underlying views and flows). And it exists where
        <b> Business Builder used to sit</b>: the multi-dimensional consumption layer.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Facts</b> are the dishes you can actually eat: measures consumers aggregate — net
          revenue, order quantity. Everything else on the menu describes them.
        </li>
        <li>
          <b className="text-accent">Dimensions</b> are the menu sections: customer, material, plant, time — the axes a
          consumer slices by.
        </li>
        <li>
          <b className="text-good">Calculated / Restricted Measures</b> are the combo meals: "open-order value", "revenue
          minus cancellations", "EU revenue" — defined ONCE in the model so every story computes them identically.
        </li>
      </ul>
      <Callout kind="deprecation" title="Why this replaced Business Builder">
        <b>Business Builder is deprecated.</b> Its job — turning models into multi-dimensional, SAC-ready consumption
        objects — moved into the modern modelling stack, with Analytic Models as the consumption surface. Any tutorial or
        internal doc telling you to "use Business Builder for analytics" is out of date; say so plainly.
      </Callout>
    </Analogy>

    <Section n={1} title="The measure vocabulary you must own">
      <CompareTable
        columns={['Concept', 'Plain English', 'Sales example']}
        rows={[
          ['Fact', 'A measure consumers aggregate', 'NETWR (net revenue), KWMENG (quantity)'],
          ['Dimension', 'An axis to slice by', 'Customer, plant, sales org, ERDAT'],
          ['Calculated measure', 'A measure defined from others, once', 'Avg order value = revenue / order count'],
          ['Restricted measure', 'A fact filtered to a subset, as a measure', 'Revenue WHERE AUART = "OR" (orders only)'],
          ['Exception aggregation', 'How the measure aggregates before/after grouping', 'LAST for stock balances, SUM for flows'],
          ['Variable', 'A placeholder filled at query time', 'A prompt for sales org or date range']
        ]}
      />
    </Section>

    <Section n={2} title="Restricted measures and exception aggregation — the two ideas that confuse people">
      <p>
        A <b>restricted measure</b> is a fact with a permanent WHERE built in: "Open order value" is really revenue
        restricted to undelivered documents — defined once, so no report ever forgets the filter. <b>Exception
        aggregation</b> answers "aggregate WHEN?": a revenue flow sums; a stock balance takes the LAST value in the
        period, not the sum of every daily balance (which would be nonsense). Wrong exception aggregation silently
        doubles or quadruples balances — it is the classic analytic-model bug.
      </p>
    </Section>
  </>
)

const visuals = (
  <>
    <Section title="Anatomy of an analytic model">
      <Mermaid
        chart={`flowchart TD
  subgraph MODEL["Analytic Model (consumption surface)"]
    F1[Fact: NETWR]
    F2[Fact: KWMENG]
    RM[Restricted measure:<br/>Revenue OR-only<br/>AUART = OR]
    CM[Calculated measure:<br/>Avg order value]
    D1[Dim: Customer KNA1]
    D2[Dim: Plant T001W]
    D3[Dim: Time ERDAT]
    V[Variable: sales org prompt]
  end
  SRC[(Underlying views /<br/>persisted fact tables)] --> MODEL
  MODEL --> SAC[SAC story / dashboard]
  style F1 fill:#E8F1FF,stroke:#4FA8FF
  style RM fill:#FFF6DE,stroke:#F0AB00
  style CM fill:#FFF6DE,stroke:#F0AB00`}
        caption="Facts and dimensions come from below; restricted/calculated measures are defined here once; variables fill at query time. SAC consumes the menu, never the kitchen."
      />
    </Section>

    <Section title="Click path — building one in the modern stack">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'Start from the modelled entities', detail: 'The analytic model is built on top of your modelled objects (dimensions + facts from Lesson 3.2) — not on raw replicated tables. If you are modelling straight onto VBAK, fix that first.', path: 'Data Builder › semantic layer' },
          { app: 'Model', title: 'Declare facts and dimensions', detail: 'Mark NETWR/KWMENG as facts with semantic types (Currency with WAERK; Quantity with MEINS). Mark KUNNR/WERKS/ERDAT as dimensions.', path: 'Semantic types › Fact / Dimension' },
          { app: 'Model', title: 'Add calculated + restricted measures', detail: 'Create "Avg order value" (calculated) and "Orders-only revenue" (restricted, AUART = OR). Define once here so every story agrees.', path: 'Measures › Calculated / Restricted' },
          { app: 'Model', title: 'Set exception aggregation where needed', detail: 'For balance-type measures choose LAST (or MAX) instead of SUM — check every measure that is a state, not a flow.', path: 'Measure properties › Aggregation behaviour' },
          { app: 'Expose', title: 'Expose for SAC consumption', detail: 'Expose the analytic model (not the internal views) to SAC. Consumers get the menu with consistent measure definitions — that consistency is the whole product.', path: 'Expose › SAC / consumers' }
        ]}
      />
    </Section>

    <Callout kind="note" title="Where Business Builder content goes">
      Legacy Business Builder spaces are migrated/adapted toward the modern modelling + analytic-model pattern rather
      than kept running. If you meet an old BB artefact in a design review, the answer is "that consumption role now
      lives in the analytic model", not "let's keep both".
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m3l6-lab"
    goal="Compute what an Analytic Model would serve: (1) net revenue per sales order type, (2) a RESTRICTED measure — revenue for orders only (AUART = 'OR') as its own column next to cancellations (AUART = 'CR'), and (3) an EXCEPTION-AGGREGATION-aware measure: the LATEST net revenue per order from the change log (VBAK_LOG), which is LAST-value behaviour, not SUM. Notice how defining these once in SQL mirrors defining them once in the model."
    starterSql={`-- 1 + 2: revenue, plus restricted measures as columns
SELECT h.AUART,
       SUM(h.NETWR)                                        AS revenue,
       SUM(CASE WHEN h.AUART = 'OR' THEN h.NETWR END)      AS restricted_orders_only,
       SUM(CASE WHEN h.AUART = 'CR' THEN h.NETWR END)      AS restricted_cancellations
FROM   VBAK h
WHERE  h.MANDT = '300'
GROUP  BY h.AUART;

-- 3: exception aggregation = LAST, not SUM (latest value per order from the log)
SELECT l.VBELN,
       MAX(l.CHGTIME)                          AS last_change,
       -- latest NETWR per order: the balance-style measure
       (SELECT x.NETWR FROM VBAK_LOG x
        WHERE x.VBELN = l.VBELN
        ORDER BY x.CHGTIME DESC LIMIT 1)       AS latest_netwr
FROM   VBAK_LOG l
WHERE  l.CHANGEPOINTER IS NOT NULL
GROUP  BY l.VBELN;`}
    hint="Query 1 groups by order type. Query 2 is the restricted-measure pattern: CASE inside SUM = a permanently filtered measure. Query 3 is exception aggregation: for order 0012345679 the log has INSERT 96200.5 → UPDATE 99875.0 → DELETE — LAST gives 99875.0 (pre-delete), while SUM would give a nonsense 196k+."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const restricted = /case\s+when/i.test(sql)
      const lastish = /chgmtim|latest|max\(/i.test(sql)
      if (restricted && lastish) return { ok: true, message: `${res.rows.length} rows. CASE-in-SUM is the restricted measure; MAX(CHGTIME)/latest-value is LAST exception aggregation. Define these once in the model and every story agrees.` }
      return { ok: false, message: 'Add a CASE-based restricted measure and a latest-value (not SUM) computation.' }
    }}
    tables={['VBAK', 'VBAP', 'VBAK_LOG']}
  />
)

const cheat = (
  <>
    <Section title="Measure vocabulary cheat sheet">
      <Code lang="sql" title="The four measure patterns in one file">
{`-- FACT: plain aggregation
SELECT VKORG, SUM(NETWR) AS revenue FROM vbak GROUP BY VKORG;

-- RESTRICTED MEASURE: filter baked in, per row-type
SUM(CASE WHEN AUART = 'OR' THEN NETWR END) AS orders_only_revenue;

-- CALCULATED MEASURE: derived from other measures
revenue / COUNT(DISTINCT VBELN)            AS avg_order_value;

-- EXCEPTION AGGREGATION = LAST: state, not flow
--   stock balance / current netwr per doc -> latest value, NEVER SUM
--   (SUM of daily balances multiplies the balance by the number of days)`}</Code>
    </Section>

    <Section title="Model checklist before exposing to SAC">
      <CompareTable
        columns={['Check', 'Symptom if skipped']}
        rows={[
          ['Every flow measure = SUM, every state measure = LAST/MAX', 'Balances multiplied by period length'],
          ['Currency facts typed with currency field (Lesson 3.2)', 'Mixed-currency SUMs'],
          ['Restricted measures defined in the model, not per-report', 'Report A says 1.2M, report B says 0.9M for "revenue"'],
          ['Variables for the prompts consumers actually use', 'Every user hand-filters the same way, differently']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "An Analytic Model is the consumption menu that replaced Business Builder: facts and dimensions from the semantic
      layer, restricted and calculated measures defined once so every story agrees, exception aggregation set per measure
      — SUM for flows, LAST for states."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is an Analytic Model, and what did it replace?',
    a: [
      '<b>What it is:</b> the consumption-ready semantic object — facts, dimensions and calculated/restricted measures exposed to SAC and other consumers.',
      '<b>What it replaced:</b> Business Builder, which is deprecated; its multi-dimensional consumption role moved into the modern modelling stack.',
      '<b>The value:</b> measure definitions live once, so every story and user computes "revenue" identically.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is the difference between a calculated measure and a restricted measure?',
    a: [
      '<b>Restricted:</b> a fact with a permanent filter — "revenue where AUART = OR". Same aggregation, narrower row set.',
      '<b>Calculated:</b> derived from other measures — "avg order value = revenue / order count".',
      '<b>Why both exist in the model:</b> so the definition is shared; a per-report CASE statement recreates the same logic N times and they drift.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Explain exception aggregation with an example where SUM would be wrong.',
    a: [
      '<b>The concept:</b> exception aggregation decides HOW a measure aggregates — SUM for flows (revenue per day), LAST/MAX for states (a balance at period end).',
      '<b>The classic error:</b> summing daily stock balances across a month multiplies the balance by the number of days — a "stock" of 100 units becomes 3,000.',
      '<b>In our data:</b> order 0012345679 was updated 96,200.50 → 99,875.00; LAST gives 99,875.00, SUM gives a meaningless 196k.',
      '<b>Why it matters:</b> the model computes this wrong silently — no error, just a wrong board number.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Two SAC stories report different "revenue" for the same month. Both pull from the same Datasphere space. How do you find and fix it?',
    a: [
      '<b>Suspect first:</b> a report-side filter or per-story calculated measure — someone restricted or derived revenue inside the story instead of using the model.',
      '<b>Verify:</b> compare the measure definitions: is one story using a restricted measure (e.g. excluding cancellations) while the other sums everything?',
      '<b>Fix:</b> move the definition into the Analytic Model as a restricted/calculated measure; both stories consume the same object and agree by construction.',
      '<b>Why senior:</b> the fix is governance (one definition, many consumers), not debugging two reports separately.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'A customer insists on keeping Business Builder because "it works and migration is risky". What is your position?',
    a: [
      '<b>Facts first:</b> Business Builder is deprecated — it will not receive new capability, and knowledge/skills around it decay. "It works" is a shrinking guarantee.',
      '<b>Acknowledge the risk honestly:</b> migration is real work; the plan should be incremental (migrate consumption surfaces as models are touched), not big-bang.',
      '<b>The trade:</b> staying means new requirements (variables, restricted measures, SAC evolution) have nowhere to go — the deprecation is a deadline wearing a disguise.',
      '<b>Why senior:</b> you neither sell fear nor dismiss risk; you convert a deprecated dependency into a scheduled, bounded migration.'
    ],
    followup: 'Expect "what is the first migration step?" — inventory BB artefacts by consumer criticality, migrate the highest-traffic consumption surface first, keep the rest on a dated plan.'
  }
]

export default {
  id: 'm3l6',
  title: 'Analytic Models: Facts, Dimensions & Calculated Measures',
  subtitle: 'The consumption menu that replaced Business Builder — restricted measures, exception aggregation, and why definitions must live once.',
  duration: '30 min',
  tags: ['Modelling', 'Analytics', 'SAC'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}