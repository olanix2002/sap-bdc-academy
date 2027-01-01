/**
 * Module 5, Lesson 2 — Content Transportation (DEV → QAS → PROD)
 */
import { Analogy, Callout, Section, Term, Mermaid, ClickPath, CompareTable, Code, DsShell } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the shipping container, and the customs border">
      <p>
        Moving content between environments is freight, and Datasphere gave it the same answers the shipping industry did:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Transport export (.tgz package)</b> — the shipping container. Your objects (views,
          flows, models) are packed with their definitions into a single archive file. What travels is the{' '}
          <Term def="The packaged definition of objects — exported as a .tgz archive for transport between environments.">definition</Term>, not the data.
        </li>
        <li>
          <b className="text-accent">Content Network</b> — the cargo registry: the central repository that holds
          transports and makes them available to target tenants.
        </li>
        <li>
          <b className="text-good">SAP Cloud Transport Management (cTMS)</b> — customs and the route planner: it
          orchestrates the movement DEV → QAS → PROD, with approvals, checks and the transport history an auditor asks for.
        </li>
      </ul>
      <Callout kind="gotcha" title="The mistake that wastes a release weekend">
        Exporting definitions and importing them into an environment where the <b>prerequisites do not exist</b>: a
        connection with a different name, a space that was never created, credentials that only work in DEV. The package
        contains definitions — <b>environment-specific things (connections, credentials, space IDs) do not travel with
        it</b>, and the import fails on the first object that references them.
      </Callout>
    </Analogy>

    <Section n={1} title="Why transports, not copy-paste">
      <p>
        Because PROD must be a <b>reproducible</b> place: the same definitions, arrived through a recorded route, with
        approvals and history. Copy-pasting objects between tenants gives you the same end state with none of the
        provenance — and no way to answer "who changed this, when, and what else moved with it?".
      </p>
    </Section>

    <Callout kind="note" title="The one-sentence model">
      <b>Export packs definitions → Content Network holds them → cTMS moves them through approved stages → import
      rebuilds them in the target — and every environment-specific reference must be prepared on the target side first.</b>
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="The promotion pipeline — DEV → QAS → PROD">
      <Mermaid
        chart={`flowchart LR
  DEV["DEV tenant<br/>build + test"] -->|export .tgz| CN[Content Network<br/>transport repository]
  CN --> CTMS["cTMS<br/>route + approvals + history"]
  CTMS -->|stage 1| QAS["QAS tenant<br/>validate with realistic data"]
  CTMS -->|stage 2 - approved| PROD["PROD tenant<br/>go-live"]
  PRE["Prepare target FIRST:<br/>connections, credentials,<br/>space mapping"] -.-> QAS
  PRE -.-> PROD
  style DEV fill:#E8F1FF,stroke:#4FA8FF
  style QAS fill:#FFF6DE,stroke:#F0AB00
  style PROD fill:#EAFBF3,stroke:#3DD68C
  style PRE fill:#3f1d1d,stroke:#FF6B6B,color:#f8fafc`}
        caption="The dotted path is the one everyone forgets: prerequisites (connections, credentials, space IDs) must exist on the target BEFORE the import, or the package fails on its first external reference."
      />
    </Section>

    <Section title="Pre-transport checklist — the gotchas that bite">
      <CompareTable
        columns={['Check', 'Why it fails the import']}
        rows={[
          ['Connections exist in the target, same purpose', 'Objects reference connections by name/ID; a missing or differently named connection breaks every dependent object'],
          ['Credentials valid in the target environment', 'DEV credentials rarely work in QAS/PROD — and source systems may block the PROD tenant IP/user'],
          ['Space IDs / names mapped', 'Target spaces must exist (or be created by the transport plan); a package imported into the wrong space lands wrong'],
          ['Upstream objects included', 'A view transported without its source tables/flows arrives dangling — include the dependency closure'],
          ['Delivered/Business Content versions aligned', 'Adapted content (Lesson 3.7) can conflict with a different delivered version on the target'],
          ['A tested QAS pass, not just a DEV export', 'The whole point of QAS is catching the environment surprises before PROD does']
        ]}
      />
    </Section>

    <Section title="Click path — export and import">
      <ClickPath
        steps={[
          { app: 'Data Builder', title: 'Select objects → Export', detail: 'Choose the object closure (include dependencies — the checker lists what is missing), then export to a .tgz transport.', path: 'Data Builder › select › Export', mock: <DsShell active="Data Builder"><p><span className="rounded bg-brand/20 px-2 py-1 text-white">Export</span> → include dependencies → .tgz</p></DsShell> },
          { app: 'Content Network', title: 'Transport appears in the repository', detail: 'The uploaded transport is listed with its content manifest — this is the registry cTMS pulls from.', path: 'Content Network › Transports' },
          { app: 'cTMS', title: 'Create the transport route DEV → QAS → PROD', detail: 'Define the route with approvals; cTMS sequences the stages and keeps the history auditors ask for.', path: 'cTMS › Transport Routes' },
          { app: 'Target tenant', title: 'Import — after prerequisites are ready', detail: 'Confirm connections/credentials/spaces exist on the target, then import and run the post-import checks (schedules, exposures, DAC attachments).', path: 'Target › Import transport' }
        ]}
      />
    </Section>

    <Callout kind="deprecation" title="Troubleshooting tips worth memorising">
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
        <li><b>"Object not found" on import:</b> a dependency was left out of the export — re-export with the full closure.</li>
        <li><b>Connection errors post-import:</b> the target connection name/ID differs — remap or recreate before import, not after.</li>
        <li><b>Imported but invisible:</b> the object landed but is not exposed, or schedules did not carry over — post-import checklist item, every time.</li>
        <li><b>Works in QAS, fails in PROD:</b> almost always an environment difference (credentials, source-system authorizations for the PROD tenant), not a content problem.</li>
      </ul>
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a release-readiness exercise">
      A team exports 12 objects from DEV and the QAS import fails on object 3. Using the checklist above, write the
      diagnosis order — what you check first, second, third. The interview tab grades the same reflex.
    </Callout>
    <Section title="Diagnosis order self-check">
      <CompareTable
        columns={['Order', 'Check', 'Expected finding pattern']}
        rows={[
          ['1', 'Read the import error for object 3 — which reference failed?', 'Connection name? Space? Missing dependency?'],
          ['2', 'Does the target have the prerequisite (connection/space) under the SAME name?', 'DEV/QAS naming drift is the most common cause'],
          ['3', 'Was the dependency closure complete in the .tgz manifest?', 'Dangling objects mean the export selection was too narrow'],
          ['4', 'Re-run import after fixing the target — never hand-patch objects in QAS', 'Hand-patches desync QAS from the next PROD transport']
        ]}
      />
    </Section>
    <Callout kind="tip" title="The rule that ends the argument">
      "The package is the only source of truth for what moved. If QAS needed a hand-fix, the fix goes back into the
      package (DEV), not into the tenant."
    </Callout>
  </div>
)

