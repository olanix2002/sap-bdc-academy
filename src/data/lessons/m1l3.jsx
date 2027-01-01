/**
 * Module 1, Lesson 3 — Cloud Connector & DP Agent for On-Premise Sources
 * Converted to the flow format (m2l1 template): same id `m1l3`, so the hash
 * URL, completedLessons.m1l3 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the ChoiceMatrix lab in "Practice", cheat sheet +
 * interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import ChoiceMatrix from '../../components/ChoiceMatrix.jsx'
import { Callout, Section, Mermaid, ClickPath, DsShell, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Cloud Connector', def: 'SAP\'s outbound TLS tunnel for ABAP / HTTP / RFC traffic — the SAP-specific switchboard. It maps an internal host:port to a virtual host:port the cloud can dial. On-premise Replication Flows and Data Flows use it.' },
  { term: 'DP Agent', def: 'SAP Data Provisioning Agent (Datasphere Agent): the SDI-based adapter runner for non-SAP remote table connections — SQL Server, Oracle and other JDBC/ODBC sources. On-premise Replication Flows and Data Flows use [[Cloud Connector]], not DP Agent.' },
  { term: 'SDI', def: 'Smart Data Integration — the adapter engine family behind the [[DP Agent]] that reads non-SAP databases in parallel and streams them into Datasphere. The same engine family is behind HANA\'s smart data integration.' },
  { term: 'Location ID', def: 'A short identifier generated when the [[Cloud Connector]] is registered to a BTP subaccount. Every Datasphere connection references it — a mismatch means the connection will not resolve even with a healthy tunnel.' },
  { term: 'Virtual Resource', def: 'The [[Cloud Connector]] mapping of protocol + internal host/port to a virtual host/port. Datasphere connection objects reference that virtual resource.' },
  { term: 'BTP', def: 'SAP Business Technology Platform — the cloud foundation hosting [[SAP Datasphere]]. Both agents register to a BTP subaccount.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service. It reaches on-premise systems only through the outbound tunnels — there is no inbound arrow anywhere in the architecture.' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system (ABAP). ClearSpring\'s orders live here; Datasphere reaches it through [[Cloud Connector]].' },
  { term: 'Replication Flow', def: 'The Datasphere object that copies data and keeps it in sync with [[CDC]] deltas — the successor for CDC/delta workloads. On-premise Replication Flows use [[Cloud Connector]] (S/4) or [[DP Agent]] (non-SAP capture).' },
  { term: 'Data Flow', def: 'The Datasphere object that transforms data: joins, filters, cleanses and reshapes across sources. Not the CDC successor; still supported for transformation-heavy and non-SAP jobs.' },
  { term: 'CDC', def: 'Change Data Capture: detects inserts, updates and deletes at the source. On the ABAP source it is log-based where supported, or trigger-based for ABAP CDS views. (Unverified against current SAP docs.)' },
  { term: 'DHCDCMON', def: 'A monitor transaction on the ABAP source system for [[CDC]] capture — check capture state and, for log-based CDC, source log retention. (Unverified against current SAP docs.)' },
  { term: 'DHRDBMON', def: 'A monitor transaction on the ABAP source system for the RDB delta buffer — it monitors the buffer, not non-SAP source databases. (Unverified against current SAP docs.)' },
  { term: 'ODQMON', def: 'Operational Delta Queue monitor on S/4HANA for ODQ-based extractor paths only — NOT the default first check for a [[Replication Flow]].' },
  { term: 'LTRC', def: 'An S/4 runtime / delta trace: use it to confirm which extraction method and delta mode are actually being used, versus which one you configured. (Unverified against current SAP docs.)' },
  { term: 'HANA Cloud', def: 'SAP\'s cloud database service. In the same BTP region it needs no agent — cloud-to-cloud connects directly.' },
  { term: 'AlaSQL', def: 'The pure-JavaScript database used by other lessons\' sandboxes. This lesson\'s Practice lab is a scenario matrix — also a simulation, not a real tenant.' }
]

const visuals = (
  <>
    <Section title="Why it exists — the firewall is the real problem">
      <CompareTable
        columns={['Approach', 'What it does', 'Why SAP does not do it']}
        rows={[
          ['Open inbound ports on the firewall', 'Cloud dials into the data centre', 'Never acceptable — it punches a hole in the perimeter and exposes internal hosts to the internet.'],
          ['Push data out with a batch job / FTP / agent-written files', 'On-prem writes files to cloud storage', 'Works for bulk loads, but no virtual access, no CDC, no real-time query pushdown.'],
          ['Outbound-initiated tunnel (what SAP does)', 'The on-prem agent opens a TLS connection OUT to BTP; the cloud then routes calls back down that already-open channel', 'No inbound rule needed, traffic is encrypted and authenticated, and the agent can be DMZ-placed. This is Cloud Connector and DP Agent.']
        ]}
        caption="Both agents are outbound-only. If your firewall blocks outbound 443 to BTP, nothing will work — that is the first thing to check."
      />
    </Section>
    <Section title="The firewall boundary — how the tunnel actually works">
      <Mermaid
        chart={`flowchart LR
subgraph CLOUD["SAP BTP (cloud)"]
DS[Datasphere<br/>connections & flows]
CC[Cloud Connector<br/>registered via Location ID]
DPA[DP Agent<br/>SDI adapters]
end
subgraph ONPREM["On-premise network (behind firewall)"]
FW{{"Firewall<br/>OUTBOUND 443 only"}}
S4[("S/4HANA<br/>ABAP / RFC / OData")]
MSSQL[("SQL Server")]
ORA[("Oracle")]
end
DS -->|"route by virtual resource"| CC
DS -->|"route by SDI adapter"| DPA
CC -. "TLS tunnel opened FROM inside" .-> FW
DPA -. "TLS tunnel opened FROM inside" .-> FW
FW --> S4
FW --> MSSQL
FW --> ORA
style CC fill:#E8F1FF,stroke:#4FA8FF
style DPA fill:#FFF6DE,stroke:#F0AB00`}
        caption="Both agents initiate OUTBOUND. The dashed lines are the tunnels — there is no inbound arrow anywhere in this diagram, by design."
      />
    </Section>
    <Section title="Which agent for which source — the decision, visually">
      <Mermaid
        chart={`flowchart TD
Q{What is the source system?}
Q -->|S/4HANA / ABAP / ECC| A1[Cloud Connector<br/>ABAP connection]
Q -->|ERP via RFC / OData / SOAP| A1
Q -->|HANA Cloud| A2[Direct — no tunnel needed<br/>it is already cloud]
Q -->|SQL Server / Oracle / other JDBC| A3[DP Agent<br/>SDI adapter]
Q -->|AWS S3 / Azure Blob / file share| A4[Direct cloud storage connection<br/>or DP Agent for on-prem shares]
A1 --> M[Datasphere remote table / flow]
A3 --> M
A2 --> M
A4 --> M`}
        caption="Note the shortcut: HANA Cloud needs no agent at all. Reaching for a tunnel where none is needed is a common over-engineering mistake."
      />
    </Section>
    <Section title="Click path — registering the connector and matching the Location ID">
      <ClickPath
        steps={[
          { app: 'BTP Cockpit', title: 'Subaccount → Service Marketplace → enable SAP Cloud Connector', detail: 'The connector service must be assigned to the subaccount before registration will succeed. Do this before installing anything.', path: 'BTP Cockpit › Subaccount › Services', mock: <DsShell active="Welcome"><p className="text-slate-400">Service: <span className="text-good">SAP Cloud Connector</span> · Status: enabled</p></DsShell> },
          { app: 'Cloud Connector UI', title: 'Register to the subaccount — copy the Location ID', detail: 'On first login (default localhost:8443) you enter the BTP connectivity user credentials. The connector then displays its Location ID — copy it exactly. This is the identifier every Datasphere connection will reference.', path: 'Cloud Connector › Register', mock: <DsShell active="Welcome"><p className="mono text-[11px]">Location ID: <span className="text-brand">btp-tunnel-7f3a21</span> · Status: Connected</p></DsShell> },
          { app: 'Cloud Connector UI', title: 'Map Virtual Resources (internal → virtual host:port)', detail: 'Resource → Map Internal System. Protocol (Abap/HTTPS/OData), internal host + port, principal type, then assign a virtual host and port. Without this mapping the tunnel exists but has nowhere to send traffic.', path: 'Cloud Connector › Resources › Map Internal System' },
          { app: 'Datasphere', title: 'Create the connection and select that Location ID', detail: 'Data Builder / Administration → Connections → New. Choose the connection type (S/4HANA, OData, SQL Server…), then pick the subaccount + Location ID registered above. A mismatch here is the #1 "green tunnel, failing connection" cause.', path: 'Datasphere › Connections › New', mock: <DsShell active="Administration"><p>Connection type: <span className="text-brand">S/4HANA</span> · Location ID: <span className="mono text-accent">btp-tunnel-7f3a21</span></p></DsShell> },
          { app: 'DP Agent', title: 'For SQL Server / Oracle: deploy the DP Agent instead', detail: 'Deploy the Datasphere Agent (Docker/K8s), register it to the same subaccount, then create a database connection pointing at it and select the SDI adapter. Cloud Connector is not used for this path.', path: 'DP Agent › Register › Database connection' }
        ]}
      />
    </Section>
    <Callout kind="note" title="Monitoring T-codes you will actually use (from your notes)">
      <ul className="mt-2 space-y-1.5">
        <li><b className="mono text-brand">DHCDCMON</b> — CDC monitor on the ABAP source system (log-based where supported, trigger-based CDC for ABAP CDS views). Check capture state and, for log-based CDC, source log retention.</li>
        <li><b className="mono text-brand">DHRDBMON</b> — RDB delta buffer monitor on the ABAP source system; it monitors the buffer, not non-SAP source databases.</li>
        <li><b className="mono text-brand">ODQMON</b> — Operational Delta Queue monitor on S/4HANA for ODQ-based extractor paths only; <b>not</b> the default first check for a [[Replication Flow]].</li>
        <li><b className="mono text-brand">LTRC</b> — runtime / delta trace. Use it to confirm which extraction method and delta mode are actually being used, versus which one you configured.</li>
      </ul>
      <p className="mt-2 text-slate-400">Rule of thumb: <b>start with the Replication Flow run/monitor</b>, then check ABAP-source capture (DHCDCMON / DHRDBMON); use ODQMON only on an ODQ-based extractor path. (Unverified against current SAP docs.)</p>
    </Callout>
    <Callout kind="gotcha" title="The three failure shapes, and which agent each one belongs to">
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b>Tunnel red / agent unreachable</b> — outbound 443 blocked, agent service down, or the registration expired. Both agents fail this way. Fix the network/agent first.</li>
        <li><b>Tunnel green, connection still fails</b> — the virtual resource mapping is wrong (internal host/port typo), or the <b>Location ID</b> in the Datasphere connection does not match the registered connector. This is a configuration error, not a network error.</li>
        <li><b>S/4 connects but deltas stop</b> — connectivity is fine; the problem is CDC/log retention. That is DHCDCMON territory, not Cloud Connector.</li>
      </ul>
      Diagnosing in that order saves hours.
    </Callout>
    <Callout kind="tip" title="Diagnosis order when a connection fails">
      <b>1.</b> Is the agent service running and the tunnel green? (network) → <b>2.</b> Does the Location ID in the
      Datasphere connection match the registered connector? (config) → <b>3.</b> Is the virtual resource mapping's
      internal host/port correct? (mapping) → <b>4.</b> Only then look at credentials/permissions on the source. →{' '}
      <b>5.</b> If S/4 connects but deltas stop, check the Replication Flow run first, then{' '}
      <span className="mono">DHCDCMON</span> on the ABAP source; use <span className="mono">ODQMON</span> only for an
      ODQ-based extractor path.
    </Callout>
  </>
)

const middlewareScenarios = [
  {
    id: 's1',
    requirement: 'Replicate sales orders from on-premise S/4HANA into Datasphere, keeping them current with CDC deltas.',
    tags: ['S/4HANA', 'CDC', 'On-prem'],
    options: [
      { id: 'cc', label: 'Cloud Connector + Replication Flow (CDC)', why: 'S/4HANA is an ABAP system, so the ABAP/RFC path through Cloud Connector is correct, and Replication Flow is the CDC/delta-capable object. Check the flow run first; use DHCDCMON on the ABAP source for capture, and ODQMON only on an ODQ-based extractor path.' },
      { id: 'dpa', label: 'DP Agent + Data Flow', why: 'Wrong agent (DP Agent is for non-SAP SDI/JDBC sources) and the wrong flow (Data Flow is transformation-oriented, not the CDC successor).' },
      { id: 'virt', label: 'Virtual remote table only', why: 'Valid for low-volume live lookups, but it does not give you a replicated, CDC-fresh local table for heavy analytics.' },
      { id: 'ftp', label: 'Nightly CSV export to S3', why: 'Works for bulk but gives no CDC, no virtual access, and stale data between exports.' }
    ],
    correct: 'cc',
    bestPractice: 'Check the Replication Flow run first, then DHCDCMON on the ABAP source for CDC capture; ODQMON only for an ODQ-based extractor path.'
  },
  {
    id: 's2',
    requirement: 'Connect an on-premise SQL Server database (customer orders mirror) that has no SAP component at all.',
    tags: ['SQL Server', 'Non-SAP', 'SDI'],
    options: [
      { id: 'cc', label: 'Cloud Connector', why: 'Cloud Connector carries ABAP/HTTP/RFC protocols — it does not run SDI adapters for SQL Server. This is the classic mix-up.' },
      { id: 'dpa', label: 'DP Agent (SDI adapter) + database connection', why: 'DP Agent hosts the SDI adapters that read non-SAP databases like SQL Server and Oracle in parallel and stream them into Datasphere.' },
      { id: 'odata', label: 'Generic OData connection', why: 'Only works if someone has already built an OData service over SQL Server — an extra build, not a connectivity choice.' },
      { id: 'hdi', label: 'HDI connectivity', why: 'HDI connectivity is for HANA Cloud container scenarios, not for reaching an arbitrary on-prem SQL Server.' }
    ],
    correct: 'dpa',
    bestPractice: 'If a customer says "we already have Cloud Connector", check whether the source is actually non-SAP before reusing it.'
  },
  {
    id: 's3',
    requirement: 'A replicated S/4 table stopped receiving new records yesterday. The tunnel is green and the connection tests fine.',
    tags: ['CDC', 'Troubleshooting', 'Stale'],
    options: [
      { id: 'cc', label: 'Reinstall Cloud Connector', why: 'The tunnel is green and the connection tests fine — the agent is not the problem. Reinstalling would be wasted effort.' },
      { id: 'odq', label: 'Check the flow run, then DHCDCMON (ODQMON only on an ODQ path)', why: 'Start with the Replication Flow run/monitor, then DHCDCMON on the ABAP source to check CDC capture (log-based retention or trigger-based CDS capture). ODQMON is relevant only if an ODQ-based extractor path is in use.' },
      { id: 'lt', label: 'Increase Datasphere table size limit', why: 'No such limit is the cause of a stalled delta. Size is not the failure mode here.' },
      { id: 'rdb', label: 'DHRDBMON', why: 'DHRDBMON monitors the RDB delta buffer on the ABAP source system — it is not a non-SAP source monitor and not the S/4 CDC capture monitor.' }
    ],
    correct: 'odq',
    bestPractice: 'If delta history was purged or lost (log-based CDC or trigger buffer), the table must be re-initialized — say that explicitly rather than silently retrying.'
  },
  {
    id: 's4',
    requirement: 'Business users need a live, real-time lookup of stock levels from S/4HANA. No copying, no staleness, small volume.',
    tags: ['Virtual', 'Real-time', 'Low volume'],
    options: [
      { id: 'virt', label: 'Virtual remote table', why: 'Virtual access reads at query time through the tunnel — zero bytes copied, no delta machinery, always current. Ideal for low-volume live lookups.' },
      { id: 'rep', label: 'Replication Flow with CDC', why: 'Over-engineering: you would be paying for replication and delta scheduling to answer a question that a virtual read answers instantly.' },
      { id: 'snap', label: 'Snapshot remote table', why: 'A snapshot is a point-in-time copy — by definition it can be stale, which contradicts the requirement.' },
      { id: 'df', label: 'Data Flow to a target table', why: 'Same problem as replication, plus you inherit a schedule and a failure mode.' }
    ],
    correct: 'virt',
    bestPractice: 'Virtual is the right default for low-volume, always-current lookups. Reserve replication for volume and for analytics that hit the same data repeatedly.'
  },
  {
    id: 's5',
    requirement: 'A HANA Cloud database in the same BTP region must feed a Datasphere model. It is already cloud-hosted.',
    tags: ['HANA Cloud', 'No tunnel'],
    options: [
      { id: 'cc', label: 'Cloud Connector tunnel', why: 'Not needed — HANA Cloud is already in the cloud. Adding a tunnel where none is required is unnecessary complexity and an extra failure point.' },
      { id: 'direct', label: 'Direct HANA Cloud connection (HDI / database connection)', why: 'Cloud-to-cloud needs no agent. Connect directly, and use HDI containers where you want in-database modelling (Module 3, Lesson 7).' },
      { id: 'dpa', label: 'DP Agent', why: 'The agent exists to cross the firewall. There is no firewall between two cloud services in the same region.' },
      { id: 'ftp', label: 'Export to S3 then read', why: 'Adds latency and a copy for no benefit when a direct connection exists.' }
    ],
    correct: 'direct',
    bestPractice: 'Ask "do I actually need a tunnel?" before installing one. The cheapest connectivity is the one you did not build.'
  }
]

const matrix = {
  title: 'Remote Tables vs. Data Flows vs. Replication Flows',
  rowLabel: 'Dimension',
  columns: ['Remote Table · Virtual', 'Remote Table · Snapshot / Replication', 'Data Flow', 'Replication Flow'],
  bestColumn: 3,
  hiddenWhen: (cell) => typeof cell === 'string' && cell.startsWith('⚠'),
  caption: 'Green column = SAP best practice for CDC-driven replication. The ⚠ marks are revealed with the button above — test yourself first.',
  rows: [
    {
      label: 'Purpose',
      cells: [
        'Read remote data at query time. Nothing is copied.',
        'Copy data locally (snapshot = point-in-time; replication = kept fresh).',
        'Transformation-oriented ETL: join, filter, aggregate, reshape SAP and non-SAP sources.',
        'Keep a target table in sync with the source using delta/CDC. The successor for CDC workloads.'
      ]
    },
    {
      label: 'Data copied?',
      cells: [
        'No — zero bytes stored.',
        'Yes — stored in Datasphere tables.',
        'Yes — written to a target table.',
        'Yes — initial load, then deltas only.'
      ]
    },
    {
      label: 'Middleware (SAP sources)',
      cells: [
        'Cloud Connector (ABAP/RFC/OData)',
        'Cloud Connector for S/4; DP Agent for SQL Server/Oracle',
        'Cloud Connector or DP Agent depending on source type',
        'Cloud Connector for S/4 CDC; DP Agent for non-SAP database capture'
      ]
    },
    {
      label: 'Delta mechanism',
      cells: [
        'None — always current by definition.',
        'None (snapshot) / CDC, ODQ (replication)',
        'Full or timestamp-based; not true CDC',
        'CDC · APE · RDB · ODQ — chosen per source capability'
      ]
    },
    {
      label: 'Freshness',
      cells: ['Real-time at query time', 'As fresh as the last run', 'As fresh as the last run', 'Near-real-time via CDC'],
    },
    {
      label: 'Best for',
      cells: ['Low-volume live lookups, small reference data', 'Volume, repeat analytics, offline resilience', 'Reshaping, non-SAP ingestion, heavy transforms', 'Keeping replicated tables current with minimal load'],
    },
    {
      label: 'Status / caveat',
      cells: [
        'Current. Watch performance on large remote tables.',
        'Current. Snapshot goes stale by design.',
        '⚠ Classic mistake: using Data Flows for CDC/delta workloads. Still supported for transformation-heavy and non-SAP jobs.',
        '⚠ This is the SAP-recommended path for CDC. Do not build new CDC logic in classic Data Flows.'
      ]
    }
  ]
}

const lab = (
  <ChoiceMatrix
    labId="m1l3-lab"
    title="Middleware selection lab — pick the right tool"
    scenarios={middlewareScenarios}
    matrix={matrix}
  />
)

const cheat = (
  <>
    <Section title="Agent decision table — keep this on screen">
      <CompareTable
        columns={['Source', 'Agent', 'Why']}
        rows={[
          ['S/4HANA (ABAP)', 'Cloud Connector', 'ABAP/RFC/OData protocols; CDC capture monitored with DHCDCMON on the ABAP source (ODQMON only on an ODQ-based extractor path)'],
          ['ECC / legacy ERP', 'Cloud Connector', 'Same ABAP path'],
          ['SQL Server / Oracle / other JDBC', 'DP Agent', 'SDI adapters read non-SAP engines directly'],
          ['HANA Cloud (same BTP)', 'None — direct', 'Cloud-to-cloud; no tunnel required'],
          ['AWS S3 / Azure Blob', 'None — direct', 'Cloud storage connection'],
          ['Generic OData / CPI Open API', 'Cloud Connector (if the service is on-prem)', 'HTTP path through the tunnel'],
          ['SAC as a source', 'None — direct', 'Both are cloud services']
        ]}
      />
    </Section>
    <Section title="Troubleshooting T-codes, in diagnosis order">
      <Code lang="bash" title="Trace order — flow first, then ABAP-source capture">
        {`# 1. Is the Replication Flow / Data Flow producing deltas?
# Start with the flow's run/monitor in Datasphere.

# 2. Is CDC CAPTURING them on the ABAP source system?
DHCDCMON # ABAP-source CDC monitor (log-based where supported or trigger-based for CDS views)

# 3. Only if an ODQ-based extractor path is involved:
ODQMON # subscription status, pending entries per extractor

# 4. Which extraction method is ACTUALLY running (vs. configured)?
LTRC # runtime delta/extraction trace

# Related, on the ABAP source system:
DHRDBMON # monitors the RDB delta buffer — NOT non-SAP source databases
DHADM # Datasphere administration cockpit (spaces, connections, health)
SJOBREPO # did the backing job actually run?
RZ11 # profile parameters if a setting is not taking effect`}
      </Code>
    </Section>
    <Section title="What a healthy setup looks like">
      <Code lang="bash" title="Verification checklist">
        {`# Cloud Connector
# - Service enabled on the BTP subaccount
# - Registered; Location ID copied (e.g. btp-tunnel-7f3a21)
# - Tunnel status: Connected
# - Virtual resource mapped: Abap, internal host:port -> virtual host:port

# Datasphere connection
# - Same subaccount
# - SAME Location ID as the registered connector <-- check this first when green-but-failing
# - Test connection: success

# Delta health (S/4)
# - Flow run: last run successful, delta rows > 0
# - DHCDCMON (ABAP source): capture advancing
# - ODQMON: only if an ODQ-based extractor path is in use`}
      </Code>
    </Section>
    <Callout kind="tip" title="The one-liner">
      "Cloud Connector carries ABAP/HTTP/RFC through an outbound TLS tunnel keyed by Location ID. The DP Agent carries
      SDI adapters for non-SAP databases. HANA Cloud and cloud storage need neither. And when deltas stall, I start with
      the flow run, then DHCDCMON on the ABAP source, then LTRC — ODQMON only on an ODQ-based extractor path."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between SAP Cloud Connector and the Datasphere Agent (DP Agent)?',
    a: [
      '<b>Plain English:</b> both are outbound-only bridges through the firewall, but they carry different traffic.',
      '<b>Cloud Connector</b> handles ABAP / HTTP / RFC — S/4HANA, ECC, OData, SOAP. It maps internal host:port to virtual resources.',
      '<b>DP Agent</b> hosts SDI adapters for non-SAP databases such as SQL Server and Oracle.',
      '<b>Close with:</b> "They are siblings under BTP, not alternatives — one subaccount can run both. Mixing them up is the most common connectivity mistake I see."'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why does SAP use an outbound tunnel instead of opening inbound ports?',
    a: [
      '<b>Plain English:</b> because security teams will never allow a hole in the perimeter firewall.',
      '<b>Specifics:</b> the agent initiates an outbound TLS connection to BTP and keeps it open; the cloud then routes calls back down that channel. No inbound rule, encrypted and authenticated, and the agent can be DMZ-placed.',
      '<b>Practical consequence:</b> if outbound 443 to BTP is blocked, nothing works — and that is the first thing I check.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'The Cloud Connector tunnel is green but a Datasphere connection still fails. What do you check?',
    a: [
      '<b>Step 1 — Location ID:</b> the connection must reference the same subaccount and Location ID as the registered connector. A mismatch resolves to nothing even with a healthy tunnel.',
      '<b>Step 2 — virtual resource mapping:</b> internal host and port typos are extremely common, and principal type must match.',
      '<b>Step 3 — credentials/permissions on the source</b>, only after the first two.',
      '<b>Why this scores:</b> it shows you can separate a network problem from a configuration problem instead of reinstalling things.'
    ],
    followup: 'If the source is non-SAP, the real answer may be that Cloud Connector is the wrong agent entirely — say so.'
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A replicated S/4 table stopped receiving deltas overnight. Connectivity is fine. Walk me through the diagnosis.',
    a: [
      '<b>Situation:</b> tunnel green, connection tests fine, but the target table is stale.',
      '<b>Step 1 — Flow run/monitor:</b> is the Replication Flow producing deltas at all? Start here rather than in a source T-code.',
      '<b>Step 2 — DHCDCMON (on the ABAP source):</b> is CDC capturing them? For log-based capture, check the last commit position and source log retention; for trigger-based CDC on ABAP CDS views, check the trigger/capture tables. Use ODQMON only if an ODQ-based extractor path is involved.',
      '<b>Step 3 — LTRC / job history (SJOBREPO):</b> confirm which extraction method is actually running and whether the backing job completed.',
      '<b>Result to state plainly:</b> if source log segments were purged, the CDC history is gone and the table must be re-initialized. I would say that explicitly rather than silently retrying, because a silent retry hides a data-loss decision from the customer.',
      '<b>Anti-pattern:</b> reinstalling Cloud Connector or restarting the flow first. Neither addresses log retention.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'You are designing connectivity for a landscape with S/4HANA, an on-prem SQL Server, HANA Cloud in the same region, and S3 data lakes. What do you deploy, and why?',
    a: [
      '<b>S/4HANA:</b> Cloud Connector. ABAP path, with CDC capture monitored via DHCDCMON on the ABAP source (ODQMON only for an ODQ-based extractor path).',
      '<b>On-prem SQL Server:</b> DP Agent with an SDI adapter. Cloud Connector cannot carry that traffic.',
      '<b>HANA Cloud in-region:</b> no agent — direct connection, with HDI containers where in-database modelling is wanted.',
      '<b>S3:</b> no agent — direct cloud storage connection.',
      '<b>Governance layer:</b> one subaccount, both agents registered to it, Location IDs documented, and connection naming that states the source and purpose.',
      '<b>Why senior:</b> it demonstrates you choose the cheapest sufficient connectivity per source rather than deploying one agent everywhere and calling it a landscape.'
    ],
    followup: 'Expect "what about failover?" — answer with agent redundancy and the fact that virtual access fails closed when the tunnel is down, so critical reporting should be replicated.'
  }
]

export default {
  format: 'flow',
  id: 'm1l3',
  level: 'Module 1 · Foundations & Setup',
  title: 'Cloud Connector & DP Agent for On-Premise Sources',
  subtitle: 'Two outbound-only bridges, two different protocols, one Location ID that must match — plus the T-code order for diagnosing stalled deltas.',
  duration: '25 min',
  prerequisites: ['m1l2'],
  objectives: [
    'Pick the right agent per source: Cloud Connector for ABAP/HTTP/RFC, DP Agent for non-SAP SDI/JDBC, none for cloud-to-cloud',
    'Explain why both agents are outbound-only and what Location ID matching means',
    'Diagnose the three failure shapes in order: network, configuration, CDC capture'
  ],
  problem: {
    title: 'ClearSpring\'s factory firewall — two phone lines, one mix-up',
    situation: 'ClearSpring Water\'s [[SAP S/4HANA]] and a SQL Server orders mirror sit behind the factory firewall. [[SAP Datasphere]] in the cloud must reach them, but security will never open an inbound hole. Instead, the factory calls out and keeps a phone line open — and SAP gives you two kinds of line: [[Cloud Connector]] for ABAP/HTTP/RFC traffic, and the [[DP Agent]] for non-SAP [[SDI]] sources. The team installs Cloud Connector, the tunnel goes green, then the SQL Server connection fails — and someone concludes "the connector is broken".',
    predict: 'What is actually wrong when the SQL Server connection fails over a green Cloud Connector tunnel?',
    choices: [
      { id: 'broken', label: 'The Cloud Connector is broken and needs reinstalling', hint: 'Hold that thought. The tunnel is green — reinstalling would be wasted effort. Which line carries SQL Server traffic?' },
      { id: 'wrongagent', label: 'The wrong agent: SQL Server remote tables use DP Agent, not Cloud Connector', hint: 'Hold that thought. The two agents are siblings under BTP, not replacements for each other.' },
      { id: 'firewall', label: 'The firewall blocks outbound 443', hint: 'Hold that thought. Outbound 443 is exactly what the green tunnel proves is open.' }
    ],
    hint: 'Confusing the two agents is the single most common connectivity mistake. One subaccount can run both.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: which line for which ClearSpring source?',
    instruction: 'Tap one answer per source. Wrong answers explain why.',
    decisions: [
      {
        id: 's4cdc', question: 'Replicate sales orders from on-premise S/4HANA into Datasphere, kept current with CDC deltas. What do you deploy?',
        options: [
          { id: 'cc', label: 'Cloud Connector + Replication Flow (CDC)', correct: true, why: 'S/4HANA is an ABAP system — the ABAP/RFC path through Cloud Connector, and Replication Flow is the CDC/delta-capable object.' },
          { id: 'dpa', label: 'DP Agent + Data Flow', hint: 'Wrong agent (DP Agent is for non-SAP SDI/JDBC sources) and the wrong flow (Data Flow is transformation-oriented).' },
          { id: 'ftp', label: 'Nightly CSV export to S3', hint: 'Works for bulk but gives no CDC, no virtual access, and stale data between exports.' }
        ],
        reveal: 'Right — check the Replication Flow run first, then DHCDCMON on the ABAP source for [[CDC]] capture; ODQMON only on an ODQ-based extractor path.'
      },
      {
        id: 'sqlsrv', question: 'Connect an on-premise SQL Server database (the customer orders mirror) with no SAP component at all.',
        options: [
          { id: 'cc', label: 'Cloud Connector', hint: 'Cloud Connector carries ABAP/HTTP/RFC protocols — it does not run SDI adapters for SQL Server. This is the classic mix-up.' },
          { id: 'dpa', label: 'DP Agent (SDI adapter) + database connection', correct: true, why: 'DP Agent hosts the SDI adapters that read non-SAP databases like SQL Server and Oracle in parallel and stream them into Datasphere.' },
          { id: 'hdi', label: 'HDI connectivity', hint: 'HDI is for HANA Cloud container scenarios, not for reaching an arbitrary on-prem SQL Server.' }
        ],
        reveal: 'Right — if a customer says "we already have Cloud Connector", check whether the source is actually non-SAP before reusing it.'
      },
      {
        id: 'hanacl', question: 'A HANA Cloud database in the same BTP region must feed a Datasphere model. It is already cloud-hosted.',
        options: [
          { id: 'cc', label: 'Cloud Connector tunnel', hint: 'Not needed — adding a tunnel where none is required is unnecessary complexity and an extra failure point.' },
          { id: 'direct', label: 'Direct HANA Cloud connection', correct: true, why: 'Cloud-to-cloud needs no agent. The cheapest connectivity is the one you did not build.' },
          { id: 'dpa', label: 'DP Agent', hint: 'The agent exists to cross the firewall. There is no firewall between two cloud services in the same region.' }
        ],
        reveal: 'Right — ask "do I actually need a tunnel?" before installing one.'
      }
    ],
    success: 'Each source now has its line: ABAP through Cloud Connector, non-SAP through DP Agent, cloud-to-cloud direct — siblings under one subaccount, never replacements.'
  },
  explanation: {
    analogy: {
      title: 'two different doors into the same building',
      text: 'Your factory (the on-premise network) sits behind a firewall. The cloud ([[BTP]]) needs to reach it, but you will never open an inbound hole in that firewall — security will never allow it. So instead, <em>the factory calls out</em> and keeps a phone line open. SAP gives you two kinds of phone line, and confusing them is the single most common connectivity mistake: [[Cloud Connector]] is the outbound TLS tunnel for ABAP / HTTP / RFC traffic — an SAP-specific switchboard that maps an internal host:port to a virtual host:port the cloud can dial. The [[DP Agent]] is the SDI-based adapter runner for non-SAP remote table connections — SQL Server, Oracle and other JDBC/ODBC sources. On-premise Replication Flows and [[Data Flow]]s use Cloud Connector, not DP Agent.',
      breaksDown: 'You install Cloud Connector, confirm the tunnel is green, then try to connect a SQL Server source and it fails — and you conclude "the connector is broken". It is not broken. SQL Server remote tables use DP Agent; on-premise Replication Flows and Data Flows use Cloud Connector. The two agents are siblings under BTP, not replacements for each other, and a single subaccount can run both.'
    },
    why: 'Datasphere is cloud-hosted; your S/4HANA, SQL Server and Oracle systems are not. There are only three ways to bridge them: open inbound ports (never acceptable — it punches a hole in the perimeter), push files out with batch jobs (works for bulk, but no virtual access, no CDC, no real-time pushdown), or the outbound-initiated tunnel SAP chose: the on-prem agent opens a TLS connection OUT to BTP and the cloud routes calls back down that already-open channel. No inbound rule, encrypted and authenticated, agent can be DMZ-placed.',
    how: '[[Cloud Connector]] is installed as a small Java appliance (typically in the DMZ or a middleware host). It registers to a BTP subaccount using a [[Location ID]], then you map internal systems to [[Virtual Resource]]s (protocol, internal host/port → virtual host/port). Datasphere connection objects reference that virtual resource; traffic flows Datasphere → BTP → the open TLS tunnel → Cloud Connector → internal host. The [[DP Agent]] is a Docker/Kubernetes-run agent that hosts [[SDI]] adapters, registered to the same subaccount; you point a Datasphere database connection at it and SDI reads the remote database in parallel. The shared prerequisite: both agents must be reachable outbound to BTP, and both are bound to a subaccount via Location ID / registration token — if the Location ID in your Datasphere connection does not match the registered connector, the connection will not resolve even though the tunnel is healthy. Both agents are outbound-only: if your firewall blocks outbound 443 to BTP, nothing will work — that is the first thing to check.',
    sapTerms: [
      '[[Cloud Connector]] — ABAP/HTTP/RFC through an outbound TLS tunnel keyed by [[Location ID]].',
      '[[DP Agent]] — [[SDI]] adapters for non-SAP databases (SQL Server, Oracle, JDBC/ODBC).',
      'No agent needed: [[HANA Cloud]] in-region, cloud storage (S3/Blob), SAC — cloud-to-cloud is direct.',
      'Stalled deltas: start with the [[Replication Flow]] run/monitor, then DHCDCMON on the ABAP source; ODQMON only on an ODQ-based extractor path; DHRDBMON watches the RDB delta buffer, not non-SAP sources.'
    ],
    alasqlNote: 'This lesson\'s Practice lab is a scenario matrix — a simulation of connectivity decisions, not a real tenant. T-code behaviour is marked Unverified against current SAP documentation.'
  },
  visuals,
  practice: {
    title: 'Work ticket: "the connector is broken" — pick the right line',
    complaint: 'ClearSpring\'s integration team reports: the Cloud Connector tunnel is green, yet the SQL Server orders mirror will not connect, and someone proposes reinstalling the connector tonight. Meanwhile a second request — CDC-fresh S/4 sales orders — is queued.',
    data: 'Five connectivity requirements drawn from ClearSpring\'s landscape (S/4HANA, SQL Server mirror, stalled S/4 deltas, live stock lookups, in-region HANA Cloud), plus a comparison matrix of Remote Tables vs Data Flows vs Replication Flows. This lab is a simulation of connectivity decisions, not a real tenant.',
    task: 'Work the middleware selection lab: pick the right tool for each of the five requirements, then reveal the comparison matrix and check the green column — the SAP best-practice path for CDC-driven replication.',
    hint: 'Ask two questions per requirement: what protocol does the source speak (ABAP vs non-SAP vs already-cloud), and does the workload need deltas or just current reads? The matrix rows answer the second question.',
    answer: 'S/4 + CDC → Cloud Connector + Replication Flow. SQL Server → DP Agent with an SDI adapter. Stalled deltas → flow run first, then DHCDCMON (ODQMON only on an ODQ path). Live low-volume lookups → virtual remote table. In-region HANA Cloud → direct, no agent. The ⚠ caveats reveal the two classic mistakes: Data Flows for CDC, and reinstalling a healthy connector.',
    impact: 'Choosing the wrong line wastes nights (reinstalling what is healthy) or silently misses requirements (no CDC on a file export). The cheapest connectivity is the one you did not build — and a green tunnel only proves the network, not the configuration.',
    lab
  },
  failureScenario: {
    title: 'Green tunnel, failing connection — and a reinstated connector',
    setup: 'ClearSpring\'s team registers [[Cloud Connector]], the tunnel goes green, and a Datasphere connection to the factory\'s SQL Server mirror is created through it.',
    breakAction: 'The connection fails. The team reinstalls Cloud Connector — but the SQL Server source needs the [[DP Agent]]\'s [[SDI]] adapter, and even on the S/4 path a [[Location ID]] mismatch between the connection and the registered connector resolves to nothing.',
    consequence: 'Hours burned on a healthy agent while the real causes — wrong agent for a non-SAP source, or a Location ID / [[Virtual Resource]] mapping mismatch — stay unfixed. If outbound 443 were actually blocked, even the green tunnel would be a mirage.',
    fix: 'Diagnose in order: 1) agent service running and tunnel green (network); 2) Location ID matches the registered connector (config); 3) virtual resource mapping internal host/port correct; 4) only then source credentials/permissions; 5) if S/4 connects but deltas stop, check the [[Replication Flow]] run, then DHCDCMON on the ABAP source. Separate network problems from configuration problems instead of reinstalling things.'
  },
  assessment: {
    scenario: 'After go-live, ClearSpring\'s replicated S/4 sales-orders table stops receiving new records overnight. The tunnel is green and the connection tests fine. The team leader suggests reinstalling [[Cloud Connector]] first thing.',
    questions: [
      {
        id: 'q1', q: 'What should be checked first?',
        options: [
          { id: 'a', label: 'Reinstall Cloud Connector — connectivity is always the suspect' },
          { id: 'b', label: 'The Replication Flow run/monitor, then DHCDCMON on the ABAP source for CDC capture (ODQMON only on an ODQ-based extractor path)' },
          { id: 'c', label: 'DHRDBMON — it monitors stalled S/4 deltas' }
        ],
        correct: 'b',
        why: 'The tunnel is green and the connection tests fine — the agent is not the problem. Start with the flow run, then ABAP-source CDC capture. DHRDBMON watches the RDB delta buffer, not CDC capture, and not non-SAP sources.'
      },
      {
        id: 'q2', q: 'DHCDCMON shows the source log segments were purged. What do you say and do?',
        options: [
          { id: 'a', label: 'Silently retry the flow — it will catch up on its own' },
          { id: 'b', label: 'State plainly that the CDC history is gone and the table must be re-initialized, because a silent retry hides a data-loss decision from the customer' },
          { id: 'c', label: 'Increase the Datasphere table size limit so the deltas fit' }
        ],
        correct: 'b',
        why: 'If delta history was purged or lost (log-based CDC or trigger buffer), the table must be re-initialized — say so explicitly. (Behaviour depends on configuration; Unverified against current SAP docs.)'
      }
    ],
    modelAnswer: 'Diagnose in order: flow run → DHCDCMON (ABAP-source capture; log retention or trigger-based CDS capture) → LTRC/SJOBREPO for what is actually running. Reinstalling a green-tunnel agent fixes nothing. If the log history is purged, say the table must be re-initialized explicitly rather than silently retrying. Exact T-code behaviour depends on the release and configuration (Unverified in this offline build).',
    rubric: [
      'I can pick the agent per source without hesitating (CC / DP Agent / direct).',
      'I can explain why both agents are outbound-only and what Location ID matching means.',
      'I diagnose green-but-failing connections as configuration, not reinstallation.',
      'I start delta troubleshooting at the flow run, then DHCDCMON — not ODQMON by default.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Cloud Connector / DP Agent roles, outbound tunnel design, Location ID matching, and the DHCDCMON / DHRDBMON / ODQMON / LTRC diagnosis order — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}