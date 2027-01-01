/**
 * Module 3, Lesson 2 — Dimensions, Associations & Currency Conversions
 * Converted to the flow format (m2l1 template): same id `m3l2`, so the hash
 * URL, completedLessons.m3l2 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the SQL sandbox in "Practice", cheat sheet + interview
 * in Reference. All labs are simulations, not real SAP Datasphere.
 */
import { G } from '../../components/Glossary.jsx'
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Semantic Type', def: 'What a column declares it MEANS: a [[Fact]] measurement, a [[Dimension]] descriptor, [[Text]] prose, a [[Hierarchy]] roll-up, or a raw [[Relational Dataset]]. Aggregation behaviour, currency conversion and unit conversion all hang off the declared type.' },
  { term: 'Fact', def: 'A table (or column) of measurable events — quantities and values: sales revenue, order counts. It gets aggregated (SUM, COUNT, AVG).' },
  { term: 'Dimension', def: "An entity describing 'who/what/where' — customers, materials, plants. Used for grouping and filtering; hangs off facts via [[Association]]." },
  { term: 'Text', def: 'Free text (descriptions, remarks) — stored but not used for grouping. Displayed alongside, never aggregated.' },
  { term: 'Hierarchy', def: 'An ordered parent-child or level structure (product → group → division). Enables roll-up aggregation and level-based navigation.' },
  { term: 'Relational Dataset', def: 'The raw replicated table layer — physical, no semantics yet. Everything else is typed from these.' },
  { term: 'Association', def: 'The lazy librarian: instead of physically gluing every book to every reference shelf (a hard join), the model notes "if asked about customers, fetch from KNA1". The join happens only when a consumer asks for that attribute.', note: 'Ask for revenue by country and the KNA1 join fires; ask for plain revenue and nothing joins.' },
  { term: 'Hard Join', def: 'A join frozen into the object — every query pays for it even when the dimension is irrelevant, it bloats persisted objects, and it breaks when a dimension key is null. Almost never the default.' },
  { term: 'Currency Conversion', def: 'The exchange-rate desk: mark the value column as a Currency semantic type pointing at the document-currency field ([[WAERK]]); the platform converts at query time to the consumer\'s reporting currency. One stored value, many reporting currencies.', note: 'Rate date policy (booking vs period average) and missing rate pairs are data-quality concerns.' },
  { term: 'WAERK', def: 'The S/4 sales document currency field — the currency reference a Currency-typed fact column points at.' },
  { term: 'Mixed-Currency SUM', def: 'The classic silent error: summing raw SEK and raw EUR in one untyped column. Semantic typing plus conversion is the guard.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where semantic types, [[Association]]s and currency conversion are configured in Data Builder.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by the Practice sandbox. It is a simulation and differs from SAP HANA SQL — no semantic typing here, which is exactly why the currency bug is visible.' }
]

