/**
 * Module 1, Lesson 2 — BTP, Spaces, Repository & the Two Builders
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="a company campus, not a single building">
      <p>
        Think of <Term def="SAP Business Technology Platform — the cloud foundation that hosts Datasphere, Integration Suite, Build Work Zone and more.">BTP</Term> as a
        company campus. The <b>global account</b> is the legal entity that owns the land. A <b>directory</b> is a
        business unit that manages several campuses. A <b>subaccount</b> is one campus with its own administrators,
        isolated network and billing. <Term def="A space is an isolated container of catalog objects inside a Datasphere subaccount — objects cannot cross space boundaries.">Spaces</Term> are
        the rooms inside one campus: each room has its own lock, and nobody walks into another room's files without a
        key.
      </p>
      <p className="mt-2">
        Most Datasphere confusion — "why can't I see my colleague's table?", "why is my view missing?", "why did my
        connection disappear?" — is a <b>space or authorization</b> question, not a bug. Learn the campus map and half of
        Module 5 solves itself.
      </p>
    </Analogy>

    <Section n={1} title="Why it exists — isolation is the product, not an annoyance">
      <p>
        A single Datasphere subaccount can hold many spaces, and spaces are deliberately <b>hard isolation boundaries</b>.
        That is what lets one tenant serve a shared "platform" space (governed, reusable semantics) plus per-domain spaces
        (Sales, Finance) plus a sandbox space where a consultant can break things without touching production.
      </p>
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

    <Section n={2} title="How it works under the hood — the two builders">
      <p>
        Datasphere ships two modelling surfaces and they are <b>not</b> the same job:
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-white">Data Builder</b> — the physical/technical workspace. Tables, remote tables, replication
          flows, transformation flows, graphical/SQL views, access controls, task chains. This is where engineers live.
        </li>
        <li>
          <b className="text-accent">Business Builder</b> — a legacy SAC-style business-layer surface. <b>Deprecated.</b>{' '}
          It still appears for existing business-layer content, but SAP's direction is Data Builder + exposed semantic
          models. Build nothing new here.
        </li>
      </ul>
      <p>
        The <b>Repository</b> is just the catalog of what exists in the current space, with type filters, search, tags and
        lineage. The <b>Catalog</b> (Module 5) is the searchable, governed view across what has been shared.
      </p>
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
    </Section>

    <Section n={3} title="Security roles — the four keys you actually turn">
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
  </>
)

const visuals = (
  <>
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
FROM   MARA
WHERE  MANDT = '300'
  AND  LVORM <> 'X';   -- exclude flagged-for-deletion materials`}
    hint="Run Q1 first and count rows (11). Then run Q2 (10 rows, satellite + deletion-flagged excluded). The difference is exactly what a Data Access Control would enforce automatically."
    check={(sql, res) => {
      if (!res) return { ok: false, message: 'Run a query first.' }
      const filtered = /mandt\s*=\s*'?300/i.test(sql)
      if (filtered && res.rows.length === 10) return { ok: true, message: 'Correct: MANDT 300 and LVORM excluded — 10 governed rows instead of 11 raw. That filter is what a space boundary + access control enforce for you.' }
      if (!filtered) return { ok: false, message: 'You are still reading the raw catalog. Add WHERE MANDT = \'300\'.' }
      return { ok: false, message: 'Close — also exclude deletion-flagged rows (LVORM = \'X\').' }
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
#    (DP Agent is for SQL Server / Oracle remote tables, not S/4)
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
--   1. subaccount/service enabled          (BTP)
--   2. role collection + space membership  (Datasphere Security)
--   3. Data Access Control row filter      (inside the view)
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
      '<b>Pattern:</b> a `platform` space holds governed, reusable semantics (conformed dimensions, standard access controls). Domain spaces (Sales, Finance, Supply) build on it and expose only curated models.',
      '<b>Roles:</b> space members get the minimum role collection; engineers get modeler rights in their own space only; a small admin group holds cross-space rights.',
      '<b>Governance:</b> task chains and access controls are promoted through content transport (Module 5), not by hand-copying between spaces.',
      '<b>Why senior:</b> it shows you treat isolation as an architectural decision with a maintenance cost, not a default.'
    ]
  }
]

export default {
  id: 'm1l2',
  title: 'BTP, Spaces, Repository & the Two Builders',
  subtitle: 'The containment hierarchy you must know cold — global account, directory, subaccount, space — plus Data Builder vs. the deprecated Business Builder.',
  duration: '30 min',
  tags: ['BTP', 'Setup', 'Governance'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}