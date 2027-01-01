/**
 * Module 5, Lesson 1 — User Administration, Roles & Catalog Search
 */
import { Analogy, Callout, Section, Term, Mermaid, CompareTable, Code } from '../../components/Primitives.jsx'

const concept = (
  <>
    <Analogy title="the company badge levels, and the building directory">
      <p>
        Two halves to getting people into the data safely:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li>
          <b className="text-brand">Global roles</b> — the company badge levels. What a user may do <em>anywhere</em> in
          the platform: administer it (<Term def="Full platform administration: users, spaces, connections, system settings.">DW Administrator</Term>),
          build models (DW Modeler), integrate sources (DW Integrator), run a space day-to-day (DW Space Administrator),
          or just consume (DW Viewer). A badge level follows the person.
        </li>
        <li>
          <b className="text-accent">Scoped roles + space membership</b> — the room keys. A badge gets you into the
          building; space membership decides which <em>rooms</em> (spaces) you can enter, and a scoped role decides what
          you do inside that room. A user can be a Viewer in one space and a Modeler in another — membership is per space.
        </li>
      </ul>
      <p className="mt-2">
        The third piece is not security but <b>discoverability</b>: <Term def="The searchable index of governed assets — tables, views, models — with descriptions, lineage and tags.">Catalog Search</Term>,{' '}
        lineage, and glossary tags. Governance that nobody can find might as well not exist: the directory is what makes
        a governed catalog useful instead of a locked archive.
      </p>
      <Callout kind="gotcha" title="The two classic administration mistakes">
        <b>1.</b> Granting a global role "to be safe" instead of space membership — now the finance analyst can build in
        every space on the tenant. Least privilege means <em>both</em> axes: the badge level AND the room keys. <b>2.</b>{' '}
        Treating catalog metadata as optional — undescribed, untagged objects are invisible to search, so teams quietly
        rebuild them because they could not find what already existed.
      </Callout>
    </Analogy>

    <Section n={1} title="The role matrix — what each global role does">
      <CompareTable
        columns={['Global role', 'Can do', 'Cannot do', 'Typical person']}
        rows={[
          ['DW Administrator', 'Everything tenant-wide: users, spaces, connections, settings', '— (but should be rare and audited)', 'Platform admin team'],
          ['DW Modeler', 'Create/edit models, views, flows in spaces they are members of', 'Tenant administration, other spaces', 'Data modelers, analysts'],
          ['DW Integrator', 'Create/manage connections, replicate sources', 'Model business semantics broadly', 'Integration engineers'],
          ['DW Space Administrator', 'Run their space: members, schedules, space settings', 'Tenant-wide admin, other spaces', 'Space/business owner delegate'],
          ['DW Viewer', 'Consume exposed content in spaces they belong to', 'Build or change anything', 'Business consumers']
        ]}
        caption="Global role = badge level (what you may do platform-wide). Space membership + scoped role = room key (where, and in what capacity, inside each space)."
      />
    </Section>

    <Callout kind="note" title="How the axes combine">
      A user's effective permission is the <b>intersection</b>: DW Modeler (badge) + member of the Sales space with the
      Modeler scoped role (keys) = can build in Sales, nowhere else. This is why "they could not edit the view" tickets
      are usually a <em>missing membership</em>, not a wrong global role — check both axes before changing anything.
    </Callout>
  </>
)