const visuals = (
  <>
    <Section title="Why semantic types matter">
      <p className="mb-3 text-sm text-slate-300">
        A <G>Relational Dataset</G> knows a column is <code>DECIMAL(15,2)</code>. A semantic layer knows it is <b>Net Revenue in
        EUR</b> with a currency field (<G>WAERK</G>) that lets it be converted. The type is what turns "numbers" into
        "answers": aggregation behaviour, currency conversion, hierarchy roll-ups and unit conversion all hang off the
        declared type.
      </p>
    </Section>
    <Section title="The five semantic types at a glance">
      <CompareTable
        columns={['Type', 'What it is', 'Example in our data', 'What you can do with it']}
        rows={[
          ['Relational Dataset', 'Raw replicated table, physical layer', 'VBAK, VBAP, KNA1 as replicated', 'Foundation — everything is typed from these'],
          ['Dimension', 'Descriptor: who/what/where', 'KNA1 (customer), T001W (plant), MARA (material)', 'Grouping, filtering, attributes via association'],
          ['Fact', 'Measurable event', 'VBAP.NETWR, KWMENG', 'Aggregation (SUM, COUNT, AVG)'],
          ['Text', 'Prose, not for grouping', 'MAKT.MAKTX, KNA1.ORT01 remarks', 'Displayed alongside, never aggregated'],
          ['Hierarchy', 'Ordered roll-up structure', 'Material group → division (future)', 'Roll-up aggregation, level-based navigation']
        ]}
      />
    </Section>
    <Section title="Associations vs. hard joins — how the laziness works">
      <Mermaid
        chart={`flowchart TD
C[Consumer query: revenue by customer country] --> M[Analytic model / view]
M --> F[Fact: VBAK + VBAP]
M -.->|"association: JOIN only if asked"| K[Dimension: KNA1 -> LAND1]
M -.->|"NOT asked: never joined"| P[Dimension: T001W plant name]
style F fill:#E8F1FF,stroke:#4FA8FF
style K fill:#FFF6DE,stroke:#F0AB00
style P fill:#1e293b,stroke:#475569,stroke-dasharray: 5 5,color:#f8fafc`}
        caption="Asked-for dimension → joined. Unasked → not touched. A hard join would have paid for the plant join on every query."
      />
    </Section>
    <Section title="Dimension-to-fact association path (the lab's shape)">
      <Mermaid
        chart={`flowchart LR
subgraph FACT["Fact table"]
V["VBAK/VBAP<br/>KUNNR, NETWR, WAERK"]
end
subgraph DIMS["Dimensions (associated, lazy)"]
K["KNA1<br/>LAND1, NAME1"]
T["T001W<br/>NAME1, LAND1"]
end
V -->|"association on KUNNR<br/>(only when customer attributes asked)"| K
V -->|"association on plant/route<br/>(only when plant asked)"| T
style V fill:#E8F1FF,stroke:#4FA8FF
style K fill:#FFF6DE,stroke:#F0AB00
style T fill:#FFF6DE,stroke:#F0AB00`}
        caption="Facts hold the measurements; dimensions hang off them by association. The consumer's question picks which association fires."
      />
    </Section>
    <Callout kind="note" title="Currency conversion in one paragraph">
      Mark the value column as a <b>Currency</b> semantic type and point it at the document currency field (<G>WAERK</G>). The
      platform then converts on the fly to the consumer's reporting currency using maintained exchange rates. Store once
      (in document currency), report in any currency — and never SUM raw SEK and raw EUR together, which is exactly what
      untyped columns let you do.
    </Callout>
    <Callout kind="tip" title="Currency conversion gotchas to name in interviews">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>Rate date:</b> which day's rate applies — booking date, posting date or period average? State it.</li>
        <li><b>Missing rates:</b> an unmaintained currency pair fails or falls back — data quality, not a bug.</li>
        <li><b>Mixed-currency SUMs:</b> the classic silent error; semantic typing + conversion is the guard.</li>
        <li><b>Units too:</b> MEINS conversion (KG vs ST) is the same idea for quantities — do not sum pieces and kilograms.</li>
      </ul>
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m3l2-lab"
    goal="Simulate a Dimension-to-Fact association: join sales facts (VBAK+VBAP) to the customer dimension (KNA1) and the plant dimension (T001W), then aggregate revenue by customer country. Part 2: write the 'conversion-aware' version — group by WAERK so you can see WHY mixing currencies in one SUM is wrong (the exact mistake semantic typing prevents)."
    starterSql={`-- Part 1: dimension attributes via (simulated) association
SELECT k.LAND1 AS customer_country,
 COUNT(DISTINCT h.VBELN) AS orders,
 SUM(i.NETWR) AS net_revenue
FROM VBAK h
JOIN VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN KNA1 k ON k.KUNNR = h.KUNNR AND k.MANDT = h.MANDT
WHERE h.MANDT = '300'
GROUP BY k.LAND1
ORDER BY net_revenue DESC;

-- Part 2: see the currency problem — same numbers, different currencies:
SELECT h.VBELN, h.WAERK, h.NETWR
FROM VBAK h
WHERE h.MANDT = '300'
ORDER BY h.WAERK;`}
    hint="Part 1 is exactly what an association does when the consumer asks 'revenue by country': the KNA1 join fires only because it was asked for. Part 2 shows EUR, USD, SEK, SGD rows sitting side by side — summing that column raw is the silent error."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const grouped = /group\s+by/i.test(sql)
      const kna1 = /kna1/i.test(sql)
      const waerk = /waerk/i.test(sql)
      if (grouped && kna1 && waerk) return { ok: true, message: `${res.rows.length} rows. You joined the dimension by association and then exposed the currency split — that WAERK column is why the Fact column must be typed as Currency.` }
      return { ok: false, message: 'Join KNA1 to the fact, group by country; also show the WAERK split.' }
    }}
    tables={['VBAK', 'VBAP', 'KNA1', 'T001W']}
  />
)

