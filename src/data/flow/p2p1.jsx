/**
 * Level 0 — Procure-to-Pay: the missing cartons.
 * Plain data, no JSX beyond the reference table. Rendered by FlowLesson.
 *
 * Vocabulary rule: every SAP term used here is defined in `glossary`
 * in plain words before or when it first appears.
 * All SAP-specific claims are marked Unverified (offline build).
 */

const glossary = [
 { term: 'Procure-to-Pay', def: 'The full business process from asking for something to be bought, to paying the supplier. Also called P2P.', note: 'Business first: buying bottles, caps and crates for the plant.' },
 { term: 'Supplier', def: 'The company ClearSpring buys from — here, PackRight Packaging, which sells empty bottles.' },
 { term: 'Purchase Requisition', def: 'The internal request: "we need 500 empty bottles for the plant." It is a need, not an agreement with anyone outside.' },
 { term: 'Purchase Order', def: 'The [[document]] sent to the supplier: what to deliver, how many, at what price. Once sent, it is what ClearSpring is committed to buy.' },
 { term: 'Goods Receipt', def: 'The step that records what actually arrived at the receiving dock: 450 cartons, not 500. It increases stock and creates the quantity evidence.' },
 { term: 'Supplier Invoice', def: 'The bill the [[Supplier]] sends. It states what the supplier believes it delivered and what it wants paid.' },
 { term: 'Three-Way Match', def: 'Checking the [[Purchase Order]] (what we ordered), the [[Goods Receipt]] (what arrived) and the [[Supplier Invoice]] (what we are billed) before paying. Whether SAP blocks an invoice automatically depends on configuration and tolerances (Unverified).' },
 { term: 'Payment', def: 'The money ClearSpring sends the [[Supplier]]. In this simplified example it clears what we owe.' },
 { term: 'Payables', def: 'Money ClearSpring owes a [[Supplier]] after an invoice is accepted but before it is paid — the mirror of a receivable.' },
 { term: 'Document', def: 'A saved business record in SAP with a unique number. Each step creates its own document so you can trace the purchase.' },
 { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where purchases, deliveries, inventory and accounting are recorded.' },
 { term: 'SAP Datasphere', def: 'SAP\'s cloud data service used to read, copy, model and govern data coming from systems like S/4HANA.' },
 { term: 'Table', def: 'A structured list of rows and columns, like a spreadsheet sheet, inside a database.' }
]

export default {
 format: 'flow',
 id: 'p2p1',
 level: 'Level 0 · No SAP knowledge needed',
 title: 'Procure-to-Pay: 500 cartons ordered, 450 arrived',
 subtitle: 'Follow one purchase from request to payment — business action first, SAP name second.',
 duration: '15 min',
 prerequisites: ['cs0'],
 objectives: [
 'Describe the five business actions in one purchase from memory',
 'Match each business action to its SAP document or step name',
 'Explain what a three-way match is and which document supplies each leg of it'
 ],
 problem: {
 title: 'PackRight invoices ClearSpring for 500 cartons — only 450 arrived',
 situation: 'ClearSpring Water needs empty bottles for its plant. The purchasing team raises a request and sends PackRight Packaging an order for 500 cartons. The truck arrives and the dock counts 450 cartons. A week later PackRight sends an invoice for all 500. Accounts Payable asks: what should ClearSpring pay?',
 predict: 'Before looking at any document, what number should appear on the invoice ClearSpring accepts?',
 choices: [
 { id: '500', label: '500 cartons — the order says 500, so the invoice is right', hint: 'Hold that thought. An order is a commitment; the dock counted something else.' },
 { id: '450', label: '450 cartons — pay for what actually arrived', hint: 'Hold that thought. Assemble the five actions and see which document proves the quantity.' },
 { id: '0', label: 'Nothing — reject the whole invoice and re-order', hint: 'Hold that thought. Partial deliveries are normal; check what the process is designed to do.' }
 ],
 hint: 'Three documents each answer a different question: what we ordered, what arrived, what we are billed. Compare all three before paying.'
 },
 puzzle: {
 mode: 'sequence',
 title: 'Puzzle: put the five business actions in order',
 instruction: 'Tap or press 1–5 on the actions in the order ClearSpring and PackRight experience them. The SAP name appears only after a correct move.',
 steps: [
 { id: 'req', label: 'The plant tells purchasing it needs bottles', business: 'Internal request: 500 cartons of empty bottles', sapName: 'Purchase Requisition', hint: 'Start with the internal need, before anyone contacts the supplier.' },
 { id: 'po', label: 'Purchasing sends PackRight a firm order', business: 'Commitment: 500 cartons at an agreed price', sapName: 'Purchase Order', hint: 'The supplier needs something it can ship against.' },
 { id: 'gr', label: 'The truck arrives and the dock counts it', business: '450 cartons received into stock', sapName: 'Goods Receipt', hint: 'What evidence records what physically arrived?' },
 { id: 'inv', label: 'PackRight bills for 500 cartons', business: 'Invoice states what the supplier is charging for', sapName: 'Supplier Invoice', hint: 'Now the supplier states its side. Which document must be checked against it?' },
 { id: 'pay', label: 'ClearSpring pays the accepted amount', business: 'Money leaves for the agreed quantity', sapName: 'Payment', hint: 'Finish with the money moving and the payable cleared.' }
 ],
 success: 'You just built a [[Procure-to-Pay]] process. Each step is a saved [[document]] with its own number, traceable back to the requisition.'
 },
 explanation: {
 analogy: {
 title: 'an order form, a delivery note and a bill',
 text: 'Imagine ordering 500 bricks. The order form is your list. The delivery note the driver hands you is what actually arrived. The supplier\'s claim is what they want paid. A sensible buyer compares all three before paying — and only pays for bricks that arrived. [[SAP S/4HANA]] works the same way: the [[Purchase Order]], [[Goods Receipt]] and [[Supplier Invoice]] are three separate [[document]]s, and comparing them is called a [[Three-Way Match]].',
 breaksDown: 'A paper comparison can be skipped or fudged; SAP keeps the documents linked and auditable. But the check is not purely mechanical: whether SAP blocks a mismatched invoice automatically depends on configuration and tolerances — for example, small quantity differences may be allowed through. Agree those rules with Finance (Unverified against current SAP docs).'
 },
 why: 'Purchasing, the receiving dock and Accounts Payable each hold a different fact: what was ordered, what arrived, what was billed. Paying without comparing them means paying the supplier\'s version of events, not the company\'s.',
 how: 'In [[SAP S/4HANA]], the [[Purchase Requisition]] holds the internal need, the [[Purchase Order]] the commitment, and the [[Goods Receipt]] the delivered quantity. The [[Supplier Invoice]] is matched against both. If they agree, a [[Payables]] entry is created and [[Payment]] clears it. Whether a mismatch blocks or warns depends on configuration and tolerances (Unverified). Later, [[SAP Datasphere]] can read or copy those records for reporting, but the business actions happen in S/4HANA first.',
 sapTerms: [
 '[[Procure-to-Pay]] (P2P) — the name of this whole five-step process.',
 '[[Purchase Order]], [[Goods Receipt]], [[Supplier Invoice]] — the three documents the [[Three-Way Match]] compares.',
 '[[Purchase Requisition]] and [[Payment]] — the internal request and the final money step.',
 '[[SAP S/4HANA]] is where the purchase lives; [[SAP Datasphere]] is where analysts later analyse it.'
 ],
 alasqlNote: 'This lesson uses plain prose and tables, not a SQL sandbox. SAP transaction codes, table names and blocking behaviour are not covered here and remain Unverified against current SAP documentation.'
 },
 glossary,
 failureScenario: {
 title: 'Nobody checks the goods receipt, so 50 missing cartons get paid for',
 setup: 'ClearSpring ordered 500 cartons. The dock received 450. PackRight\'s invoice says 500.',
 breakAction: 'Accounts Payable keys in the invoice without comparing it to the [[Goods Receipt]] — the check is skipped, not blocked.',
 consequence: 'ClearSpring pays for 50 cartons it never received. In a real system whether this is even possible depends on configuration and tolerances: many setups block the invoice outside tolerance, others only warn. Confirm the client\'s setup before claiming a control exists (Unverified).',
 fix: 'Run the [[Three-Way Match]]: [[Purchase Order]] vs [[Goods Receipt]] vs [[Supplier Invoice]]. Where the mismatch is within an agreed tolerance, decide the policy explicitly; where it is outside, block or correct the invoice with the supplier. The dock count is the evidence — make sure it is recorded before payment.'
 },
 breakLab: undefined,
 assessment: {
 scenario: 'Another supplier, CapCo, invoices for bottle caps: 1,000 ordered, 980 received, invoice says 1,000. Finance asks whether to pay.',
 questions: [
 { id: 'q1', q: 'Which two documents disagree, and what would a three-way match show?', options: [
 { id: 'a', label: 'Goods Receipt (980) vs Supplier Invoice (1,000) — the invoice claims 20 caps not received' },
 { id: 'b', label: 'Purchase Requisition vs Purchase Order — purchasing made an error' },
 { id: 'c', label: 'Payment vs Invoice — the money is wrong' }
 ], correct: 'a', why: 'The [[Goods Receipt]] and the [[Supplier Invoice]] disagree. The [[Purchase Order]] agrees with the invoice; the missing 20 are a delivery gap, not an ordering gap.' },
 { id: 'q2', q: 'SAP did not block the invoice. What is the most defensible first statement to make?', options: [
 { id: 'a', label: '"SAP has a bug — blocking should have stopped this"' },
 { id: 'b', label: '"Whether it blocks depends on our configuration and tolerances — let me check those before blaming the system"' },
 { id: 'c', label: '"Blocking is always manual, so no configuration is needed"' }
 ], correct: 'b', why: 'Blocking behaviour depends on configuration and tolerances (Unverified). Claiming a control exists, or that it failed, before checking the setup is the mistake this lesson is built to avoid.' }
 ],
 modelAnswer: 'Compare the [[Purchase Order]], [[Goods Receipt]] and [[Supplier Invoice]]. 980 arrived against an invoice for 1,000, so pay the matched 980 or hold the invoice until CapCo corrects it. Then check whether the client\'s configuration and tolerances should have blocked the mismatch automatically — do not assume they should have.',
 rubric: [
 'I can name all five P2P steps in order without looking.',
 'I can say which leg of the [[Three-Way Match]] each document provides.',
 'I can explain why the invoice should follow the receipt, not the order.',
 'I can state that blocking depends on configuration and tolerances, and check before claiming.'
 ]
 },
 optionalLayers: {
 consultant: 'Ask the client: "When an invoice does not match the goods receipt, does it block automatically, warn, or go through? What tolerance is set, and who owns that setting?" Their answer reveals whether the control is configuration, policy, or nothing at all.',
 architect: 'Each step writes different documents in S/4HANA (requisition, purchase order, material document from the goods receipt, invoice, payment). A payables report built only from invoice headers will show what suppliers claim; a receiving report built only from purchase orders will show what was promised. Choose the document that matches the business question — and remember exact blocking behaviour is configuration-dependent (Unverified).',
 executive: 'The five steps are five control points. The three-way match is the control that stops paying for goods not received; whether it bites automatically depends on tolerances agreed with Finance. Governance starts with agreeing those rules, then enforcing the sequence in the system.'
 },
 reference: {
 cheat: <pre className="code"><code>{`ClearSpring carton purchase (business → SAP name)
1. Plant needs bottles → Purchase Requisition
2. Order sent to PackRight → Purchase Order (500 cartons)
3. Truck counted at dock → Goods Receipt (450 cartons)
4. PackRight bills → Supplier Invoice (claims 500)
5. Matched amount paid → Payment

Three-way match: Purchase Order ↔ Goods Receipt ↔ Supplier Invoice.
Pay for what arrived. Blocking depends on configuration and tolerances (Unverified).`}</code></pre>,
 interview: [
 { id: 'q1', level: 'Beginner', q: 'Walk me through Procure-to-Pay in plain English.', a: ['<b>Plain English:</b> we ask for it, we order it, it arrives, the supplier bills us, we pay.', '<b>SAP names:</b> Purchase Requisition → Purchase Order → Goods Receipt → Supplier Invoice → Payment.', '<b>Key distinction:</b> the order is a commitment and the receipt is evidence — pay against what arrived, not what was ordered.'] },
 { id: 'q2', level: 'Intermediate', q: 'What is the three-way match and why does it catch this case?', a: ['<b>Definition:</b> comparing the [[Purchase Order]], the [[Goods Receipt]] and the [[Supplier Invoice]] before payment.', '<b>In this case:</b> order says 500, receipt says 450, invoice says 500 — the receipt is the odd one out against the invoice, and the match exposes it.', '<b>Close with:</b> "Whether the system blocks automatically depends on our configuration and tolerances — I would check the setup rather than assume."'] }
 ]
 },
 sources: [
 { label: 'ClearSpring Water — fictional teaching company defined in this offline app; no external SAP documentation was consulted for these five generic business steps.', status: 'Unverified' }
 ],
 lastVerified: ''
}