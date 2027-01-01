/**
 * Curriculum — the single source of truth for sidebar, progress maths and routing.
 *
 * Every lesson listed here MUST exist in LESSON_MAP (src/data/lessons/*.js).
 * `status`:
 *   'ready'  – fully written to template depth
 *   'queued' – scaffolded; awaiting the learner's OneNote notes / transcripts (Step 3)
 */

export const MODULES = [
  {
    id: 'level0',
    n: 0,
    title: 'Level 0 · Start here',
    blurb: 'Zero SAP knowledge needed. Follow one ClearSpring Water order before learning any SAP terms.',
    color: '#7CC4FF',
    lessons: [
      { id: 'cs0', title: 'How ClearSpring Water sells one order', sub: 'Business action first, SAP name second', status: 'ready', duration: '15 min', tags: ['Level 0', 'Order-to-Cash'] },
      { id: 'p2p1', title: 'Procure-to-Pay: 500 cartons ordered, 450 arrived', sub: 'Three-way match — business action first, SAP name second', status: 'ready', duration: '15 min', tags: ['Level 0', 'Procure-to-Pay'] },
      { id: 'ptp1', title: 'Plan-to-Produce: a heatwave and the missing caps', sub: 'Forecast to finished goods — business action first, SAP name second', status: 'ready', duration: '15 min', tags: ['Level 0', 'Plan-to-Produce'] },
      { id: 'r2r1', title: 'Record-to-Report: two teams, two revenue numbers', sub: 'Month-end close — business action first, R2R name second', status: 'ready', duration: '15 min', tags: ['Level 0', 'Record-to-Report'] }
    ]
  },
  {
    id: 'm1',
    n: 1,
    title: 'Foundations & Setup',
    blurb: 'Where SAP data warehousing came from, how BTP is put together, and how on-premise systems are reached.',
    color: '#4FA8FF',
    lessons: [
      { id: 'm1l1', title: 'Evolution of SAP Data Warehousing', sub: 'BW → Native HANA → S/4HANA Embedded Analytics → Datasphere → BDC', status: 'ready', duration: '25 min', tags: ['History', 'Architecture', 'Strategy'] },
      { id: 'm1l2', title: 'BTP, Spaces, Repository & the Two Builders', sub: 'Free Trial vs. Free Tier, space creation, Data Builder, Business Builder, security roles', status: 'ready', duration: '30 min', tags: ['BTP', 'Setup', 'Governance'] },
      { id: 'm1l3', title: 'Cloud Connector & DP Agent for On-Premise Sources', sub: 'Conceptual + interactive connectivity diagram', status: 'ready', duration: '25 min', tags: ['Connectivity', 'On-Premise'] },
      { id: 'm1l4', title: 'Interactive Decision Matrix: Remote Tables vs. Data Flows vs. Replication Flows', sub: 'Middleware, delta type, and SAP best practice side-by-side', status: 'ready', duration: '20 min', tags: ['Decision', 'Comparison'] }
    ]
  },
  {
    id: 'm2',
    n: 2,
    title: 'Data Integration & Connectivity',
    blurb: 'Every way to move data in and out: ETL objects, source systems, and the connectivity tool chest.',
    color: '#3DD68C',
    lessons: [
      { id: 'm2l1', title: 'Remote Tables: Virtual, Snapshot & Replication Types', sub: 'The three ways a remote table lives inside Datasphere', status: 'ready', duration: '20 min', tags: ['ETL', 'Remote Tables'] },
      { id: 'm2l2', title: 'Data Flows vs. Replication Flows', sub: 'Two tools, one job — and why SAP split them', status: 'ready', duration: '25 min', tags: ['ETL', 'Gotcha'] },
      { id: 'm2l3', title: 'CDC Delta Simulation', sub: 'Initial vs. delta load, and how deletes are handled', status: 'ready', duration: '20 min', tags: ['CDC', 'Delta'] },
      { id: 'm2l4', title: 'Source Connections Deep Dive', sub: 'S/4HANA, HANA Cloud, SQL Server, AWS S3, Generic OData, CPI Open API, SAC as source', status: 'ready', duration: '30 min', tags: ['Connectivity'] },
      { id: 'm2l5', title: 'The Connectivity Tool Chest', sub: 'SLT, SDI, BODS, Open Connector, Open SQL Schema, HDI Connectivity', status: 'ready', duration: '25 min', tags: ['Tools'] },
      { id: 'm2l6', title: 'Concept Cards: BW Bridge & Premium Outbound', sub: 'BW Bridge, BW/4HANA model transfer, Premium Outbound, BW on HANA PCE data product generator', status: 'ready', duration: '15 min', tags: ['Concept-only', 'Migration'] }
    ]
  },
  {
    id: 'm3',
    n: 3,
    title: 'Data Preparation & Modeling',
    blurb: 'Turning raw tables into consumable, governed, secure business semantics.',
    color: '#F0AB00',
    lessons: [
      { id: 'm3l1', title: 'Graphical Views vs. SQL Views vs. Transformation Flows', sub: 'Pick the right modelling tool for the job', status: 'ready', duration: '25 min', tags: ['Modelling'] },
      { id: 'm3l2', title: 'Dimensions, Associations & Currency Conversions', sub: 'How facts and dimensions really join', status: 'ready', duration: '25 min', tags: ['Modelling', 'Semantics'] },
      { id: 'm3l3', title: 'Hierarchies & Intelligent Lookup', sub: 'Roll-ups and attribute enrichment', status: 'ready', duration: '20 min', tags: ['Semantics'] },
      { id: 'm3l4', title: 'Data Access Controls', sub: 'Row-level security in Datasphere', status: 'ready', duration: '20 min', tags: ['Security'] },
      { id: 'm3l5', title: 'Task Chains', sub: 'Scheduling, dependency and failure handling', status: 'ready', duration: '15 min', tags: ['Operations'] },
      { id: 'm3l6', title: 'Analytic Models: Facts, Dimensions & Calculated Measures', sub: 'Restricted measures, exception aggregation, variables', status: 'ready', duration: '30 min', tags: ['Modelling', 'Analytics'] },
      { id: 'm3l7', title: 'Mixed Modeling with HANA Cloud & Business Content', sub: 'HDI containers, consumption of delivered content', status: 'ready', duration: '20 min', tags: ['HANA Cloud'] }
    ]
  },
  {
    id: 'm4',
    n: 4,
    title: 'SAP Business Data Cloud (BDC) & Databricks',
    blurb: 'The foundation layer, Delta tables, the medallion pattern, and SAP Databricks in practice.',
    color: '#C084FC',
    lessons: [
      { id: 'm4l1', title: 'BDC Architecture: Foundation Services & Data Products', sub: 'Insight apps, foundation layer, and what a data product actually is', status: 'ready', duration: '25 min', tags: ['BDC', 'Architecture'] },
      { id: 'm4l2', title: 'BDC Foundation Layer vs. Datasphere Object Store', sub: 'Positioning, and the "zero-copy" nuance', status: 'ready', duration: '20 min', tags: ['BDC', 'Gotcha'] },
      { id: 'm4l3', title: 'HANA Data Lake Files', sub: 'Object store + Spark compute', status: 'ready', duration: '20 min', tags: ['HANA Cloud'] },
      { id: 'm4l4', title: 'Medallion Architecture: Bronze → Silver → Gold', sub: 'Drag-and-drop pipeline lab', status: 'ready', duration: '25 min', tags: ['Databricks'] },
      { id: 'm4l5', title: 'SAP Databricks Notebooks', sub: 'SQL & PySpark simulator', status: 'ready', duration: '30 min', tags: ['Databricks', 'PySpark'] },
      { id: 'm4l6', title: 'Delta Sharing', sub: 'Share to Python/Pandas, Power BI, and the "zero-copy" caveats', status: 'ready', duration: '20 min', tags: ['Sharing', 'Gotcha'] },
      { id: 'm4l7', title: 'Seamless Planning & BDC Cockpit', sub: 'Concept-only', status: 'ready', duration: '10 min', tags: ['Concept-only'] }
    ]
  },
  {
    id: 'm5',
    n: 5,
    title: 'Administration, Automation & Consumption',
    blurb: 'Run it, automate it, and get the answers into the hands of business users.',
    color: '#FF6B6B',
    lessons: [
      { id: 'm5l1', title: 'User Administration, Roles & Catalog Search', sub: 'Who can see what, and how they find it', status: 'ready', duration: '20 min', tags: ['Admin'] },
      { id: 'm5l2', title: 'Content Transportation', sub: 'Content Network & CTMS', status: 'ready', duration: '20 min', tags: ['ALM'] },
      { id: 'm5l3', title: 'Datasphere CLI (dsp) & Python Automation', sub: 'Script what you would otherwise click', status: 'ready', duration: '25 min', tags: ['CLI', 'Automation'] },
      { id: 'm5l4', title: 'Consumption: SAC Live Connection & Power BI', sub: 'Live vs. import, and what each tool needs', status: 'ready', duration: '20 min', tags: ['Consumption'] }
    ]
  },
  {
    id: 'm6',
    n: 6,
    title: 'Real-World Troubleshooting & Project Scenarios',
    blurb: 'Production playbooks for the tickets that actually arrive, and end-to-end project blueprints for the engagements that actually sell.',
    color: '#FF9F43',
    lessons: [
      { id: 'm6l1', title: 'Playbook: Replication Flow Stuck or DATA_NOT_READY', sub: 'Realistic P2 ticket on an ODP/ODQ + RDB-buffer path + interactive triage simulator: engine → ODQMON (this path only) → SM50/runtime limits → ABAP-source CDC buffer', status: 'ready', duration: '30 min', tags: ['Troubleshooting', 'Playbook'] },
      { id: 'm6l2', title: 'Playbook: CDS View Has No Primary Key & Delta Failures', sub: 'Validation failure, Initial-Only vs Initial-and-Delta, ACDOCA key divergence, fix-matching quiz', status: 'ready', duration: '30 min', tags: ['Troubleshooting', 'CDS'] },
      { id: 'm6l3', title: 'Playbook: Modeling, DAC & Hierarchy Bugs', sub: 'Three fast-fire tickets: empty SAC story, revenue fan-out (live lab), broken hierarchy roll-ups', status: 'ready', duration: '35 min', tags: ['Troubleshooting', 'DAC'] },
      { id: 'm6l4', title: 'Capstone 1: S/4HANA Order-to-Cash in Datasphere', sub: 'Replication → Bronze/Silver/Gold → DAC → SAC live + Power BI ODBC, with stakeholder-defense Q&A', status: 'ready', duration: '40 min', tags: ['Capstone', 'Architecture'] },
      { id: 'm6l5', title: 'Capstone 2: BDC + SAP Databricks Demand Forecasting', sub: 'Data Products → Delta Sharing → PySpark forecast → governed write-back → SAC Seamless Planning', status: 'ready', duration: '40 min', tags: ['Capstone', 'Databricks'] },
      { id: 'm6l6', title: '10 Real-Time BDC Interview Scenarios + 7-Step Answer Framework', sub: 'Reusable 7-step rubric + 10 expandable scenario blueprints with hidden senior-level answers', status: 'ready', duration: '45 min', tags: ['Interview', 'Scenarios'] }
    ]
  }
]

/** Flat list, in sidebar order. */
export const ALL_LESSONS = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, module: m.title, color: m.color, moduleN: m.n })))

export const LESSON_IDS = ALL_LESSONS.map(l => l.id)

/** Lookup helper used by LessonLayout. */
export function findLessonMeta(id) {
  return ALL_LESSONS.find(l => l.id === id) || null
}

/** Curriculum used by LessonLayout for completion maths. */
export const Curriculum = ALL_LESSONS

/** Populated lessons registry — merged in by Lessons index. */
export const READY_LESSON_IDS = ALL_LESSONS.filter(l => l.status === 'ready').map(l => l.id)