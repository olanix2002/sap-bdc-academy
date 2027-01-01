/**
 * Level 0 — How ClearSpring Water sells one order.
 * Plain data, no JSX. Rendered by FlowLesson.
 *
 * Vocabulary rule: every SAP term used here is defined in `glossary`
 * in plain words before or when it first appears.
 */
import { CS_EVENT_LOG, CS_SALES_ORDER } from '../../lib/samples.js'

const glossary = [
  { term: 'Sales Order', def: 'The [[document]] that records what a customer agreed to buy: which product, how many, what price.', note: 'Business first: a confirmed customer order. It does not move stock.' },
  { term: 'Delivery', def: 'The [[document]] that plans the physical shipment: what to pick, pack and send, and from which warehouse.' },
  { term: 'Goods Issue', def: 'The step that posts stock out of the warehouse. In this simplified example, ownership transfers here — in real life, when ownership transfers depends on the contract terms (for example Incoterms), not on the warehouse step alone.' },
  { term: 'Billing Document', def: 'The invoice sent to the customer. In this simplified example it creates revenue and a receivable (money the customer owes). In real life, when revenue is recognised depends on contract terms and accounting rules.' },
  { term: 'Payment', def: 'Money received from the customer, recorded in accounting. It clears the [[receivable]].' },
  { term: 'Document', def: 'A saved business record in SAP with a unique number. Each step creates its own document so you can trace the order.' },
  { term: 'Receivable', def: 'Money a customer owes ClearSpring after an invoice is sent but before it is paid.' },
  { term: 'Order-to-Cash', def: 'The full business process from taking a customer order to receiving the payment. Also called O2C.' },
  { term: 'SAP S/4HANA', def: 'SAP\'s enterprise business system where orders, deliveries, inventory and accounting are recorded.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service used to read, copy, model and govern data coming from systems like S/4HANA.' },
  { term: 'Table', def: 'A structured list of rows and columns, like a spreadsheet sheet, inside a database.' }
]

