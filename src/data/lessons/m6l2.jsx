/**
 * Module 6, Lesson 2 — Playbook: CDS View Has No Primary Key & Delta Failures
 * Incident ticket + Initial-Only vs Initial-and-Delta + interactive fix-matching quiz.
 */
import ChoiceMatrix from '../../components/ChoiceMatrix.jsx'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

/* ------------------------------------------------------------------ */
/* Decision quiz scenarios                                             */
/* ------------------------------------------------------------------ */
const scenarios = [
 {
 id: 's1',
 requirement: 'A custom CDS view over sales data fails Replication Flow validation with "not supported because they do not have a primary key". The view selects VBAK fields plus a calculated flag.',
 options: [
 { id: 'a', label: 'Add a unique key segment to the CDS view (e.g. VBELN + POSNR via GROUP BY or a key-preserving join)', why: 'Replication needs a stable per-record identity to drive delta apply. Declaring the true key in the view is the fix that keeps deltas working.', },
 { id: 'b', label: 'Switch the flow to Initial Only and reload nightly', why: 'It works around the symptom but you lose delta entirely and pay a full reload every night — acceptable only as a temporary measure, never as the answer.' },
 { id: 'c', label: 'Replicate the underlying tables instead and skip the view', why: 'Sometimes the right interim choice, but it abandons the semantic layer the view was built to provide.' },
 { id: 'd', label: 'Enable the real-time flag in ODQ to force change data through', why: 'The real-time flag changes read behavior, not identity. The validator rejects the view before any of this matters.' }
 ],
 correct: 'a',
 bestPractice: 'Fix the key in the view so every later consumer — delta, replication, exposure — inherits a correct identity definition once.'
 },
 {
 id: 's2',
 requirement: 'A finance view on ACDOCA works for Initial load, but delta extracts duplicate or miss rows. You suspect the ABAP Dictionary keys do not match what the HANA layer sees.',
 options: [
 { id: 'a', label: 'Pin the view to the HANA-layer key columns you verified as unique, and document the mapping', why: 'ACDOCA is a classic case where DDIC key semantics and HANA-layer uniqueness differ. Replication deltas key off what the HANA layer exposes — the view must agree with that layer, not with the DDIC picture.' },
 { id: 'b', label: 'Add MANDT and a client-side timestamp to make rows "more unique"', why: 'A timestamp column makes rows unique by luck, not by meaning — deltas then miss legitimate updates.' },
 { id: 'c', label: 'Ignore it; duplicates will be cleaned in the transformation layer', why: 'Deduplicating in a downstream view hides a correctness bug and silently drops legitimate changes.' },
 { id: 'd', label: 'Ask basis to enable full extraction every night', why: 'A nightly full extract is a batch job pretending to be CDC — expensive and it does not fix the identity definition.' }
 ],
 correct: 'a',
 bestPractice: 'When DDIC and HANA-layer keys diverge (ACDOCA being the textbook case), verify uniqueness at the layer the delta actually reads from, and write it down in the view\'s documentation.'
 },
 {
 id: 's3',
 requirement: 'The view is annotated for extraction but a colleague asks whether delta will work at all given the view contains an aggregation.',
 options: [
 { id: 'a', label: 'Aggregated views cannot do record-level delta; either expose the grain-level view for replication or aggregate downstream', why: 'Delta needs record-level identity. An aggregated view has no single source record per output row — change data cannot be applied to it. Keep replication at grain level and aggregate in modeling.' },
 { id: 'b', label: 'Add the aggregation keys to the annotation and delta will work', why: 'Annotations do not change data flow semantics; grouped rows still have no one-to-one source record.' },
 { id: 'c', label: 'Use Initial Only on the aggregated view and delta on the detail view', why: 'Close, but inverted: if you need delta you replicate the grain-level view; the aggregate is a modeling concern above it.' },
 { id: 'd', label: 'Split the view into two halves, one aggregated', why: 'Splitting arbitrarily does not restore per-record identity.' }
 ],
 correct: 'a',
 bestPractice: 'Replicate at the finest grain the sources support; push aggregation up into analytic models or transformations where it belongs semantically.'
 },
 {
 id: 's4',
 requirement: 'Validation passes now, but three months later a field was added to the CDS view and deltas started failing again with key errors.',
 options: [
 { id: 'a', label: 'Re-check the key definition after every view change — key stability is a change-management rule, not a one-time fix', why: 'Adding a non-unique field can silently break the uniqueness contract. Any change to an extracted view must re-pass the key check, ideally enforced in the transport pipeline.' },
 { id: 'b', label: 'Reinitialize the flow every time the view changes', why: 'Reinit is a recovery action, not a design. Doing it per change destroys delta history regularly.' },
 { id: 'c', label: 'Freeze the view — no more field additions', why: 'Freezing semantic content is not sustainable; the check must be automated instead.' },
 { id: 'd', label: 'Disable validation warnings', why: 'Disabling the alarm does not fix the identity problem; deltas keep corrupting silently.' }
 ],
 correct: 'a',
 bestPractice: 'Treat extracted views like APIs: a schema change is a contract change, and the pipeline should re-run the key/uniqueness check on every transport.'
 }
]

