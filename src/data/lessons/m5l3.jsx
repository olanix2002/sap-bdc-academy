/**
 * Module 5, Lesson 3 — Datasphere CLI (dsp) & Python Automation
 * Converted to the flow format (m2l1 template): same id `m5l3`, so the hash
 * URL, completedLessons.m5l3 and bookmarks stay connected. The workflow-design
 * exercise (kept verbatim, no sandbox — deliberately) moves into "Practice";
 * CI/CD loop diagram and monitoring pattern in "Name it"; dsp/Python/Actions
 * code in Reference.
 */
import { Callout, Section, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const glossary = [
 { term: 'Datasphere CLI', def: 'The Datasphere command-line interface (dsp): scriptable access to spaces, connections, task chains and deployments. Not "faster clicking" — the click path, but it remembers: a command you write once runs identically next month, in CI, at 3 a.m., without a human awake.' },
 { term: 'Task Chain', def: 'The scheduled sequence of flows/jobs in a space. dsp can trigger and monitor them (dsp task-chain run / logs) — cron-able, alertable, chain-of-commands friendly.' },
 { term: 'Service user', def: 'The technical identity automation authenticates with: least-privilege roles (Lesson 5.1), team-owned and rotatable, actions in logs attribute to it — not to "whoever was logged in".' },
 { term: 'CI/CD', def: 'Continuous integration / delivery: models deploy from Git through a pipeline (Lesson 5.2\'s transports, automated). Humans review the diff; the pipeline does the clicking — and the verify step is what stops a silent bad release.' },
 { term: 'Verify stage', def: 'The step people skip and the one that matters: after acting, check the OUTCOME — chain status, row counts, freshness — not just exit codes. Exit codes check commands, not data.' },
 { term: 'Freshness', def: 'How recent the data is. A freshness SLA monitor compares row counts / timestamps against yesterday and alerts past a threshold owned by the data owner.' },
 { term: 'On-call', def: 'The named human (or channel) an alert pages. Every automated check must have a human destination — a monitor that only writes logs is a diary; one that pages the right person is a control.' }
]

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
 <Callout kind="tip" title="The honesty note">
 Exact subcommand names evolve between releases — the Reference patterns are the shapes you will meet (auth, list,
 run, logs, deploy). The durable skill is the <b>workflow</b>: authenticate → inspect → act → verify → alert. When
 a release renames a verb, the workflow survives; people who memorised only commands do not.
 </Callout>
 </div>
)

