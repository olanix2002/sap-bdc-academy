/**
 * Module 3, Lesson 5 — Task Chains: orchestration, dependencies, retry & failure alerts
 */
import { useState } from 'react'
import { Check, X, RotateCcw } from 'lucide-react'
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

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

const concept = (
  <>
    <Analogy title="the morning newspaper production line">
      <p>
        A task chain is the printing press schedule for last night's newspaper. Each step <em>must</em> wait for the one
        before it, and if one fails, the paper does not go to print half-made:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b className="text-brand">Replication Flow</b> — the courier arrives with fresh news (delta load). Nothing prints until it does.</li>
        <li><b className="text-accent">Data Flow / Transformation Flow</b> — editing and typesetting (cleanse, conform, aggregate).</li>
        <li><b className="text-good">Exposure steps</b> — the presses roll only when editing is done and the legal check (DAC refresh) passed.</li>
      </ul>
      <p className="mt-2">
        A <Term def="An ordered set of steps with dependencies, run on a schedule, with retry and alerting.">Task Chain</Term>{' '}
        encodes exactly this: steps, dependencies, a schedule, retry policy, and an alert when a step fails — so a
        consumer at 06:00 either sees a complete, consistent night's work or sees yesterday's, never half of tonight's.
      </p>
      <Callout kind="gotcha" title="The classic failure">
        Steps with <b>no dependencies between them but a shared consumer</b> — the exposure runs while the fact table is
        still being written, and the morning dashboard shows a half-loaded number with no error anywhere. If two steps
        touch the same object, they need an explicit dependency; "it usually finishes first" is not a dependency.
      </Callout>
    </Analogy>

    <Section n={1} title="What a chain coordinates">
      <p>
        Remote Table replications, Data Flows, Transformation Flows and view persists each run fine alone. The chain is
        what makes them a <b>pipeline with a contract</b>: run in order, stop on failure, retry the failed step (not the
        whole night), and alert a human when retries are exhausted — instead of a queue of independent jobs and a phone
        call at 07:00.
      </p>
    </Section>

    <Callout kind="tip" title="Design rule">
      Chain the <b>dependency</b>, not the <b>clock</b>. Steps that do not depend on each other should not be serialized
      "because the chain is sequential anyway" — parallel branches inside one chain are how you keep a long night short.
    </Callout>
  </>
)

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
  style T fill:#EAFBF3,stroke:#3DD68C
  style DAC fill:#FFF6DE,stroke:#F0AB00
  style E fill:#FFF6DE,stroke:#F0AB00`}
        caption="Note the parallel branch: the DAC refresh does not depend on the fact-table build, so it runs beside it — and both gate the exposure. Failure retries the STEP and alerts a human; consumers see yesterday's data, not half of tonight's."
      />
    </Section>

    <Section title="Interactive: order the nightly run">
      <SeqLab />
    </Section>

    <Callout kind="note" title="Retry vs. alert — the two knobs">
      <b>Retry</b> covers transient faults (source briefly unreachable, network blip): retry the failed step a few times
      with a delay. <b>Alert</b> covers real faults (source table locked, permission revoked, data quality gate failed):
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
  id: 'm3l5',
  title: 'Task Chains',
  subtitle: 'The nightly production line — dependencies, parallel branches, step-level retry, and alerts that reach a human. Sequencing lab + dsp CLI included.',
  duration: '15 min',
  tags: ['Operations', 'Orchestration', 'Scheduling'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}