const visuals = (
  <>
    <Section title="Two axes of access — badge and keys">
      <Mermaid
        chart={`flowchart TD
  U[User] --> GR["Global role (badge level)<br/>Admin / Modeler / Integrator / Space Admin / Viewer"]
  U --> SM["Space membership (room keys)"]
  SM --> S1[Sales space<br/>scoped role: Modeler]
  SM --> S2[Finance space<br/>scoped role: Viewer]
  GR --> EFF["Effective access = intersection<br/>badge level AND room key"]
  S1 --> EFF
  S2 --> EFF
  EFF --> C["Can build in Sales only;<br/>read-only in Finance"]
  style GR fill:#E8F1FF,stroke:#4FA8FF
  style SM fill:#FFF6DE,stroke:#F0AB00
  style EFF fill:#EAFBF3,stroke:#3DD68C`}
        caption="The intersection model explains almost every access ticket: wrong space, wrong scoped role, or a global role that was never the problem."
      />
    </Section>

    <Section title="Discovery layer — finding governed assets">
      <CompareTable
        columns={['Tool', 'What it answers', 'Why it matters']}
        rows={[
          ['Catalog Search', '"Does something like this already exist?"', 'Prevents duplicate modelling — the cheapest governance win'],
          ['Lineage', '"Where did this number come from, and what breaks if I change it?"', 'Impact analysis before change; trust after a question'],
          ['Glossary tags', '"What does the business call this?"', 'Shared vocabulary — search hits on business terms, not just table names']
        ]}
      />
    </Section>

    <Callout kind="tip" title="Administration habit that pays">
      Review memberships on a cadence (quarterly is common): stale members are the most common access leak, and a space
      with three former employees still listed is an audit finding waiting to happen. Same discipline as share
      membership reviews in Lesson 4.6 — access is a lifecycle, not an event.
    </Callout>
  </>
)

const lab = (
  <div className="space-y-5">
    <Callout kind="note" title="This lesson's lab is a role-assignment exercise">
      For each person and need below, assign: the <b>global role</b> and the <b>space/scoped arrangement</b>. Then state
      what you would NOT grant — the least-privilege half of the answer is what interviews grade.
    </Callout>
    <Section title="Assignment self-check">
      <CompareTable
        columns={['Person & need', 'Grant', 'Do NOT grant']}
        rows={[
          ['Business analyst: build sales models in the Sales space', 'DW Modeler + Sales space member (Modeler scoped role)', 'DW Administrator; membership in HR/Finance spaces'],
          ['Integration engineer: add the SQL Server connection', 'DW Integrator (+ connection rights in the target space)', 'DW Modeler tenant-wide; space admin elsewhere'],
          ['Finance consumer: read exposed stories only', 'DW Viewer + Finance space member (Viewer scoped role)', 'Any build role; membership outside Finance'],
          ['Space owner delegate: manage their space team', 'DW Space Administrator (that space only)', 'DW Administrator — tenant-wide power is rare and audited']
        ]}
      />
    </Section>
  </div>
)

const cheat = (
  <>
    <Section title="Administration cheat sheet">
      <Code lang="bash" title="Say it in one breath">
{`# TWO AXES — always check both before changing anything:
#   1. GLOBAL ROLE  (badge level): what you may do on the tenant
#      DW Administrator | DW Modeler | DW Integrator
#      | DW Space Administrator | DW Viewer
#   2. SPACE MEMBERSHIP + SCOPED ROLE (room keys): where, and how, per space
#
# Effective access = INTERSECTION of the two.
#
# DISCOVERY (governance that can be found is governance that works):
#   Catalog Search  -> "does this already exist?"
#   Lineage         -> "where from / what breaks?"
#   Glossary tags   -> "what does the business call it?"
#
# HABIT: quarterly membership review — stale members are the top leak.`}</Code>
    </Section>

    <Section title="Troubleshooting an access ticket">
      <CompareTable
        columns={['Symptom', 'Check first']}
        rows={[
          ['"I cannot edit the view"', 'Space membership + scoped role — not the global role'],
          ['"I cannot see the story"', 'Is the object EXPOSED, and is the user a member of its space?'],
          ['"I see rows I should not"', 'DAC attachment (Lesson 3.4) — security is row-level, not role-level'],
          ['"Nobody can find the table"', 'Catalog metadata: description, tags, exposure status']
        ]}
      />
    </Section>

    <Callout kind="tip" title="One-liner">
      "Global roles are badge levels; space membership and scoped roles are room keys — effective access is the
      intersection. And catalog search, lineage and glossary tags are what make governed assets findable instead of
      quietly rebuilt."
    </Callout>
  </>
)