const cheat = (
  <>
    <Section title="Transport cheat sheet">
      <Code lang="bash" title="The pipeline in five lines">
{`# 1. EXPORT   select objects + FULL dependency closure -> .tgz
# 2. REPOSITORY  Content Network holds the transport + manifest
# 3. ROUTE    cTMS: DEV -> QAS -> PROD, with approvals + history
# 4. PREPARE target FIRST: connections, credentials, space mapping
# 5. IMPORT   then post-import checks: schedules, exposures, DACs
#
# TROUBLESHOOT ORDER on failure:
#   error message -> target prerequisite (name match!) -> closure -> retry
# NEVER hand-patch a target tenant: fixes go back into the package.`}</Code>
    </Section>

    <Section title="What travels vs. what does not">
      <CompareTable
        columns={['Travels in the .tgz', 'Must be prepared on target']}
        rows={[
          ['Object definitions (views, flows, models)', 'Connections (same names/purposes)'],
          ['Dependencies within the selected closure', 'Credentials valid for the target environment'],
          ['Metadata: descriptions, tags', 'Spaces (or space mapping for the import)'],
          ['—', 'Source-system authorizations for the target tenant'],
          ['—', 'Schedules re-verified; exposures re-checked; DAC attachments re-confirmed']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Export packs definitions, the Content Network holds them, cTMS moves them through approved stages — and every
      environment-specific reference (connections, credentials, space IDs) is prepared on the target first. The package
      is the only source of truth; hand-patches are how environments desync."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What moves between DEV, QAS and PROD in Datasphere — and what does not?',
    a: [
      '<b>Moves:</b> object definitions (views, flows, models) packed as a .tgz transport, with their selected dependency closure.',
      '<b>Does not move:</b> data, and environment-specific things — connections, credentials, space IDs must exist on the target first.',
      '<b>The pipeline:</b> export → Content Network → cTMS route (DEV → QAS → PROD, with approvals) → import + post-import checks.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'What is SAP Cloud Transport Management (cTMS) for?',
    a: [
      '<b>Role:</b> the customs-and-route layer — it orchestrates transports across tenants with approvals, sequencing and history.',
      '<b>Why it matters:</b> PROD changes become a recorded, approved route instead of someone uploading a file — which is what auditors ask for.',
      '<b>Contrast:</b> manual export/import gives the same end state with zero provenance.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'A transport imports cleanly into QAS but the flows fail on first run. What is the most likely cause?',
    a: [
      '<b>Most likely:</b> the target connection or its credentials — definitions imported fine, but the runtime reference points at something that does not work in QAS (different name, expired credential, source system not authorized for this tenant).',
      '<b>Second:</b> schedules/exposures that did not carry over or were not re-enabled post-import.',
      '<b>Diagnostic order:</b> run error message → connection test on the target → credential validity → source-side authorizations.',
      '<b>Lesson:</b> "import succeeded" only means definitions landed — runtime prerequisites are a separate checklist.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'Design the change-management process for a tenant with two modelers and a monthly PROD release. What are the rules?',
    a: [
      '<b>Single source of truth:</b> all changes start in DEV; QAS/PROD receive them only via cTMS routes — no direct edits in higher environments, ever.',
      '<b>Release package discipline:</b> dependency closure checked at export; pre-transport checklist (connections, credentials, space mapping) completed and signed before the route starts.',
      '<b>QAS gate:</b> flows run successfully against realistic data in QAS before the PROD stage is approved — the gate exists to catch environment surprises.',
      '<b>Post-import verification:</b> schedules, exposures and DAC attachments re-checked; a release is not done until the smoke test passes.',
      '<b>Why senior:</b> the process makes hand-patching structurally impossible and puts every PROD change on a recorded, reversible route.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you handle transports when the same logical object must differ slightly between environments (e.g., a DEV connection vs. a PROD connection)?',
    a: [
      '<b>Principle:</b> definitions travel; references are resolved per environment. Name connections consistently across tenants (same logical name, different backing) so the package needs no edits.',
      '<b>Pattern:</b> environment-agnostic object code + environment-specific configuration prepared on each target — the same discipline as config-vs-code in any CI/CD system.',
      '<b>Anti-pattern:</b> maintaining "DEV version" and "PROD version" of the same view by hand — two sources of truth that drift within a month.',
      '<b>Why senior:</b> it shows you solve environment variance the way software delivery does — consistent naming and per-environment config — instead of forking content.'
    ],
    followup: 'Expect "what about genuinely environment-specific logic?" — parameters/configuration objects prepared per tenant, referenced by stable names; the transported definition never contains an environment literal.'
  }
]

export default {
  id: 'm5l2',
  title: 'Content Transportation',
  subtitle: 'The shipping container and the customs border — .tgz transports, the Content Network, and cTMS routes that make PROD changes recorded, approved and reversible.',
  duration: '20 min',
  tags: ['ALM', 'Transport', 'Release'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}