/* ------------------------------------------------------------------ */
/* Tab nodes                                                           */
/* ------------------------------------------------------------------ */
const concept = (
 <>
 <Callout kind="note" title="Plain language first">
 Replication keeps refusing your view with the message "not supported because they do not have a primary key", and nothing else in the error explains what that means or how to fix it. In plain terms: incremental updates need to identify individual records, and a view without a primary key cannot. This playbook explains what the key requirement really is, why the key sometimes "looks fine" but still fails (the ACDOCA-style trap), how to choose between Initial-Only and Initial-and-Delta loads, and then grades you with a fix-matching quiz so the reflex sticks.
 </Callout>
 <Analogy title="the parcel without a tracking number">
 <p>
 A replication flow applying deltas is a courier network: every change event must say <em>"update parcel #X"</em>. A CDS
 view without a primary key is a pile of parcels with no tracking numbers — the initial shipment can be delivered as one
 bulk load, but there is no way to apply an individual update, delete, or correction afterwards. That is exactly the
 validation message: <i>"not supported because they do not have a primary key."</i>
 </p>
 <p className="mt-2">
 The senior insight is <em>where</em> the key must live. Not in the annotation, not in a downstream view — in the
 view definition itself, matching the grain that the delta engine actually reads.
 </p>
 </Analogy>

 <Section n={1} title="Initial Only vs. Initial and Delta — the decision that changes everything">
 <CompareTable
 columns={['', 'Initial Only', 'Initial and Delta (CDC)']}
 rows={[
 ['What runs', 'Full extract, then nothing', 'Full extract once, then change records'],
 ['Needs a primary key?', 'No — a bulk copy needs no per-record identity', 'Yes — every change event targets a specific record'],
 ['Source requirement', 'Plain read access', 'Change data capture active at source (ODQ / SLT-CDC)'],
 ['Failure mode without key', 'None', 'Validation refuses the view outright'],
 ['Right use', 'Static or tiny dimensions, one-shot migrations', 'Anything the business expects fresh without nightly reloads']
 ]}
 caption="The validator you are fighting exists precisely because Initial and Delta cannot work without identity."
 />
 </Section>

 <Section n={2} title="Why ABAP Dictionary keys can lie to you: the ACDOCA case">
 <p>
 A view\'s key must be unique <em>at the layer the delta reads from</em>. For several universal-journal-style tables —
 <Term def="S/4HANA universal journal table: one line-item table replacing BSIS/BSAD and co. Its technical line identity does not always map 1:1 to a simple DDIC key picture.">ACDOCA</Term>{' '}
 being the textbook case — the ABAP Dictionary picture and the HANA-layer reality diverge: fields that look like part of
 the key in DDIC are not unique in the physical layer, and vice versa. Replication deltas keyed off the wrong picture
 produce duplicates or missed rows that only appear weeks after go-live.
 </p>
 <Callout kind="gotcha" title="The three-month-later bug">
 Views pass validation on day one, then someone adds a field, "makes it more useful", and silently breaks the uniqueness
 contract. Deltas start failing or duplicating with no change to the flow itself. Key stability is a change-management
 rule: every transport of an extracted view re-runs the identity check.
 </Callout>
 </Section>

 <Section n={3} title="What the annotations actually do">
 <p>
 Annotations such as extraction-related CDS annotations (<span className="mono">@DataAI.dataExtraction</span> and
 friends in the extraction annotation family) describe <b>how</b> a view participates in extraction — they do not create
 a primary key. A view can be fully annotated and still fail validation, and a view with a correct key but weak
 annotations may extract inefficiently. Two different contracts; both must hold.
 </p>
 </Section>
 </>
)