const cheat = (
  <>
    <Section title="Modelling cheat sheet">
      <Code lang="sql" title="Association vs hard join, written both ways">
        {`-- HARD JOIN (freeze it in): pay the cost on every query
CREATE VIEW v_sales_flat AS
SELECT i.NETWR, k.LAND1, t.NAME1 AS plant_name
FROM VBAP i JOIN VBAK h ON h.VBELN = i.VBELN
JOIN KNA1 k ON k.KUNNR = h.KUNNR
JOIN T001W t ON t.WERKS = i.WERKS;

-- ASSOCIATION (lazy): the platform joins only what is asked
-- Fact : VBAP.NETWR (Currency semantic type, currency field WAERK)
-- Dim : KNA1 on KUNNR -> LAND1, NAME1
-- Dim : T001W on WERKS -> NAME1, LAND1
-- Query "revenue by country" -> KNA1 join fires
-- Query "revenue by plant" -> T001W join fires
-- Query "total revenue" -> NO join at all`}
      </Code>
    </Section>
    <Section title="Semantic type checklist">
      <CompareTable
        columns={['Column', 'Declare as', 'Why']}
        rows={[
          ['VBAP.NETWR + VBAK.WAERK', 'Currency (fact)', 'Enables conversion; blocks mixed-currency SUM'],
          ['VBAP.KWMENG + MEINS', 'Quantity (unit)', 'KG vs ST cannot be summed raw'],
          ['KNA1.KUNNR / MARA.MATNR', 'Dimension key', 'Association target'],
          ['MAKT.MAKTX', 'Text', 'Displayed, never grouped'],
          ['MATKL → division (future)', 'Hierarchy', 'Roll-up aggregation']
        ]}
      />
    </Section>
    <Callout kind="tip" title="One-liner">
      "Associations are lazy joins: the consumer's question decides what gets joined, so unasked dimensions cost nothing.
      And semantic typing is what makes currency and unit conversion automatic instead of a per-report footgun."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a Fact and a Dimension?',
    a: [
      '<b>Fact:</b> a measurable event — revenue, quantity, count. It gets aggregated (SUM, COUNT).',
      '<b>Dimension:</b> the who/what/where — customer, material, plant. It is used for grouping and filtering.',
      '<b>Example:</b> "Revenue (fact) by customer country (dimension)" is the canonical sentence of dimensional modelling.',
      '<b>Tip:</b> say which column in a real table is which — VBAP.NETWR is a fact, KNA1.LAND1 is a dimension attribute.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why do associations keep queries fast until they are needed?',
    a: [
      '<b>Mechanism:</b> an association is a deferred join instruction — the platform joins the dimension only when the query actually references its attributes.',
      '<b>Contrast:</b> a hard join is frozen into the object, so every query pays for it even when the dimension is irrelevant.',
      '<b>Land it:</b> "Ask for revenue by country and KNA1 joins; ask for plain revenue and nothing joins. Laziness is the performance story."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How does Datasphere handle a sales order in SEK being reported in EUR?',
    a: [
      '<b>Setup:</b> the value column is typed as Currency with the document-currency field (WAERK) as its currency reference.',
      '<b>At query time:</b> the platform converts using maintained exchange rates to the consumer\'s reporting currency — one stored value, many reporting currencies.',
      '<b>Caveats to name:</b> rate date choice (booking vs period average) and missing rate pairs are data-quality concerns that surface as wrong-or-empty numbers.',
      '<b>Why it matters:</b> without it, someone SUMs SEK and EUR in one column and the board number is silently wrong.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A report shows "Total revenue: 4.7 billion" and it is wrong. The underlying column mixes EUR, USD and SEK. How do you fix it properly?',
    a: [
      '<b>Root cause:</b> an untyped numeric column — nothing in the model says it is a currency amount.',
      '<b>Proper fix:</b> type the fact as Currency with WAERK as currency reference, maintain rates, and let conversion happen at query time; then re-express the report in one reporting currency.',
      '<b>Not the fix:</b> a per-report CASE statement per currency — that recreates the bug in every new report.',
      '<b>Why senior:</b> you fix the model, not the symptom, and you name the rate-date policy as part of the fix.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'When would you deliberately hard-join a dimension instead of using an association?',
    a: [
      '<b>Almost never as the default</b> — associations cover the lazy case and cost nothing when unasked.',
      '<b>Genuine exceptions:</b> when the "dimension" is really a small, always-needed enrichment (e.g. a flag every consumer filters on), or when the consumption tool cannot traverse associations (older direct-SQL consumers).',
      '<b>Also:</b> when you are building a persisted fact table whose consumers are raw-SQL and you want one flat table by contract.',
      '<b>Why senior:</b> it shows you know the default, the exceptions, and that "hard join everywhere" is a performance and maintenance tax you only pay deliberately.'
    ],
    followup: 'Expect "what is the cost of the exception?" — a frozen join means schema change in the dimension forces a re-run/rebuild; associations absorb it.'
  }
]

export default {
  format: 'flow',
  id: 'm3l2',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Dimensions, Associations & Currency Conversions',
  subtitle: 'Semantic types, lazy joins that fire only when asked, and why a Currency-typed column is the only safe way to SUM the world.',
  duration: '25 min',
  prerequisites: ['m3l1'],
  objectives: [
    'Name the five semantic types and what each enables (aggregation, grouping, roll-up, conversion)',
    'Explain associations as lazy joins: the consumer\'s question decides what gets joined',
    'Type currency facts correctly (Currency + currency reference) and name the rate-date/missing-rate caveats',
    'Recognise and fix a mixed-currency SUM at the model level, not per report'
  ],
  problem: {
    title: 'The board number that summed SEK, EUR and USD together',
    situation: 'ClearSpring Water\'s group reports revenue in several currencies — Swedish krona, euro, US dollar. A junior analyst builds "Total revenue: 4.7 billion" by summing an untyped numeric column that quietly mixes EUR, USD and SEK. Nothing in the model says the column is a currency amount, so nothing stops the [[Mixed-Currency SUM]]. The model in [[SAP Datasphere]] has three semantic ideas that would have prevented it: [[Semantic Type]]s, [[Association]]s, and [[Currency Conversion]].',
    predict: 'What is the proper fix?',
    choices: [
      { id: 'model', label: 'Type the fact as Currency with the document-currency field as reference, maintain rates, convert at query time', hint: 'Hold that thought. Fix the model, not the symptom — and name the rate-date policy.' },
      { id: 'case', label: 'A CASE statement per currency in each report', hint: 'Hold that thought. That recreates the bug in every new report — a per-report footgun instead of a typed column.' },
      { id: 'delete', label: 'Delete the SEK rows so the SUM is clean', hint: 'Hold that thought. Data loss is not a modelling fix.' }
    ],
    hint: 'The type is what turns "numbers" into "answers".'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: type it, join it lazily, convert it safely',
    instruction: 'Tap one answer per question. Wrong answers explain why.',
    decisions: [
      {
        id: 'type', question: 'Which semantic type is VBAP.NETWR (order item net value)?',
        options: [
          { id: 'fact', label: 'Fact — a measurable event, aggregated with SUM', correct: true, why: 'NETWR is a measurement; with WAERK as currency reference it becomes a Currency fact.' },
          { id: 'dim', label: 'Dimension — it describes the order', hint: 'Dimensions are who/what/where for grouping and filtering; NETWR is what gets measured.' },
          { id: 'text', label: 'Text — displayed alongside', hint: 'Text is prose, never aggregated. NETWR gets summed.' }
        ],
        reveal: 'Right — a [[Fact]] column is a measurement; a [[Dimension]] column is a descriptor. "Revenue (fact) by customer country (dimension)" is the canonical sentence.'
      },
      {
        id: 'lazy', question: 'A query asks for plain total revenue — no customer, no plant attributes. What do the associations do?',
        options: [
          { id: 'none', label: 'Nothing joins — unasked dimensions cost nothing', correct: true, why: 'An association is a deferred join instruction: the platform joins only when the query references those attributes.' },
          { id: 'all', label: 'All associated dimensions join anyway', hint: 'That is the hard-join behaviour associations exist to avoid — every query would pay for irrelevant joins.' },
          { id: 'fail', label: 'The query fails until dimensions are joined', hint: 'No — the fact table alone answers "total revenue"; dimensions fire only when asked.' }
        ],
        reveal: 'Right — the lazy librarian: ask for revenue by country and KNA1 joins; ask for plain revenue and nothing joins.'
      },
      {
        id: 'currency', question: 'A sales order in SEK must appear in EUR for a German consumer. How?',
        options: [
          { id: 'convert', label: 'Currency type + maintained rates: converted at query time to the reporting currency', correct: true, why: 'One stored value in document currency, many reporting currencies — with rate-date policy and missing-rate caveats named.' },
          { id: 'store', label: 'Store a pre-converted EUR column next to the SEK column', hint: 'Two stored columns double the maintenance and still need rate dates — conversion at query time is the point.' },
          { id: 'sum', label: 'Sum SEK and EUR columns together after converting in the report', hint: 'That is the per-report footgun — semantic typing plus conversion is the guard against mixed-currency SUMs.' }
        ],
        reveal: 'Right — the exchange-rate desk at the airport: one stored value, many reporting currencies.'
      }
    ],
    success: 'The model is now semantic: typed facts, lazy dimensions, converted currency — and the board number can never silently mix currencies again.'
  },
  explanation: {
    analogy: {
      title: 'the star map, the lazy librarian, and the exchange-rate desk',
      text: 'Three ideas make a [[SAP Datasphere]] model semantic rather than just joined. <b>Semantic types</b>: every column declares what it <em>means</em> — a [[Fact]] column is a measurement; a [[Dimension]] column is a descriptor; a [[Text]] column is prose; a [[Hierarchy]] column rolls things up; and a [[Relational Dataset]] is the raw physical layer everything else is typed from. <b>Associations</b> are the lazy librarian: instead of physically gluing every book to every reference shelf (a [[Hard Join]]), the model notes <em>"if asked about customers, fetch from KNA1"</em> — the join happens only when a consumer asks. <b>Currency/unit conversion</b> is the exchange-rate desk at the airport: the fact stores 228,400 SEK; when a German consumer looks at it, the model converts to EUR at query time — one stored value, many reporting currencies.',
      breaksDown: 'The mistake: hard-joining dimensions into the fact table "so they are always there". That freezes the join, bloats the persisted object, and breaks when a dimension key is null. Associations stay lazy: fast until needed, and the consumer\'s question decides what gets joined.'
    },
    why: 'A Relational Dataset knows a column is DECIMAL(15,2). A semantic layer knows it is Net Revenue in EUR with a currency field (WAERK) that lets it be converted. The type is what turns "numbers" into "answers": aggregation behaviour, currency conversion, hierarchy roll-ups and unit conversion all hang off the declared type.',
    how: 'Associations are deferred join instructions — the platform joins a dimension only when the query actually references its attributes; a hard join is frozen into the object so every query pays even when the dimension is irrelevant, and it bloats persisted tables and breaks on null keys. Hard-join exceptions are deliberate: a small always-needed enrichment, a consumer that cannot traverse associations, or a flat persisted table by contract — and then a dimension schema change forces a rebuild, which associations absorb. Currency conversion: mark the value column as Currency pointing at the document-currency field (WAERK); the platform converts at query time using maintained rates. Caveats to name: rate date (booking vs period average), missing rate pairs (data quality), and the mixed-currency SUM that untyped columns allow. Units work the same way: MEINS conversion (KG vs ST) — do not sum pieces and kilograms.',
    sapTerms: [
      'Five [[Semantic Type]]s: [[Relational Dataset]] (raw), [[Dimension]] (who/what/where), [[Fact]] (measurable), [[Text]] (prose), [[Hierarchy]] (roll-up).',
      '[[Association]] = lazy join; [[Hard Join]] = frozen cost. The consumer\'s question decides.',
      'Currency facts: Currency type + [[WAERK]] reference + maintained rates = one stored value, many reporting currencies.',
      'Checklist: NETWR+WAERK → Currency; KWMENG+MEINS → Quantity; KUNNR/MATNR → dimension keys; MAKTX → Text; MATKL → Hierarchy.'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] — a simulation that differs from SAP HANA SQL and has no semantic typing, which is exactly why the mixed-currency bug is visible in Part 2.'
  },
  visuals,
  practice: {
    title: 'Work ticket: revenue by country — and proof the currency column is dangerous',
    complaint: 'ClearSpring\'s group controller asks for revenue by customer country, and separately wants proof of why the "4.7 billion" board number was wrong. The platform team will model the join as a Dimension-to-Fact association once the analyst shows both halves in the sandbox.',
    data: 'VBAK (headers with WAERK), VBAP (items with NETWR), KNA1 (customer dimension) and T001W (plant dimension) as seeded tables. This sandbox is a simulation, not real SAP Datasphere — and it has no semantic typing, so the currency problem shows raw.',
    task: 'Part 1: join the sales facts to the customer dimension and aggregate revenue by customer country (what an association does when the consumer asks). Part 2: show the WAERK split — EUR, USD, SEK, SGD rows side by side — so the team sees why summing NETWR raw is wrong.',
    hint: 'Part 1 is exactly what an association does when the consumer asks "revenue by country": the KNA1 join fires only because it was asked for. Part 2 shows the currency rows sitting side by side — summing that column raw is the silent error.',
    answer: 'A GROUP BY on LAND1 with the KNA1 join returns revenue by country; the WAERK query exposes the currency split. Together they prove the model fix: type NETWR as Currency with WAERK as reference, maintain rates, convert at query time — never per-report CASE statements.',
    impact: 'Typed facts and lazy associations make every downstream report correct by construction: no mixed-currency SUMs, no frozen joins bloating persisted tables, and dimensions that cost nothing until asked for.',
    lab
  },
  failureScenario: {
    title: 'The hard-joined flat table — frozen, bloated, null-broken',
    setup: 'ClearSpring\'s team builds a persisted flat view hard-joining fact to customer and plant dimensions "so they are always there".',
    breakAction: 'Every query pays for both joins even when neither dimension is referenced; the persisted object bloats; and when a dimension key is null (an order without a plant route yet), the inner join silently drops rows.',
    consequence: 'Reports slow down, storage grows, and "total revenue" quietly loses orders with null keys — the exact opposite of the lazy [[Association]], which fires only when asked and absorbs dimension schema changes without a rebuild.',
    fix: 'Model facts and dimensions separately; associate dimensions lazily on their keys (KUNNR, WERKS). Hard-join only deliberately: a small always-needed enrichment, raw-SQL consumers that cannot traverse associations, or a flat persisted table by contract — with the rebuild cost acknowledged.'
  },
  assessment: {
    scenario: 'A ClearSpring report shows "Total revenue: 4.7 billion" — wrong. The underlying column mixes EUR, USD and SEK, and the dimension attributes were hard-joined "for convenience".',
    questions: [
      {
        id: 'q1', q: 'What is the proper fix for the currency problem?',
        options: [
          { id: 'a', label: 'Type the fact as Currency with WAERK as reference, maintain rates, convert at query time, and re-express the report in one reporting currency' },
          { id: 'b', label: 'Add a CASE statement per currency in every report' },
          { id: 'c', label: 'Convert SEK to EUR once at load time and store both' }
        ],
        correct: 'a',
        why: 'Fix the model, not the symptom: per-report CASE recreates the bug everywhere; stored pre-conversions still need rate-date policy. Query-time conversion with maintained rates is the semantic-typing answer.'
      },
      {
        id: 'q2', q: 'When is a hard join the deliberate choice?',
        options: [
          { id: 'a', label: 'Never — associations always win' },
          { id: 'b', label: 'When the "dimension" is a small always-needed enrichment, consumers cannot traverse associations, or a flat persisted table is the contract' },
          { id: 'c', label: 'Whenever the dashboard feels slow' }
        ],
        correct: 'b',
        why: 'Hard joins are a performance and maintenance tax paid deliberately: a frozen join means dimension schema changes force a rebuild, which associations absorb.'
      }
    ],
    modelAnswer: 'Type the fact as Currency with the document-currency reference ([[WAERK]]), maintain exchange rates, convert at query time, and state the rate-date policy. Keep dimensions lazy via [[Association]]; hard-join only for deliberate exceptions. Fix the model, not the report — and name missing-rate pairs and null keys as the data-quality guards.',
    rubric: [
      'I can name the five semantic types and what each enables.',
      'I can explain why associations stay lazy and what a hard join costs.',
      'I can type a currency fact correctly and name the conversion caveats.',
      'I fix mixed-currency SUMs at the model level, not per report.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Semantic types, association laziness, and currency/unit conversion behaviour (WAERK, rate dates, MEINS) — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}