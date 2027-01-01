/**
 * Level 0 — Record-to-Report: the two revenue numbers.
 * Plain data, no JSX beyond the reference cheat sheet. Rendered by FlowLesson.
 *
 * Vocabulary rule: every SAP term used here is defined in `glossary`
 * in plain words before or when it first appears.
 * All SAP-specific claims are marked Unverified (offline build).
 */

const glossary = [
 { term: 'Record-to-Report', def: 'The full business process from recording business transactions to publishing the numbers. Also called R2R.', note: 'Business first: Finance explaining why two reports disagree.' },
 { term: 'Transaction', def: 'One recorded business event in accounting: an invoice, a payment, a stock movement. Every report is built from transactions.', note: 'In this lesson the events are the Order-to-Cash steps from lesson cs0.' },
 { term: 'Reconciliation', def: 'Comparing two sets of numbers until they agree, or until you can explain exactly why they do not. Here: Sales\' number vs Finance\'s number.' },
 { term: 'Adjustment', def: 'A correcting or correcting-entry posted to make the books match reality: an accrual, a reclassification, a reversal.', note: 'Adjustments are decisions with names attached — who approved it matters.' },
 { term: 'Period Close', def: 'The end-of-month activity that freezes the books: checks are done, adjustments posted, and the period is locked so later postings cannot quietly change it.', note: 'Whether the lock is enforced automatically depends on configuration (Unverified).' },
 { term: 'Report', def: 'The published numbers: monthly revenue, margin, cash. A report is only as true as the transactions and adjustments behind it.' },
 { term: 'Late Posting', def: 'A transaction recorded after the period it belongs to was closed or reported. The figure everyone already saw silently changes.', note: 'This is the failure this lesson is built around.' },
 { term: 'Ledger', def: 'The master list of all posted transactions, grouped by account. Finance\'s numbers come from here.' },
 { term: 'Document', def: 'A saved business record in SAP with a unique number. Each posting creates its own document so you can trace the number.' },
 { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where transactions, closes and accounting reports originate.' },
 { term: 'SAP Datasphere', def: 'SAP\'s cloud data service used to read, copy, model and govern data coming from systems like S/4HANA — a common place where reported numbers are re-built for analysis.' },
 { term: 'Table', def: 'A structured list of rows and columns, like a spreadsheet sheet, inside a database.' }
]

export default {
 format: 'flow',
 id: 'r2r1',
 level: 'Level 0 · No SAP knowledge needed',
 title: 'Record-to-Report: two teams, two revenue numbers',
 subtitle: 'Follow one month-end from transactions to published report — business action first, SAP name second.',
 duration: '15 min',
 prerequisites: ['cs0'],
 objectives: [
 'Describe the five business actions of month-end close from memory',
 'Match each business action to its R2R step name',
 'Explain how a late posting changes a figure that was already reported'
 ],
 problem: {
 title: 'Sales and Finance report different monthly revenue',
 situation: 'Monday morning. Sales presents June revenue of $48,200 from their own dashboard — it includes a June 28 invoice for $600. Finance\'s close report says $47,600 because that invoice is not in the ledger yet. Same company, same month, two numbers. Someone has to explain which is right — and why they ever differed.',
 predict: 'Before looking at any figure, what is the most likely first question?',
 choices: [
 { id: 'who', label: 'Who built each number, and from which transactions?', hint: 'Hold that thought. Two numbers usually means two different transaction sets or timing — assemble the process and see.' },
 { id: 'typo', label: 'One of them has a typo', hint: 'Hold that thought. Possible, but a $600 gap with a clean process usually has a structural cause. Walk the five steps first.' },
 { id: 'fraud', label: 'Someone moved money', hint: 'Hold that thought. Escalating before reconciliation wastes the real cause\'s time. Compare the numbers first.' }
 ],
 hint: 'Every reported number is a view of posted transactions. If two views disagree, compare what each view includes — especially anything posted after the cut-off.'
 },
 puzzle: {
 mode: 'sequence',
 title: 'Puzzle: put the five business actions in order',
 instruction: 'Tap or press 1–5 on the actions in the order ClearSpring\'s Finance team experiences them at month-end. The R2R step name appears only after a correct move.',
 steps: [
 { id: 'record', label: 'The month\'s business events get recorded', business: 'Invoices, payments, deliveries posted to the ledger', sapName: 'Record Transactions', hint: 'Start where every number starts: the events themselves.' },
 { id: 'recon', label: 'Two sets of numbers are compared', business: 'Sales $48,200 vs ledger $47,600: June 28 invoice missing', sapName: 'Reconciliation', hint: 'Which step turns "two numbers differ" into "here is exactly why"?' },
 { id: 'adj', label: 'The missing June 28 invoice is posted', business: '$600 invoice posted into June before close', sapName: 'Post Adjustments', hint: 'Once the gap is understood, someone must fix the books — deliberately.' },
 { id: 'close', label: 'The month is checked and locked', business: 'Period close: no quiet changes afterwards', sapName: 'Period Close', hint: 'What step stops next month\'s postings from rewriting June?' },
 { id: 'report', label: 'The final number is published', business: 'June revenue: $48,200 agreed by Sales and Finance', sapName: 'Report', hint: 'Finish with the published number everyone can quote.' }
 ],
 success: 'You just built a [[Record-to-Report]] process. Each step is a saved [[document]] or locked state, traceable from transaction to published number.'
 },
 explanation: {
 analogy: {
 title: 'two people counting the same jar of marbles',
 text: 'Two people count the same jar of marbles for June. Sales counts 48,200 because their dashboard includes 600 marbles from a June 28 invoice; Finance counts 47,600 because that invoice is not yet in the ledger. [[Record-to-Report]] is the agreed procedure: [[Reconciliation]] finds the missing 600, [[Adjustment]] records them in June, [[Period Close]] seals the jar, and [[Report]] publishes one agreed figure — $48,200. [[SAP S/4HANA]] keeps every marble\'s receipt: each [[Transaction]] is a [[document]] in the [[Ledger]].',
 breaksDown: 'Two honest counts can stay two numbers if nobody reconciles; SAP does not decide which figure is right for you. And the seal is only as strong as its enforcement: whether a closed period truly blocks new postings depends on configuration and permissions (Unverified). In the broken version, Finance skips reconciliation, publishes $47,600, then posts the June 28 invoice on July 3 into June — a late posting that rewrites the published figure silently.'
 },
 why: 'A business runs on one agreed set of numbers per period. Without reconciliation, close, and controlled adjustments, every report is a private estimate, and "which number is right" becomes a standing argument instead of a closed question.',
 how: 'In [[SAP S/4HANA]], [[Transaction]] fills the [[Ledger]]; [[Reconciliation]] compares candidate numbers (dashboards, sub-ledgers, the ledger itself); agreed corrections are [[Adjustment]]; the [[Period Close]] verifies and locks; the [[Report]] publishes. A [[Late Posting]] into a closed period is the classic way a published figure silently changes — which is why close discipline is a governance control, not housekeeping. Later, [[SAP Datasphere]] can read or copy these records for analysis, but the authoritative numbers come from S/4HANA first.',
 sapTerms: [
 '[[Record-to-Report]] (R2R) — the name of this whole five-step process.',
 '[[Reconciliation]] and [[Adjustment]] — the two steps that turn a discrepancy into a decision.',
 '[[Period Close]] and [[Report]] — the seal and the published number.',
 '[[SAP S/4HANA]] is where transactions post; [[SAP Datasphere]] is where analysts later analyse them.'
 ],
 alasqlNote: 'This lesson uses plain prose and tables, not a SQL sandbox. SAP transaction codes, table names and period-lock behaviour are not covered here and remain Unverified against current SAP documentation.'
 },
 glossary,
 failureScenario: {
 title: 'A late posting changes a figure already reported',
 setup: 'Sales\' June dashboard shows $48,200 including a June 28 invoice for $600; the ledger still shows $47,600 because that invoice has not been posted.',
 breakAction: 'Finance skips [[Reconciliation]], publishes $47,600 as June\'s figure, and only on July 3rd posts the June 28 $600 invoice into June — after the figure was published.',
 consequence: 'June now totals $48,200. Everyone who quoted $47,600 is quietly wrong: dashboards, board packs and Sales\' number all disagree with the ledger, and nobody chose to change the published figure. Whether the posting is even possible depends on whether the period was truly locked (Unverified).',
 fix: 'Normal flow: [[Reconciliation]] finds the missing June 28 invoice, [[Adjustment]] posts it into June before close, [[Period Close]] locks the period, and [[Report]] publishes $48,200. Also enforce the close so post-close postings are blocked or routed to the next open period as explicit, approved adjustments — and when a reported figure changes without anyone deciding to change it, diff the ledger against the published snapshot to find the [[Late Posting]], then restate openly: "June revenue was restated from $47,600 to $48,200 because the June 28 invoice posted late."',
 },
 breakLab: undefined,
 assessment: {
 scenario: 'May reported $51,000. In week two of June, a May credit memo is posted. The June dashboard now shows May as $50,400. The CFO asks the controller what happened.',
 questions: [
 { id: 'q1', q: 'What kind of event caused this?', options: [
 { id: 'a', label: 'A [[Late Posting]] — a May-dated document entered after May was reported' },
 { id: 'b', label: 'The dashboard is broken and recalculates history wrongly' },
 { id: 'c', label: 'Sales fabricated the original $51,000' }
 ], correct: 'a', why: 'The document is dated May but posted in June. The published May figure changed because a transaction arrived after the cut-off — a late posting.' },
 { id: 'q2', q: 'What is the most defensible response to the CFO?', options: [
 { id: 'a', label: '"Nothing — dashboards update themselves"' },
 { id: 'b', label: '"May revenue is restated to $50,400 because a credit memo dated May posted after close; here is the document, and here is why the period was not locked"' },
 { id: 'c', label: '"Delete the credit memo so the number matches the report"' }
 ], correct: 'b', why: 'Name the change, the document behind it, and the control gap. Deleting or hiding postings destroys the audit trail; the restatement plus the locking fix is the accountable answer.' }
 ],
 modelAnswer: 'A [[Late Posting]] changed a published figure. Restate May explicitly ($51,000 → $50,400, credit memo dated May 31st), show the [[document]] behind it, and fix the control: enforce the [[Period Close]] so post-close postings cannot silently rewrite reported periods — or route them to the open period as approved adjustments.',
 rubric: [
 'I can name all five R2R steps in order without looking.',
 'I can say which step turns a discrepancy into a posted decision.',
 'I can explain why a late posting changes an already-reported figure.',
 'I can state that period locking depends on configuration and check before claiming it.'
 ]
 },
 optionalLayers: {
 consultant: 'Ask the client: "Can anyone post into a closed period today, and who approves it when they must?" Their answer reveals whether the close is a real control or a calendar event.',
 architect: 'Each step writes differently: transactions and adjustments are ledger documents; the close is a state, not a document; reports are views over the ledger. A reporting model that snapshots published figures at close time can detect late postings by diffing against the snapshot; one that reads the live ledger cannot tell a restatement from the original. Snapshots are a design decision worth making explicitly (Unverified).',
 executive: 'The five steps are five control points, and the one that protects every previously published number is the close. Governance here is a simple rule: after close, the only way June changes is a named, approved restatement — never a silent posting.'
 },
 reference: {
 cheat: <pre className="code"><code>{`ClearSpring June close (business → R2R step)
1. Post June's events → Record Transactions
2. Sales $48,200 vs ledger $47,600 ($600 June 28 invoice) → Reconciliation
3. Post the June 28 invoice → Post Adjustments
4. Checks done, period locked → Period Close
5. One agreed number published: $48,200 → Report

Failure rule: skip reconciliation, publish $47,600, then post the
June 28 invoice on July 3 into June → Late Posting rewrites the
published figure. Lock the period, or restate out loud.
(Period locking depends on configuration — Unverified.)`}</code></pre>,
 interview: [
 { id: 'q1', level: 'Beginner', q: 'Walk me through Record-to-Report in plain English.', a: ['<b>Plain English:</b> record the month\'s events, compare the numbers, post the corrections, seal the period, publish the figure.', '<b>R2R steps:</b> Record Transactions → Reconciliation → Post Adjustments → Period Close → Report.', '<b>Key distinction:</b> adjustments are deliberate, named decisions; late postings are accidental changes to published history.'] },
 { id: 'q2', level: 'Intermediate', q: 'A reported figure changed after publication. What do you check first?', a: ['<b>First:</b> diff the live [[Ledger]] against whatever was published at close — the rows posted after the cut-off are the [[Late Posting]] candidates.', '<b>Then:</b> check whether the [[Period Close]] actually blocked them, because that is the control gap behind the incident.', '<b>Close with:</b> "I would restate explicitly and show the document — a silent restatement is how trust in reporting dies."'] }
 ]
 },
 sources: [
 { label: 'ClearSpring Water — fictional teaching company defined in this offline app; no external SAP documentation was consulted for these five generic business steps.', status: 'Unverified' }
 ],
 lastVerified: ''
}