/**
 * Module 3, Lesson 6 — Analytic Models: Facts, Dimensions & Calculated Measures
 * Converted to the flow format (m2l1 template): same id `m3l6`, so the hash
 * URL, completedLessons.m3l6 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the SQL sandbox in "Practice", cheat sheet + interview
 * in Reference. All labs are simulations, not real SAP Datasphere.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, ClickPath, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Analytic Model', def: 'The consumption-ready semantic object: [[Fact]]s, [[Dimension]]s and [[Calculated Measure]]s exposed to [[SAC]] and other tools — the menu, not the kitchen. It sits where [[Business Builder]] used to.' },
  { term: 'Fact', def: 'A measure consumers aggregate — net revenue (NETWR), order quantity (KWMENG). Everything else on the menu describes it.' },
  { term: 'Dimension', def: 'An axis to slice by — customer, material, plant, time (ERDAT). The menu sections.' },
  { term: 'Calculated Measure', def: 'A measure derived from other measures, defined ONCE in the model — e.g. avg order value = revenue / order count — so every story computes it identically.' },
  { term: 'Restricted Measure', def: 'A fact with a permanent filter built in — "revenue WHERE AUART = OR" — defined once, so no report ever forgets the filter.' },
  { term: 'Exception Aggregation', def: 'How a measure aggregates before/after grouping: SUM for flows (revenue per day), LAST/MAX for states (a balance at period end). Wrong exception aggregation silently multiplies balances — the classic analytic-model bug.' },
  { term: 'Variable', def: 'A placeholder filled at query time — a prompt for sales org or date range — so users do not hand-filter the same way, differently.' },
  { term: 'Business Builder', def: 'Deprecated Datasphere builder. Its job — multi-dimensional, SAC-ready consumption objects — moved into the modern modelling stack with [[Analytic Model]] as the consumption surface. Any "use Business Builder for analytics" advice is out of date.' },
  { term: 'SAC', def: 'SAP Analytics Cloud — consumes the exposed [[Analytic Model]] (the menu), never the underlying views and flows (the kitchen).' },
  { term: 'AUART', def: 'The S/4 sales order type field (OR = order, CR = cancellation) — the classic restricted-measure filter column.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where the [[Analytic Model]] and its underlying views and flows live.' },
  { term: 'WAERK', def: 'The document currency field — a Currency fact must point at it (Lesson 3.2) or reports mix currencies.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by the Practice sandbox. It is a simulation and differs from SAP HANA SQL.' }
]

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
    <Section title="The measure vocabulary you must own">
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
    <Callout kind="deprecation" title="Why this replaced Business Builder">
      <b><G>Business Builder</G> is deprecated.</b> Its job — turning models into multi-dimensional, SAC-ready consumption
      objects — moved into the modern modelling stack, with Analytic Models as the consumption surface. Any tutorial or
      internal doc telling you to "use Business Builder for analytics" is out of date; say so plainly.
    </Callout>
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
 SUM(h.NETWR) AS revenue,
 SUM(CASE WHEN h.AUART = 'OR' THEN h.NETWR END) AS restricted_orders_only,
 SUM(CASE WHEN h.AUART = 'CR' THEN h.NETWR END) AS restricted_cancellations
FROM VBAK h
WHERE h.MANDT = '300'
GROUP BY h.AUART;

-- 3: exception aggregation = LAST, not SUM (latest value per order from the log)
SELECT l.VBELN,
 MAX(l.CHGTIME) AS last_change,
 -- latest NETWR per order: the balance-style measure
 (SELECT x.NETWR FROM VBAK_LOG x
 WHERE x.VBELN = l.VBELN
 ORDER BY x.CHGTIME DESC LIMIT 1) AS latest_netwr
FROM VBAK_LOG l
WHERE l.CHANGEPOINTER IS NOT NULL
GROUP BY l.VBELN;`}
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
revenue / COUNT(DISTINCT VBELN) AS avg_order_value;

-- EXCEPTION AGGREGATION = LAST: state, not flow
-- stock balance / current netwr per doc -> latest value, NEVER SUM
-- (SUM of daily balances multiplies the balance by the number of days)`}
      </Code>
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
  format: 'flow',
  id: 'm3l6',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Analytic Models: Facts, Dimensions & Calculated Measures',
  subtitle: 'The consumption menu that replaced Business Builder — restricted measures, exception aggregation, and why definitions must live once.',
  duration: '30 min',
  prerequisites: ['m3l2'],
  objectives: [
    'Name the measure vocabulary: fact, dimension, calculated measure, restricted measure, exception aggregation, variable',
    'Set exception aggregation per measure: SUM for flows, LAST/MAX for states',
    'Define restricted measures once in the model so every story agrees',
    'Position Business Builder as deprecated and its consumption role as the analytic model'
  ],
  problem: {
    title: 'Two SAC stories, two different "revenue" numbers',
    situation: 'ClearSpring Water\'s two SAC stories report different "revenue" for the same month, even though both pull from the same [[SAP Datasphere]] space. Neither is broken — one story restricts revenue to order types (excluding cancellations) with a per-story filter, the other sums everything. The definitions live in the reports instead of in the model. The fix is the consumption layer that replaced [[Business Builder]]: the [[Analytic Model]] — the menu, not the kitchen.',
    predict: 'What is the root cause of the two different numbers?',
    choices: [
      { id: 'defs', label: 'Measure definitions live per-report instead of once in the model', hint: 'Hold that thought. A per-report CASE recreates the same logic N times and they drift.' },
      { id: 'data', label: 'The underlying data differs between stories', hint: 'Hold that thought. Both stories pull from the same space — the data is identical.' },
      { id: 'cache', label: 'One story is using a stale cache', hint: 'Hold that thought. Possible in principle, but the lesson\'s failure mode is definition drift, not cache.' }
    ],
    hint: 'The fix is governance: one definition, many consumers.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which measure pattern, and which aggregation?',
    instruction: 'Tap one answer per question. Wrong answers explain why.',
    decisions: [
      {
        id: 'restricted', question: '"Orders-only revenue" (AUART = OR) must be identical in every story. Where does the filter live?',
        options: [
          { id: 'model', label: 'In the model as a restricted measure — defined once', correct: true, why: 'A fact with a permanent filter, defined once, so no report ever forgets it.' },
          { id: 'story', label: 'In each SAC story as a per-story filter', hint: 'That is exactly how the two-number incident happens: definitions drift per report.' },
          { id: 'view', label: 'In a separate view per story', hint: 'Same drift risk, more objects. The measure belongs to the model.' }
        ],
        reveal: 'Right — the restricted measure is the fact with a permanent WHERE built in.'
      },
      {
        id: 'excagg', question: 'A stock-balance measure shows 3,000 units when the true stock is 100. What is wrong?',
        options: [
          { id: 'last', label: 'It is aggregated with SUM across days — a state must use LAST/MAX (exception aggregation)', correct: true, why: 'Summing daily balances multiplies the balance by the number of days — the classic analytic-model bug, silent.' },
          { id: 'data', label: 'The source data is wrong', hint: 'The data is fine — the aggregation behaviour is wrong.' },
          { id: 'currency', label: 'Currency conversion is double-applying', hint: 'Currency typing is Lesson 3.2; this number pattern (× days) is exception aggregation.' }
        ],
        reveal: 'Right — SUM for flows, LAST for states. Check every measure that is a state, not a flow.'
      },
      {
        id: 'bb', question: 'A design review finds old Business Builder artefacts. What is the answer?',
        options: [
          { id: 'move', label: 'That consumption role now lives in the analytic model — migrate as models are touched', correct: true, why: 'Business Builder is deprecated; incremental migration by consumer criticality, not big-bang, not "keep both".' },
          { id: 'keep', label: 'Keep both running — it works', hint: '"It works" is a shrinking guarantee: no new capability, decaying skills — a deadline in disguise.' },
          { id: 'bb2', label: 'Rebuild the artefacts in Business Builder\'s successor tool', hint: 'There is no successor tool — the role moved into the modern modelling stack with the analytic model.' }
        ],
        reveal: 'Right — inventory BB artefacts by criticality, migrate the highest-traffic surface first, date the rest.'
      }
    ],
    success: 'The menu is now consistent: facts and dimensions from the semantic layer, measures defined once, exception aggregation set per measure.'
  },
  explanation: {
    analogy: {
      title: 'the restaurant menu, not the kitchen',
      text: 'An [[Analytic Model]] is the menu — what a consumer can order — not the kitchen (the underlying views and flows). And it exists where [[Business Builder]] used to sit: the multi-dimensional consumption layer. [[Fact]]s are the dishes you can actually eat: measures consumers aggregate — net revenue, order quantity. [[Dimension]]s are the menu sections: customer, material, plant, time — the axes a consumer slices by. [[Calculated Measure]]s and [[Restricted Measure]]s are the combo meals: "open-order value", "revenue minus cancellations", "EU revenue" — defined ONCE in the model so every story computes them identically.',
      breaksDown: 'The failure mode: definitions living in reports instead of in the model. Two stories, two per-report filters, two different "revenue" numbers for the same month — with no error anywhere, because both reports are "correct" against their own definitions. Consistency of measure definitions is the whole product.'
    },
    why: 'The measure definitions must live once. A per-report CASE statement recreates the same logic N times and they drift — that is how two stories end up disagreeing about revenue. The analytic model is the consumption surface where Business Builder\'s deprecated role now lives.',
    how: 'A restricted measure is a fact with a permanent WHERE built in ("Open order value" is revenue restricted to undelivered documents) — defined once, so no report ever forgets the filter. Exception aggregation answers "aggregate WHEN?": a revenue flow sums; a stock balance takes the LAST value in the period, not the sum of every daily balance (which would multiply the balance by the number of days — the classic silent bug). Variables fill at query time (sales-org prompts) so users do not hand-filter the same way, differently. Build on modelled entities (Lesson 3.2 semantic types), declare facts with Currency/Quantity typing ([[WAERK]], MEINS), add calculated and restricted measures, set aggregation behaviour per measure, and expose the analytic model — not the internal views — to [[SAC]].',
    sapTerms: [
      'Menu vocabulary: [[Fact]], [[Dimension]], [[Calculated Measure]], [[Restricted Measure]], [[Exception Aggregation]], [[Variable]].',
      'SUM for flows, LAST/MAX for states — check every measure that is a state.',
      'Expose the analytic model, never the kitchen (internal views).',
      '[[Business Builder]] is deprecated; its consumption role lives in the analytic model — migrate incrementally by consumer criticality.'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] — a simulation that differs from SAP HANA SQL. It shows the SQL mirror of the model patterns (CASE-in-SUM restricted measures, latest-value exception aggregation).'
  },
  visuals,
  practice: {
    title: 'Work ticket: the model behind the two disagreeing stories',
    complaint: 'ClearSpring\'s BI lead wants one agreed definition of "revenue" that both SAC stories consume — including orders-only revenue and the latest net revenue per order from the change log — instead of two per-report interpretations.',
    data: 'VBAK (headers with AUART, NETWR), VBAP (items) and VBAK_LOG (change log: INSERT 96200.5 → UPDATE 99875.0 → DELETE for order 0012345679) as seeded tables. This sandbox is a simulation, not real SAP Datasphere.',
    task: 'Compute (1) net revenue per sales order type, (2) a RESTRICTED measure — orders-only (AUART = \'OR\') as its own column next to cancellations (\'CR\'), and (3) an EXCEPTION-AGGREGATION-aware measure: the LATEST net revenue per order from the change log (LAST-value behaviour, not SUM).',
    hint: 'Query 1 groups by order type. Query 2 is the restricted-measure pattern: CASE inside SUM = a permanently filtered measure. Query 3 is exception aggregation: for order 0012345679 the log has INSERT 96200.5 → UPDATE 99875.0 → DELETE — LAST gives 99875.0 (pre-delete), while SUM would give a nonsense 196k+.',
    answer: 'CASE-in-SUM is the restricted measure; MAX(CHGTIME)/latest-value is LAST exception aggregation. Defining these once in SQL mirrors defining them once in the model — the sandbox checks for both patterns.',
    impact: 'Once the definitions live in the model, every story consumes the same object and agrees by construction — the fix is governance, not debugging two reports separately.',
    lab
  },
  failureScenario: {
    title: 'Per-report revenue — the silent two-number incident',
    setup: 'ClearSpring\'s teams each build their own "revenue" inside SAC stories: one excludes cancellations with a per-story filter, the other sums everything. Both look correct.',
    breakAction: 'The same month reports as two different numbers (1.2M vs 0.9M) depending on which story a stakeholder opens — with no error anywhere, because each report is correct against its own definition.',
    consequence: 'Stakeholders lose trust in every number; the disagreement surfaces in a board meeting; and nobody can say which definition is "the" revenue because none was ever agreed in one place.',
    fix: 'Move the definitions into the [[Analytic Model]] as [[Restricted Measure]]/[[Calculated Measure]]s — defined once, consumed by every story, agreeing by construction. Set [[Exception Aggregation]] per measure (SUM flows, LAST states), type currency facts with [[WAERK]], and expose the model — not internal views — to [[SAC]].'
  },
  assessment: {
    scenario: 'A customer keeps legacy [[Business Builder]] consumption surfaces because "it works and migration is risky", while two SAC stories disagree on revenue.',
    questions: [
      {
        id: 'q1', q: 'What is the defensible position on Business Builder?',
        options: [
          { id: 'a', label: 'Keep both running — nothing forces change today' },
          { id: 'b', label: 'It is deprecated: no new capability, decaying skills — migrate consumption surfaces incrementally as models are touched, by consumer criticality' },
          { id: 'c', label: 'Big-bang migrate everything next quarter' }
        ],
        correct: 'b',
        why: 'Neither sell fear nor dismiss risk: convert the deprecated dependency into a scheduled, bounded migration — highest-traffic surface first, the rest on a dated plan.'
      },
      {
        id: 'q2', q: 'Two stories disagree on "revenue". Where does the fix go?',
        options: [
          { id: 'a', label: 'Debug each story\'s filter separately' },
          { id: 'b', label: 'Into the model: one restricted/calculated measure definition both stories consume' },
          { id: 'c', label: 'Into a new view per story' }
        ],
        correct: 'b',
        why: 'The fix is governance (one definition, many consumers), not debugging two reports separately — per-report definitions drift by construction.'
      }
    ],
    modelAnswer: 'Define measures once in the [[Analytic Model]]: [[Restricted Measure]]s for filtered facts, [[Calculated Measure]]s for derived ones, [[Exception Aggregation]] per measure (SUM flows, LAST states), currency typing with [[WAERK]], variables for prompts — and expose the model, not the kitchen. Migrate [[Business Builder]] consumption incrementally by criticality. (Platform behaviour Unverified against current SAP documentation.)',
    rubric: [
      'I can name the six measure-vocabulary concepts and give a sales example for each.',
      'I can set exception aggregation correctly: SUM flows, LAST states.',
      'I define restricted measures once in the model, never per report.',
      'I can hold the Business Builder position without selling fear or dismissing risk.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Analytic model concepts (facts, dimensions, restricted/calculated measures, exception aggregation, variables), Business Builder deprecation, and SAC consumption pattern — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}