const visuals = (
 <>
 <Section title="Anatomy of the failed validation">
 <Mermaid
 chart={`flowchart LR
 VIEW["Custom CDS view<br/>selects VBAK fields + flag"] --> VAL{"Replication Flow<br/>validation"}
 VAL -->|"has unique key"| OK["Initial and Delta allowed"]
 VAL -->|"no primary key"| FAIL["Rejected: not supported<br/>because they do not have a primary key"]
 FAIL --> FIX1["Fix the view: declare the true key<br/>VBELN + POSNR at grain level"]
 FAIL --> FIX2["Interim only: switch to Initial Only<br/>and plan the real fix"]
 style VIEW fill:#E8F1FF,stroke:#4FA8FF
 style FAIL fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style FIX1 fill:#EAFBF3,stroke:#3DD68C
 style FIX2 fill:#FFF6DE,stroke:#F0AB00`}
 caption="One rejection message, two honest answers: fix the identity, or downgrade the capability deliberately — never by accident."
 />
 </Section>

 <Section title="The two key layers that can disagree">
 <Mermaid
 chart={`flowchart TD
 DDIC["ABAP Dictionary view<br/>key as defined in DDIC"] --> LAYER{"Same uniqueness at<br/>the HANA layer?"}
 LAYER -->|"yes - simple tables"| SAFE["Delta keys match reality"]
 LAYER -->|"no - ACDOCA style"| TRAP["View keyed on DDIC picture<br/>duplicates and missed rows"]
 TRAP --> PIN["Pin view to verified<br/>HANA-layer unique columns"]
 style TRAP fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc
 style SAFE fill:#EAFBF3,stroke:#3DD68C
 style PIN fill:#E8F1FF,stroke:#4FA8FF`}
 caption="Delta correctness is a property of the physical layer, not of the DDIC drawing."
 />
 </Section>
 </>
)

const lab = (
 <>
 <p className="mb-4 text-sm text-slate-400">
 Four production variants of the same incident. Match each broken CDS scenario to the safe fix — the feedback explains
 why the tempting alternatives fail.
 </p>
 <ChoiceMatrix
 labId="m6l2-lab"
 title="CDS key & delta failure — fix-matching quiz"
 scenarios={scenarios}
 />
 </>
)

const cheat = (
 <>
 <Section title="CDS key discipline cheat sheet">
 <Code lang="sql" title="Declaring a proper key on an extracted view">
{`-- BROKEN: no stable per-record identity
define view ZI_SalesFlags as select from i_SalesOrderItem {
 key nothing_stable,          -- <-- the validator's complaint
 ...
}

-- FIXED: key at grain level, matching the source
define view ZI_SalesFlags as select from i_SalesOrderItem {
 key SalesOrder,              -- unique per record
 key SalesOrderItem,
 ...
}

-- EXTRACTION CHECKLIST
-- 1. Key columns present and genuinely unique at grain
-- 2. Extraction annotations describe participation correctly
-- 3. Uniqueness verified against the HANA layer (ACDOCA-style
--    tables: DDIC key != physical uniqueness)
-- 4. Re-run the key check on EVERY transport of the view`}
 </Code>
 </Section>

 <CompareTable
 columns={['Validator message', 'Real cause', 'Safe fix']}
 rows={[
 ['not supported because they do not have a primary key', 'No unique key segment in the view', 'Declare the true grain-level key'],
 ['deltas duplicate rows after go-live', 'Key not unique at the delta-read layer', 'Pin to verified HANA-layer unique columns'],
 ['deltas fail after a field was added', 'Uniqueness contract silently broken', 'Re-run key check as part of every transport'],
 ['Initial works, delta never starts', 'Source CDC/ODQ not active or subscription dead', 'Fix source capture first — the view is fine']
 ]}
 />
 </>
)

