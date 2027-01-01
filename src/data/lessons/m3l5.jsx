/**
 * Module 3, Lesson 5 — Task Chains: orchestration, dependencies, retry & failure alerts
 * Converted to the flow format (m2l1 template): same id `m3l5`, so the hash
 * URL, completedLessons.m3l5 and bookmarks stay connected. Diagrams in
 * "Name it" (visuals), the sequencing lab in "Practice", cheat sheet +
 * interview in Reference. All labs are simulations, not real SAP Datasphere.
 */
import { useState } from 'react'
import { Check, X, RotateCcw } from 'lucide-react'
import { G } from '../../components/Glossary.jsx'
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
  { term: 'Task Chain', def: 'An ordered set of steps with dependencies, run on a schedule, with retry and alerting. A consumer at 06:00 either sees a complete, consistent night\'s work or sees yesterday\'s — never half of tonight\'s.' },
  { term: 'Dependency', def: 'An explicit "must finish first" link between chain steps. If two steps touch the same object, they need a dependency — "it usually finishes first" is not a dependency.' },
  { term: 'Retry', def: 'Re-running the FAILED STEP (not the whole night) after a transient fault: a few attempts with a delay. Retrying a non-transient failure 50 times is just a slower phone call.' },
  { term: 'Alert', def: 'The second knob: a named human/channel notified when retries are exhausted or a real fault occurs (permission revoked, data-quality gate failed). Not a mailbox nobody reads.' },
  { term: 'Parallel Branch', def: 'Steps that do not read each other\'s output run beside each other inside one chain — serialization by habit is a hidden tax. In this lesson: the DAC refresh runs beside the fact build, and both gate the exposure.' },
  { term: 'Exposure', def: 'The publish step: exposed views / analytic models update only when data AND security are ready, so no consumer sees new semantics over old (or unsecured) data.' },
  { term: 'Replication Flow', def: 'The chain\'s first step here: S/4 VBAK/VBAP delta load — the courier arrives with fresh news; nothing prints until it does.' },
  { term: 'Data Flow', def: 'Cleanse + conform the replicated tables — editing and typesetting in the newspaper analogy.' },
  { term: 'Transformation Flow', def: 'Build the persisted aggregated fact table — heavy transform, written for consumers.' },
  { term: 'DAC', def: 'Data Access Control — its permission entities must be refreshed before exposure, so the night\'s security rows are current when consumers arrive. (Lesson 3.4.)' },
  { term: 'dsp CLI', def: 'The Datasphere command line: trigger runs, list logs, inspect a failed step, retry only the failed step, and wire ALERT greps into cron/CI. Command names are illustrative for this offline build.', note: 'Unverified against current SAP documentation.' },
  { term: 'SLA', def: 'The morning deadline (e.g. dashboard ready by 06:00). When physics wins, split the chain so the SLA-critical subset publishes first — protection by design, not heroics.' },
  { term: 'Atomic Swap', def: 'Publish-new-pointer pattern so consumers never read a partially written table — a hardening option for the exposure step.' },
  { term: 'SAP Datasphere', def: 'SAP\'s cloud data service where [[Task Chain]]s orchestrate replication, flows, DAC refresh and exposure nightly.' }
]

const STEPS = [
  { id: 'rep', label: 'Replication Flow: S/4 VBAK/VBAP delta load', note: 'must finish first — everything reads its output' },
  { id: 'df', label: 'Data Flow: cleanse + conform the replicated tables', note: 'depends on the replication output being fresh' },
  { id: 'tf', label: 'Transformation Flow: build the aggregated fact table', note: 'heavy transform, persisted for consumers' },
  { id: 'dac', label: 'Refresh DAC permission entities', note: 'security rows must be current before exposure' },
  { id: 'exp', label: 'Update exposed views / analytic models', note: 'publish semantics once data + security are ready' }
]
const CORRECT_ORDER = ['rep', 'df', 'tf', 'dac', 'exp']