const interview = [
  {
    id: 'q1', level: 'Beginner',
    q: 'What is the difference between a global role and space membership in Datasphere?',
    a: [
      '<b>Global role:</b> the badge level — what a user may do tenant-wide (Admin, Modeler, Integrator, Space Admin, Viewer).',
      '<b>Space membership + scoped role:</b> the room keys — which spaces a user enters, and in what capacity inside each.',
      '<b>The rule:</b> effective access is the intersection of both — which is why "cannot edit" tickets are usually a missing membership, not a wrong global role.'
    ]
  },
  {
    id: 'q2', level: 'Beginner',
    q: 'Which global role would you give a business analyst who only consumes published stories?',
    a: [
      '<b>Answer:</b> DW Viewer, plus membership (Viewer scoped role) in the spaces whose content they consume.',
      '<b>Not:</b> DW Modeler "in case they want to tinker" — least privilege means the build axis is granted when a build need exists, not speculatively.',
      '<b>Close with:</b> discovery — expose the stories and tag them in the catalog so the Viewer can actually find them.'
    ]
  },
  {
    id: 'q3', level: 'Intermediate',
    q: 'How do Catalog Search, lineage and glossary tags reduce shadow IT?',
    a: [
      '<b>Catalog Search:</b> answers "does this already exist?" — the cheapest defence against duplicate models is finding the original.',
      '<b>Glossary tags:</b> make search hit on business vocabulary ("gross profit"), not just technical names — discovery matches how people think.',
      '<b>Lineage:</b> shows what an asset feeds, which builds trust in reusing it instead of rebuilding.',
      '<b>The loop:</b> findable governance is used governance; invisible governance gets bypassed.'
    ]
  },
  {
    id: 'q4', level: 'Scenario-Based',
    q: 'An auditor asks "who can see customer revenue data, and why?" You have 40 users across 6 spaces. How do you answer — and what do you change afterwards?',
    a: [
      '<b>Answer path:</b> enumerate exposures (which objects are exposed, in which spaces), then memberships per space, then global roles — the intersection list IS the answer.',
      '<b>The row-level half:</b> role answers are not enough — DAC attachment determines which rows each member sees (Lesson 3.4); present both.',
      '<b>Afterwards:</b> stand up a periodic membership review (stale members removed), and record the "why" per membership — an access list without reasons is an audit finding next time.',
      '<b>Why senior:</b> you answer with a reproducible enumeration, cover both role and row levels, and convert the audit into a standing control.'
    ]
  },
  {
    id: 'q5', level: 'Senior',
    q: 'How do you design a tenant so that teams are autonomous but the platform stays governed?',
    a: [
      '<b>Spaces as the autonomy unit:</b> each domain owns its space, its members and its scoped roles — DW Space Administrator delegates day-to-day without tenant power.',
      '<b>Federated but bounded:</b> global roles stay scarce (Admin is a small audited team); Integrator manages connections centrally so sources are governed once.',
      '<b>Governance by discoverability:</b> catalog metadata standards (descriptions, glossary tags) so autonomy does not become fragmentation — autonomous teams that cannot find each other rebuild each other.',
      '<b>Why senior:</b> it shows autonomy and governance are not opposites — autonomy is delegated inside boundaries (spaces, scarce global roles), and governance is enforced through discovery and review, not through central bottleneck approval.'
    ],
    followup: 'Expect "what breaks first?" — usually metadata discipline: spaces drift into undocumented islands; the fix is catalog standards in the definition-of-done for every new object.'
  }
]

export default {
  id: 'm5l1',
  title: 'User Administration, Roles & Catalog Search',
  subtitle: 'Badge levels and room keys — global roles vs. space membership, and why findable governance (catalog, lineage, tags) is governance that works.',
  duration: '20 min',
  tags: ['Admin', 'Roles', 'Governance'],
  source: 'curriculum',
  tabs: { concept, visuals, lab, cheat },
  interview
}