const interview = [
 {
 id: 'q1', level: 'Beginner',
 q: 'Why does a Replication Flow require a primary key on a CDS view when the mode is Initial and Delta, but not for Initial Only?',
 a: [
 '<b>Initial Only</b> is a bulk copy — the engine reads everything once and writes it; no per-record identity is needed.',
 '<b>Initial and Delta</b> applies change events after the initial load. Every event must name exactly one target record, so the view must guarantee a stable unique key.',
 '<b>Follow-up to expect:</b> what happens if the key stops being unique later — answer: duplicates or missed changes, and validation may not even catch it after the fact.'
 ]
 },
 {
 id: 'q2', level: 'Intermediate',
 q: 'Explain the ACDOCA-style problem: why can an ABAP Dictionary key differ from the key the delta engine sees?',
 a: [
 '<b>The gap:</b> DDIC describes the logical table picture; the delta extracts from the physical/HANA layer, where column uniqueness can differ — composite fields that look like keys in DDIC may not be unique physically.',
 '<b>Consequence:</b> a view keyed on the DDIC picture produces duplicate or missed delta rows, typically discovered weeks after go-live.',
 '<b>Fix:</b> verify uniqueness at the layer the delta reads from and pin the view to those columns; document the mapping so nobody "fixes" it back.'
 ]
 },
 {
 id: 'q3', level: 'Scenario-Based',
 q: 'A stakeholder demands delta CDC on an aggregated CDS view. What do you tell them?',
 a: [
 '<b>Direct answer:</b> record-level delta cannot apply to aggregated rows — an aggregate has no single source record per output row.',
 '<b>Constructive alternative:</b> replicate at grain level, aggregate downstream in modeling — the business still gets the aggregate, and delta stays correct.',
 '<b>Why senior:</b> you refused an impossible requirement without refusing the business outcome behind it.'
 ]
 },
 {
 id: 'q4', level: 'Scenario-Based',
 q: 'Deltas worked for three months, then started failing after a colleague added a field to the view. What happened and how do you prevent a repeat?',
 a: [
 '<b>What happened:</b> the new field broke the uniqueness contract — the key is no longer sufficient to identify records.',
 '<b>Detection:</b> the flow failure (or duplicated deltas) surfaced only after the transport, because nothing re-checks key stability on change.',
 '<b>Prevention:</b> treat extracted views like APIs — every transport re-runs the key/uniqueness check in the pipeline; change management, not heroics.',
 '<b>Recovery:</b> correct the key, then reinitialize or replay the affected delta window — never "just reinit and move on" without a root cause.'
 ]
 },
 {
 id: 'q5', level: 'Senior',
 q: 'How do you make CDS key correctness a property of your delivery pipeline rather than of individual engineers?',
 a: [
 '<b>Gate in CI/CD:</b> the transport pipeline runs the validation/key check automatically; a view that fails cannot reach production.',
 '<b>Grain contracts:</b> every extracted view documents its grain and uniqueness proof — reviewed like a schema contract, not like a report.',
 '<b>Layer awareness:</b> a standing rule that physical-layer uniqueness is verified for known DDIC/layer-divergent tables.',
 '<b>Why senior:</b> this is the difference between a team that fixes bugs and a team whose bugs stop reaching production.'
 ]
 }
]

export default {
 id: 'm6l2',
 title: 'Playbook: CDS View Has No Primary Key & Delta Failures',
 subtitle: 'The "not supported because they do not have a primary key" incident, Initial-Only vs Initial-and-Delta, ACDOCA-style key divergence, and a fix-matching quiz.',
 duration: '30 min',
 tags: ['Troubleshooting', 'CDS', 'Delta'],
 source: 'curriculum',
 tabs: { concept, visuals, lab, cheat },
 interview
}