function SeqLab() {
  const [pool, setPool] = useState(() => [...STEPS].sort(() => (Math.random() - 0.5)))
  const [placed, setPlaced] = useState([])
  const [checked, setChecked] = useState(false)

  const place = s => { setPlaced(p => [...p, s.id]); setPool(p => p.filter(x => x.id !== s.id)); setChecked(false) }
  const removeAt = i => { const s = placed[i]; setPlaced(p => p.filter((_, j) => j !== i)); setPool(p => [...p, s]); setChecked(false) }
  const reset = () => { setPlaced([]); setPool([...STEPS].sort(() => (Math.random() - 0.5))); setChecked(false) }
  const score = placed.filter((id, i) => id === CORRECT_ORDER[i]).length

  return (
    <div className="card p-4">
      <p className="mb-3 text-sm text-slate-400">
        Order the nightly run. Click steps in the order the task chain should execute them (click a placed step to undo).
        Think: what must be <b>fresh</b> before the next step can safely read it?
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase text-slate-500">Unplaced</p>
          <div className="space-y-1.5">
            {pool.map(s => (
              <button key={s.id} onClick={() => place(s)} className="block w-full rounded-lg border border-edge bg-ink/60 px-3 py-2 text-left text-xs text-slate-200 hover:border-brand/60">
                {s.label}
              </button>
            ))}
            {pool.length === 0 && <p className="text-xs text-slate-600">all placed</p>}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase text-slate-500">Chain order (1 → 5)</p>
          <div className="space-y-1.5">
            {placed.map((id, i) => {
              const s = STEPS.find(x => x.id === id)
              const ok = checked && id === CORRECT_ORDER[i]
              const bad = checked && id !== CORRECT_ORDER[i]
              return (
                <button key={id} onClick={() => removeAt(i)} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs ${ok ? 'border-good/60 bg-good/5 text-good' : bad ? 'border-bad/60 bg-bad/5 text-bad' : 'border-edge bg-ink/60 text-slate-200'}`}>
                  <span className="font-mono font-bold">{i + 1}.</span>
                  <span className="flex-1">{s.label}</span>
                  {checked && (ok ? <Check size={13} /> : <X size={13} />)}
                </button>
              )
            })}
            {placed.length === 0 && <p className="text-xs text-slate-600">click steps on the left to build the chain</p>}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        {placed.length === STEPS.length && !checked && (
          <button className="btn-primary !py-1.5 !text-xs" onClick={() => setChecked(true)}>Check order</button>
        )}
        {checked && <span className="text-sm font-semibold text-white">{score}/{STEPS.length} in the right position</span>}
        <button className="btn-ghost !py-1.5 !text-xs" onClick={reset}><RotateCcw size={12} /> Reset</button>
      </div>
      {checked && score < STEPS.length && (
        <p className="mt-2 text-xs text-slate-400">
          Hint: the chain is a dependency chain — replication feeds the Data Flow, the Data Flow feeds the persisted
          fact, and security + exposure come last so consumers never see a half-built night.
        </p>
      )}
    </div>
  )
}

const visuals = (
  <>
    <Section title="A nightly orchestration, with a failure path">
      <Mermaid
        chart={`flowchart TD
S[Schedule 01:00] --> R[Replication Flow<br/>S/4 VBAK/VBAP deltas]
R --> D[Data Flow<br/>cleanse + conform]
D --> T[Transformation Flow<br/>persist aggregated fact]
D --> DAC[Refresh DAC permission entities]
T --> E[Update exposed views / models]
DAC --> E
R -.->|"fail"| A1["Retry x3, then alert<br/>JOB alert / email"]
T -.->|"fail"| A1
E -.->|"fail"| A1
style R fill:#E8F1FF,stroke:#4FA8FF
style D fill:#E8F1FF,stroke:#4FA8FF
style T fill:#FFF6DE,stroke:#F0AB00
style DAC fill:#FFF6DE,stroke:#F0AB00
style E fill:#EAFBF3,stroke:#3DD68C
style A1 fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
        caption="Note the parallel branch: the DAC refresh does not depend on the fact-table build, so it runs beside it — and both gate the exposure. Failure retries the STEP and alerts a human; consumers see yesterday's data, not half of tonight's."
      />
    </Section>
    <Section title="What a chain coordinates">
      <p className="mb-3 text-sm text-slate-300">
        Remote Table replications, <G>Data Flow</G>s, <G>Transformation Flow</G>s and view persists each run fine alone. The
        <G>Task Chain</G> is what makes them a <b>pipeline with a contract</b>: run in order, stop on failure, retry the
        failed step (not the whole night), and alert a human when retries are exhausted — instead of a queue of
        independent jobs and a phone call at 07:00.
      </p>
    </Section>
    <Callout kind="tip" title="Design rule">
      Chain the <b><G>Dependency</G></b>, not the <b>clock</b>. Steps that do not depend on each other should not be serialized
      "because the chain is sequential anyway" — <G>Parallel Branch</G>es inside one chain are how you keep a long night short.
    </Callout>
    <Callout kind="note" title="Retry vs. alert — the two knobs">
      <b><G>Retry</G></b> covers transient faults (source briefly unreachable, network blip): retry the failed step a few times
      with a delay. <b><G>Alert</G></b> covers real faults (source table locked, permission revoked, data quality gate failed):
      a human must decide. Retrying a non-transient failure 50 times is just a slower phone call.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <SeqLab />
    <Callout kind="note" title="Why this order">
      Freshness flows downhill: replication (source truth) → cleanse (conformed data) → persist (consumer-ready fact).
      The DAC refresh is independent of the fact build — that is the parallel branch — but both must land before the
      exposure updates, so no consumer sees new semantics over old (or unsecured) data.
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="dsp CLI — trigger and monitor runs">
      <Code lang="bash" title="Task chain operations from the CLI">
        {`# Trigger a chain run (schedule-independent, on demand)
dsp task-chain run --space my_space --id nightly_sales

# List recent runs + status (RUNNING / SUCCESSFUL / FAILED)
dsp task-chain logs --space my_space --id nightly_sales --limit 5

# Inspect a failed step's log
dsp task-chain log --space my_space --run <run_id> --step "Data Flow: cleanse"

# Retry only the failed step (not the whole chain)
dsp task-chain retry --space my_space --run <run_id> --step "Data Flow: cleanse"

# Monitor pattern for cron / CI:
dsp task-chain logs --space my_space --id nightly_sales --limit 1 \\
| grep -q FAILED && echo "ALERT: nightly chain failed" >&2`}
      </Code>
    </Section>
    <Section title="Chain design checklist">
      <CompareTable
        columns={['Decision', 'Default answer']}
        rows={[
          ['What gates the exposure step?', 'Fact persist AND DAC refresh both complete'],
          ['Retry policy', '3 attempts, 5-min delay, on transient faults only'],
          ['Alert target', 'A named human/channel, not a mailbox nobody reads'],
          ['Parallelism', 'Branch steps that do not read each others output'],
          ['Failure semantics', 'Consumers keep seeing yesterday — never half-tonight']
        ]}
      />
    </Section>
    <Callout kind="tip" title="One-liner">
      "The chain encodes dependencies, not just a clock: replication feeds the flows, the flows feed the fact, security
      and exposure gate the publish. Retry the step, not the night; alert a human when retries run out; and consumers
      always see a complete snapshot — yesterday's or tonight's, never half of tonight's."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What does a Task Chain add over scheduling each job separately?',
    a: [
      '<b>Dependencies:</b> steps run in a defined order — the exposure cannot run before the fact table is written.',
      '<b>Failure semantics:</b> the chain stops and retries the failed step; independent schedules keep running and can leave consumers with half-built data.',
      '<b>One contract:</b> one schedule, one run history, one alert path — instead of N jobs and archaeology to reconstruct the night.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'When should a step retry, and when should it alert instead?',
    a: [
      '<b>Retry:</b> transient faults — source briefly unreachable, network blip, lock timeout. A few attempts with a delay.',
      '<b>Alert:</b> real faults — permission revoked, data-quality gate failed, table locked for maintenance. Retrying cannot fix these.',
      '<b>Land it:</b> "Retrying a non-transient failure fifty times is just a slower phone call. The chain needs both knobs."'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'The 06:00 dashboard showed a half-loaded number and no job reported failure. What went wrong?',
    a: [
      '<b>Diagnosis:</b> a missing dependency — the exposure/consumption step ran while the fact build was still writing, or two jobs shared an object with no declared order.',
      '<b>The fix:</b> make the dependency explicit in the chain; "it usually finishes first" is not a dependency.',
      '<b>Hardening:</b> gate the exposure on BOTH upstream branches (fact persist and security refresh), and consider an atomic swap (publish-new-pointer) so consumers never read a partially written table.',
      '<b>Why it matters:</b> no error was raised because every individual job succeeded — the failure was in the ordering, which only the chain can see.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Design the nightly chain for: S/4 delta replication, cleansing, persisted fact, DAC refresh, and exposure — including what happens when replication fails at 01:30.',
    a: [
      '<b>Structure:</b> replication → Data Flow → Transformation Flow (persist) with DAC refresh as a parallel branch; exposure gated on both branches completing.',
      '<b>On replication failure:</b> retry x3 with delay; if still failing, alert the named owner. Downstream steps do NOT run.',
      '<b>Consumer impact:</b> they keep seeing the complete data of the previous night — degraded freshness, never broken correctness.',
      '<b>Recovery:</b> when replication is fixed, rerun the chain (or the failed step + dependents) before the morning window; document the cut-off time after which you rerun vs. accept yesterday.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Your chain has 12 steps and runs 4 hours, regularly missing the 06:00 SLA. How do you attack it?',
    a: [
      '<b>Measure first:</b> per-step durations from the run history — the bottleneck is rarely where you guess (usually one heavy persist, not the "simple" joins).',
      '<b>Parallelize honestly:</b> steps that do not read each others output become parallel branches — serialization by habit is a hidden tax.',
      '<b>Reduce work:</b> delta-only where possible (replication flows), incremental persists instead of full rebuilds, and push computation down where the source can execute it.',
      '<b>Then renegotiate:</b> if physics wins, either move the schedule earlier, or split the chain so the SLA-critical subset publishes first and the rest follows — SLA protection by design, not by heroics.',
      '<b>Why senior:</b> measure → parallelize → reduce → renegotiate, in that order, and never "add more retries".'
    ],
    followup: 'Expect "how do you prove the SLA?" — chain run history + alerting on projected overrun (e.g. alert if the chain is still running at 05:00), not just on failure.'
  }
]

export default {
  format: 'flow',
  id: 'm3l5',
  level: 'Module 3 · Modelling & Semantics',
  title: 'Task Chains',
  subtitle: 'The nightly production line — dependencies, parallel branches, step-level retry, and alerts that reach a human. Sequencing lab + dsp CLI included.',
  duration: '15 min',
  prerequisites: ['m3l4'],
  objectives: [
    'Encode dependencies, not the clock — and parallelize steps that do not read each other\'s output',
    'Apply the two knobs: retry transient faults at the step level, alert humans on real faults',
    'Gate exposure on BOTH upstream branches so consumers never see half-tonight',
    'Attack a missing SLA in order: measure → parallelize → reduce → renegotiate'
  ],
  problem: {
    title: 'The 06:00 dashboard that showed a half-loaded number',
    situation: 'ClearSpring Water\'s morning dashboard shows a half-loaded revenue number at 06:00 — and no job reported failure. Every individual step succeeded; the problem was the ordering: the [[Exposure]] step ran while the fact build was still writing, because nobody declared a [[Dependency]]. A [[Task Chain]] exists precisely to make ordering a first-class contract: steps, dependencies, a schedule, a [[Retry]] policy, and an [[Alert]] when retries run out.',
    predict: 'Why did no job report failure?',
    choices: [
      { id: 'order', label: 'Every step succeeded individually — the failure was in the ordering, which only the chain can see', hint: 'Hold that thought. Independent jobs have no concept of "too early".' },
      { id: 'silent', label: 'The alerting silently failed', hint: 'Hold that thought. Nothing was broken enough to alert — success/failure per job was honest; the contract was missing.' },
      { id: 'data', label: 'The source data was half-written', hint: 'Hold that thought. The source replication completed; the exposure consumed a table mid-write.' }
    ],
    hint: 'If two steps touch the same object, they need an explicit dependency — "it usually finishes first" is not a dependency.'
  },
  puzzle: {
    mode: 'choice',
    title: 'Puzzle: the two knobs and the gates',
    instruction: 'Tap one answer per decision. Wrong answers explain why.',
    decisions: [
      {
        id: 'retry', question: 'At 01:30 the S/4 source is briefly unreachable. What should the replication step do?',
        options: [
          { id: 'r', label: 'Retry the failed step a few times with a delay', correct: true, why: 'Transient fault — retry the STEP, not the whole night. If retries exhaust, alert the named owner.' },
          { id: 'a', label: 'Alert immediately — humans decide', hint: 'Alerting on every blip trains people to ignore alerts. Retries exist for transient faults.' },
          { id: 'n', label: 'Skip the step and let downstream run on stale data', hint: 'Downstream reads its output — skipping breaks the contract silently.' }
        ],
        reveal: 'Right — retry transient faults at the step level; a real fault (permission revoked, lock) alerts instead.'
      },
      {
        id: 'parallel', question: 'Does the DAC permission-entity refresh need to wait for the fact-table build?',
        options: [
          { id: 'p', label: 'No — it runs as a parallel branch; both gate the exposure', correct: true, why: 'Serialization by habit is a hidden tax: the DAC refresh does not read the fact build\'s output.' },
          { id: 'w', label: 'Yes — everything in a chain runs sequentially', hint: 'That is the hidden tax. Chain the dependency, not the clock.' },
          { id: 'skip', label: 'Skip it — security is not part of the nightly contract', hint: 'The exposure must not publish new semantics over unsecured data; the refresh is a gate.' }
        ],
        reveal: 'Right — parallel branches inside one chain are how you keep a long night short.'
      },
      {
        id: 'gate', question: 'What gates the exposure step?',
        options: [
          { id: 'both', label: 'Fact persist AND DAC refresh both complete', correct: true, why: 'No consumer sees new semantics over old (or unsecured) data — both upstream branches must land.' },
          { id: 'fact', label: 'Just the fact persist — security refreshes independently', hint: 'Then consumers can see tonight\'s data before tonight\'s permission rows exist.' },
          { id: 'clock', label: 'A fixed 05:30 clock time', hint: 'Chaining the clock instead of the dependency is exactly the half-loaded-number incident.' }
        ],
        reveal: 'Right — gate on the branches, not on the clock; consider an atomic swap for partially written tables.'
      }
    ],
    success: 'The nightly line now has its contract: dependencies explicit, parallel branches honest, retries for transients, alerts for humans, exposure gated on both branches.'
  },
  explanation: {
    analogy: {
      title: 'the morning newspaper production line',
      text: 'A [[Task Chain]] is the printing press schedule for last night\'s newspaper. Each step must wait for the one before it, and if one fails, the paper does not go to print half-made. The [[Replication Flow]] is the courier arriving with fresh news (delta load) — nothing prints until it does. The [[Data Flow]] / [[Transformation Flow]] are editing and typesetting (cleanse, conform, aggregate). The exposure steps are the presses, which roll only when editing is done and the legal check ([[DAC]] refresh) passed. The chain encodes steps, dependencies, a schedule, retry policy, and an alert when a step fails — so a consumer at 06:00 either sees a complete, consistent night\'s work or sees yesterday\'s, never half of tonight\'s.',
      breaksDown: 'The classic failure: steps with no dependencies between them but a shared consumer — the exposure runs while the fact table is still being written, and the morning dashboard shows a half-loaded number with no error anywhere. If two steps touch the same object, they need an explicit dependency; "it usually finishes first" is not a dependency.'
    },
    why: 'Remote Table replications, Data Flows, Transformation Flows and view persists each run fine alone. The chain is what makes them a pipeline with a contract: run in order, stop on failure, retry the failed step (not the whole night), and alert a human when retries are exhausted — instead of a queue of independent jobs and a phone call at 07:00.',
    how: 'Design rule: chain the dependency, not the clock — steps that do not depend on each other should not be serialized; parallel branches inside one chain keep a long night short. The two knobs: retry covers transient faults (source briefly unreachable, network blip, lock timeout) at the step level with a few delayed attempts; alert covers real faults (permission revoked, data-quality gate failed, table locked) where a human must decide — retrying a non-transient failure 50 times is just a slower phone call. Failure semantics: consumers keep seeing yesterday — degraded freshness, never broken correctness. Recovery: rerun the failed step plus dependents before the morning window, and document the cut-off after which you rerun vs accept yesterday. Hardening: gate exposure on both branches and consider an atomic swap (publish-new-pointer) so consumers never read a partially written table. (dsp CLI commands below are illustrative; Unverified against current SAP documentation.)',
    sapTerms: [
      'A [[Task Chain]] = steps + [[Dependency]]s + schedule + [[Retry]] + [[Alert]] — one contract, one run history, one alert path.',
      'Chain the dependency, not the clock; [[Parallel Branch]] where outputs are not read by each other.',
      'Retry transients at the step level; alert humans on real faults — both knobs are needed.',
      'Exposure gates on fact persist AND [[DAC]] refresh; failure semantics = yesterday, never half-tonight.'
    ],
    alasqlNote: 'The Practice sequencing lab runs entirely in the browser over five sample steps — a simulation of chain ordering, not a real [[SAP Datasphere]] tenant.'
  },
  visuals,
  practice: {
    title: 'Work ticket: design ClearSpring\'s nightly sales chain',
    complaint: 'ClearSpring\'s operations lead reports the 06:00 dashboard occasionally showing a half-loaded revenue number with "no errors anywhere". The team runs five nightly jobs as independent schedules and wants one [[Task Chain]] with the right order, gates and failure behaviour.',
    data: 'Five steps: S/4 delta replication, cleanse/conform Data Flow, persisted aggregated fact (Transformation Flow), DAC permission-entity refresh, and exposure update. This sequencing lab is a simulation — the steps are samples, not a real tenant.',
    task: 'Order the nightly run: click steps in the order the chain should execute them (click a placed step to undo). Think: what must be fresh before the next step can safely read it? Then check your order.',
    hint: 'Freshness flows downhill: replication (source truth) → cleanse (conformed data) → persist (consumer-ready fact). The DAC refresh is independent of the fact build — that is the parallel branch — but both must land before exposure.',
    answer: 'rep → df → tf → dac → exp, with dac running as a parallel branch beside tf and both gating exp. On replication failure: retry x3 with delay, then alert the named owner; downstream does NOT run; consumers keep seeing the previous night\'s complete data.',
    impact: 'The chain turns five independent schedules into one contract: ordered steps, a retried failed step instead of a re-run night, an alert that reaches a human, and consumers who never see half of tonight\'s work.',
    lab
  },
  failureScenario: {
    title: 'The missing dependency — half-loaded at 06:00, no errors',
    setup: 'ClearSpring\'s five nightly jobs run as independent schedules. The exposure job has a clock start time ("usually the fact build finishes first") and no declared dependency on it.',
    breakAction: 'One night the fact build runs long; the exposure reads the table mid-write. Every job reports success because individually they did — the failure lives in the ordering.',
    consequence: 'The 06:00 dashboard shows a half-loaded revenue number; nobody is alerted because no job failed; reconstructing the night takes archaeology across five independent run histories.',
    fix: 'Make the dependency explicit in the chain: exposure gated on BOTH the fact persist and the [[DAC]] refresh ([[Parallel Branch]]s where safe); retry the failed step, not the night; alert a named human when retries exhaust; optionally an [[Atomic Swap]] so consumers never read a partially written table. Failure semantics: consumers keep seeing yesterday — degraded freshness, never broken correctness.'
  },
  assessment: {
    scenario: 'ClearSpring\'s chain has 12 steps and runs 4 hours, regularly missing the 06:00 [[SLA]]. The team lead proposes adding more retries and moving every step to the earliest hour.',
    questions: [
      {
        id: 'q1', q: 'What is the right order of attack?',
        options: [
          { id: 'a', label: 'Measure per-step durations, parallelize honestly, reduce work (deltas, incremental persists, pushdown), then renegotiate the schedule or split the chain' },
          { id: 'b', label: 'Add more retries — failures are probably transient' },
          { id: 'c', label: 'Move everything earlier without measuring' }
        ],
        correct: 'a',
        why: 'Measure → parallelize → reduce → renegotiate, in that order. "Add more retries" never fixes a physics problem, and serialization by habit is the hidden tax.'
      },
      {
        id: 'q2', q: 'How do you prove the SLA is protected?',
        options: [
          { id: 'a', label: 'Chain run history plus alerting on projected overrun (e.g. still running at 05:00) — not just on failure' },
          { id: 'b', label: 'A promise that the jobs will finish' },
          { id: 'c', label: 'Manual morning checks by the analyst' }
        ],
        correct: 'a',
        why: 'Alert on projected overrun, not only on failure; an SLA-critical subset can publish first — protection by design, not heroics.'
      }
    ],
    modelAnswer: 'Measure first (per-step durations from run history — the bottleneck is rarely where you guess), parallelize steps that do not read each other\'s output, reduce work (delta-only replication, incremental persists, pushdown), then renegotiate: earlier schedule or an SLA-critical subset published first. Retry transients at the step level, alert humans on real faults, gate exposure on both branches, and alert on projected overrun. (dsp CLI names and platform behaviour Unverified against current SAP documentation.)',
    rubric: [
      'I can order the five nightly steps and explain each dependency.',
      'I know the two knobs: step-level retry for transients, alerts for humans.',
      'I gate exposure on both branches and state the failure semantics (yesterday, never half-tonight).',
      'I attack a missing SLA in order: measure → parallelize → reduce → renegotiate.'
    ]
  },
  reference: { cheat, interview },
  sources: [
    { label: 'Task chain concepts (dependencies, retry vs alert, parallel branches, exposure gating) and dsp CLI examples — from your OneNote notes and prior curriculum; CLI command names illustrative, offline build, not re-checked against current SAP documentation.', status: 'Unverified' }
  ],
  lastVerified: ''
}