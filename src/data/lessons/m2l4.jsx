/**
 * Module 2, Lesson 4 — Source Connections Deep Dive
 * S/4HANA, HANA Cloud, SQL Server, AWS S3, Generic OData, CPI Open API, SAC as a source
 * Converted to the flow format (m2l1 template): same id `m2l4`, so the hash
 * URL, completedLessons.m2l4 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the SQL sandbox in "Practice", cheat sheet + interview
 * in Reference. All labs are simulations, not real SAP Datasphere.
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Callout, Section, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system — ClearSpring\'s operational core. Reached through [[Cloud Connector]] with a [[Communication User]].' },
  { term: 'Cloud Connector', def: 'The outbound TLS tunnel for ABAP/HTTP/RFC traffic. On-premise [[Replication Flow]]s and [[Data Flow]]s use it; SQL Server remote tables do NOT.' },
  { term: 'SQL Server', def: 'Microsoft\'s relational database — ClearSpring\'s on-prem orders mirror. Its remote tables go through the [[DP Agent]]\'s [[SDI]] adapter; on-premise flows use [[Cloud Connector]].' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent — runs [[SDI]] adapters for non-SAP remote tables ([[SQL Server]], Oracle). On-premise Replication Flows and Data Flows use [[Cloud Connector]], not DP Agent.' },
  { term: 'SDI', def: 'Smart Data Integration — the adapter engine family behind the [[DP Agent]] that reads non-SAP databases and streams them into Datasphere.' },
  { term: 'Communication User', def: 'A dedicated, least-privilege S/4 identity for integrations — not a person\'s dialog user. It keeps working when employees change roles, and its authorizations govern exactly which tables the connection can read. (Unverified against current SAP docs.)' },
  { term: 'HANA Cloud', def: 'SAP\'s cloud database. In the same BTP region it needs no agent — connect direct, often with [[HDI]].' },
  { term: 'HDI', def: 'HANA Deployment Infrastructure — in-database modelling containers for HANA Cloud. (Unverified against current SAP docs.)' },
  { term: 'AWS S3', def: 'Amazon object storage — a cloud source needing no agent: a bucket + access key/IAM role, treated as files with schema-on-read.' },
  { term: 'Generic OData', def: 'The "any REST service" door: HTTPS + basic/OAuth and a service URL. [[Cloud Connector]] only if the service is on-premise. A 401 is an auth problem, not a network problem.' },
  { term: 'CPI', def: 'SAP Integration Suite\'s Cloud Platform Integration — its Open API door uses an OAuth client from CPI.' },
  { term: 'SAC', def: 'SAP Analytics Cloud — a cloud model can itself be a legitimate source; both sides are SAP cloud, so connect direct.' },
  { term: 'Location ID', def: 'The identifier of a registered [[Cloud Connector]] that Datasphere connections reference — a mismatch fails the test even with a green tunnel.' },
  { term: 'Remote Table', def: 'A Datasphere table pointing at a remote source, configured virtual / snapshot / replication. The object type decides the middleware: SQL Server remote table → [[DP Agent]].' },
  { term: 'Replication Flow', def: 'The Datasphere object that keeps a target in sync with deltas ([[CDC]]). On-premise Replication Flows use [[Cloud Connector]].' },
  { term: 'Data Flow', def: 'The Datasphere object for transformation-oriented ETL. On-premise Data Flows use [[Cloud Connector]].' },
  { term: 'CDC', def: 'Change Data Capture — log-based where supported; trigger-based for ABAP CDS views. A source with no CDC cannot be made to emit deltas (Lesson 2.3).' },
  { term: 'RDB', def: 'Relational-database delta capture for SQL Server / Oracle via the [[DP Agent]]. DHRDBMON monitors the RDB buffer on the ABAP source, not non-SAP sources.' },
  { term: 'DHRDBMON', def: 'Monitor on the ABAP source system for the [[RDB]] delta buffer — NOT a non-SAP source monitor. (Unverified against current SAP docs.)' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where all these connections, remote tables and flows live.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by the Practice sandbox. It is a simulation and differs from SAP HANA SQL.' }
]

const visuals = (
  <>
    <Section title="Why the source type dictates everything downstream">
      <p className="mb-3 text-sm text-slate-300">
        The source type decides three things you cannot change later without re-architecting: <b>which agent</b> carries
        the traffic, <b>which auth</b> the connection needs, and <b>which delta mechanisms</b> are even possible (a source
        with no CDC cannot be made to emit deltas — Lesson 2.3).
      </p>
    </Section>
    <Section title="The connection matrix">
      <CompareTable
        columns={['Source', 'Protocol', 'Auth', 'Middleware', 'Delta possible?']}
        rows={[
          ['S/4HANA', 'OData / RFC over tunnel', 'Communication user (Basic/Bearer)', 'Cloud Connector', 'Source-supported CDC (log-based or trigger-based for CDS views)'],
          ['HANA Cloud', 'JDBC / HDI (direct)', 'DB user / service key', 'None — direct', 'Yes — HANA CDC'],
          ['SQL Server', 'JDBC (SDI adapter)', 'SQL auth / service principal', 'DP Agent', 'Relational capture (RDB)'],
          ['AWS S3', 'S3 API (direct)', 'Access key / IAM role', 'None — direct', 'N/A — file/bulk loads'],
          ['Generic OData', 'HTTPS REST', 'Basic / OAuth', 'Cloud Connector if on-prem', 'Depends on service'],
          ['CPI Open API', 'HTTPS REST (OAuth)', 'OAuth client from CPI', 'None / via CPI', 'Depends on service'],
          ['SAC as source', 'SAP cloud API', 'SAC service user / OAuth', 'None — direct', 'Depends on model']
        ]}
        caption="Middleware column is the one people get wrong most: only the on-prem, protocol-specific sources need an agent. Everything already in the cloud connects direct."
      />
    </Section>
    <Callout kind="note" title="When to use each — the short version">
      <b>S/4HANA</b> for the operational core with CDC. <b>HANA Cloud</b> for cloud analytics and in-database (HDI)
      modelling. <b>SQL Server / Oracle</b> via DP Agent for legacy/non-SAP databases. <b>AWS S3</b> for bulk file and
      data-lake ingestion. <b>Generic OData / CPI Open API</b> when a service already exposes REST. <b>SAC</b> when a
      cloud model is itself a legitimate source. Match the door to what the source actually offers.
    </Callout>
    <Section title="Which door, which agent — decision flow">
      <Mermaid
        chart={`flowchart TD
START([Source system]) --> Q1{On-premise<br/>or cloud?}
Q1 -->|Cloud| Q2{Which cloud source?}
Q2 -->|HANA Cloud| DC1[Direct connection<br/>+ HDI optional]
Q2 -->|AWS S3 / blob| DC2[Direct storage connection]
Q2 -->|SAC| DC3[Direct cloud connection]
Q1 -->|On-prem| Q3{SAP or non-SAP?}
Q3 -->|SAP - S/4, ECC| CC[Cloud Connector<br/>ABAP/RFC/OData]
Q3 -->|Non-SAP - SQL Server, Oracle| DPA[DP Agent<br/>SDI adapter]
Q3 -->|Exposes REST| OD[Generic OData / CPI Open API]
style CC fill:#E8F1FF,stroke:#4FA8FF
style DPA fill:#FFF6DE,stroke:#F0AB00
style DC1 fill:#EAFBF3,stroke:#3DD68C`}
        caption="Left branch (on-prem) needs an agent chosen by SAP-vs-non-SAP. Right branch (cloud) needs none. This single question resolves most connectivity design."
      />
    </Section>
    <Section title="Connection anatomy — what actually gets validated">
      <Mermaid
        chart={`flowchart LR
C[Datasphere connection] --> A[Auth<br/>user / key / OAuth]
C --> N[Network<br/>tunnel or direct route]
C --> M[Middleware<br/>Cloud Connector / DP Agent / none]
A --> V{Test connection}
N --> V
M --> V
V -->|pass| OK[Ready for remote tables & flows]
V -->|fail| F[Check order:<br/>network -> auth -> middleware mapping]`}
        caption="A failed test is almost always network or middleware-mapping first, credentials last. Diagnose in that order."
      />
    </Section>
    <Section title="Click path — creating an S/4HANA connection (the most common case)">
      <ClickPath
        steps={[
          { app: 'Administration', title: 'Connections → New → S/4HANA', detail: 'Pick the source type first — it determines the required auth fields and whether an agent is needed. Do not pick "Database" for S/4.', path: 'Datasphere › Connections › New', mock: <DsShell active="Administration"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">+ New Connection</span> → S/4HANA</p></DsShell> },
          { app: 'Connection', title: 'Select subaccount + Location ID (Cloud Connector)', detail: 'For on-prem S/4 you reference the registered Cloud Connector Location ID (Lesson 1.3). A mismatch here fails the test even with a green tunnel.', path: 'Connection › Subaccount › Location ID' },
          { app: 'Connection', title: 'Enter the communication user credentials', detail: 'S/4 needs a dedicated communication user with the right authorizations — not your personal user. This is a common "works for me, fails for the tenant" trap.', path: 'Connection › User & Authentication' },
          { app: 'Connection', title: 'Test connection, then build remote tables', detail: 'Run the test. On success, create remote tables (virtual/snapshot/replication) against it. On failure, re-check network → Location ID → credentials, in that order.', path: 'Connection › Test → Remote Tables' }
        ]}
      />
    </Section>
    <Callout kind="tip" title="Validation gotchas, by source">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>S/4:</b> use a communication user, not a dialog user; confirm the Location ID matches; check RFC/OData is enabled.</li>
        <li><b>SQL Server:</b> confirm the DP Agent (not Cloud Connector) is used; SQL auth vs. Windows auth matters; verify the port.</li>
        <li><b>HANA Cloud:</b> no tunnel — if you added Cloud Connector here, remove it; HDI vs. plain DB user changes the fields.</li>
        <li><b>S3:</b> it is a bucket + credentials, not a table — think "files", and plan for schema-on-read.</li>
        <li><b>OData / CPI:</b> the service must already exist and be reachable; a 401 is usually an OAuth scope problem, not a network problem.</li>
      </ul>
    </Callout>
    <Callout kind="gotcha" title="The two mistakes that cause most connection tickets">
      <b>1.</b> Using the wrong middleware for the object — SQL Server/Oracle <b>remote tables</b> need the <b>DP Agent</b> (SDI), while on-premise <b>Replication Flows and Data Flows</b> use Cloud Connector. <b>2.</b> Adding a tunnel for something that is already in the cloud — HANA Cloud, S3 and SAC need no agent at all. Ask "which object am I building, and where does the source live?" before you provision anything.
    </Callout>
  </>
)

const lab = (
  <SqlSandbox
    labId="m2l4-lab"
    goal="You are the connection owner. VBAK/VBAP/KNA1 model an S/4 sales landscape. Write one query that joins across the 'sources' you would replicate (header + item + customer) and one that isolates the customer master — the kind of separation you enforce when each source has its own connection and delta schedule."
    starterSql={`-- Join across the three 'sources' you would each replicate separately:
SELECT h.VBELN,
 h.KUNNR,
 k.NAME1,
 i.MATNR,
 i.NETWR
FROM VBAK h
JOIN VBAP i ON i.VBELN = h.VBELN
JOIN KNA1 k ON k.KUNNR = h.KUNNR
WHERE h.MANDT = '300'
ORDER BY h.VBELN, i.POSNR;

-- Isolate the customer master (its own connection / delta schedule):
SELECT KUNNR, NAME1, LAND1, SPERR
FROM KNA1
WHERE MANDT = '300';`}
    hint="The join query is what a Data Flow / view does AFTER replication (Lesson 2.2). The isolated customer-master query is what you would put behind its own connection. Notice the join only works because all three were brought into the same space."
    check={(sql, res) => {
      if (!res || !res.rows.length) return { ok: false, message: 'Run a query first.' }
      const joined = /join/i.test(sql)
      const kna1 = /kna1/i.test(sql)
      if (joined && kna1) return { ok: true, message: `${res.rows.length} rows across header + item + customer. That cross-source join is only possible once all three are replicated into the same space — which is the whole point of per-source connections.` }
      return { ok: false, message: 'Join VBAK + VBAP + KNA1 so you see a cross-source result.' }
    }}
    tables={['VBAK', 'VBAP', 'KNA1', 'MARA']}
  />
)

const cheat = (
  <>
    <Section title="Source → agent → auth quick reference">
      <Code lang="bash" title="Pick the door correctly">
        {`# S/4HANA -> Cloud Connector + communication user (OData/RFC)
# HANA Cloud -> DIRECT (no agent) + DB user / HDI service key
# SQL Server -> DP Agent (SDI) + SQL/service-principal auth
# Oracle -> DP Agent (SDI) + DB auth
# AWS S3 -> DIRECT storage connection + access key / IAM role
# Generic OData -> HTTPS REST + basic/OAuth (Cloud Connector if on-prem)
# CPI Open API -> HTTPS REST + OAuth client from CPI
# SAC -> DIRECT cloud connection + SAC service user

# Golden rule (by object):
# SQL Server remote table -> DP Agent (SDI)
# on-prem Replication Flow/Data Flow -> Cloud Connector
# already in the cloud -> no agent`}
      </Code>
    </Section>
    <Section title="Connection test failure — diagnosis order">
      <Code lang="bash" title="Test fails? Check in this order">
        {`# 1. NETWORK is the tunnel/agent up? outbound 443 to BTP?
# 2. MIDDLEWARE does the Location ID / agent mapping match?
# (wrong agent for the source type is a classic)
# 3. AUTH communication user (not dialog) for S/4;
# correct OAuth scope for OData/CPI; SQL vs Windows auth
# 4. SOURCE is the service/table actually enabled and reachable?

# Only after 1-3 do you suspect credentials.
# Reinstalling the agent is almost never step 1.`}
      </Code>
    </Section>
    <Callout kind="tip" title="One-liner">
      "The object and source decide the middleware: SQL Server remote tables use DP Agent (SDI), on-premise Replication
      Flows and Data Flows use Cloud Connector, and anything already in the cloud connects direct. When a test fails I
      check network, then middleware mapping, then auth — in that order."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'Which middleware does each source type need in Datasphere?',
    a: [
      '<b>SQL Server / Oracle remote tables:</b> DP Agent — it hosts the SDI adapters.',
      '<b>On-premise Replication Flows and Data Flows:</b> Cloud Connector — the ABAP/HTTP/RFC tunnel.',
      '<b>Already-cloud (HANA Cloud, S3, SAC):</b> none — direct connection.',
      '<b>Land the rule:</b> "SQL Server remote table → DP Agent; on-premise Replication/Data flows → Cloud Connector; cloud → no agent."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why does S/4HANA need a communication user rather than your own login?',
    a: [
      '<b>Plain English:</b> a connection needs a stable, least-privilege identity that does not depend on a person.',
      '<b>Specifics:</b> a communication user is dedicated to the integration, has only the authorizations the connection needs, and keeps working when an employee changes role or leaves. Using a dialog user creates "works for me, fails in the tenant" problems and a security audit finding.',
      '<b>Senior note:</b> it is also the identity whose authorizations govern exactly which tables the connection can read.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A SQL Server connection through Cloud Connector fails. What is wrong?',
    a: [
      '<b>The diagnosis:</b> Cloud Connector carries ABAP/HTTP/RFC — it does not run SDI adapters for SQL Server.',
      '<b>The fix:</b> use the DP Agent for SQL Server; it hosts the SDI adapter that reads the database.',
      '<b>Why this scores:</b> it shows you know the two agents are siblings for different protocols, not interchangeable — and that "the tunnel is green" does not mean "the right agent is installed".'
    ],
    followup: 'If they say "but Cloud Connector is already there" — the answer is that both agents can coexist; you add the DP Agent for the non-SAP source.'
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Design connections for a landscape: on-prem S/4HANA, an on-prem Oracle DB, HANA Cloud in the same region, and sales data lakes on AWS S3. Which agent for each, and why?',
    a: [
      '<b>S/4HANA:</b> Cloud Connector + communication user; source-supported CDC (log-based or trigger-based for ABAP CDS views), ODQ only on an ODQ extractor path.',
      '<b>Oracle remote table:</b> DP Agent (SDI) + relational delta capture (RDB); DHRDBMON monitors the RDB buffer on the ABAP source, not Oracle directly. On-premise Replication/Data flows use Cloud Connector.',
      '<b>HANA Cloud (same region):</b> direct connection, no agent; HDI where in-database modelling is wanted.',
      '<b>AWS S3:</b> direct storage connection + IAM role; treat as files with schema-on-read.',
      '<b>Why senior:</b> it demonstrates you choose the cheapest correct door per source rather than deploying one agent everywhere — and that you know cloud sources need no tunnel.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'A Generic OData connection returns 401 while the same URL works in a browser. How do you diagnose?',
    a: [
      '<b>Reframe:</b> a 401 is an authentication/authorization problem, not a network problem — the request reached the service.',
      '<b>Check:</b> the auth type configured (basic vs OAuth), the OAuth client/scope, and whether the token is being obtained at all. A browser may be using an interactive session the connection cannot replicate.',
      '<b>Confirm:</b> the service exists and the user/scope has read authorization on the entity set.',
      '<b>Contrast to state:</b> "A connection refused or timeout would be network/middleware; a 401 means the door is open but the key is wrong. I would not touch the tunnel for a 401."'
    ],
    followup: 'Expect "how is this different from a 403?" — 401 = not authenticated (who are you); 403 = authenticated but not authorized (you may not do this).'
  }
]

export default {
  format: 'flow',
  id: 'm2l4',
  level: 'Module 2 · Data Integration & Connectivity',
  title: 'Source Connections Deep Dive',
  subtitle: 'Seven source types, seven doors — S/4HANA, HANA Cloud, SQL Server, AWS S3, Generic OData, CPI Open API and SAC, with the agent/auth/delta matrix behind each.',
  duration: '30 min',
  prerequisites: ['m1l3'],
  objectives: [
    'Pick the right door per source: agent, auth and delta possibility',
    'Apply the golden rule: SQL Server remote table → DP Agent; on-premise flows → Cloud Connector; cloud → no agent',
    'Diagnose a failed connection test in order: network → middleware mapping → auth → source',
    'Explain why S/4 needs a communication user, not a dialog user'
  ],
  problem: {
    title: 'ClearSpring\'s seven doors — and the ticket that came from the wrong key',
    situation: 'ClearSpring Water\'s landscape: [[SAP S/4HANA]] on-prem, a SQL Server orders mirror, [[HANA Cloud]] in the same region, sales data lakes on [[AWS S3]], a REST service behind Generic OData, and a [[SAC]] model someone wants to reuse. [[SAP Datasphere]] can pull from all of them — but each is a different door with a different key and lock. Last week someone pointed a SQL Server [[Remote Table]] at the [[Cloud Connector]] tunnel, saw it fail, and filed "the connector is broken".',
    predict: 'What is actually wrong with the SQL Server connection?',
    choices: [
      { id: 'agent', label: 'Wrong middleware: SQL Server remote tables need the DP Agent, not Cloud Connector', hint: 'Hold that thought. The two agents are siblings for different protocols — "the tunnel is green" does not mean "the right agent is installed".' },
      { id: 'auth', label: 'The SQL auth is wrong', hint: 'Hold that thought. Possible, but check the middleware rule first — a wrong agent fails no matter how good the credentials are.' },
      { id: 'tunnel', label: 'The tunnel needs reinstalling', hint: 'Hold that thought. Reinstalling the agent is almost never step 1 — and Cloud Connector does not run SDI adapters at all.' }
    ],
    hint: 'Ask "which object am I building, and where does the source live?" before you provision anything.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which door for which ClearSpring source?',
    instruction: 'Tap one answer per source. Wrong answers explain why.',
    decisions: [
      {
        id: 's4', question: 'On-premise S/4HANA, with CDC-fresh sales orders. Which connection?',
        options: [
          { id: 'cc', label: 'Cloud Connector + communication user', correct: true, why: 'S/4 is the ABAP door: OData/RFC over the tunnel, with a dedicated least-privilege communication user.' },
          { id: 'dpa', label: 'DP Agent + SQL-style auth', hint: 'DP Agent hosts SDI adapters for non-SAP databases — S/4 is not one.' },
          { id: 'direct', label: 'Direct — S/4 is reachable from the cloud', hint: 'On-prem S/4 needs the outbound tunnel; nothing about it is cloud-hosted.' }
        ],
        reveal: 'Right — the [[Communication User]] keeps working when people change roles, and its authorizations govern exactly which tables the connection can read.'
      },
      {
        id: 'sql', question: 'An on-premise SQL Server orders mirror, as a remote table. Which connection?',
        options: [
          { id: 'cc', label: 'Cloud Connector', hint: 'Cloud Connector carries ABAP/HTTP/RFC — it does not run SDI adapters for SQL Server. This is the classic mix-up.' },
          { id: 'dpa', label: 'DP Agent (SDI adapter)', correct: true, why: 'SQL Server remote tables use the DP Agent; on-premise Replication Flows and Data Flows use Cloud Connector.' },
          { id: 'none', label: 'None — it is a database, connect direct', hint: 'It is on-premise behind a firewall: direct means through the firewall, which needs the right agent.' }
        ],
        reveal: 'Right — golden rule by object: SQL Server remote table → [[DP Agent]]; on-prem flow → [[Cloud Connector]].'
      },
      {
        id: 'hanacl', question: 'HANA Cloud in the same BTP region. Which connection?',
        options: [
          { id: 'cc', label: 'Cloud Connector tunnel', hint: 'No tunnel needed — HANA Cloud is already in the cloud. If you added Cloud Connector here, remove it.' },
          { id: 'direct', label: 'Direct connection (HDI optional)', correct: true, why: 'Cloud-to-cloud connects direct; HDI where in-database modelling is wanted.' },
          { id: 'dpa', label: 'DP Agent', hint: 'The agent exists to cross the firewall — there is no firewall between two cloud services in the same region.' }
        ],
        reveal: 'Right — everything already in the cloud connects direct. The cheapest connectivity is the one you did not build.'
      }
    ],
    success: 'Three doors, three keys: ABAP through the tunnel with a communication user, non-SAP through the DP Agent, cloud direct — and a 401 is a key problem, not a door problem.'
  },
  explanation: {
    analogy: {
      title: 'seven different doors, seven different keys',
      text: '[[SAP Datasphere]] can pull from seven common source types, and each one is a different door with a different key and a different lock. Treating them as "just a database connection" is where projects stall — because the auth method, the protocol, and whether you even need an agent all differ. <b>S/4HANA</b> is the ABAP door: a [[Communication User]] + the [[Cloud Connector]] tunnel. <b>HANA Cloud</b> is the cloud-to-cloud door: no tunnel, direct, often with [[HDI]]. <b>SQL Server</b> is the non-SAP database door: SQL auth or a service principal, with a remote table on the [[DP Agent]] (SDI) while on-premise flows use Cloud Connector. <b>AWS S3</b> is the object-storage door: bucket + key, no agent. <b>Generic OData</b> is the "any REST service" door: basic/OAuth + a service URL. <b>CPI Open API</b> is the integration-suite door: an OAuth client from [[CPI]]. <b>SAC</b> is the cloud-service door: both sides SAP cloud, connect direct.',
      breaksDown: 'The two mistakes that cause most connection tickets: 1) using the wrong middleware for the object — SQL Server/Oracle remote tables need the DP Agent, while on-premise Replication Flows and Data Flows use Cloud Connector; 2) adding a tunnel for something already in the cloud — HANA Cloud, S3 and SAC need no agent at all.'
    },
    why: 'The source type decides three things you cannot change later without re-architecting: which agent carries the traffic, which auth the connection needs, and which delta mechanisms are even possible — a source with no [[CDC]] cannot be made to emit deltas (Lesson 2.3).',
    how: 'Work the matrix per source. [[SAP S/4HANA]]: OData/RFC over the [[Cloud Connector]] tunnel with a [[Communication User]] (not a dialog user — dedicated, least-privilege, survives staff changes; its authorizations govern which tables the connection can read). [[HANA Cloud]]: direct, DB user or service key, [[HDI]] optional. [[SQL Server]]: JDBC through the [[DP Agent]]\'s [[SDI]] adapter with SQL/service-principal auth; relational [[RDB]] capture for deltas. [[AWS S3]]: direct storage connection + access key/IAM role — files, schema-on-read. Generic OData: HTTPS + basic/OAuth; Cloud Connector only if on-prem. [[CPI]] Open API: OAuth client from CPI. [[SAC]]: direct cloud connection. When a test fails, diagnose in order: network → middleware mapping ([[Location ID]] / agent choice) → auth → source readiness. Reinstalling the agent is almost never step 1.',
    sapTerms: [
      'Golden rule by object: SQL Server remote table → [[DP Agent]]; on-prem [[Replication Flow]]/[[Data Flow]] → [[Cloud Connector]]; already in the cloud → no agent.',
      'S/4 auth = [[Communication User]], never a personal dialog user.',
      'A 401 is auth (the key is wrong); a refused/timeout is network or middleware — do not touch the tunnel for a 401.',
      'Delta possibility follows the source: S/4 → source-supported [[CDC]]; SQL Server/Oracle → [[RDB]]; S3 → file/bulk loads only.'
    ],
    alasqlNote: 'The Practice sandbox runs [[AlaSQL]] in your browser — a simulation that differs from SAP HANA SQL. It teaches per-source separation, not real connection mechanics.'
  },
  visuals,
  practice: {
    title: 'Work ticket: one landscape, three connections — and a join that only works after replication',
    complaint: 'ClearSpring\'s analyst wants one report joining sales orders, order items and customer master. The team has three "sources" (S/4 header+item, customer master) that would each get their own connection and delta schedule — nobody is sure how they end up joinable, and the SQL Server mirror keeps failing over the wrong agent.',
    data: 'VBAK (order headers), VBAP (order items), KNA1 (customers) and MARA (materials) as seeded tables standing in for replicated S/4 sources. This sandbox is a simulation, not real SAP Datasphere.',
    task: 'Write one query joining across the three "sources" you would replicate separately (header + item + customer), and one that isolates the customer master — the separation you enforce when each source has its own connection and delta schedule.',
    hint: 'The join query is what a Data Flow / view does AFTER replication (Lesson 2.2). The isolated customer-master query is what you would put behind its own connection. Notice the join only works because all three were brought into the same space.',
    answer: 'The joined query returns rows across header + item + customer — only possible once all three are replicated into the same space, which is the whole point of per-source connections. The isolated query models the customer master behind its own connection.',
    impact: 'Without per-source connections you cannot tell which source a row came from, whose delta schedule refreshed it, or whose outage broke the report. The join is the payoff; the separation is the discipline that makes it trustworthy.',
    lab
  },
  failureScenario: {
    title: 'The right tunnel, the wrong door — and a dialog user that expires',
    setup: 'ClearSpring\'s team points a SQL Server [[Remote Table]] at the existing [[Cloud Connector]] tunnel ("it is already there"), and separately configures the S/4 connection with a developer\'s personal dialog user because it works on his laptop.',
    breakAction: 'The SQL Server connection fails — Cloud Connector does not run [[SDI]] adapters — and is blamed on a "broken connector". The S/4 connection works until the developer changes role or leaves the project.',
    consequence: 'A reinstalls-what-is-healthy night, a wrongly-filed "connector is broken" ticket, and a landmine: when the dialog user expires, the tenant connection dies with a "works for me" mystery and a security-audit finding. (Auth behaviour Unverified against current SAP docs.)',
    fix: 'Add the [[DP Agent]] for the SQL Server remote table — both agents coexist under one subaccount. Use a dedicated [[Communication User]] for S/4 with least-privilege authorizations. Diagnose test failures in order: network → middleware mapping → auth → source; reinstalling the agent is almost never step 1.'
  },
  assessment: {
    scenario: 'ClearSpring adds a Generic OData service to the landscape. In the browser the URL works; from [[SAP Datasphere]] the connection test returns 401. The team lead suggests checking the tunnel and reinstalling middleware.',
    questions: [
      {
        id: 'q1', q: 'What does a 401 actually tell you?',
        options: [
          { id: 'a', label: 'The network path is broken — check the tunnel' },
          { id: 'b', label: 'The request reached the service but authentication failed — the door is open, the key is wrong' },
          { id: 'c', label: 'The service does not exist' }
        ],
        correct: 'b',
        why: 'A refused or timeout would be network/middleware. A 401 means the service answered: check auth type, OAuth client/scope, and whether a token is obtained at all.'
      },
      {
        id: 'q2', q: 'The browser works but the connection does not. What is the most likely difference?',
        options: [
          { id: 'a', label: 'The browser uses an interactive session the connection cannot replicate; the connection needs the right basic/OAuth credentials and scopes' },
          { id: 'b', label: 'Browsers bypass firewalls, so the tunnel is irrelevant' },
          { id: 'c', label: 'The service blocks SAP IPs permanently' }
        ],
        correct: 'a',
        why: 'Interactive browser sessions do not transfer to a service connection — configure the same auth the service expects (basic/OAuth + scope), then confirm read authorization on the entity set. (Service-specific behaviour Unverified.)'
      }
    ],
    modelAnswer: 'Reframe the 401 as auth, not network. Check configured auth type (basic vs OAuth), the OAuth client/scope, and token acquisition; confirm the service exists and the identity has read authorization on the entity set. Do not touch the tunnel for a 401 — and remember a browser session is not a service credential.',
    rubric: [
      'I can name the agent, auth and delta story for each of the seven doors.',
      'I apply the golden rule by object, not by "which agent is already there".',
      'I diagnose test failures network → middleware → auth → source.',
      'I know a dialog user is never the right S/4 connection identity.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Source/connection matrix (S/4HANA, HANA Cloud, SQL Server, S3, OData, CPI, SAC), communication-user practice, and middleware golden rule — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}