/**
 * Module 1, Lesson 2 — BTP, Spaces, Repository & the Two Builders
 * Converted to the flow format (m2l1 template): same id `m1l2`, so the hash
 * URL, completedLessons.m1l2 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), lab in "Practice", cheat sheet + interview in Reference.
 * All labs are simulations, not real SAP Datasphere.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Callout, Section, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service hosted on [[BTP]]: it virtualises, replicates, models and governs data from many systems, including [[SAP S/4HANA]].' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where ClearSpring\'s orders, inventory and accounting live.' },
  { term: 'BTP', def: 'SAP Business Technology Platform — the cloud foundation that hosts [[SAP Datasphere]], Integration Suite, Build Work Zone and more. Think of it as the company campus.' },
  { term: 'Global Account', def: 'The BTP legal entity that owns the land: billing, subaccount ownership and entitlements. One invoice, many campuses.' },
  { term: 'Directory', def: 'A BTP business unit that groups several [[Subaccount]]s and manages inherited authorizations — dept-level access control over campuses.' },
  { term: 'Subaccount', def: 'One BTP campus with its own administrators, isolated network and billing. Your [[SAP Datasphere]] tenant, [[Cloud Connector]] and [[DP Agent]] live under it.' },
  { term: 'Space', def: 'An isolated container of catalog objects inside a Datasphere [[Subaccount]]. Objects cannot cross space boundaries — a view in space Sales cannot reference a table in space Finance without replicating or exposing it first.' },
  { term: 'Data Builder', def: 'The current Datasphere modelling surface for engineers: tables, remote tables, replication/transformation flows, graphical/SQL views, access controls, task chains. Build everything new here.' },
  { term: 'Business Builder', def: 'A legacy SAC-style business-layer surface in Datasphere. Deprecated — it persists for existing content only; new work goes to [[Data Builder]].' },
  { term: 'Repository', def: 'The catalog of what exists in the current space, with type filters, search, tags and lineage.' },
  { term: 'Catalog', def: 'The searchable, governed view across what has been shared between spaces (Module 5). Distinct from the per-space [[Repository]].' },
  { term: 'Data Access Control', def: 'Row-level filtering defined inside a view, on top of object-level authorization and space membership. A third, independent gate.' },
  { term: 'Role Collection', def: 'A named bundle of Datasphere permissions (e.g. Catalog Modeler, Editor, Viewer) assigned to users — it grants surface access, not space membership.' },
  { term: 'Cloud Connector', def: 'The on-premise tunnel for remote tables and on-premise Replication/Data Flows — not for SQL Server/Oracle remote tables.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — used for SQL Server / Oracle remote table connections; not the middleware for S/4 or on-premise flows.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by this offline sandbox. It is a simulation and differs from SAP HANA SQL.' }
]

const visuals = (
  <>
    <Section title="Why it exists — isolation is the product, not an annoyance">
      <CompareTable
        columns={['Level', 'What it isolates', 'Who manages it', 'Practical effect']}
        rows={[
          ['Global Account', 'Billing, subaccount ownership, BTP entitlements', 'BTP admin / IT finance', 'One invoice, many campuses.'],
          ['Directory', 'Grouping + inherited authorizations for subaccounts', 'BTP landscape admin', 'Dept-level access control over campuses.'],
          ['Subaccount', 'Everything: network, service plans, Datasphere tenant, users', 'Subaccount admin', 'Your Datasphere URL, your Cloud Connector, your DP Agent.'],
          ['Space', 'Catalog objects, connections, task chains, users-in-space', 'Datasphere admin', 'Objects are invisible across spaces. This is the #1 "where is my view?" cause.']
        ]}
        caption="Objects never cross spaces. A view in space `Sales` cannot reference a table in space `Finance` — you replicate or expose it first."
      />
    </Section>
    <Section title="Security roles — the four keys you actually turn">
      <CompareTable
        columns={['Key', 'Granted by', 'Gives you', 'Classic mistake']}
        rows={[
          ['Subaccount administrator / orchestrator roles (BTP)', 'BTP Cockpit', 'Create/extend subaccounts, assign service plans', 'Thinking BTP roles give you Datasphere object access — they do not.'],
          ['Datasphere role collection (e.g. Catalog Modeler, Editor, Viewer)', 'Datasphere → Security → Roles', 'Access to Data Builder / Business Builder surfaces', 'Granting a role collection but forgetting the user is not a member of the space.'],
          ['Space member', 'Space settings', 'Visibility of that space\'s objects', '"My view is missing" is almost always this.'],
          ['Data Access Control / team-based access', 'Inside a view', 'Row-level filtering on top of everything above', 'Assuming access control replaces object-level authorization — it does not.']
        ]}
      />
    </Section>
    <Section title="The containment hierarchy — memorise this shape">
      <Mermaid
        chart={`flowchart TD
GA[Global Account<br/>billing + entitlements] --> D1[Directory A<br/>Dept grouping]
GA --> D2[Directory B]
D1 --> SA1[Subaccount<br/>= your Datasphere tenant]
D2 --> SA2[Subaccount]
SA1 --> SP1[(Space: Platform<br/>governed shared semantics)]
SA1 --> SP2[(Space: Sales)]
SA1 --> SP3[(Space: Sandbox<br/>break things here)]
SP1 --> O1[Tables · Views · Flows<br/>Access controls · Task chains]
SP2 --> O2[Tables · Views]
SP3 --> O3[Experiments]
SP1 -.->|expose / share| SP2`}
        caption="Hard isolation at every level except the deliberate expose/share arrows. That is the whole governance model."
      />
    </Section>
    <Section title="Trial vs. Free Tier — what you actually get">
      <CompareTable
        columns={['', 'BTP Free Trial', 'Free tier (pay-as-you-go / CPEA)']}
        rows={[
          ['Duration', 'Time-boxed, extendable', 'Persistent while allowance applies'],
          ['Scope', 'Whole BTP service catalogue', 'Specific services only'],
          ['Cost model', 'Trial credit', 'Consumption billing beyond allowance'],
          ['Expiry behaviour', 'Subaccount deactivated; grace/recovery window', 'No expiry — usage just bills'],
          ['Best for', 'Learning, demos, POCs (like this course)', 'Small production workloads within limits']
        ]}
      />
      <Callout kind="note" title="Your expired trial">
        Because the trial expired, live-tenant practice is off the table — which is why every lab in this app runs
        against a local, realistic SAP data set instead. The <b>concepts, click paths and SQL are identical</b>; only the
        connection is simulated.
      </Callout>
    </Section>
    <Section title="Click path — creating a space and your first object">
      <ClickPath
        steps={[
          { app: 'BTP Cockpit', title: 'Subaccount → check service status', detail: 'Confirm Datasphere is enabled and note the subaccount org/region. If the trial lapsed, this is where you will see it.', path: 'BTP Cockpit › Subaccount › Services', mock: <DsShell active="Welcome"><p className="text-slate-400">Service: <span className="text-good">SAP Datasphere</span> · Status: enabled · Plan: trial</p></DsShell> },
          { app: 'Datasphere', title: 'Administration → Spaces → New Space', detail: 'Give it a clear purpose name (Platform / Sales / Sandbox). Spaces are cheap; create them per domain, not per person.', path: 'Administration › Spaces', mock: <DsShell active="Administration"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">+ New Space</span> · Name · Description · Assign members</p></DsShell> },
          { app: 'Space', title: 'Add members with a role collection', detail: 'A space with no members is invisible to everyone including you. Assign Catalog Modeler / Editor as needed.', path: 'Space › Members › Assign role collection' },
          { app: 'Data Builder', title: 'New → Table, then Expose for Consumption', detail: 'Build inside the space. Expose when it is ready for a consumer. Never expose before semantics and access control are settled.', path: 'Data Builder › New › Table' }
        ]}
      />
    </Section>
    <Callout kind="deprecation">
      <b>Business Builder is deprecated.</b> If a customer asks "should we use Business Builder for the new semantic
      layer?" the answer is no — use Data Builder, model with Dimensions/Facts and semantic types, and expose for
      consumption. Existing Business Builder content keeps running; plan migration when the content next changes.
    </Callout>
    <Callout kind="gotcha">
      <b>Free Trial vs. Free Tier are different things and people mix them up constantly.</b>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b>BTP Free Trial account</b> — time-limited (the classic 90-day / extendable trial), full BTP service catalogue, credit-based. <b>This is the one that expires</b> — which is exactly your situation, and why this app exists.</li>
        <li><b>Free tier services</b> — specific services offered with a persistent (non-expiring) limited allowance inside a pay-as-you-go or CPEA account. Not "a free tenant forever".</li>
        <li>Practical consequence: when a trial expires the subaccount is <b>deactivated, not deleted immediately</b> — data can often be recovered by converting or re-activating within the grace window. Check the BTP Cockpit status before assuming it is gone.</li>
      </ul>
    </Callout>
    <Callout kind="tip" title="Sandbox discipline">
      Create a dedicated sandbox space and never model production content in it. It is the cheapest insurance you can
      buy, and interviewers love hearing that you do it.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m1l2-lab"
    goal="Spaces are isolation boundaries — so a query can only ever see one 'space' of data. Run the client (MANDT) split below: MANDT 300 is your production space, 800 is a satellite. Notice that a raw SELECT * leaks the satellite row; a correct model filters it."
    starterSql={`-- MANDT 300 = production space, 800 = satellite space.
-- Q1: what does an unfiltered read leak?
SELECT * FROM MARA;

-- Q2: what should a governed model do?
SELECT MATNR, MATKL, MTART
FROM MARA
WHERE MANDT = '300'
 AND LVORM <> 'X'; -- exclude flagged-for-deletion materials`}
    hint="Run Q1 first and count rows (11). Then run Q2 (9 rows, satellite + deletion-flagged excluded). The difference is exactly what a Data Access Control would enforce automatically."
    check={(sql, res) => {
      if (!res) return { ok: false, message: 'Run a query first.' }
      const filtered = /mandt\s*=\s*'?300/i.test(sql)
      const noDelete = /lvorm\s*(?:<>|!=|IS\s+NULL|NOT\s*=)/i.test(sql)
      if (filtered && noDelete && res.rows.length === 9) return { ok: true, message: 'Correct: MANDT 300 and LVORM excluded — 9 governed rows instead of 11 raw. That filter is what a space boundary + access control enforce for you.' }
      if (!filtered) return { ok: false, message: 'You are still reading the raw catalog. Add WHERE MANDT = \'300\'.' }
      return { ok: false, message: 'Close — also exclude deletion-flagged rows (LVORM <> \'X\').' }
    }}
    tables={['MARA', 'KNA1']}
  />
)

const cheat = (
  <>
    <Section title="Setup checklist for a new Datasphere subaccount">
      <Code lang="bash" title="Checklist — do these in order">
        {`# 1. BTP Cockpit: confirm subaccount + Datasphere service plan enabled
# 2. Note: org, space ID, region, and the Datasphere launchpad URL
# 3. Create users / assign identity provider (IAS is the default)
# 4. Create Spaces: Platform (shared), <Domain> per business area, Sandbox
# 5. Assign role collections per space member
# 6. On-prem middleware: Cloud Connector for remote tables, Replication/Data Flows
# (DP Agent is for SQL Server / Oracle remote tables, not S/4)
# 7. Create connections (Database / File upload / API) inside the right space
# 8. Build in Data Builder. Do NOT start new Business Builder content.`}
      </Code>
    </Section>
    <Section title="Naming conventions that survive an audit">
      <CompareTable
        columns={['Object', 'Convention', 'Why']}
        rows={[
          ['Space', '<domain>_<purpose>', 'platform_shared, sales_dev, fin_prod'],
          ['Replicated table', '<src>_<table>', 's4_vbak, s4_mara'],
          ['View', '<subject>_<grain>', 'sales_order_item, material_master'],
          ['Exposed model', 'business name + description filled in', 'Catalog search (Module 5) depends on it']
        ]}
      />
    </Section>
    <Section title="Role collection quick reference">
      <Code lang="sql" title="Mental model — three independent gates">
        {`-- Access to a view requires ALL THREE:
-- 1. subaccount/service enabled (BTP)
-- 2. role collection + space membership (Datasphere Security)
-- 3. Data Access Control row filter (inside the view)
-- Remove any one and the user sees nothing. This is why
-- "I gave them the role but they see no data" happens.`}
      </Code>
    </Section>
    <Callout kind="tip">
      <b>One-liner for interviews:</b> "Global account owns billing, directory groups campuses, subaccount is the Datasphere
      tenant, and spaces are hard object-isolation boundaries inside it. Authorization and visibility are separate gates,
      and access control is a third gate on top."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is a Space in SAP Datasphere and why does it matter?',
    a: [
      '<b>Plain English:</b> a Space is a locked room inside your Datasphere tenant. Objects inside one room are invisible from another room unless you deliberately share them.',
      '<b>SAP specifics:</b> spaces hold catalog objects (tables, views, flows), connections, task chains and space members with role collections. They are the unit of isolation for both development and governance.',
      '<b>Why it matters:</b> it lets one tenant serve multiple domains safely, and it is the first thing to check when a user reports "my view is missing".'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Difference between Data Builder and Business Builder?',
    a: [
      '<b>Data Builder</b> is the current modelling surface for engineers: tables, remote tables, replication/transformation flows, views, access controls, task chains.',
      '<b>Business Builder</b> is a legacy SAC-style business-layer surface and is <b>deprecated</b>. It persists for existing content only.',
      '<b>Answer posture:</b> "I would build everything new in Data Builder and treat Business Builder as read/maintain-only until the existing content is migrated."'
    ],
    followup: 'If asked about migration: move content when it next changes materially, not as a bulk exercise.'
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A user has the right Datasphere role collection but still cannot see a view. Walk me through the diagnosis.',
    a: [
      '<b>Step 1 — space membership:</b> role collection alone is not enough; they must be a member of the space that owns the object.',
      '<b>Step 2 — object-level authorization:</b> check the specific catalog/permission on the object, not just the collection.',
      '<b>Step 3 — Data Access Control:</b> the object may be visible but return zero rows because a row filter excludes their attributes.',
      '<b>Step 4 — exposure:</b> if they are consuming via SAC/Power BI, the model must be exposed for consumption.',
      '<b>Close:</b> "I check isolation boundaries before I check permissions — most of these tickets are a missing space membership, not a broken role."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Your BTP free trial expires mid-project. What happens to the data and how do you recover?',
    a: [
      '<b>Situation:</b> trial subaccount deactivated at expiry.',
      '<b>Reality:</b> the subaccount is deactivated, not instantly purged — there is a grace/recovery window, and converting to a paid account or re-activating can restore access.',
      '<b>Action:</b> check BTP Cockpit service status immediately, export anything critical (definitions, task chain configs), and snapshot SQL views as text since those are cheap to recreate.',
      '<b>Result / lesson:</b> never keep the only copy of a model on a trial tenant — export view definitions and keep them in version control from day one.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How would you design the space and role model for a multi-domain Datasphere landscape?',
    a: [
      '<b>Principle:</b> isolate by domain, share by exposure — not by granting broad space access.',
      '<b>Pattern:</b> a `platform` space holds governed, reusable semantics (conformed dimensions, standard access controls). Domain spaces (Sales, Finance) build on it and expose only curated models.',
      '<b>Roles:</b> space members get the minimum role collection; engineers get modeler rights in their own space only; a small admin group holds cross-space rights.',
      '<b>Governance:</b> task chains and access controls are promoted through content transport (Module 5), not by hand-copying between spaces.',
      '<b>Why senior:</b> it shows you treat isolation as an architectural decision with a maintenance cost, not a default.'
    ]
  }
]

export default {
  format: 'flow',
  id: 'm1l2',
  level: 'Module 1 · Foundations & Setup',
  title: 'BTP, Spaces, Repository & the Two Builders',
  subtitle: 'The containment hierarchy you must know cold — global account, directory, subaccount, space — plus Data Builder vs. the deprecated Business Builder.',
  duration: '30 min',
  prerequisites: ['m1l1'],
  objectives: [
    'Recite the containment hierarchy: global account → directory → subaccount → space',
    'Diagnose "my view is missing" by checking the three independent gates in order',
    'Build in Data Builder and treat Business Builder as read/maintain-only',
    'Tell BTP Free Trial apart from free tier services, and what expiry actually does'
  ],
  problem: {
    title: 'The new analyst\'s view has vanished — and nobody broke anything',
    situation: 'ClearSpring Water just gave a new analyst access to [[SAP Datasphere]]. The admin assigned the right [[Role Collection]] and the analyst opens the tool — but the order view the team built is nowhere to be found. Meanwhile the consultant hired last month is "testing freely" in the same space as production, and someone asks whether to start the new semantic layer in [[Business Builder]] because "the old content is there".',
    predict: 'What is the most likely reason the analyst cannot see the view?',
    choices: [
      { id: 'role', label: 'The role collection is broken', hint: 'Hold that thought. The role was assigned correctly — isolation boundaries come before permissions.' },
      { id: 'space', label: 'The analyst is not a member of the space that owns the view', hint: 'Hold that thought. Spaces are hard isolation boundaries — assemble the hierarchy and see where the view lives.' },
      { id: 'deleted', label: 'Someone deleted the view', hint: 'Hold that thought. Check the containment map before assuming data loss.' }
    ],
    hint: 'Objects are invisible across spaces. "My view is missing" is almost always a space-membership question, not a bug.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: where does each ClearSpring object belong?',
    instruction: 'Tap one answer per decision. Wrong answers explain why.',
    decisions: [
      {
        id: 'builder', question: 'The team will model ClearSpring\'s new sales semantics. Which builder?',
        options: [
          { id: 'db', label: 'Data Builder', correct: true, why: 'Data Builder is the current modelling surface: tables, remote tables, flows, views, access controls, task chains.' },
          { id: 'bb', label: 'Business Builder — the content is already there', hint: 'Business Builder is deprecated. Existing content keeps running, but new builds go to Data Builder.' },
          { id: 'either', label: 'Either — they are the same job', hint: 'They are not the same job: Data Builder is physical/technical modelling; Business Builder is a legacy SAC-style surface.' }
        ],
        reveal: 'Right — build everything new in [[Data Builder]]; treat [[Business Builder]] as read/maintain-only until content next changes.'
      },
      {
        id: 'sandbox', question: 'The consultant wants to experiment with breaking a task chain. Where?',
        options: [
          { id: 'prod', label: 'The production space — carefully', hint: 'A dedicated sandbox space is the cheapest insurance; never model experiments next to production.' },
          { id: 'sandbox', label: 'A dedicated Sandbox space', correct: true, why: 'One tenant can serve a shared platform space plus per-domain spaces plus a sandbox where things can break safely.' },
          { id: 'sub', label: 'A second subaccount — spaces are not enough', hint: 'Spaces are deliberate hard isolation boundaries inside one subaccount; a sandbox space is enough for experiments.' }
        ],
        reveal: 'Right — isolation is the product: per-domain spaces and a sandbox, shared only by deliberate expose/share.'
      },
      {
        id: 'cross', question: 'The Finance view must use a table that lives in the Sales space. What is true?',
        options: [
          { id: 'direct', label: 'Views can reference tables across spaces directly', hint: 'Objects never cross spaces — a view in Finance cannot reference a table in Sales directly.' },
          { id: 'expose', label: 'Sales must replicate or expose the table first', correct: true, why: 'You replicate or expose it first; the Catalog then makes shared objects discoverable.' },
          { id: 'role', label: 'Just grant the analyst a broader role collection', hint: 'Roles authorize surfaces and objects inside spaces — they do not dissolve the space boundary itself.' }
        ],
        reveal: 'Right — hard isolation at every level except the deliberate expose/share arrows.'
      }
    ],
    success: 'Campus map learned: global account owns billing, directory groups campuses, subaccount is the tenant, spaces are locked rooms — and Data Builder is the only place to build.'
  },
  explanation: {
    analogy: {
      title: 'a company campus, not a single building',
      text: 'Think of [[BTP]] as a company campus. The [[Global Account]] is the legal entity that owns the land. A [[Directory]] is a business unit that manages several campuses. A [[Subaccount]] is one campus with its own administrators, isolated network and billing. [[Space]]s are the rooms inside one campus: each room has its own lock, and nobody walks into another room\'s files without a key.',
      breaksDown: 'Most Datasphere confusion — "why can\'t I see my colleague\'s table?", "why is my view missing?", "why did my connection disappear?" — is a space or authorization question, not a bug. Learn the campus map and half of Module 5 solves itself.'
    },
    why: 'A single Datasphere subaccount can hold many spaces, and spaces are deliberately hard isolation boundaries. That is what lets one tenant serve a shared "platform" space (governed, reusable semantics) plus per-domain spaces (Sales, Finance) plus a sandbox space where a consultant can break things without touching production. Isolation is the product, not an annoyance.',
    how: 'Datasphere ships two modelling surfaces and they are not the same job. [[Data Builder]] is the physical/technical workspace — tables, remote tables, replication and transformation flows, graphical/SQL views, access controls, task chains; this is where engineers live. [[Business Builder]] is a legacy SAC-style business-layer surface and is deprecated — it still appears for existing business-layer content, but SAP\'s direction is Data Builder plus exposed semantic models; build nothing new there. The [[Repository]] is just the catalog of what exists in the current space, with type filters, search, tags and lineage; the [[Catalog]] (Module 5) is the searchable, governed view across what has been shared. Access to a view requires all three independent gates: the subaccount/service enabled (BTP), a [[Role Collection]] plus space membership (Datasphere Security), and a [[Data Access Control]] row filter inside the view — remove any one and the user sees nothing.',
    sapTerms: [
      'Containment: [[Global Account]] → [[Directory]] → [[Subaccount]] → [[Space]] — objects never cross spaces.',
      'Three independent gates: service enabled, role collection + space membership, [[Data Access Control]].',
      '[[Data Builder]] for all new work; [[Business Builder]] is deprecated — read/maintain-only.',
      '[[Repository]] is per-space; the [[Catalog]] is the governed cross-space view (Module 5).',
      'Middleware: [[Cloud Connector]] for S/4 and on-premise flows; [[DP Agent]] for SQL Server / Oracle remote tables.'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] in your browser — a simulation that differs from SAP HANA SQL. MANDT stands in for a space boundary; it teaches the isolation intuition, not real tenant mechanics.'
  },
  visuals,
  practice: {
    title: 'Work ticket: "the raw export leaked the satellite\'s rows"',
    complaint: 'ClearSpring\'s ops team exported the material master for a report and the file contains rows belonging to a satellite site (MANDT 800) plus materials flagged for deletion. The data owner asks: "how should a governed model have filtered this?"',
    data: 'MARA and KNA1 are seeded sample tables where MANDT 300 is the production space and MANDT 800 a satellite; LVORM = \'X\' marks deletion-flagged materials. This sandbox is a simulation, not real SAP Datasphere.',
    task: 'Q1: run the unfiltered SELECT * and count the rows it leaks. Q2: write the governed query — filter MANDT = \'300\' and exclude LVORM = \'X\' — and compare.',
    hint: 'Run Q1 first and count rows (11). Then run Q2 (9 rows, satellite + deletion-flagged excluded). The difference is exactly what a Data Access Control would enforce automatically.',
    answer: 'The governed query returns 9 rows instead of 11 raw: MANDT 300 and LVORM excluded. That filter is what a space boundary plus a Data Access Control enforce for you. The sandbox checks for the MANDT filter, the LVORM exclusion and the row count.',
    impact: 'An unfiltered read leaks other domains\' data and junk rows into every downstream report. Space membership stops cross-space visibility; access control stops row-level leaks — both gates, not one.',
    lab
  },
  failureScenario: {
    title: '"I gave them the role, but they see no data"',
    setup: 'ClearSpring\'s admin assigns the Catalog Modeler role collection to a new analyst and closes the ticket. The analyst still cannot see the Sales order view.',
    breakAction: 'The admin checked the [[Role Collection]] but never checked space membership — the analyst is not a member of the space that owns the view. (Or the view returns zero rows because a [[Data Access Control]] filter excludes their attributes.)',
    consequence: 'A second round-trip, a frustrated analyst, and a "broken permissions" escalation that wastes the platform team\'s time. The role was never the problem.',
    fix: 'Check the three independent gates in order: service/subaccount enabled, role collection + space membership, Data Access Control row filter — then exposure for consumption if they consume via SAC/Power BI. Isolation boundaries before permissions: most of these tickets are a missing space membership, not a broken role.'
  },
  assessment: {
    scenario: 'ClearSpring\'s Finance analyst can open [[Data Builder]] but sees none of the Sales views a colleague described, and a new consultant asks whether to start the semantic layer in [[Business Builder]] "since the old content lives there".',
    questions: [
      {
        id: 'q1', q: 'Why can\'t the Finance analyst see the Sales views?',
        options: [
          { id: 'a', label: 'Objects never cross spaces — she is not a member of the space that owns them, and Sales has not exposed or replicated them' },
          { id: 'b', label: 'Her role collection is broken and must be re-assigned' },
          { id: 'c', label: 'The views were deleted when the trial expired' }
        ],
        correct: 'a',
        why: 'Spaces are hard isolation boundaries. Role collections grant surface access; visibility of another space\'s objects requires membership or deliberate expose/share.'
      },
      {
        id: 'q2', q: 'What should the consultant be told about Business Builder?',
        options: [
          { id: 'a', label: 'Use it — existing content proves it is still the recommended surface' },
          { id: 'b', label: 'Build nothing new there: it is deprecated; use Data Builder with Dimensions/Facts and expose for consumption, migrating existing content when it next changes materially' },
          { id: 'c', label: 'Business Builder and Data Builder are the same product renamed' }
        ],
        correct: 'b',
        why: 'Existing Business Builder content keeps running, but the direction is Data Builder + exposed semantic models. Migration is per-content when it next changes, not a bulk exercise.'
      }
    ],
    modelAnswer: 'Isolate by domain, share by exposure. The Finance analyst needs membership in the Sales space (or an exposed/replicated copy), not a bigger role. New modelling goes in [[Data Builder]]; [[Business Builder]] is deprecated and read/maintain-only. Check the three gates — service, role + space membership, [[Data Access Control]] — before escalating permissions tickets.',
    rubric: [
      'I can recite global account → directory → subaccount → space and what each isolates.',
      'I can diagnose "my view is missing" by checking isolation before permissions.',
      'I know all new builds go in Data Builder and why Business Builder is maintain-only.',
      'I can distinguish BTP Free Trial from free tier services and what expiry does to a subaccount.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'BTP containment hierarchy, space isolation, role-collection gates, Business Builder deprecation and trial vs free tier behaviour — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}