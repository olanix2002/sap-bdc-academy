/**
 * Module 5, Lesson 3 — Datasphere CLI (dsp) & Python Automation
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the click path, but it remembers">
      <p>
        Everything you do in the Datasphere UI — create spaces, manage connections, trigger task chains, deploy models —
        can be done from the <Term def="The Datasphere command-line interface (dsp): scriptable access to spaces, connections, task chains and deployments.">datasphere CLI (dsp)</Term>.
        The analogy is not "faster clicking" — it is <b>the click path, but it remembers</b>: a command you write once
        runs identically next month, in CI, at 3 a.m., without a human awake.
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><b>Repeatable:</b> the same space, the same connection, the same chain run — every time, no drift.</li>
        <li><b>Scriptable:</b> Python wraps dsp (or its APIs) for monitoring, alerting and bulk operations the UI cannot do at scale.</li>
        <li><b>CI/CD-native:</b> models deploy from Git through a pipeline (Lesson 5.2's transports, automated) — the GitHub Actions pattern below.</li>
      </ul>
      <Callout kind="gotcha" title="The automation trap">
        Automating a process nobody validated. If the manual click path has a step humans do "by eye" (checking a
        result, confirming a number), the script inherits the blind spot and runs it unattended. <b>Script what you can
        verify; keep humans on what needs judgement</b> — and alert on the difference instead of guessing.
      </Callout>
    </Analogy>

    <Section n={1} title="What dsp is for — the four daily jobs">
      <CompareTable
        columns={['Job', 'UI equivalent', 'Why CLI wins']}
        rows={[
          ['Auth + list spaces/connections', 'Login, click around', 'Scriptable inventory; bulk checks across tenants'],
          ['Trigger + monitor Task Chains', 'Open the chain, watch it', 'Cron-able, alertable, chain-of-commands friendly'],
          ['Deploy models from Git', 'Recreate objects by hand in PROD', 'Reproducible deployments; the transport becomes a pipeline step'],
          ['Bulk operations', 'Repeat N times by hand', '50 connections re-pointed in one run, identically']
        ]}
      />
    </Section>

    <Callout kind="note" title="The honesty note">
      Exact subcommand names evolve between releases — the patterns below are the shapes you will meet (auth, list,
      run, logs, deploy). The durable skill is the <b>workflow</b>: authenticate → inspect → act → verify → alert. When
      a release renames a verb, the workflow survives; people who memorised only commands do not.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="The CI/CD loop — Git to production">
      <Mermaid
        chart={`flowchart LR
  DEV["Modeler commits<br/>model changes to Git"] --> PR[Pull request<br/>review]
  PR -->|merged| PIPE["GitHub Actions<br/>workflow"]
  PIPE --> AUTH["dsp auth<br/>(service credential)"]
  AUTH --> DEPLOY["dsp deploy<br/>models to target space"]
  DEPLOY --> CHAIN["dsp: trigger Task Chain"]
  CHAIN --> VERIFY["verify: row counts /<br/>chain status via dsp logs"]
  VERIFY -->|fail| ALERT[Alert: Slack / email<br/>on-call]
  VERIFY -->|pass| DONE[Release recorded]
  style PIPE fill:#E8F1FF,stroke:#4FA8FF
  style DEPLOY fill:#EAFBF3,stroke:#3DD68C
  style ALERT fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
        caption="The whole release is commands: auth, deploy, trigger, verify, alert. Humans review the diff; the pipeline does the clicking — and the verify step is what stops a silent bad release."
      />
    </Section>

    <Section title="Monitoring pattern — Python wrapping the platform">
      <CompareTable
        columns={['Layer', 'Tool', 'Job']}
        rows={[
          ['Scheduling', 'cron / Actions schedule', 'When to check'],
          ['Collection', 'dsp CLI (or REST via Python)', 'What to check: chain status, row counts, freshness'],
          ['Decision', 'Python logic', 'Thresholds: stale by > N hours, count delta > X%'],
          ['Action', 'Alert channel', 'Who hears: named owner, not a mailbox nobody reads']
        ]}
      />
    </Section>

    <Callout kind="tip" title="Design rule">
      Every automated check must have a <b>human destination</b>. A monitor that only writes logs is a diary; a monitor
      that pages the right person is a control.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a workflow-design exercise">
      The sandbox runs no real tenant — the lab is designing the automation you would build. For each need below, write
      the dsp-style workflow (auth → inspect → act → verify → alert) and the alert destination.
    </Callout>
    <Section title="Workflow self-check">
      <CompareTable
        columns={['Need', 'Workflow shape', 'Alert destination']}
        rows={[
          ['Nightly chain health', 'cron 06:00 → dsp logs (last run) → status != SUCCESS → alert', 'On-call data engineer (named human)'],
          ['Freshness SLA on a critical table', 'scheduled query via dsp/REST → row count vs. yesterday → delta > threshold → alert', 'Table owner + business stakeholder'],
          ['Weekly connection inventory', 'dsp list connections → test each → report failures', 'Integration team channel'],
          ['Release deploy', 'Git merge → Actions: auth → deploy → trigger chain → verify counts → record release', 'Release channel; page on verify failure']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="dsp CLI — the patterns that matter">
      <Code lang="bash" title="Authentication, inspection, action">
{`# 1. AUTHENTICATE (service credential for automation — not a human login)
dsp auth login --user "$DS_SERVICE_USER" --keyfile ./ds-key.json
#    automation uses a service/technical user with least privilege (5.1!)

# 2. INSPECT
dsp space list
dsp connection list --space sales
dsp task-chain list --space sales

# 3. ACT
dsp task-chain run --space sales --id nightly_sales
dsp deploy --space sales --from ./models        # Git-checked-out objects

# 4. VERIFY (the step people skip — and the one that matters)
dsp task-chain logs --space sales --id nightly_sales --limit 1
dsp sql --space sales --query "SELECT COUNT(*) FROM z_sales_fact"

# 5. Alert on failure (cron wrapper):
dsp task-chain logs --space sales --id nightly_sales --limit 1 \\
  | grep -q FAILED && curl -X POST "$SLACK_WEBHOOK" -d '{"text":"nightly_sales FAILED"}'`}
      </Code>
    </Section>

    <Section title="Python wrapper — monitoring with a human destination">
      <Code lang="python" title="monitor.py — the shape of every monitor">
{`import subprocess, json, datetime, urllib.request

def dsp(args):
    """Run a dsp command; fail loudly — silent failures are the enemy."""
    r = subprocess.run(["dsp"] + args, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"dsp {args} failed: {r.stderr}")
    return r.stdout

def last_run_ok(chain_id: str, space: str) -> bool:
    out = dsp(["task-chain", "logs", "--space", space,
               "--id", chain_id, "--limit", "1", "--format", "json"])
    return json.loads(out)[0]["status"] == "SUCCESSFUL"

def alert(msg: str):
    # A monitor without a human destination is a diary.
    urllib.request.urlopen(SLACK_WEBHOOK,
        data=json.dumps({"text": msg}).encode())

if not last_run_ok("nightly_sales", "sales"):
    alert(f":rotating_light: nightly_sales not SUCCESSFUL at "
          f"{datetime.datetime.utcnow():%H:%M} UTC — page the on-call")`}
      </Code>
    </Section>

    <Section title="GitHub Actions — deploy models from Git">
      <Code lang="yaml" title=".github/workflows/deploy-datasphere.yml">
{`name: Deploy Datasphere models
on:
  push:
    branches: [main]
    paths: ["models/**"]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install dsp
        run: npm install -g @sap/datasphere-cli   # (or the current distribution)

      - name: Authenticate (service credential from secrets — never a human login)
        run: echo "\${{ secrets.DS_KEYFILE }}" > ds-key.json
        # NOTE: credential lives in CI secrets, least-privilege service user (5.1)

      - name: Deploy models
        run: dsp deploy --space "\${{ vars.DS_SPACE }}" --from ./models

      - name: Trigger the chain that consumes them
        run: dsp task-chain run --space "\${{ vars.DS_SPACE }}" --id nightly_sales

      - name: Verify (the step that prevents silent bad releases)
        run: |
          sleep 120
          dsp task-chain logs --space "\${{ vars.DS_SPACE }}" --id nightly_sales --limit 1 \\
            | grep -q SUCCESSFUL || { echo "VERIFY FAILED"; exit 1; }`}
      </Code>
    </Section>

    <Callout kind="tip" title="One-liner">
      "dsp turns the click path into a script that remembers: authenticate with a least-privilege service user, inspect,
      act, then — the step everyone skips — verify and alert a named human. Git merge in, verified release out."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the Datasphere CLI (dsp) used for?',
    a: [
      '<b>Definition:</b> the command-line interface — spaces, connections, task chains and deployments as scriptable commands.',
      '<b>Why it beats clicking:</b> repeatability (identical runs), schedulability (cron/CI), and bulk operations the UI cannot do at scale.',
      '<b>The durable skill:</b> the workflow shape — authenticate, inspect, act, verify, alert — survives renames; memorised commands do not.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Why should automation authenticate with a service user rather than a human account?',
    a: [
      '<b>Least privilege:</b> the service user gets exactly the roles the automation needs (Lesson 5.1) — not one person\'s full access.',
      '<b>Lifecycle:</b> human accounts change (roles, departures); a service credential is owned by the team and rotatable without breaking people.',
      '<b>Auditability:</b> actions in logs attribute to the automation identity, not to "whoever was logged in".'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'What does a good automated monitor for a task chain look like?',
    a: [
      '<b>Collection:</b> scheduled dsp/REST check of the chain\'s last run status (and optionally row counts / freshness deltas).',
      '<b>Decision:</b> explicit thresholds — status != SUCCESS, or freshness older than N hours, or count delta beyond X%.',
      '<b>Action:</b> an alert to a NAMED human or channel — "a monitor that only writes logs is a diary".',
      '<b>The trap to name:</b> automating a process whose validation was human-by-eye; the script inherits the blind spot.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Design the CI/CD path for model changes: a modeler updates a view in Git and it must reach PROD safely. What are the pipeline stages, and where do humans stay in the loop?',
    a: [
      '<b>Stages:</b> PR review (human: the diff) → merge → pipeline: auth (service credential from secrets) → deploy → trigger consuming chain → VERIFY (chain status + row-count assertions) → alert on verify failure.',
      '<b>Humans stay on:</b> code review, the deploy/no-deploy decision for the release window, and any verify failure — the pipeline never decides semantics.',
      '<b>Guardrails:</b> credentials in CI secrets (never in the repo), least-privilege service user, and a recorded release (what deployed, when, verify result).',
      '<b>Why senior:</b> it automates the clicking while keeping judgement human — and the verify stage is what makes "automated" safe rather than merely fast.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'Your team automates everything it can and now a bad automated deploy went unnoticed for two days. What did the automation lack, and how do you fix the class of problem — not just the instance?',
    a: [
      '<b>What it lacked:</b> a verify-and-alert stage with a human destination — the deploy "succeeded" (commands exited 0) while the outcome was wrong. Exit codes check commands, not data.',
      '<b>Instance fix:</b> add post-deploy assertions — chain status, row counts vs. expected, freshness — and page on failure.',
      '<b>Class fix:</b> a standing rule that every automation ships with (1) an outcome check, not just a command check, and (2) a named alert destination; automations without both are not allowed into production schedules.',
      '<b>Why senior:</b> you diagnose the difference between "the script ran" and "the result is right", and convert the incident into a policy that applies to every future automation.'
    ],
    followup: 'Expect "who owns the thresholds?" — the data owner of each dataset, reviewed quarterly; a threshold nobody owns drifts into noise, and noise-trained on-callers miss the real page.'
  }
]

export default {
  id: 'm5l3',
  title: 'Datasphere CLI (dsp) & Python Automation',
  subtitle: 'The click path, but it remembers — auth, inspect, act, verify, alert. Python monitors, GitHub Actions deploys, and the verify stage everyone skips.',
  duration: '25 min',
  tags: ['CLI', 'Automation', 'CI-CD'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}