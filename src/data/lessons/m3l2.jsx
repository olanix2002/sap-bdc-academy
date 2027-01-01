/**
 * Module 3, Lesson 2 — Dimensions, Associations & Currency Conversions
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the star map, the lazy librarian, and the exchange-rate desk">
      <p>
        Three ideas make a Datasphere model semantic rather than just joined:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Semantic types</b> — every column declares what it <em>means</em>: a{' '}
          <Term def="A table of measurable events — quantities and values (sales revenue, order counts).">Fact</Term>{' '}
          column is a measurement; a <Term def="An entity describing 'who/what/where' — customers, materials, plants.">Dimension</Term>{' '}
          column is a descriptor; a <Term def="Free text (descriptions, remarks) — stored but not used for grouping.">Text</Term>{' '}
          column is prose; a <Term def="An ordered parent-child or level structure (product → group → division).">Hierarchy</Term>{' '}
          column rolls things up; and a <Term def="The raw replicated table layer — physical, no semantics yet.">Relational Dataset</Term>{' '}
          is the raw physical layer everything else is typed from.
        </li>
        <li>
          <b className="text-accent">Associations</b> — the lazy librarian. Instead of physically gluing every book to
          every reference shelf (a hard join), the model notes <em>"if asked about customers, fetch from KNA1"</em>. The
          join happens only when a consumer actually asks for that attribute.
        </li>
        <li>
          <b className="text-good">Currency/unit conversion</b> — the exchange-rate desk at the airport. The fact stores
          228,400 SEK; when a German consumer looks at it, the model converts to EUR at query time using the semantic
          type's currency conversion — one stored value, many reporting currencies.
        </li>
      </ul>
      <Callout kind="gotcha" title="The mistake">
        Hard-joining dimensions into the fact table "so they are always there". That freezes the join, bloats the
        persisted object, and breaks when a dimension key is null. Associations stay lazy: fast until needed, and the
        consumer's question decides what gets joined.
      </Callout>
    </Analogy>

    <Section n={1} title="Why semantic types matter">
      <p>
        A Relational Dataset knows a column is <code>DECIMAL(15,2)</code>. A semantic layer knows it is <b>Net Revenue in
        EUR</b> with a currency field (WAERK) that lets it be converted. The type is what turns "numbers" into
        "answers": aggregation behaviour, currency conversion, hierarchy roll-ups and unit conversion all hang off the
        declared type.
      </p>
    </Section>

    <Section n={2} title="Associations vs. hard joins — how the laziness works">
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

    <Callout kind="note" title="Currency conversion in one paragraph">
      Mark the value column as a <b>Currency</b> semantic type and point it at the document currency field (WAERK). The
      platform then converts on the fly to the consumer's reporting currency using maintained exchange rates. Store once
      (in document currency), report in any currency — and never SUM raw SEK and raw EUR together, which is exactly what
      untyped columns let you do.
    </Callout>
  </>
)

const visuals = (
  <>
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

    <Section title="Dimension-to-fact association path (our lab's shape)">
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
SELECT k.LAND1                     AS customer_country,
       COUNT(DISTINCT h.VBELN)     AS orders,
       SUM(i.NETWR)                AS net_revenue
FROM   VBAK h
JOIN   VBAP i ON i.VBELN = h.VBELN AND i.MANDT = h.MANDT
JOIN   KNA1 k ON k.KUNNR = h.KUNNR AND k.MANDT = h.MANDT
WHERE  h.MANDT = '300'
GROUP  BY k.LAND1
ORDER  BY net_revenue DESC;

-- Part 2: see the currency problem — same numbers, different currencies:
SELECT h.VBELN, h.WAERK, h.NETWR
FROM   VBAK h
WHERE  h.MANDT = '300'
ORDER  BY h.WAERK;`}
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
FROM   VBAP i JOIN VBAK h ON h.VBELN = i.VBELN
              JOIN KNA1 k ON k.KUNNR = h.KUNNR
              JOIN T001W t ON t.WERKS = i.WERKS;

-- ASSOCIATION (lazy): the platform joins only what is asked
--   Fact  : VBAP.NETWR (Currency semantic type, currency field WAERK)
--   Dim   : KNA1 on KUNNR   -> LAND1, NAME1
--   Dim   : T001W on WERKS  -> NAME1, LAND1
--   Query "revenue by country"      -> KNA1 join fires
--   Query "revenue by plant"        -> T001W join fires
--   Query "total revenue"           -> NO join at all`}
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
  id: 'm3l2',
  title: 'Dimensions, Associations & Currency Conversions',
  subtitle: 'Semantic types, lazy joins that fire only when asked, and why a Currency-typed column is the only safe way to SUM the world.',
  duration: '25 min',
  tags: ['Modelling', 'Semantics', 'Currency'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}