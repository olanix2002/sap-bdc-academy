/**
 * Module 2, Lesson 4 — Source Connections Deep Dive
 * S/4HANA, HANA Cloud, SQL Server, AWS S3, Generic OData, CPI Open API, SAC as a source
 */
import SqlSandbox from '../../components/SqlSandbox.jsx'
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="seven different doors, seven different keys">
      <p>
        Datasphere can pull from seven common source types, and each one is a different door with a different key and a
        different lock. Treating them as "just a database connection" is where projects stall — because the auth method,
        the protocol, and whether you even need an agent all differ:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b className="text-brand">S/4HANA</b> — the ABAP door. Key = a communication user + the Cloud Connector tunnel. Protocol = OData/RFC over the tunnel.</li>
        <li><b className="text-accent">HANA Cloud</b> — the cloud-to-cloud door. No tunnel; you connect directly, often with HDI.</li>
        <li><b className="text-good">SQL Server</b> — the non-SAP database door. Key = SQL auth or a service principal; a SQL Server <b>remote table</b> uses the <b>DP Agent</b> (SDI), while an on-premise Replication Flow or Data Flow uses Cloud Connector.</li>
        <li><b>AWS S3</b> — the object-storage door. Key = an S3 access key/role; no agent, it is cloud storage.</li>
        <li><b>Generic OData</b> — the "any REST service" door. Key = basic/oauth + a service URL.</li>
        <li><b>CPI Open API</b> — the integration-suite door. Key = an OAuth client from CPI.</li>
        <li><b>SAC as a source</b> — the cloud-service door. Both sides are SAP cloud; connect directly.</li>
      </ul>
      <Callout kind="gotcha" title="The two mistakes that cause most connection tickets">
        <b>1.</b> Using the wrong middleware for the object — SQL Server/Oracle <b>remote tables</b> need the <b>DP Agent</b> (SDI), while on-premise <b>Replication Flows and Data Flows</b> use Cloud Connector. <b>2.</b> Adding a tunnel for something that is already in the cloud — HANA Cloud, S3 and SAC need no agent at all. Ask "which object am I building, and where does the source live?" before you provision anything.
      </Callout>
    </Analogy>

    <Section n={1} title="Why the source type dictates everything downstream">
      <p>
        The source type decides three things you cannot change later without re-architecting: <b>which agent</b> carries
        the traffic, <b>which auth</b> the connection needs, and <b>which delta mechanisms</b> are even possible (a source
        with no CDC cannot be made to emit deltas — Lesson 2.3).
      </p>
    </Section>

    <Section n={2} title="How it works under the hood — the connection matrix">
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
  </>
)

const visuals = (
  <>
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
FROM   VBAK h
JOIN   VBAP i ON i.VBELN = h.VBELN
JOIN   KNA1 k ON k.KUNNR = h.KUNNR
WHERE  h.MANDT = '300'
ORDER  BY h.VBELN, i.POSNR;

-- Isolate the customer master (its own connection / delta schedule):
SELECT KUNNR, NAME1, LAND1, SPERR
FROM   KNA1
WHERE  MANDT = '300';`}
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
{`# S/4HANA        -> Cloud Connector + communication user (OData/RFC)
# HANA Cloud     -> DIRECT (no agent) + DB user / HDI service key
# SQL Server     -> DP Agent (SDI) + SQL/service-principal auth
# Oracle         -> DP Agent (SDI) + DB auth
# AWS S3         -> DIRECT storage connection + access key / IAM role
# Generic OData  -> HTTPS REST + basic/OAuth (Cloud Connector if on-prem)
# CPI Open API   -> HTTPS REST + OAuth client from CPI
# SAC            -> DIRECT cloud connection + SAC service user

# Golden rule (by object):
#   SQL Server remote table            -> DP Agent (SDI)
#   on-prem Replication Flow/Data Flow -> Cloud Connector
#   already in the cloud               -> no agent`}</Code>
    </Section>

    <Section title="Connection test failure — diagnosis order">
      <Code lang="bash" title="Test fails? Check in this order">
{`# 1. NETWORK      is the tunnel/agent up? outbound 443 to BTP?
# 2. MIDDLEWARE   does the Location ID / agent mapping match?
#                 (wrong agent for the source type is a classic)
# 3. AUTH         communication user (not dialog) for S/4;
#                 correct OAuth scope for OData/CPI; SQL vs Windows auth
# 4. SOURCE       is the service/table actually enabled and reachable?

# Only after 1-3 do you suspect credentials.
# Reinstalling the agent is almost never step 1.`}</Code>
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
  id: 'm2l4',
  title: 'Source Connections Deep Dive',
  subtitle: 'Seven source types, seven doors — S/4HANA, HANA Cloud, SQL Server, AWS S3, Generic OData, CPI Open API and SAC, with the agent/auth/delta matrix behind each.',
  duration: '30 min',
  tags: ['Connectivity', 'Sources', 'Auth'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}