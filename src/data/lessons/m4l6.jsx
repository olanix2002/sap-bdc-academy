/**
 * Module 4, Lesson 6 — Delta Sharing
 * Converted to the flow format (m2l1 template): same id `m4l6`, so the hash
 * URL, completedLessons.m4l6 and bookmarks stay connected. The sharing-decision
 * exercise (kept verbatim, no sandbox — deliberately) moves into "Practice";
 * sequence diagram + sharing-vs-export table in "Name it"; consumer patterns
 * and provider checklist in Reference.
 */
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Delta Sharing', def: 'An open protocol for sharing Delta-format data between platforms: recipients query the provider\'s canonical copy in place, instead of receiving exports. The library reading room — governed by construction, cross-platform by design.' },
 { term: 'Share', def: 'A curated, governed list of Delta tables that a provider publishes. Adding a table is a review, like an API change — a share that grows table-by-table becomes an unreviewed data dump.' },
 { term: 'Recipient', def: 'A named grant with credentials: a Databricks workspace, a Python/Pandas user, a BI tool. "The vendor" is not a recipient; "vendor X, contract until Q2" is.' },
 { term: 'Zero-copy', def: 'Describes the sharing mechanism, not a universal guarantee: no additional copies of the data are created for recipients — the canonical copy serves all reads. It does not mean free and instant everywhere: the read still crosses a network, and non-native consumers must speak Delta or convert.' },
 { term: 'Open protocol', def: 'The protocol-based mechanism for sharing Delta-format data between platforms — recipients query the provider\'s copy, not an exported one, without the provider knowing their tool.' },
 { term: 'Signed URL', def: 'The credential a recipient uses to authenticate to a share — revocable, and revocation actually works because the copy is never given out. Prefer short-lived/rotatable tokens over standing invitations.' },
 { term: 'Token', def: 'The revocable credential gating share access. Token hygiene is governance: long-lived credentials are standing invitations; know who holds each, rotate, expire, review membership on access-review cadence.' },
 { term: 'Delta table', def: 'The table format both sides read natively. A share names Delta tables; recipients read the provider\'s canonical Delta copy in place, and schema changes are visible as a product change.' },
 { term: 'Data Product', def: 'The <em>what</em> of the BDC story — the governed, packaged unit. Delta Sharing is the <em>how</em>: the open protocol by which recipients outside your tenant read those products. Inside the foundation, consumers read products directly; outside it, sharing is the sanctioned door.' },
 { term: 'BDC', def: 'SAP Business Data Cloud — the foundation whose Delta tables, identity and governance span provider and recipients, so sharing is a governed read, not a file shipment.' },
 { term: 'Egress', def: 'Network traffic leaving the provider\'s storage. Zero copies does not mean zero cost: heavy recipient queries cross the network, and latency is real — state it in the design doc.' }
]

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
 or <b>refuse / redesign</b>. Be ready to defend each — the assessment grades the same judgement.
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
# authentication via the issued signed URL / token — revocable

# Python / Pandas recipient — same open protocol, Delta reader
import deltalake
table = deltalake.DeltaTable("s3://.../share/sales/orders_v3", version=...)
df = table.to_pandas() # reads Delta directly — "zero-copy" in practice