const cheat = (
 <>
 <Section title="dsp CLI — the patterns that matter">
 <Code lang="bash" title="Authentication, inspection, action">
 {`# 1. AUTHENTICATE (service credential for automation — not a human login)
dsp auth login --user "$DS_SERVICE_USER" --keyfile ./ds-key.json
# automation uses a service/technical user with least privilege (5.1!)

# 2. INSPECT
dsp space list
dsp connection list --space sales
dsp task-chain list --space sales

# 3. ACT
dsp task-chain run --space sales --id nightly_sales
dsp deploy --space sales --from ./models # Git-checked-out objects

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
 run: npm install -g @sap/datasphere-cli # (or the current distribution)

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
 format: 'flow',
 id: 'm5l3',
 level: 'Module 5 · Administration & Governance',
 title: 'Datasphere CLI (dsp) & Python Automation',
 subtitle: 'The click path, but it remembers — auth, inspect, act, verify, alert. Python monitors, GitHub Actions deploys, and the verify stage everyone skips.',
 duration: '25 min',
 prerequisites: ['m5l1', 'm5l2'],
 objectives: [
 'State the durable workflow: authenticate → inspect → act → verify → alert — and why it survives CLI renames',
 'Design a monitor with explicit thresholds and a named human destination',
 'Explain why automation uses a least-privilege service user, not a human account',
 'Design the CI/CD deploy path — and locate the verify stage that makes "automated" safe rather than merely fast'
 ],
 problem: {
 title: 'The 3 a.m. chain that failed silently',
 situation: 'ClearSpring\'s nightly sales chain fails at 3 a.m. on a Tuesday. It is discovered Thursday, because the only check was "someone glances at the monitor page". The manual process has a step a human does by eye — confirming the row count looks right — and no script ever asked. The team\'s fix proposal: automate the glancing.',
 predict: 'What makes automation here actually safe?',
 choices: [
 { id: 'verify', label: 'A verify stage that checks the OUTCOME (chain status, row counts) and pages a named human', hint: 'Hold that thought. Exit codes check commands, not data — the outcome check is the control.' },
 { id: 'cron', label: 'Run the manual steps on a cron schedule', hint: 'Hold that thought. Cron makes it unattended — including the blind spot, if there is no outcome check.' },
 { id: 'logs', label: 'Write everything to a log file someone reviews weekly', hint: 'Hold that thought. A monitor that only writes logs is a diary — two days of silence proved it.' }
 ],
 hint: 'Script what you can verify; keep humans on what needs judgement — and alert on the difference.'
 },
 puzzle: {
 mode: 'choice',
 title: 'Puzzle: build the workflow',
 instruction: 'Three design calls for ClearSpring\'s first automation. Pick the shape that survives contact with production.',
 decisions: [
 {
 id: 'auth', question: 'How should the automation authenticate?',
 options: [
 { id: 'svc', label: 'A least-privilege service user with credentials in CI secrets', correct: true, why: 'Team-owned, rotatable, and logs attribute to the automation identity — not to whoever was logged in.' },
 { id: 'human', label: 'A human account — the analyst\'s login stored in the script', hint: 'Human accounts change with roles and departures; the script breaks, or worse, keeps working with someone\'s full access.' }
 ],
 reveal: 'Right — service credential, least privilege (Lesson 5.1), credentials in secrets.'
 },
 {
 id: 'monitor', question: 'What does a good nightly-chain monitor do after collecting the last run status?',
 options: [
 { id: 'decide', label: 'Apply explicit thresholds (status != SUCCESS, freshness > N hours) and alert a named human', correct: true, why: 'Collection → decision → action with a human destination — that is the whole monitoring pattern.' },
 { id: 'diary', label: 'Append the status to a log for weekly review', hint: 'A diary missed the failure by two days. Pages reach people.' }
 ],
 reveal: 'Right — thresholds owned by the data owner, alerts to a named on-call.'
 },
 {
 id: 'trap', question: 'The manual process includes a human "eyeball the numbers" step. What is the automation trap?',
 options: [
 { id: 'blind', label: 'The script inherits the eyeball\'s blind spot and runs it unattended — script what you can verify, keep humans on judgement', correct: true, why: 'Automating an unvalidated process makes the blind spot permanent unless you add an explicit outcome check.' },
 { id: 'slow', label: 'Scripts are always slower than humans', hint: 'Speed is not the trap — the unvalidated step is.' }
 ],
 reveal: 'Right — verify what you can; alert on what needs judgement.'
 }
 ],
 success: 'Service credential, threshold-driven alerts to a named human, and no unvalidated step automated blind.'
 },
 explanation: {
 analogy: {
 title: 'the click path, but it remembers',
 text: 'Everything you do in the Datasphere UI — create spaces, manage connections, trigger [[Task Chain]]s, deploy models — can be done from the <b>[[Datasphere CLI]]</b> (dsp). The analogy is not "faster clicking" — it is <b>the click path, but it remembers</b>: a command you write once runs identically next month, in CI, at 3 a.m., without a human awake. <b>Repeatable:</b> same space, same connection, same chain run — every time, no drift. <b>Scriptable:</b> Python wraps dsp (or its APIs) for monitoring, alerting and bulk operations the UI cannot do at scale. <b>CI/CD-native:</b> models deploy from Git through a pipeline (Lesson 5.2\'s transports, automated).',
 breaksDown: '<b>The automation trap.</b> Automating a process nobody validated. If the manual click path has a step humans do "by eye" (checking a result, confirming a number), the script inherits the blind spot and runs it unattended. <b>Script what you can verify; keep humans on what needs judgement</b> — and alert on the difference instead of guessing. The honesty note: exact subcommand names evolve between releases; the durable skill is the workflow, not the verbs.'
 },
 why: 'Repeatability, schedulability and scale: the same run every time, cron-able and alertable, 50 connections re-pointed in one run identically. The four daily jobs: auth + inventory, trigger and monitor chains, deploy models from Git, bulk operations. But automation without a [[Verify stage]] and a human destination just automates the silence — a bad deploy can go unnoticed for two days because commands exited 0 while the outcome was wrong.',
 how: 'The durable workflow: <b>authenticate</b> with a [[Service user]] credential (least privilege, Lesson 5.1; secrets in CI, never a human login) → <b>inspect</b> (dsp list/logs) → <b>act</b> (run chains, deploy) → <b>verify</b> (chain status, row counts, [[Freshness]] — the step people skip and the one that matters; exit codes check commands, not data) → <b>alert</b> a named [[On-call]] human. Monitors wrap this in Python: scheduled collection, explicit thresholds owned by the data owner, an alert channel with a human behind it. CI/CD ties it together: Git merge → pipeline auth → deploy → trigger consuming [[Task Chain]] → verify → record release; humans stay on code review, the deploy window, and any verify failure. (Exact dsp subcommand names Unverified against current SAP documentation.)',
 sapTerms: [
 'Auth → inspect → act → verify → alert — the workflow outlives the verbs.',
 'Automation authenticates as a least-privilege [[Service user]], never a human login.',
 'Exit codes check commands; the [[Verify stage]] checks data.',
 'Every automated check needs a human destination.'
 ],
 alasqlNote: 'No sandbox here — deliberately. dsp runs against a real tenant this app does not have; the Practice lab is designing the automation (workflow shape + alert destination), and Reference carries the dsp/Python/Actions patterns you should be able to adapt.'
 },
 visuals,
 practice: {
 title: 'Work ticket: design four automations',
 complaint: 'ClearSpring wants its first four automations: nightly chain health, a freshness SLA on a critical table, a weekly connection inventory, and a Git-driven release deploy. Each needs a workflow shape and an alert destination before it is allowed into production schedules.',
 data: 'The workflow-design exercise — no sandbox, deliberately.',
 task: 'For each need, write the dsp-style workflow (auth → inspect → act → verify → alert) and name the alert destination — a named human or channel, never a mailbox nobody reads.',
 hint: 'Thresholds owned by the data owner; every check ends at a person.',
 answer: '1) Nightly chain health: cron 06:00 → dsp logs (last run) → status != SUCCESS → alert on-call data engineer. 2) Freshness SLA: scheduled query → row count vs. yesterday → delta > threshold → alert table owner + business stakeholder. 3) Weekly inventory: dsp list connections → test each → report failures to the integration channel. 4) Release deploy: Git merge → Actions auth → deploy → trigger chain → verify counts → record release; page on verify failure.',
 impact: 'Four automations with human destinations turn monitoring from a diary into a control — and the standing rule (outcome check + named alert, or not allowed in production) keeps the class of failure out.',
 lab
 },
 failureScenario: {
 title: 'The two-day silent deploy',
 setup: 'ClearSpring automates its release: Git merge triggers a pipeline that deploys models and triggers the consuming chain. Commands exit 0, the release is recorded, nobody watches.',
 breakAction: 'The deploy lands a model with a wrong join. The chain runs "successfully" on bad data. The monitor writes its status to a log. Two days later a business user notices the numbers.',
 consequence: 'The team concludes "automation is risky"; actually the automation lacked a verify stage and a human destination — it checked commands, not data, and its diary reached nobody.',
 fix: 'Add post-deploy assertions (chain status, row counts vs. expected, freshness) that page on failure, and make it a standing rule: every automation ships with an outcome check and a named alert destination, or it does not enter production schedules. Thresholds are owned by data owners and reviewed quarterly — noise-trained on-callers miss the real page.'
 },
 assessment: {
 scenario: 'After the silent-deploy incident, ClearSpring\'s lead asks you to fix the class of problem and to design the CI/CD path for model changes — naming where humans stay in the loop.',
 questions: [
 {
 id: 'q1', q: 'The bad deploy "succeeded" because commands exited 0. What is the class fix?',
 options: [
 { id: 'a', label: 'A standing rule: every automation ships with an outcome check (not just a command check) and a named alert destination' },
 { id: 'b', label: 'Automate more — more automation catches more' },
 { id: 'c', label: 'Review logs every morning' }
 ],
 correct: 'a',
 why: 'Exit codes check commands, not data — the rule converts the incident into policy for every future automation.'
 },
 {
 id: 'q2', q: 'Where do humans stay in the loop for a Git-driven deploy to PROD?',
 options: [
 { id: 'a', label: 'Code review of the diff, the deploy/no-deploy decision for the window, and any verify failure — the pipeline never decides semantics' },
 { id: 'b', label: 'Nowhere — full automation is the goal' },
 { id: 'c', label: 'Only the initial Git commit' }
 ],
 correct: 'a',
 why: 'Automate the clicking, keep the judgement human — verify is what makes automated safe rather than merely fast.'
 }
 ],
 modelAnswer: 'The [[Datasphere CLI]] is the click path that remembers: <b>auth</b> with a least-privilege [[Service user]], <b>inspect</b>, <b>act</b>, then the step everyone skips — <b>verify</b> the outcome (chain status, row counts, freshness) and <b>alert</b> a named human. Humans keep code review, the deploy window and verify failures; the verify stage is what makes "automated" safe rather than merely fast. (Exact dsp subcommand names Unverified against current SAP documentation.)',
 rubric: [
 'I can state the auth-inspect-act-verify-alert workflow.',
 'I can design a monitor with thresholds and a human destination.',
 'I can justify the service user.',
 'I can place humans correctly in a CI/CD deploy path.'
 ]
 },
 reference: { cheat, interview },
 sources: [
 { label: 'dsp command shapes, Python monitor and GitHub Actions workflow — from your OneNote notes and prior curriculum; subcommand names evolve between releases, not re-checked against current SAP documentation.', status: 'Unverified' }
 ],
 lastVerified: ''
}