export default {
  format: 'flow',
  id: 'cs0',
  level: 'Level 0 · No SAP knowledge needed',
  title: 'How ClearSpring Water sells one order',
  subtitle: 'Follow one order from a phone call to a paid invoice — business action first, SAP name second.',
  duration: '15 min',
  prerequisites: [],
  objectives: [
    'Describe the five business actions in one customer order from memory',
    'Match each business action to its SAP document name',
    'Explain what data changes at each step and why the order matters'
  ],
  problem: {
    title: 'Northgate Grocers calls ClearSpring Water',
    situation: 'ClearSpring Water makes bottled water and sells it to retailers. Northgate Grocers orders 40 cases of ClearSpring Still Water 24x500ml for $960.00. One person takes the call. Another picks the cases in the warehouse. A driver loads the truck. Someone sends an invoice. A week later the money arrives.',
    predict: 'Right now, has ClearSpring lost any water, or earned any revenue?',
    choices: [
      { id: 'both', label: 'Both — the order is confirmed, so stock and revenue are updated', hint: 'Hold that thought. An order is a promise; watch what actually changes at each step.' },
      { id: 'neither', label: 'Neither — a confirmed order is only a promise until later steps happen', hint: 'Hold that thought. Assemble the five actions and see when stock and money really move.' },
      { id: 'stock', label: 'Stock left already, but no revenue yet', hint: 'Hold that thought. Check which action comes before the warehouse picks anything.' }
    ],
    hint: 'Every step creates a separate business record. The order of those records is the whole process.'
  },
  puzzle: {
    mode: 'sequence',
    title: 'Puzzle: put the five business actions in order',
    instruction: 'Tap or press 1–5 on the actions in the order ClearSpring and Northgate experience them. The SAP name appears only after a correct move.',
    steps: [
      { id: 'order', label: 'Northgate places the order', business: '40 cases of Still Water 24x500ml', sapName: 'Sales Order', hint: 'Start with what the customer does before anyone touches the warehouse.' },
      { id: 'delivery', label: 'Warehouse plans and picks the cases', business: '40 cases staged for shipment', sapName: 'Delivery', hint: 'Something must exist before stock can leave: the plan to ship.' },
      { id: 'gi', label: 'Truck leaves the warehouse', business: 'Our stock drops by 40 cases', sapName: 'Goods Issue', hint: 'When does ClearSpring stop owning the water?' },
      { id: 'billing', label: 'ClearSpring sends the invoice', business: 'Northgate now owes $960.00', sapName: 'Billing Document', hint: 'After the customer has the water, we ask them to pay.' },
      { id: 'payment', label: 'Northgate pays the invoice', business: '$960.00 lands in the bank', sapName: 'Payment', hint: 'Finish with the money arriving and the debt cleared.' }
    ],
    success: 'You just built an [[Order-to-Cash]] process. Each step is a saved [[document]] with its own number, traceable back to CS-900001.'
  },
  explanation: {
    analogy: {
      title: 'a five-step handover with receipts',
      text: 'Think of shipping a parcel. You write the order on paper (receipt 1). The warehouse writes a packing slip (receipt 2). The driver signs when the box leaves the dock (receipt 3). You mail the bill (receipt 4). The customer pays and you stamp the bill paid (receipt 5). SAP [[SAP S/4HANA]] works the same way: each receipt is a [[document]], and the numbers link them together.',
      breaksDown: 'A paper receipt can be lost or rewritten; SAP documents stay linked and auditable. Also, real companies can split one order into several deliveries and invoices. Most importantly, this lesson assumes a simple delivery-related sale: when ownership transfers and when revenue is recognised depend on contract terms and accounting rules, not automatically on the warehouse or invoice step. (Unverified against current SAP docs.)'
    },
    why: 'Businesses need to know at every moment: what did the customer ask for, what did we ship, do they owe us money, and have we been paid? Separating the five steps answers those five different questions without mixing them up.',
    how: 'In [[SAP S/4HANA]], the [[Sales Order]] holds what was agreed. The [[Delivery]] plans the shipment. [[Goods Issue]] reduces inventory. [[Billing Document]] is the invoice and [[Payment]] clears the money owed. In this simplified teaching case we treat billing as creating revenue and a [[receivable]]; in a real engagement, ownership transfer and revenue timing depend on contract terms and accounting rules. Later, [[SAP Datasphere]] can read or copy those records for reporting, but the business actions happen in S/4HANA first.',
    sapTerms: [
      '[[Order-to-Cash]] (O2C) — the name of this whole five-step process.',
      '[[Sales Order]], [[Delivery]], [[Billing Document]] — the three main saved [[document]] types.',
      '[[Goods Issue]] and [[Payment]] — the two steps where stock and cash actually change.',
      '[[SAP S/4HANA]] is where the order lives; [[SAP Datasphere]] is where analysts later analyse it.'
    ],
    alasqlNote: 'The event list in this lesson runs on AlaSQL inside your browser. AlaSQL is a simulation and differs from SAP HANA SQL — it teaches the sequence of business records, not S/4HANA transaction code or table internals.'
  },
  glossary,
  failureScenario: {
    title: 'The invoice goes out before the truck leaves',
    setup: 'ClearSpring has recorded sales order CS-900001 for 40 cases to Northgate Grocers. The warehouse has not picked or shipped anything yet.',
    breakAction: 'Someone creates the [[Billing Document]] immediately, skipping the [[Delivery]] and [[Goods Issue]] steps.',
    consequence: 'In this simplified delivery-related scenario, ClearSpring books $960 of revenue and a [[receivable]] for water that is still sitting in its own warehouse. If the shipment is later cancelled, staff must reverse the invoice and correct the accounts. Whether that is an accounting error in a real company depends on the contract terms and accounting rules — confirm those before designing the process.',
    fix: 'Keep the sequence for this scenario: [[Delivery]] and [[Goods Issue]] first, then [[Billing Document]]. Every document points back to the order, so an auditor can trace the shipment and the invoice. Agree the actual ownership-transfer and revenue-recognition rules with Finance and Legal.'
  },
  breakLab: <EventTable />,
  assessment: {
    scenario: 'A new retailer, Harbour Café, orders 10 cases of ClearSpring Sparkling Water for $240.00. You receive a message: "We got the invoice, but the truck never came."',
    questions: [
      { id: 'q1', q: 'Which step was skipped or done too early?', options: [
        { id: 'a', label: 'Sales Order' }, { id: 'b', label: 'Goods Issue' }, { id: 'c', label: 'Payment' }
      ], correct: 'b', why: 'If the customer received an invoice but no truck arrived, [[Goods Issue]] did not happen — the [[Billing Document]] was created too early.' },
      { id: 'q2', q: 'What does ClearSpring still have on its books after the early invoice?', options: [
        { id: 'a', label: 'Both the 10 cases of stock and a receivable for $240' }, { id: 'b', label: 'Neither stock nor revenue' }, { id: 'c', label: 'A payment from Harbour Café' }
      ], correct: 'a', why: 'In this simplified delivery-related case, stock never left so inventory was not reduced, while the invoice created revenue and a [[receivable]] — so both appear at once. In practice, check the contract terms and accounting rules first.' }
    ],
    modelAnswer: 'In this simplified delivery-related case, billing before [[Goods Issue]] creates revenue and a receivable for stock ClearSpring still owns. Confirm the contract terms and accounting rules with Finance; if delivery-related, reverse the [[Billing Document]], complete the [[Delivery]] and [[Goods Issue]], then re-bill.',
    rubric: [
      'I can name all five steps in order without looking.',
      'I can say what changes at each step: promise → plan → stock leaves → invoice → cash arrives.',
      'I can explain why billing before goods issue overstates revenue.',
      'I can point to the [[document]] numbers that link the steps together.'
    ]
  },
  optionalLayers: {
    consultant: 'Ask the client: "Can an invoice ever be created before the goods leave your dock, and what do the contract terms and accounting rules say about ownership transfer and revenue recognition?" Their answer reveals whether billing is delivery-related or order-related, and where the revenue-recognition risk sits.',
    architect: 'Each step writes to different tables in S/4HANA (order header and item, delivery header and item, material document, accounting document). A reporting model built by joining only the order header will show promised revenue, not shipped revenue — choose the document that matches the business question.',
    executive: 'The five steps are five control points. Skipping or reordering them can create audit findings and cash disputes; whether revenue is overstated depends on contract terms and accounting rules. Governance starts with agreeing those rules with Finance, then enforcing the sequence in the system.'
  },
  reference: {
    visuals: <EventTable />,
    cheat: <pre className="code"><code>{`ClearSpring one-order flow (business → SAP name)
1. Customer orders        → Sales Order       (CS-900001)
2. Warehouse picks        → Delivery          (CS-DEL-80001)
3. Truck leaves           → Goods Issue       (stock decreases)
4. Invoice sent           → Billing Document  (CS-INV-900001)
5. Customer pays          → Payment           (CS-PAY-70001)

Rule: in this delivery-related teaching case, goods issue comes before billing.
Real timing depends on contract terms and accounting rules.`}</code></pre>,
    interview: [
      { id: 'q1', level: 'Beginner', q: 'Walk me through Order-to-Cash in plain English.', a: ['<b>Plain English:</b> the customer orders, we pick and ship, we invoice, they pay.', '<b>SAP names:</b> Sales Order → Delivery → Goods Issue → Billing Document → Payment.', '<b>Key distinction:</b> in this simplified delivery-related case, Goods Issue changes stock, Billing creates the receivable and Payment clears it — real ownership and revenue timing depend on contract terms and accounting rules.'] }
    ]
  },
  sources: [
    { label: 'ClearSpring Water — fictional teaching company defined in this offline app; no external SAP documentation was consulted for these five generic business steps.', status: 'Unverified' }
  ],
  lastVerified: ''
}

function EventTable() {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-edge bg-ink/60 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-400">
        ClearSpring order CS-900001 · what actually happens (simulated AlaSQL data)
      </div>
      <div className="overflow-x-auto">
        <table className="data text-xs">
          <thead><tr><th>#</th><th>Business action</th><th>SAP name</th><th>Document</th><th>What changes</th></tr></thead>
          <tbody>
            {CS_EVENT_LOG.map(r => <tr key={r.STEP}>
              <td className="mono text-brand">{r.STEP}</td><td>{r.BUSINESS_ACTION}</td>
              <td className="font-semibold text-white">{r.SAP_NAME}</td>
              <td className="mono">{r.DOCUMENT}</td><td>{r.DATA_CHANGE}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <p className="border-t border-edge px-3 py-2 text-[11px] text-slate-500">
        Simulated rows: {CS_SALES_ORDER[0].KUNNR} · {CS_SALES_ORDER[0].MATNR} · {CS_SALES_ORDER[0].KWMENG} cases · {CS_SALES_ORDER[0].WAERK} {CS_SALES_ORDER[0].NETWR.toFixed(2)}. AlaSQL is a simulation and differs from SAP HANA SQL.
      </p>
    </div>
  )
}