# Power BI / other tools — via connectors that speak the protocol;
# if a tool cannot read Delta natively, that is a conversion step,
# not a magic compatibility claim.`}</Code>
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
 format: 'flow',
 id: 'm4l6',
 level: 'Module 4 · Business Data Cloud',
 title: 'Delta Sharing',
 subtitle: 'The library reading room — open-protocol, token-gated, zero-copy reads of Delta data products. Plus the honest nuance behind the buzzword.',
 duration: '20 min',
 prerequisites: ['m4l2'],
 objectives: [
 'State what Delta Sharing is and what crosses the wire: metadata and query access, not file shipments',
 'Compare sharing vs exporting on copies, freshness, revocation and governance',
 'State the zero-copy nuance honestly: zero copies created, but the read crosses a network and non-native consumers must speak Delta',
 'Govern a sharing program: curated share lists, named recipients, rotatable tokens, membership reviews'
 ],
 problem: {
 title: 'The partner who wants "the sales data"',
 situation: 'ClearSpring\'s analytics partner needs the sales data they saw in a demo, "just like that". The data team\'s first proposal: a weekly CSV export, emailed through the portal. A contractor separately asks for "the customers table" for a one-off analysis. Someone senior notes that every export so far has drifted within a quarter — and nobody can answer who holds which file.',
 predict: 'What is the right mechanism for giving an outside party read access to your data?',
 choices: [
 { id: 'share', label: 'A governed share — a curated list of Delta tables with named recipients and revocable tokens', hint: 'Hold that thought. Copies drift and cannot be revoked; a share can.' },
 { id: 'csv', label: 'A weekly CSV export — simple and everyone understands CSV', hint: 'Hold that thought. Every export is an unowned copy: stale, silent-breaking, unrevocable.' },
 { id: 'raw', label: 'Grant the partner read access to the raw tables directly', hint: 'Hold that thought. Sharing publishes what the table contains — raw rows and customer identities leave the tenant.' }
 ],
 hint: 'A share is an API with a membership list; a CSV is a photocopy with no librarian.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: share it, publish it, or refuse it',
 instruction: 'Four requests land on ClearSpring\'s desk. For each: share it, publish a product, or refuse/redesign.',
 decisions: [
 {
 id: 'partner', question: 'An external analytics partner needs quarterly revenue by region.',
 options: [
 { id: 'share', label: 'Publish a region-aggregated product, then share it', correct: true, why: 'They get the contract they need; raw rows never leave. Sharing is the sanctioned door outside the tenant.' },
 { id: 'rawshare', label: 'Share the raw orders tables', hint: 'Sharing publishes what the table contains — customer identities would leave with it.' },
 { id: 'csvp', label: 'Email a quarterly CSV', hint: 'An export is a photocopy: unmanaged, stale, unrevocable.' }
 ],
 reveal: 'Right — the partner gets an aggregated product; the raw rows never leave the foundation.'
 },
 {
 id: 'contractor', question: 'A contractor wants "the customers table" for a one-off analysis.',
 options: [
 { id: 'redesign', label: 'Redesign: a filtered, time-boxed share of only the needed columns', correct: true, why: 'A raw customer table is a leak, not a dataset. Filtered, published tables and expiring tokens keep the boundary.' },
 { id: 'yes', label: 'Share it — the contract says they need it', hint: 'The contract does not set the security policy; a raw customer table is a leak.' },
 { id: 'refuse', label: 'Refuse outright — no sharing for contractors, ever', hint: 'Refusing works less often than redesigning: the need is real, the surface is wrong.' }
 ],
 reveal: 'Right — redesign the surface, time-box the access; the need gets met without the leak.'
 },
 {
 id: 'sac', question: 'The internal SAC team wants live sales semantics.',
 options: [
 { id: 'product', label: 'Publish the product — internal consumers read products directly, no sharing needed', correct: true, why: 'Sharing is for outside the tenant; inside the foundation, consumers read Data Products directly.' },
 { id: 'share', label: 'Create a share even for internal teams', hint: 'Sharing across your own tenant adds tokens and copies of governance without adding access — internals read products directly.' }
 ],
 reveal: 'Right — inside the foundation, the product is already on the shelf; sharing is the door for outside it.'
 }
 ],
 success: 'Publish the right surface, share only outside the tenant, and refuse/redesign anything that would walk raw rows out of the boundary.'
 },
 explanation: {
 analogy: {
 title: 'a library reading room, not photocopies',
 text: 'The old way of sharing data was photocopying: export, email, upload — every recipient holding their own copy, every copy free to drift, every "which is current?" a small argument. <b>[[Delta Sharing]]</b> is a library reading room: recipients are granted access to the <em>same books</em>, under rules the librarian controls, and nobody owns a copy at all. <b>Zero-copy:</b> the provider keeps the single canonical copy; recipients query it in place through an <b>[[Open protocol]]</b>. <b>Governed by construction:</b> a share names exactly which tables, and recipients authenticate with signed URLs / tokens — access is revocable, and revocation actually works (the copy is gone). <b>Cross-platform by design:</b> a Databricks recipient, a Python/Pandas user, Power BI — all read Delta through the same open protocol, without the provider knowing their tool.',
 breaksDown: '<b>The zero-copy nuance you must state honestly.</b> "Zero-copy" describes the sharing mechanism, not a universal guarantee. Recipients in Databricks-native environments read with full fidelity; consumers outside the native circle may need format conversion or compatible readers, and network [[Egress]] and latency still exist. The honest sentence: <b>"zero copies are created; the read still crosses a network, and non-native consumers must speak Delta or convert."</b> Anyone who says "zero-copy means free and instant, everywhere" has not shipped a sharing integration.'
 },
 why: 'Data Products (Lesson 4.1) are the <em>what</em> — the governed, packaged unit. Delta Sharing is the <em>how</em> — the open protocol by which recipients outside your tenant read those products. Inside the foundation, consumers read products directly; outside it, sharing is the sanctioned door. Without it, the door is a filing cabinet: exports leave the tenant unmanaged, unrevocable and stale.',
 how: 'Metadata and query access cross the wire — not file shipments. The provider publishes a <b>[[Share]]</b> (a governed list of [[Delta table]]s); a <b>[[Recipient]]</b> is added with credentials; their engine issues reads against the provider\'s storage through the open protocol. Nothing is exported, so there is nothing to schedule, monitor, or forget to delete. Governance follows the API pattern: curate the share list like a contract (adding a table is a review), share filtered/published tables never raw ones, issue short-lived rotatable [[Token]]s, and review share membership on access-review cadence — "who can see this data?" now includes every share membership.',
 sapTerms: [
 'A [[Share]] is a curated list, reviewed like an API — not a filing cabinet.',
 'Revocation works: remove the [[Token]], access ends — you cannot revoke a file someone already has.',
 'Zero copies, but the read still crosses a network and the reader must speak Delta.',
 'Inside the foundation, read [[Data Product]]s directly; [[Delta Sharing]] is the door for outside.'
 ],
 alasqlNote: 'No sandbox here — deliberately. Sharing is a governance decision, not a query: the Practice lab is the four-requests decision exercise you would defend in a design review, and Reference carries the consumer code you should be able to read cold.'
 },
 visuals,
 practice: {
 title: 'Work ticket: four requests, four verdicts',
 complaint: 'Four requests landed at ClearSpring in one week: an external analytics partner wanting quarterly revenue by region, a contractor wanting "the customers table", the internal SAC team wanting live sales semantics, and a vendor demo asking for realistic data. The data platform owner has to rule on each before go-live.',
 data: 'The sharing-decision exercise — no sandbox, deliberately.',
 task: 'For each request answer: share it (via Delta Sharing), publish a product (internal consumers), or refuse/redesign — and be ready to defend the verdict. The Reference tab carries the provider-side checklist.',
 hint: 'Share only outside the tenant; share filtered/published tables, never raw ones; a demo never gets production PII.',
 answer: '1) Publish a region-aggregated product + share it. 2) Redesign: filtered, time-boxed share of only needed columns. 3) Publish product — no sharing needed internally. 4) Synthetic/masked copy — never a real share.',
 impact: 'Four right verdicts keeps the partner relationship governed instead of accidental — and "a share is an API, not a filing cabinet" ends most arguments.',
 lab
 },
 failureScenario: {
 title: 'The share that became a dump',
 setup: 'ClearSpring shares its sales orders table with one analytics partner. The share works — so the next request gets "one more table", then a contractors grant with a permanent token issued "for convenience", and nobody records who holds it.',
 breakAction: 'Six months later the share holds nine tables including a raw customers table, three former contractors still have live tokens, and the audit asks: who can see this data? No one can answer — share membership was never reviewed.',
 consequence: 'A raw customer table is now readable outside the tenant by parties whose contracts expired; revocation cannot reach the CSV exports also floating around; the "convenient" sharing program is the incident the auditors write up.',
 fix: 'Treat the share like an API: curated table list with a named owner and a change process, filtered/published tables only (the shared table must be the filtered one — DAC thinking, Lesson 3.4), rotatable short-lived tokens with expiry, membership reviewed on access-review cadence, and telemetry showing a share with no readers for a quarter is a revocation candidate — not permanent.'
 },
 assessment: {
 scenario: 'ClearSpring\'s CDO wants the partner data feed redesigned before a security audit, and wants you to state the "zero-copy" claim honestly in the design doc.',
 questions: [
 {
 id: 'q1', q: 'What does "zero-copy" actually mean — and what does it not mean?',
 options: [
 { id: 'a', label: 'No additional copies are created; the canonical copy serves all reads — but the read still crosses a network, and non-native consumers must speak Delta or convert' },
 { id: 'b', label: 'Free and instant everywhere, with no cost or compatibility caveats' },
 { id: 'c', label: 'The recipient gets an encrypted copy that self-deletes' }
 ],
 correct: 'a',
 why: 'Zero-copy describes the mechanism, not a guarantee; design reviews fail when it is sold as zero effort.'
 },
 {
 id: 'q2', q: 'How do you govern sharing so it scales to dozens of recipients without becoming a data dump?',
 options: [
 { id: 'a', label: 'Shares as versioned contracts with owners, recipients as named grants with rotatable expiring credentials, membership reviews, and read telemetry' },
 { id: 'b', label: 'One big share for everyone — simpler to manage' },
 { id: 'c', label: 'Issue tokens on request and revoke them when someone complains' }
 ],
 correct: 'a',
 why: 'Sharing is a product surface with contracts and lifecycle — the dump-and-forget failure mode is designed out, not policed after the fact.'
 }
 ],
 modelAnswer: '<b>[[Delta Sharing]]</b> is the library reading room: recipients query the provider\'s canonical [[Delta table]] copy through an open, token-gated [[Open protocol]] — revocable, live, and copy-free. The honest caveat: zero copies are created, but the read still crosses a network, and non-native consumers must speak Delta or convert. Governance: curated [[Share]]s, named [[Recipient]]s, rotatable [[Token]]s, membership reviews. (Platform specifics Unverified against current SAP documentation.)',
 rubric: [
 'I can say what crosses the wire: metadata and query access, not files.',
 'I can compare sharing vs exporting on revocation and freshness.',
 'I can state the zero-copy nuance without overselling.',
 'I can rule on share/publish/refuse requests correctly.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'Sharing mechanics, zero-copy nuance, gotchas and provider checklist — from your OneNote notes and prior curriculum; offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}