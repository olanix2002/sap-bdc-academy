/**
 * Module 4, Lesson 6 — Delta Sharing
 * Zero-copy, open-protocol sharing between BDC/Datasphere and Databricks consumers.
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="a library reading room, not photocopies">
      <p>
        The old way of sharing data was photocopying: export, email, upload — every recipient holding their own copy,
        every copy free to drift, every "which is current?" a small argument. <b className="text-brand">Delta Sharing</b>{' '}
        is a library reading room: recipients are granted access to the <em>same books</em>, under rules the librarian
        controls, and nobody owns a copy at all.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b>Zero-copy:</b> the provider keeps the single canonical copy; recipients query it in place through an{' '}
          <Term def="An open, protocol-based mechanism for sharing Delta-format data between platforms — recipients query the provider's copy, not an exported one.">open protocol</Term>.
        </li>
        <li>
          <b>Governed by construction:</b> a share names exactly which tables, and recipients authenticate with signed
          URLs / tokens — access is revocable, and revocation actually works (the copy is gone).
        </li>
        <li>
          <b>Cross-platform by design:</b> a Databricks recipient, a Python/Pandas user, Power BI — all read Delta
          through the same open protocol, without the provider knowing their tool.
        </li>
      </ul>
      <Callout kind="deprecation" title="The zero-copy nuance you must state honestly">
        "Zero-copy" describes the <b>sharing mechanism</b>, not a universal guarantee. Recipients in Databricks-native
        environments read with full fidelity; consumers outside the native circle may need format conversion or
        compatible readers, and network egress and latency still exist. The honest sentence: <b>"zero copies are
        created; the read still crosses a network, and non-native consumers must speak Delta or convert."</b> Anyone who
        says "zero-copy means free and instant, everywhere" has not shipped a sharing integration.
      </Callout>
    </Analogy>

    <Section n={1} title="What actually crosses the wire">
      <p>
        Metadata and query access — not file shipments. The provider publishes a <b>share</b> (a governed list of Delta
        tables); a recipient is added with credentials; their engine issues reads against the provider's storage through
        the open protocol. Nothing is exported, so there is nothing to schedule, monitor, or forget to delete.
      </p>
    </Section>

    <Callout kind="note" title="Where this sits in the BDC story">
        Data Products (Lesson 4.1) are the <em>what</em> — the governed, packaged unit. Delta Sharing is the <em>how</em>{' '}
        — the open protocol by which recipients outside your tenant read those products. Inside the foundation, consumers
        read products directly; outside it, sharing is the sanctioned door.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="Sequence — provider, share, recipient, query">
      <Mermaid
        chart={`sequenceDiagram
  participant P as Provider (BDC / Datasphere)
  participant S as Share (governed list of Delta tables)
  participant R as Recipient (Databricks / Python / BI)
  Note over P: Data Product published — one canonical copy
  P->>S: add tables to the share
  P->>R: grant recipient + issue signed URL / token
  R->>S: authenticate, list shared tables
  R->>P: query Delta tables in place (open protocol)
  P-->>R: streamed results — no copy created
  Note over P,R: revoke the token — access ends immediately
  P-->>R: (revocation)`}
        caption="A share is a curated list; recipients authenticate with signed URLs/tokens and query the provider's canonical Delta copy in place. Revoke the token and access ends — you cannot revoke a file someone already has."
      />
    </Section>

    <Section title="Sharing vs. exporting — the comparison that wins reviews">
      <CompareTable
        columns={['', 'Delta Sharing', 'CSV / file export']}
        rows={[
          ['Copies created', 'None — canonical copy stays with provider', 'One per recipient, unmanaged'],
          ['Schema changes', 'Visible as a product change; readers see them', 'Silent breakage in every copy'],
          ['Revocation', 'Remove the token; access ends', 'Impossible — copies are already out'],
          ['Freshness', 'Live — readers query current data', 'As stale as the last export run'],
          ['Governance', 'Share membership + tokens, auditable', 'Who has the file? Nobody knows'],
          ['Cost profile', 'Network egress + reader capability', 'Storage x N copies + pipeline maintenance']
        ]}
      />
    </Section>

    <Callout kind="gotcha" title="Security & governance gotchas to raise before go-live">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>Share scope creep:</b> a share that grows table-by-table becomes an unreviewed data dump — shares are curated lists, reviewed like APIs.</li>
        <li><b>Token hygiene:</b> long-lived recipient credentials are standing invitations; prefer short-lived/rotatable tokens and know who holds each.</li>
        <li><b>Row-level expectations:</b> sharing publishes what the table contains — if a recipient must not see some rows, the <em>shared table</em> must be the filtered/published one (DAC thinking, Lesson 3.4), not the raw table.</li>
        <li><b>Egress and latency:</b> zero copies does not mean zero cost — heavy recipient queries cross the network; state it in the design.</li>
        <li><b>The audit trap:</b> "who can see this data?" now includes every share membership — review membership on the same cadence as access reviews.</li>
      </ul>
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a sharing-decision exercise">
      For each request below, answer: <b>share it</b> (via Delta Sharing), <b>publish a product</b> (internal consumers),
      or <b>refuse / redesign</b>. Be ready to defend each — the interview tab grades the same judgement.
    </Callout>
    <Section title="Decision self-check">
      <CompareTable
        columns={['Request', 'Verdict', 'Reason']}
        rows={[
          ['External analytics partner needs quarterly revenue by region', 'Publish a region-aggregated product + share it', 'They get the contract they need; raw rows never leave'],
          ['Contractor wants "the customers table" for a one-off analysis', 'Redesign: filtered, time-boxed share of only needed columns', 'A raw customer table is a leak, not a dataset'],
          ['Internal SAC team wants live sales semantics', 'Publish product (internal read) — no sharing needed', 'Sharing is for outside the tenant; internals read products directly'],
          ['Vendor demo needs realistic data', 'Synthetic/masked copy — never a real share', 'Demo fidelity is not a reason to share production PII']
        ]}
      />
    </Section>
    <Callout kind="tip" title="The sentence that ends most arguments">
      "A share is an API, not a filing cabinet — it gets a curated list, named recipients, rotatable tokens, and a
      membership review."
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Consumer access patterns">
      <Code lang="python" title="Databricks / Python recipients">
{`# Databricks recipient — read the share in place, no copy step
share = spark.read.format("delta").table("provider_share.sales.orders_v3")
#   authentication via the issued signed URL / token — revocable

# Python / Pandas recipient — same open protocol, Delta reader
import deltalake
table = deltalake.DeltaTable("s3://.../share/sales/orders_v3", version=...)
df = table.to_pandas()          # reads Delta directly — "zero-copy" in practice

# Power BI / other tools — via connectors that speak the protocol;
#   if a tool cannot read Delta natively, that is a conversion step,
#   not a magic compatibility claim.`}</Code>
    </Section>

    <Section title="Provider-side checklist">
      <CompareTable
        columns={['Step', 'Why it matters']}
        rows={[
          ['Curate the share list like an API contract', 'Share creep = unreviewed data dump'],
          ['Share filtered/published tables, never raw ones', 'Row-level expectations must hold at the boundary'],
          ['Short-lived, rotatable recipient tokens', 'Standing invitations are how leaks survive audits'],
          ['Review share membership on access-review cadence', '"Who can see this?" now includes share membership'],
          ['State egress/latency in the design doc', 'Zero copies ≠ zero cost']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Delta Sharing is the library reading room: recipients query the provider's canonical Delta copy through an open,
      token-gated protocol — revocable, live, and copy-free. The honest caveat: zero copies, but the read still crosses
      a network, and non-native consumers must speak Delta or convert."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is Delta Sharing, in plain English?',
    a: [
      '<b>Definition:</b> an open protocol for sharing Delta-format data — recipients query the provider\'s canonical copy in place, instead of receiving exports.',
      '<b>The mechanics:</b> a provider curates a share (list of tables), grants recipients signed URLs/tokens, and their engines read through the protocol.',
      '<b>The payoff:</b> no copies to schedule, monitor or leak — and revocation actually ends access.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why is Delta Sharing better than emailing CSV exports?',
    a: [
      '<b>Copies:</b> sharing creates none; every export is an unowned copy that drifts.',
      '<b>Freshness:</b> readers see live data; exports are as stale as the last run.',
      '<b>Control:</b> tokens revoke access; you cannot revoke a file someone already has.',
      '<b>One line:</b> "A share is an API with a membership list; a CSV is a photocopy with no librarian."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'Explain the "zero-copy" nuance — what does it not mean?',
    a: [
      '<b>What it means:</b> no additional copies of the data are created for recipients; the canonical copy serves all reads.',
      '<b>What it does not mean:</b> free and instant everywhere — reads cross a network (egress, latency), and consumers outside native Delta readers must convert or use compatible tooling.',
      '<b>Why state it:</b> design reviews fail when "zero-copy" is sold as "zero effort"; the honest sentence prevents the surprise.',
      '<b>Land it:</b> "Zero copies are created; the read still happens, and the reader must speak Delta."'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'A business partner wants access to your company\'s sales data "like the demo you showed". Their tool is a BI product that reads Delta only partially. Design the sharing arrangement.',
    a: [
      '<b>Boundary first:</b> define the published surface — an aggregated, region-level product; never raw order rows with customer identities.',
      '<b>Protocol fit:</b> since their reader is partial, either they consume via a Delta-compatible path, or you publish a converted/extracted view <em>as a governed product with a schedule</em> — making the exception explicit, not a shadow export.',
      '<b>Access:</b> share membership with rotatable tokens, reviewed on access-review cadence; time-box the partner access to the contract period.',
      '<b>Why senior:</b> you protect the boundary (what is shared), adapt the mechanism honestly (their reader), and keep governance (tokens, reviews) intact — the demo does not set the security policy.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you govern a sharing program so it scales to dozens of recipients without becoming an ungoverned data dump?',
    a: [
      '<b>Shares as versioned contracts:</b> each share has a named owner, a curated table list, and a change process — adding a table is a review, like an API change.',
      '<b>Recipients as identities, not files:</b> every recipient is a named grant with rotatable credentials and an expiry; "the vendor" is not an identity, "vendor X, contract until Q2" is.',
      '<b>Membership reviews:</b> share membership is reviewed on the same cadence as internal access reviews — stale members are the most common leak vector.',
      '<b>Telemetry:</b> log who read what; a share with no readers for a quarter is a candidate for revocation, not permanence.',
      '<b>Why senior:</b> it treats sharing as a product surface with contracts and lifecycle — the failure mode (dump-and-forget) is designed out, not policed after the fact.'
    ],
    followup: 'Expect "what about a recipient who needs row-level filters?" — the shared table must be the filtered/published one; you never share raw tables and hope the recipient filters.'
  }
]

export default {
  id: 'm4l6',
  title: 'Delta Sharing',
  subtitle: 'The library reading room — open-protocol, token-gated, zero-copy reads of Delta data products. Plus the honest nuance behind the buzzword.',
  duration: '20 min',
  tags: ['Sharing', 'Gotcha', 'Governance'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}