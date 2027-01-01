/**
 * Level 0 — Plan-to-Produce: the heatwave and the missing caps.
 * Plain data, no JSX beyond the reference cheat sheet. Rendered by FlowLesson.
 *
 * Vocabulary rule: every SAP term used here is defined in `glossary`
 * in plain words before or when it first appears.
 * All SAP-specific claims are marked Unverified (offline build).
 */

const glossary = [
 { term: 'Plan-to-Produce', def: 'The full business process from seeing demand for a product to having it made and stored. Also called P2P planning (not to be confused with Procure-to-Pay, covered in lesson p2p1).', note: 'Business first: making more water because it is hot.' },
 { term: 'Demand Forecast', def: 'The estimate of how much product customers will want: here, more water and more caps because of a heatwave.', note: 'A forecast is an estimate, not an order.' },
 { term: 'Material Planning', def: 'The step that compares what is needed with what is in stock, and decides what to make or buy to cover the gap. The engine of Plan-to-Produce.' },
 { term: 'Stock Record', def: 'The system\'s claim about how much of a material is on hand. If the stock record is wrong, every plan built on it is wrong.' },
 { term: 'Production Order', def: 'The [[document]] that authorises making a product: what to make, how many, from which materials, by when.' },
 { term: 'Issue Materials', def: 'The step that takes components (bottle caps, preforms, labels) out of stock and charges them to the [[Production Order]].' },
 { term: 'Confirm Production', def: 'The step that reports what was actually made: quantities produced, scrap, time spent. It is the production run\'s receipt.' },
 { term: 'Receive Finished Goods', def: 'The step that puts completed product into stock, ready to sell. Stock goes up, the [[Production Order]] closes.' },
 { term: 'Document', def: 'A saved business record in SAP with a unique number. Each step creates its own document so you can trace the production run.' },
 { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where demand, planning, production and inventory are recorded.' },
 { term: 'SAP Datasphere', def: 'SAP\'s cloud data service used to read, copy, model and govern data coming from systems like S/4HANA.' },
 { term: 'Table', def: 'A structured list of rows and columns, like a spreadsheet sheet, inside a database.' }
]

export default {
 format: 'flow',
 id: 'ptp1',
 level: 'Level 0 · No SAP knowledge needed',
 title: 'Plan-to-Produce: a heatwave and the missing caps',
 subtitle: 'Follow one production run from forecast to finished bottles — business action first, SAP name second.',
 duration: '15 min',
 prerequisites: ['cs0'],
 objectives: [
 'Describe the six business actions in one production run from memory',
 'Match each business action to its SAP document or step name',
 'Explain why a wrong stock record makes planning order too little'
 ],
 problem: {
 title: 'A heatwave hits — demand jumps and bottle caps run short',
 situation: 'July heatwave. Water demand doubles and ClearSpring\'s production line is racing to fill bottles. One morning the line stops: bottle caps are gone far sooner than expected. The plant manager asks: how did caps get planned, ordered and consumed — and where did the plan go wrong?',
 predict: 'Before looking at any document, what should the first step of Plan-to-Produce have been?',
 choices: [
 { id: 'order', label: 'Order more caps from the supplier', hint: 'Hold that thought. Buying is step two of a plan — what comes before a purchase decision?' },
 { id: 'forecast', label: 'Estimate the demand, then compare it with stock', hint: 'Hold that thought. Assemble the six actions and see where the gap is calculated.' },
 { id: 'produce', label: 'Start production and worry about materials later', hint: 'Hold that thought. The line stopped — materials ran out before the run finished. Why?' }
 ],
 hint: 'Planning is a comparison: what customers will want vs what we already have. The difference drives every later step.'
 },
 puzzle: {
 mode: 'sequence',
 title: 'Puzzle: put the six business actions in order',
 instruction: 'Tap or press 1–6 on the actions in the order ClearSpring experiences them. The SAP name appears only after a correct move.',
 steps: [
 { id: 'forecast', label: 'Sales sees demand rising in the heatwave', business: 'Next month\'s water volume forecast doubles', sapName: 'Demand Forecast', hint: 'Start with the estimate of what customers will want.' },
 { id: 'mrp', label: 'The system compares need with stock', business: 'Too few caps found — a purchase is requested', sapName: 'Material Planning', hint: 'Which step turns the gap into a decision to make or buy?' },
 { id: 'po', label: 'A production run is authorised for bottled water', business: 'Make 2,000,000 bottles; caps on order', sapName: 'Production Order', hint: 'Before anyone touches the line, someone must authorise the run.' },
 { id: 'issue', label: 'Preforms and labels leave the warehouse', business: 'Components charged to the run', sapName: 'Issue Materials', hint: 'The line needs its inputs pulled from stock.' },
 { id: 'confirm', label: 'The shift reports what it actually made', business: 'Bottles filled, some scrap logged', sapName: 'Confirm Production', hint: 'How does the system learn the run actually happened?' },
 { id: 'gr', label: 'Finished water goes into the warehouse', business: 'Stock of finished goods increases', sapName: 'Receive Finished Goods', hint: 'Finish with sellable product in stock and the run closed.' }
 ],
 success: 'You just built a [[Plan-to-Produce]] process. Each step is a saved [[document]] with its own number, traceable from forecast to shelf.'
 },
 explanation: {
 analogy: {
 title: 'a kitchen prep list before a party',
 text: 'You expect 40 guests (the [[Demand Forecast]]). You check the cupboards (the [[Stock Record]]) and find enough pasta but only half the napkins needed ([[Material Planning]]). You write a prep card to cook 40 portions ([[Production Order]]) and raise a purchase request for the napkins you lack — buying napkins is a purchase request, not a Production Order. You take ingredients off the shelf ([[Issue Materials]]), cook and taste-test ([[Confirm Production]]), then plate and store the meals ([[Receive Finished Goods]]). [[SAP S/4HANA]] works the same way: each action is a [[document]], and the prep card is the plan everything else follows.',
 breaksDown: 'A kitchen prep list can be scribbled and ignored; SAP keeps documents linked and auditable. But the plan is only as good as the cupboard count: if the [[Stock Record]] says you have more napkins than you do, the plan under-orders and the party runs out — exactly what happens to ClearSpring\'s caps. Stock accuracy is a discipline, not a system feature (Unverified against current SAP docs).'
 },
 why: 'Production cannot start on a guess. Forecasting says what will be wanted; comparing with stock says what is missing; the production run says what to do about it; and each recorded step means the next plan starts from the truth.',
 how: 'In [[SAP S/4HANA]], the [[Demand Forecast]] feeds [[Material Planning]], which finds the gap: too few caps, so a purchase is requested; for bottled water, a [[Production Order]] authorises the run. [[Issue Materials]] consumes components, [[Confirm Production]] reports the actual run, and [[Receive Finished Goods]] puts finished product into stock. The whole chain depends on the [[Stock Record]] being right — a wrong count propagates silently into every later step (Unverified). Later, [[SAP Datasphere]] can read or copy those records for reporting, but the business actions happen in S/4HANA first.',
 sapTerms: [
 '[[Plan-to-Produce]] — the name of this whole six-step process.',
 '[[Demand Forecast]] and [[Material Planning]] — the two steps that decide what must happen.',
 '[[Production Order]], [[Issue Materials]], [[Confirm Production]], [[Receive Finished Goods]] — the four steps that execute it.',
 '[[SAP S/4HANA]] is where the run lives; [[SAP Datasphere]] is where analysts later analyse it.'
 ],
 alasqlNote: 'This lesson uses plain prose and tables, not a SQL sandbox. SAP transaction codes, table names and planning behaviour are not covered here and remain Unverified against current SAP documentation.'
 },
 glossary,
 failureScenario: {
 title: 'The stock record is wrong, so planning requests too few caps',
 setup: 'ClearSpring expects a heatwave and a doubled forecast. Caps sit in a rack, but nobody counted them properly last month: the [[Stock Record]] says 300,000 caps when only 80,000 are really there.',
 breakAction: '[[Material Planning]] runs against the inflated stock record, sees a smaller gap than reality, and requests a smaller purchase of caps.',
 consequence: 'Halfway through the run the line stops: the real cap count was never there. Emergency orders, idle labour and late deliveries follow. The forecast was right and the plan was right — the [[Stock Record]] underneath them was wrong, and the system had no way to know.',
 fix: 'Make the [[Stock Record]] trustworthy before trusting the plan: cycle counts at the caps rack, quick counts after known movements, and investigate variances instead of adjusting them away. When planning output looks wrong, check the stock record first — it is the input every later step inherits.'
 },
 breakLab: undefined,
 assessment: {
 scenario: 'A rival plant runs the same heatwave playbook but keeps clean stock counts. Their forecast is more conservative than ClearSpring\'s, yet they never stop the line. Their manager asks why.',
 questions: [
 { id: 'q1', q: 'What is the most likely difference behind their results?', options: [
 { id: 'a', label: 'Their [[Stock Record]] is accurate, so their smaller forecast still produces a realistic plan' },
 { id: 'b', label: 'Their forecast is magic — they can see the future better' },
 { id: 'c', label: 'They skip [[Material Planning]] and order by feel' }
 ], correct: 'a', why: 'Planning quality is bounded by the [[Stock Record]]. A conservative forecast on accurate stock beats an ambitious forecast on wrong stock.' },
 { id: 'q2', q: 'ClearSpring\'s caps ran out mid-run. Which single input, if fixed, most directly prevents this?', options: [
 { id: 'a', label: 'The [[Demand Forecast]] — forecast lower next time' },
 { id: 'b', label: 'The [[Stock Record]] for caps — count it before planning runs' },
 { id: 'c', label: 'The [[Production Order]] — authorise more runs' }
 ], correct: 'b', why: 'The gap calculation consumed the wrong stock number. Fixing the count fixes the plan; lowering the forecast only hides the defect.' }
 ],
 modelAnswer: 'The rival plant\'s stock counts are accurate, so even a conservative forecast produces a plan that matches reality. ClearSpring\'s failure is upstream of planning quality: the [[Stock Record]] said 300,000 caps and reality held 80,000. Cycle-count the caps rack, investigate variances, and only then trust [[Material Planning]] output.',
 rubric: [
 'I can name all six steps in order without looking.',
 'I can say which step turns a gap into a production or purchase decision.',
 'I can explain why a wrong stock record corrupts every later step.',
 'I can distinguish planning quality from stock accuracy.'
 ]
 },
 optionalLayers: {
 consultant: 'Ask the client: "How often is the caps rack counted, and who owns the variance when counts disagree with the system?" Their answer reveals whether planning failures are planning failures or stock-accuracy failures in disguise.',
 architect: 'The chain writes different documents in S/4HANA (forecast/plan runs, production order, material documents for issues and receipts, confirmations). A reporting model joining only production orders shows authorised work; joining confirmations and goods receipts shows completed work. For a "why did we run out" question, start at the [[Stock Record]] and the planning run inputs, not the order itself (Unverified).',
 executive: 'The six steps are six control points, but one number underpins all of them: the stock record. Governance here is inventory discipline — counts, variances and ownership — not more planning software.'
 },
 reference: {
 cheat: <pre className="code"><code>{`ClearSpring heatwave run (business → SAP name)
1. Demand doubles → Demand Forecast
2. Need vs stock compared → Material Planning (too few caps → purchase requested)
3. Water run authorised → Production Order
4. Components pulled from stock → Issue Materials
5. Shift reports actual output → Confirm Production
6. Finished water stored → Receive Finished Goods

Root cause rule: wrong Stock Record → wrong plan → line stops.
Count first, plan second. (Unverified against current SAP docs.)`}</code></pre>,
 interview: [
 { id: 'q1', level: 'Beginner', q: 'Walk me through Plan-to-Produce in plain English.', a: ['<b>Plain English:</b> we guess the demand, check what we have, decide the gap, authorise a run, consume materials, report the run, store the result.', '<b>SAP names:</b> Demand Forecast → Material Planning → Production Order → Issue Materials → Confirm Production → Receive Finished Goods.', '<b>Key distinction:</b> the forecast is an estimate and the stock record is a claim — the plan is only as true as both.'] },
 { id: 'q2', level: 'Intermediate', q: 'Planning ordered too few caps. Where do you look first?', a: ['<b>First:</b> the [[Stock Record]] the planning run consumed. An inflated count shrinks the visible gap.', '<b>Then:</b> the forecast and the planning parameters — but only after the stock number is verified.', '<b>Close with:</b> "I would cycle-count before I re-plan — re-planning on wrong stock just produces a confidently wrong plan."'] }
 ]
 },
 sources: [
 { label: 'ClearSpring Water — fictional teaching company defined in this offline app; no external SAP documentation was consulted for these six generic business steps.', status: 'Unverified' }
 ],
 lastVerified: ''
}