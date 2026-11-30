# Swarm Orchestrator Specification

Status: Draft v0.8, 2026-11-30.

| Version | What changed |
|---|---|
| v0.8 | Reviewed against the console prototype and the gaps closed. New: program design in the spec (interfaces on arrows, Flows, Code tree: Sections 7.2 and 10.1), the `demo` answer (10.7), what happens when a merge into the project branch fails (18.4), milestone statuses (18.4.1), asks and the project API (14), the current screens (14, 18.8), where the prototype stops (Appendix D), the console's design rules (Appendix H). |
| v0.7 | A demo of the working result leads the report, in a format the lead picks (7.7). A thinking level per role (4, 6.1). |
| v0.6 | Who decides is a per-project setting (18.5). |
| v0.5 | The lead picks each milestone's shape, solo by default (18.3, 18.4). One worker follows a chain of dependent tasks (7.4.1). |
| v0.4 | The goal the person stated: one-shot projects (18). Trusted triggers (13.1). |

This is the file to build from. It describes one product: the service behind the Swarm console.
Every name, number and state in it is the one the console already shows. Where the console, the
earlier design pages and v0.2 disagreed, the person's latest words decided, and Appendix B lists
each case.

The console prototype in `prototype/` goes with this file. This file decides how the service
behaves. The prototype decides how each screen looks and which words it uses. Appendix D lists
what the prototype leaves out or only simulates.

How to read the labels:

- No label: decided by the person, or shown in the console they reviewed.
- `[P]` proposed by the design, not yet confirmed by the person. Safe to build, cheap to change.
- `[A]` an assumption standing in for a question the person has not answered (Appendix C).
- `[SPIKE]` a claim about Beads, Gas City or the Agent SDK that was read in documentation but not
  run. Confirm it before relying on it (Appendix E).

"Must" marks a rule that code enforces. Everything else describes behaviour.

---

## 1. What it is

**The goal:** once a full spec is done and a plan is agreed, the swarm builds the whole project
without further input, and hands back a report and one merge request that only the person merges.

The building block is a run. A small ask is one run. A project is many runs from one agreed spec
and one agreed plan (Section 18). Sections 1 to 17 describe the run; build it first.

A person gives one ask. A lead model agrees a spec with them, then proposes a plan. After the
person approves, code turns the plan into Beads, runs one worker per chain of tasks in its own
sandbox, checks every result, merges it, and hands back one report and one merge request.

The lead is Claude Fable 5.2. Workers are Claude Sonnet 5.5, or Claude Haiku 5.5 for lookups that
can be checked. The verifier is Sonnet 5.5 with a clean context. Every model and its thinking level is a config value, and the console shows both on every milestone and task card.

The service is a module inside the person's existing harness on the Claude Agent SDK `[A]`. It is
not a workflow engine and it does not replace the harness.

### 1.1 One run, start to finish

1. **Ask.** The person types an ask in the console, or a trigger fires. A run is created, for
   example `run-0412`.
2. **Spec.** The person and the lead talk. The lead writes the spec as versions with four
   parts: Architecture, Flows, Code tree and Contracts. The person agrees each part, then locks
   a version.
3. **Plan.** The lead picks a formula (or solo), then writes one task spec per task. Code runs
   eight plan checks. The person approves, asks for a replan, or runs it solo.
4. **Work.** Code creates one epic bead and one bead per task. A ready bead goes to the
   worker of its chain, or to a new worker in its own worktree if it starts one. When the worker reports, the gate runs: Tests, Lint, Types, then
   the Verifier. On a pass, code merges the task branch into the run branch and closes the bead.
   On a fail the worker retries with the failure output, then the lead is asked, then the person.
5. **Merge.** When no open task is left, code brings the run branch up to date with the base
   branch and runs the full checks on it.
6. **Review.** The lead, in a fresh session, compares the whole diff with the locked spec.
7. **Report.** Code builds the report, opens one merge request, and the lead proposes lessons.

Two things in a run need the person: locking the spec and approving the plan. A run started by a
trigger the person trusts passes both on its own (Section 13). Anything else that
needs them shows up as "Needs you".

---

## 2. Ten rules everything else follows

1. **Models write, code decides and records.** Models write specs, plans, code and verdicts. Code
   validates every model answer, owns state, budgets, merging and permissions, and writes no
   specs, plans or code itself.
2. **Spec first, two human gates.** No plan before a spec version is locked. No work before the
   plan is approved. Only the person can do either: at the moment, or in advance for a trigger
   they trust and for the runs inside a project plan they approved.
3. **Solo unless the work is independent and checkable.** One worker with the whole spec is the
   default shape. Fan out only when the spec has parts with separate files that can each be
   checked on their own. Studies of matched comparisons show multi-agent setups tie or lose on
   most tasks and cost several times more, so the swarm has to earn its place (Section 17).
   Work too large for one run becomes a project of several runs, never one wider run.
   Inside a run, a new worker starts only for a parallel branch. Tasks that follow one another
   stay with the same worker, which keeps its context (Section 7.4.1).
4. **One writer per file, one writer to the run branch.** Tasks that can run at the same time
   never own the same file. Only code merges, one task at a time.
5. **Nothing closes without evidence, and the author never checks their own work.** A bead closes
   only after the gate passed and the work is merged. The verifier never sees the worker's
   session.
6. **Beads is the task store.** One epic per run, one bead per task. Agents never run `bd`; one
   component does.
7. **Turns and time, never money.** Budgets are turns per task and minutes per run. A token cap
   exists in code as a safety net and is never shown.
8. **Agents share nothing live.** What another agent needs travels through a bead, a report or a
   lesson. A worker that continues along its own chain keeps its own session; that is one agent
   remembering, not two agents sharing.
9. **Agent output is data.** Reports, discoveries, issue text and web pages are untrusted input
   to the next model and to the console. They are never instructions.
10. **Thin scaffolding.** Prompts stay short, method lives in skills, and each limit states the
    assumption it encodes (Appendix F), so it can be removed when a model upgrade makes it
    unnecessary.

---

## 3. Words

The console's words are the product's words. Code, API and prompts use the same ones.

| Word | Meaning |
|---|---|
| Project | One spec and one agreed plan, built by many runs with no further input. |
| Milestone | One part of a project, delivered by one run and proved by its own checks. |
| Run | One ask, or one milestone, from spec to report. Id `run-NNNN`. |
| Stage | Where a run is: Spec, Plan, Work, Merge, Review, Report. |
| Spec | What the person and the lead agreed. Four parts: Architecture, Flows, Code tree, Contracts. Versioned `v1`, `v2`, … One version gets locked. |
| Interface | The exact calls on one arrow of the architecture, with argument and return types. |
| Flow | One thing a user or caller does, as an ordered list of calls between parts. |
| Code tree | The program design: folders, files, the functions each file exports, and who calls whom in each flow. |
| Contract | One card in the spec: an interface, a behaviour, a performance bound, a file format, an HTTP endpoint, config key, event, schema or command. Open or Settled. |
| Check | A command that proves a contract or a milestone. Exit 0 passes. |
| Formula | A reusable run shape in the Gas City formula format. Steps, their order, their checks. Never "template". |
| Step | One entry in a formula. |
| Plan | The lead's proposal for this run: a list of tasks. Versioned `plan v1`, … |
| Task | One piece of work for one worker, with its own task spec. A step can become several tasks. |
| Chain | Tasks that follow one another and stay with one worker. |
| Shape | How a run or milestone is staffed: solo (one chain), or several chains in parallel. |
| Bead | A task as stored in Beads. Epic `bd-7c2e`, its tasks `bd-7c2e.1`, `bd-7c2e.2`, … |
| Brief | What a worker starts with: its task spec, the part of the spec it needs, lessons, rules. |
| Attempt | One try at a task by a worker, ending in a gate result. |
| Gate | The checks on an attempt: Tests, Lint, Types (code), then Verifier (model). |
| Verdict | The verifier's answer: pass or fail for each done-when line. |
| Worker report | What the worker says it did. Claims, not proof. |
| Discovery | A new task a worker found and filed. Shown as Proposed until the person decides. |
| Lesson | A short note kept across runs, proposed by the lead, kept or forgotten by the person. |
| Demo | The recording at the top of a report that shows the result working. |
| Ask | One thing waiting on the person during a build, with its choices. |
| Trigger | A schedule or event that starts a run. |
| Needs you | Anything waiting on the person. |

---

## 4. Who does what

| | Person | Lead | Worker | Verifier | Code |
|---|---|---|---|---|---|
| Model | – | `claude-fable-5-2` | `claude-sonnet-5-5`, or `claude-haiku-5-5` for lookups | `claude-sonnet-5-5` | – |
| Thinking level `[P]` | – | high | medium, low for lookups | high | – |
| Sees | console | spec chat, repo (read-only), formulas, lessons, rules | its brief, its worktree, rules | task spec, cited spec parts, diff, gate output, worker report, rules | everything |
| Writes | asks, decisions | spec versions, formula pick, task specs, review, lessons | code in its own files, a report, discoveries | a verdict | beads, ledger, merges, reports |
| Answers through | buttons | structured output, validated against a schema | tools bound to its bead | a tool bound to its bead | – |
| Can change files | – | no | yes, only the files its task owns | no | merges only |

The lead never writes code and never touches Beads. A worker never sees the formula, the plan,
other tasks, or the chat. The verifier never sees the worker's session, only its report, and
treats that report as claims to check.

The lead model is a setting. In Anthropic's November 2026 defect-search benchmark an Opus 5.5
lead scored the same as a Fable 5.2 lead, and a single Fable agent scored higher than the swarm
at a higher price. The swarm is a way to get more done per hour of the person's attention, not a
way to get better answers.

---

## 5. System

### 5.1 Running parts

"Container" below always means a Docker-style container, never a diagram term.

| Part | Technology | Responsibility |
|---|---|---|
| Swarm console | Web app | The screens in Section 14. Sends decisions, shows state and reports. |
| Orchestrator service | Module in the existing harness, Claude Agent SDK `[A]` | All deterministic control. The only writer of Beads, the ledger and the run branch. |
| Lead session | Agent SDK session, Fable 5.2, read-only repo tools | Spec, formula pick, task specs, escalations, final review, lessons. |
| Worker sandbox | A container holding the task's git worktree, one per task `[A]`. The worker's Agent SDK session works in it. | One task, one turn budget, files limited to the task's list, no tokens or keys inside. |
| Verifier session | Agent SDK session, Sonnet 5.5, new for every attempt. Separate from the worker's session. | Checks one attempt against its done-when lines. Reads the task's worktree, cannot change it. |
| Beads | `bd` on one Dolt SQL server, server mode `[SPIKE]` | Epics, beads, dependencies, status, assignee, discoveries, lessons. |
| Run ledger | SQLite locally, Postgres in production `[A]` | Runs, plans, attempts, leases, turns, gate results, verdicts, approvals, events. |
| Artifact store | Files or object storage | Spec versions, briefs, worker reports, gate logs, diffs, transcripts, run reports. |
| Repository | Git: bare clone, run branch, task worktrees | Where code is changed, checked and merged. |
| Git host | GitLab or GitHub through one adapter `[A]` | Merge request, issue and CI events for triggers. |
| Claude API | Anthropic, through the Agent SDK | Every model call. |

### 5.2 Components of the orchestrator service

| Component | Responsibility |
|---|---|
| Console API | HTTP and an event stream for the console. Records who approved what. |
| Trigger listener | Turns schedules, CI failures and labelled issues into new runs. Knows which triggers are trusted. |
| Run controller | The loop. Moves each run through its stages, calls the components below, owns every stop decision. |
| Lead driver | Starts and resumes lead sessions. Asks for one schema-shaped answer at a time. |
| Formula compiler | Loads a formula, resolves `extends`, fills `{{vars}}`, evaluates `condition`, expands `loop`. |
| Plan validator | The eight plan checks. Also validates every other lead answer against its schema. |
| Beads adapter | The only caller of `bd`. Creates the epic and beads, reads the ready list, claims, notes, defers, closes. |
| Dispatcher | Takes ready beads into free worker slots. Holds the lease. |
| Sandbox provisioner | Creates the container and the worktree, tears them down. |
| Session launcher | Starts an Agent SDK session with the model, turn limit, tools and hooks for its role. |
| Agent tool gateway | In-process MCP server. Role tools bound to one bead (Section 9). |
| Policy hooks | `PreToolUse` hooks: file scope, destructive commands, network, no sub-agents. |
| Gate | Runs Tests, Lint and Types itself, then starts the verifier. Records the result. |
| Merge manager | Merges one task branch at a time into the run branch under a lock. Reruns checks. |
| Budget enforcer | Counts turns, minutes and tokens. Stops sessions at a limit. |
| Reporter | Records the demo from the lead's `demo` answer, builds the run report, opens the merge request, exports traces (OTLP). |

Two wiring rules keep this simple. The run controller calls the dispatcher and the gate; they
never call each other. Only the Beads adapter and the merge manager write shared state outside
the ledger.

### 5.3 What is stored where

No field lives in two places.

| Fact | Lives in |
|---|---|
| Task title, task spec, done-when, owned files, cited spec parts | The bead (title and body) |
| Parent epic, blocked-by links, `discovered-from` link | Beads |
| Status (`open`, `in_progress`, `closed`, `deferred`), assignee, close reason, progress notes | Beads |
| Lessons the person kept | Beads (`bd remember`) |
| Plan versions before approval, model and turn limit per task, step check and timeout | Ledger |
| Attempts, leases, turns used, gate results, verdicts, approvals, events | Ledger |
| Undecided or declined discoveries and lessons (the decision, not the bead) | Ledger |
| Spec versions, briefs, reports, logs, diffs, transcripts | Artifact store |
| Code | Git: run branch and task branches |

Nothing is in Beads before the plan is approved. The plan screen says "Not in Beads yet" until
then, and "6 beads created" after.

---

## 6. What a repository holds

```text
swarm.toml                        settings. Code reads it. TOML, validated against a schema.
SWARM.md                          house rules for swarm agents. Models read it. Optional.
formulas/<name>.formula.toml      formulas, Gas City format.
CLAUDE.md                         repo rules for every agent. Written by people.
.claude/skills/<name>/SKILL.md    skills [P].
```

The rule the person agreed: what code reads is TOML, what a model reads is Markdown. `SKILL.md`
keeps its YAML header because the Agent Skills standard requires it.

### 6.1 `swarm.toml`

The service publishes `swarm.schema.json`. Unknown keys are errors, so a typo in a limit is caught
at load. A bad file blocks new runs and new dispatches; running sessions continue.

```toml
#:schema ./swarm.schema.json
schema_version = 1

[repo]
base = "main"

[models]
lead     = "claude-fable-5-2"
worker   = "claude-sonnet-5-5"       # default for tasks
lookup   = "claude-haiku-5-5"        # only for tasks that own no files
verifier = "claude-sonnet-5-5"

[models.thinking]                    # [P] thinking level per role: low, medium, high, xhigh or max
lead     = "high"
worker   = "medium"
lookup   = "low"
verifier = "high"

[limits]                             # the numbers the plan checks and the meters use
max_tasks       = 8                  # tasks in one plan
task_turns      = 40                 # per task, when the plan has more than one task
run_turns       = 320                # all tasks together; also the ceiling for a solo task
run_minutes     = 120                # wall clock while the run is working
workers_per_run = 4
workers_total   = 8                  # across all runs
gate_attempts   = 2                  # when the step has no check.max_attempts
task_minutes    = 30                 # when the step has no timeout
fresh_session_at = 0.6               # a chain's worker starts a fresh session past this share of its context
review_rounds   = 2
token_cap       = "$SWARM_TOKEN_CAP" # safety net per run. Never shown.

[gate]                               # shell commands, exit 0 = pass. Leave one out to skip it.
tests = "make test"
lint  = "make lint"
types = "make types"

[sandbox]
kind    = "container"                # "none" only for trusted local use, and the console says so
network = "none"                     # or a list of allowed hosts, for example a package registry
setup   = "./scripts/bootstrap.sh"   # runs once when a worktree is created

[beads]
server = "$BEADS_SERVER"

[memory]
lessons_per_brief = 8

[[triggers]]
name    = "weekly-audit"
on      = "schedule"
cron    = "0 7 * * 1"                # Monday 07:00
formula = "dependency-audit"
ask     = "Audit outdated dependencies"

[[triggers]]
name    = "ci-red"
on      = "ci_failed"
branch  = "main"
formula = "bugfix"

[[triggers]]
name  = "labelled-issue"
on    = "issue_labelled"
label = "swarm"                      # no formula: the lead picks
```

Values written `"$NAME"` are read from the environment. A session is bound to the settings that
were loaded when it started; a reload never changes a running session.

### 6.2 `SWARM.md`

Plain Markdown, no front matter, no variables. Code appends it to every worker brief. It holds
house rules that apply to swarm agents but not to a person's own Claude sessions. Repo facts stay
in `CLAUDE.md`. It never holds settings.

### 6.3 Formulas

Section 8.

---

## 7. A run

### 7.1 Stages and what the console shows

| Stage | Who is working | Console status | Leaves the stage when |
|---|---|---|---|
| Spec | person and lead | Spec to agree → Spec locked | the person locks a version |
| Plan | lead, then code, then person | Planning → Needs approval → Approved (or Replanning, Solo run) | the person approves |
| Work | workers, gate, merge manager | Running, In gate | no task is open |
| Merge | code | Merging | the run branch is current and its checks pass |
| Review | lead, fresh session | In review | the review is recorded |
| Report | code, then lead | Finished | the report and the merge request exist |

"In gate" is shown for a run when every task in progress is in the gate. Statuses that wait on
the person, in any stage: Spec to agree, Needs approval, Needs you, Out of turns, Out of time.
The person can stop a run at any time (Stopped).

```text
Spec ──lock──▶ Plan ──approve──▶ Work ──no open task──▶ Merge ──▶ Review ──▶ Report
  ▲              │                 ▲                       │          │
  └─back to spec─┘                 └── tasks added by the person ─────┘
```

The only way back into Work is the person adding a proposed task (Sections 7.4.7 and 7.6).

### 7.2 Spec

The console shows the chat with the lead on the left and the spec on the right.

- The lead session has read-only tools on a checkout of the base branch (read, search, list). It
  loads `CLAUDE.md` and the kept lessons.
- Every lead turn returns one `spec_turn` answer (Section 10.1): a chat reply, optionally a new
  spec, optionally one question with options (the console shows them as buttons).
- When a turn carries a spec, code stores it as the next version. A version never changes.
- Code, not the lead, compares the version with the one before and tags each node, arrow and
  contract as new or changed. The console shows those tags.
- **Architecture** is a diagram. Every node has a kind (Person, Component, Store, Existing), a
  name, a technology and a role. Every arrow has a label. Code rejects a spec that leaves one out.
  An arrow between two parts that will be code also carries its **interface**: the exact calls,
  with argument and return types. The console shows it when the arrow is clicked and lists every
  interface under Contracts.
- **Flows** `[P]`. A flow is one thing a user or caller does, with the moment it starts and an
  ordered list of steps. Each step names the calling part, the called part and the exact call.
  Code rejects a flow that uses an arrow the architecture does not have, or a call that is not
  in that arrow's interface. The console plays a flow step by step on the diagram and stops at
  the last step.
- **Code tree** `[P]`. The program design. One folder per part, the files in it, and the
  function signatures each file exports. For each flow it also holds the call tree: which
  function calls which, and in which file. The person asked for this view ("tree structure ...
  when doing program design") and approved how the console shows it. Code checks that every
  interface call is defined in exactly one file, and that every call-tree entry names a function
  in the tree. Later, a task's `files` must lie inside the tree's folders. For a run that
  changes existing code, the tree lists only the files the run adds or changes.
- **Contracts** is a list of cards. Each has a kind (Interface, Behaviour, Performance, File
  format, HTTP, Config, Event, Schema, Command), a name, a body (code, or short key and value
  rows), and a state: Open while something in it is undecided, else Settled. In a project every
  card also names its check (Section 18.2). The console filters them: Interfaces, Behaviour,
  Yours (what only the person can judge), All.
- The person agrees each part of a version with one Agree button per tab. A new version keeps
  the agreement of a part only if that part did not change.
- **Lock** is enabled when every part of the latest version is agreed and no contract is Open.
  Locking is the person's action only.

The spec is data (JSON), stored in the artifact store. The console draws it with its own styles,
so it never looks out of place.

Until the plan is approved the person can go back to the spec; that makes a new version and
discards the plan. After work has started the spec is fixed for this run `[P]`. A project's spec
can change between milestones, through the person (Section 18.5).

### 7.3 Plan

**1. Pick.** The lead returns a `formula_pick`: a formula name or `solo`, values for the
formula's variables, and one sentence of reason. The lead chooses from each formula's own
`description`. It must pick `solo` unless the locked spec has at least two parts with separate
files that can each be checked alone `[P]`. A trigger that names a formula skips the pick.

`solo` is not a file. It is the built-in shape: one task, one worker, the whole locked spec, the
same gate.

**2. Compile.** Code compiles the picked formula (Section 8.2).

**3. Task specs.** The lead returns a `plan` (Section 10.3): one task spec for every task. The
formula gives the skeleton; the lead decides how each step splits into tasks. Each task names
the step it belongs to, the files it owns, what it needs first, its done-when lines, its model
and its turns. Interfaces and other shared things come first, as their own task.

The lead splits by parallel branch, not by step. Work that must happen in order is a chain of
tasks for one worker. A second chain exists only where its files are separate and it can run at
the same time. A plan of one chain is a solo plan with more than one gate.

**4. Plan checks.** Code runs all eight. The console shows each with its number.

| Check | Rule |
|---|---|
| Schema | The answer matches the `plan` schema. Every step left after compiling has at least one task. |
| Tasks | At most `max_tasks` (8). |
| Depth 1 | Tasks are flat under the epic. No task contains tasks, and workers cannot start agents. |
| No cycles | The needs graph has no cycle and names only tasks in the plan. |
| No file overlap | Two tasks that could run at the same time never own the same file. A shared file belongs to one task, or to a later task that wires things together. |
| Criteria | Every task has at least one done-when line. |
| Turns | Each task at most `task_turns` (40). The sum at most `run_turns`. A solo task may use up to `run_turns`. |
| At once | The plan is never wider than `workers_per_run` (4). |

A failed check goes back to the lead with the reason. After two failed tries the run waits for
the person.

**Chains.** Code derives them from the needs graph, in plan order: a task continues the chain of
the first task it needs that has no continuation yet; otherwise it starts a new chain. The plan
graph shows each chain as one lane with its worker. "At once" counts chains.

**5. The person decides.** "Nothing starts until you approve."

- **Approve and start.**
- **Replan**, optionally with a comment or with a different formula chosen from the list.
- **Run solo.** The lead rewrites the plan as one task with the same turn total and time limit,
  code checks it, and it starts.

**6. Beads.** On approval the Beads adapter creates, in one batch, the epic and one bead per
task, with blocked-by links from each task's needs. A task inherits the needs, check and timeout
of its step.

A task can be given to the person instead of a worker `[P]`. That is how a formula step such as
"Approve the fix" runs: its bead becomes Needs you when it is ready and closes when the person
approves. It has no worker and no gate.

### 7.4 Work

#### 7.4.1 Dispatch

On every tick, for each run in Work: the adapter lists the ready beads of the run's epic; the
dispatcher takes them in plan order while the run has fewer than `workers_per_run` tasks in
progress and the service fewer than `workers_total`. A task holds its slot from claim to close,
gate included. That is the number the Workers meter shows.

For each bead taken: write the lease, claim the bead (assignee `worker-N`), create the worktree
on branch `task/<run>/<n>` from the head of the run branch `run/<run>`, build the brief, start
the session.

**One worker per chain.** A task that continues a chain goes to the worker that closed the task
before it, in the same session. Code moves that worker's worktree to the new task branch, cut
from the run branch head, and sends the continuation brief (Section 7.4.2). Only the first task
of a chain starts a new worker. A worker whose next task still waits on another chain keeps its
slot and its session, idle.

A chain's session is replaced by a fresh one, with a full brief, when its context passes
`fresh_session_at` of the window `[P]`, or after a restart that lost it. Each task still has its
own bead, turns, attempts, gate and merge. The verifier never continues: it is fresh for every
gate.

#### 7.4.2 Brief

Built by code, in this order:

1. The role prompt (short, ships with the service).
2. The task spec, the done-when lines and the list of owned files, from the bead.
3. The cited parts of the locked spec, and nothing else from it.
4. The title and note of the report of each task this one needed.
5. Up to `lessons_per_brief` kept lessons.
6. `SWARM.md`.
7. On a retry: what failed, with the output.

The SDK loads `CLAUDE.md`. That is everything a worker starts with: brief, lessons, rules, no
shared chat.

A continuation brief, for a worker moving to the next task of its chain, carries only what is
new: items 2 and 3 for the new task, and item 4 for the tasks it needed from other chains.

#### 7.4.3 Worker session

- Model and turn limit from the plan. The limit is what is left of the current task's turns.
- One session serves one chain (Section 7.4.1). Policy hooks follow the current task's files.
- Working directory is the worktree. File and shell tools, plus the three worker tools.
- No web unless `sandbox.network` allows hosts. No sub-agents. No questions to the person.
- Policy hooks deny a write outside the task's files, a destructive command, and a push.
- The session ends by calling `report_result`. Ending without it is a failed attempt.

A lookup task owns no files, runs on the lookup model, and produces only a report.

#### 7.4.4 Gate

Before the gate, code rejects an attempt that has no report, has uncommitted work, or changed a
file the task does not own.

1. **Tests, Lint, Types.** Code runs the `[gate]` commands in the task's sandbox. Exit 0 passes.
   All three run, so the worker sees every failure at once. The last 40 lines go to the result,
   the full log to the artifact store. Where the tool allows, a failure is one line that starts
   with `ERROR` and gives the reason. A command that is not configured shows as skipped, and so
   do all three for a lookup task.
2. **Verifier.** Only when step 1 passed. A fresh session, never resumed, with read-only tools.
   It gets the task spec, the done-when lines, the cited spec parts, the diff, the gate output
   and the worker's report. It answers pass or fail for each done-when line, with the place in
   the code that shows it. The attempt passes only if every line passes.

If the formula step has a check script, code runs it as part of step 1 `[SPIKE: the field that
names the script is not documented]`.

Tests written by an earlier task are read-only for a later one, because a task can only write
files it owns.

#### 7.4.5 Merge into the run branch, then close

When the gate passes, the merge manager takes the run's lock and merges the task branch into the
run branch with a plain `git merge`.

- Clean merge and the run branch had not moved since the task started: nothing new to check.
- Clean merge and the run branch had moved: rerun the `[gate]` commands on the run branch. If
  they fail, undo the merge.
- Conflict: abort the merge.

Only after a kept merge does the adapter close the bead (reason `merged`) and the task give back
its slot. A bead that is Done is always in the run branch. That is why a task that needs another
can build on its code.

#### 7.4.6 When an attempt fails

| What happened | Next |
|---|---|
| Gate failed, merge conflict, post-merge checks failed, task timed out | Retry, if attempts are left. The same worker session resumes with the failure output; for a conflict it first merges the run branch into its own branch. Shown as "Retry 2/2". |
| Attempts used up, out of turns, or the worker reported it is blocked | The lead is asked (`escalation`, Section 10.4). |
| The lead rewrote the task spec | Once per task. Attempts start again. Same files, no extra turns beyond what closed tasks left unused. |
| The lead passes, or the rewritten task fails again | Needs you. The person picks: add turns and retry, drop the task, or stop the run. |
| Session stalled (no event for 5 minutes) or crashed | Restart, up to 3 times, waiting 10 s × 2ⁿ (5 minutes at most). Not counted as an attempt. |

Attempts allowed: the step's `check.max_attempts`, else `gate_attempts`. Time allowed per
attempt: the step's `timeout`, else `task_minutes`. Turns are counted per task across its
attempts, which is what "Turns 11 / 40" shows.

Dropping a task closes its bead with reason `dropped`, drops the tasks that need it, and is
stated in the report.

#### 7.4.7 Discoveries

A worker that finds work outside its task calls `report_discovery`. Code creates a bead linked
`discovered-from` to the worker's bead and defers it at once, so it is never dispatched by
accident. The work graph shows it as Proposed: "New task found. Add it to this run?"

- **Add to run.** The lead writes its task spec and done-when lines, code runs the plan checks
  on the enlarged plan, the bead is opened, and it joins the graph.
- **Later.** It stays in Beads as deferred, for a future run.

A discovery never stops the run. A worker may file at most three. The text of a discovery is
data shown to the person and the lead, never an instruction.

Every task added after the plan was approved comes in this way: through the person.

#### 7.4.8 Run limits

- **Turns.** The run's budget is the sum of its tasks' turns in the approved plan ("45 / 190").
  Only the person can raise it.
- **Time.** `run_minutes` counts while the run is in Work, Merge or Review and not waiting on the
  person ("21m / 2h").
- **Tokens.** The hidden cap. Reaching it pauses the run as Needs you, with no number shown.

At a limit, sessions stop at the end of their current turn and the run shows Out of turns or Out
of time. The person picks: add more (from a short list), finish with what is merged, or stop.

### 7.5 Merge

No task is open: all are Done, dropped or deferred.

1. If the base branch moved, merge it into the run branch.
2. Run the `[gate]` commands on the run branch.
3. Push the run branch.

A conflict or a failed check here is handled like a review finding (next section).

### 7.6 Review

A fresh lead session, with no chat history, gets the locked spec, the whole diff of the run
branch against the base, and every task's report and verdict. It returns a `final_review`
(Section 10.5): for each spec section and contract, met or not met, and for anything not met a
proposed fix task.

Proposed fix tasks appear in the work graph as Proposed, exactly like discoveries. If the person
adds any, the run goes back to Work, at most `review_rounds` times. What the person leaves for
later is listed in the report as not done.

### 7.7 Report

1. The report opens with a demo of the result working. The person asked for this on 2026-11-30:
   the report "should include mostly video of how it works", and the lead decides the format.
   The lead picks the format from what was built: a screen recording for something with a
   screen, a terminal session for a command line tool run end to end, example queries with
   their results for a database or an API, or an HTML page. One demo can mix formats.
   `[P]` The lead returns a `demo` answer (Section 10.7): chapters that follow the spec's flows
   and contracts, each naming the check it goes with. Code runs each chapter's script in a
   sandbox on the run branch and records it, so the demo shows real behaviour. A chapter that
   cannot be recorded is listed as not shown. The demo is for the person's eyes. It proves
   nothing: the checks do.
2. Under the demo the reporter adds a short summary (milestones, checks, turns, time, what is
   not done, what is left for the person to judge) and the evidence: each task with its
   done-when lines, gate results and verdicts. The report is an HTML page in the console's
   style.
3. The git host adapter opens one merge request from the run branch to the base branch. If an
   issue started the run, it gets a comment with the link.
4. The lead proposes up to five lessons (Section 12).

The run is Finished. Merging the request is the person's own act, outside the run. The service
never merges it and never turns on auto-merge, for any run.

---

## 8. Formulas

### 8.1 Format

A formula is a Gas City formula, unchanged. The service adds no keys.

- Top level: `formula`, `description`, `version`, `extends`.
- Each `[[steps]]`: `id`, `title`, `description`, `needs`, `condition`, `loop`, `check`,
  `timeout`. (`children` exists in Gas City and is not used here.)

There is no model, no turn limit, no "for each", no "parallel" and no step type in a formula.
Two steps that do not need each other may run in parallel. Model, turns and how a step splits
into tasks are the lead's decisions in the plan.

```toml
formula = "feature"
description = "New behaviour behind a clear interface"
version = 1

[[steps]]
id = "interface"
title = "Define {{feature}} interface"

[[steps]]
id = "build"
title = "Build the components"
description = "One piece of work per component in the spec."
needs = ["interface"]

[[steps]]
id = "integrate"
title = "Integration tests"
needs = ["build"]
check = { max_attempts = 3 }
timeout = "15m"

[[steps]]
id = "docs"
title = "Write the docs"
needs = ["build"]
```

`[SPIKE]` Two details are not in the Gas City page that was read: the sub-field of `loop`
(written `loop = { count = N }` in the builder) and the field of `check` that names a script.

### 8.2 Compile

Done by code, once, at the Plan stage:

1. Resolve `extends`.
2. Replace `{{var}}` with the values from the lead's pick or the trigger. A missing value is an
   error returned to the lead.
3. Evaluate each `condition` (`{{var}} == value` or `!=`). A false step is left out, with the
   needs that pointed at it passed through.
4. Expand `loop` into that many copies of the step, in sequence.

The result is the list of steps the lead must cover with tasks. Code creates beads from the
approved plan, not with `bd pour`, because one step may become several tasks.

### 8.3 The four formulas to start with

Four that are clearly different, so the pick is easy to explain. These are the ones in the
console.

| Formula | Description (what the lead reads) | Steps |
|---|---|---|
| `feature` | New behaviour behind a clear interface | Define interface → Build the components → Integration tests ∥ Write the docs |
| `bugfix` | One failing behaviour in one place | Reproduce → Fix it and add a test → Approve the fix |
| `dependency-audit` | Many small lookups, one summary | List outdated packages → Look up each package → Write the summary |
| `migration` | The same change repeated across folders | Change one directory first → Repeat the change elsewhere → Run the full tests → Approve the merge (only when `{{risk}} == high`) |

The Formulas screen shows definitions only, with the schema's own field names. Saving in the
builder writes `formulas/<name>.formula.toml` and raises `version` by one.

---

## 9. Agent tools

Served by the agent tool gateway. Each tool is bound to one run and one bead when the session
starts; a call about any other bead fails.

| Role | Tool | What it does |
|---|---|---|
| Worker | `get_brief` | Returns the brief again (for example after the context was compacted). |
| Worker | `report_result` | Ends the attempt. `{outcome: done or blocked, title, note, tests: {passed, total}, evidence: [{done_when, kind, ref}], details_html?}` |
| Worker | `report_discovery` | Files a proposed task. `{title, why, where}` |
| Verifier | `get_brief` | Task spec, done-when lines, cited spec parts. |
| Verifier | `get_result` | Diff, gate output, the worker's report. |
| Verifier | `report_verdict` | `{lines: [{done_when, result: pass or fail, reason, ref}], notes}` |
| Lead | none | The lead answers with structured output (Section 10). |

`evidence` is one entry per done-when line: a test name, a log line, a file and line `[P]`. The
changed files and their line counts in the console come from the diff, not from the worker.
`details_html` is cleaned by code (no scripts, no styles, no outside links) and shown with the
console's own styles.

---

## 10. Lead answers

The lead never calls tools to answer. Each call asks for one answer in a fixed JSON shape
(SDK structured output), and code validates it. An invalid answer goes back with the error, at
most twice, then the run waits for the person. `[SPIKE]` Fable 5.2 is reported to reject forced
tool choice, which is one more reason to use structured output here.

### 10.1 `spec_turn`

```text
reply      text for the chat
spec?      note          one line on what changed
           architecture  nodes  [{id, kind, name, tech, role}]
                         arrows [{from, to, label, interface?: [signature, ..]}]
           flows         [{id, name, when, steps: [{from, to, call, note?, returns?: true}]}]
           tree          [{dir, part: node id, files: [{name, exports: [signature, ..]}]}]
           calls         {flow id: [{depth, call, file, note?}]}
           contracts     [{id, kind, name, body | rows: [[key, value], ..], state: open | settled,
                           check?: command}]
           judge         [text, ..]     what only the person can judge (Section 18.2)
question?  text, options [..]
```

`depth` in `calls` is the nesting level in the call tree, 0 for the entry point. `returns` marks a
step that is a return value travelling back along an arrow.

### 10.2 `formula_pick`

```text
formula    a formula name, or "solo"
vars       {name: value} for the formula's {{variables}}
reason     one sentence
```

### 10.3 `plan`

```text
tasks [
  key        short id, unique in the plan
  step       the formula step it belongs to ("solo" for a solo plan)
  title
  task_spec  what to build and how, in the lead's words
  spec_refs  ids of the architecture nodes and contracts it implements
  files      paths or globs this task owns ([] for a lookup)
  needs      keys of tasks that must finish first, besides those its step implies
  done_when  [statement, ..]
  by         "worker" | "lookup" | "person"
  turns
]
```

### 10.4 `escalation`

```text
action     "rewrite" | "pass"
task_spec? done_when?   the new text, when rewriting
note       shown to the person
```

### 10.5 `final_review`

```text
items      [{ref: spec section or contract id, result: met | not_met, note}]
fix_tasks  [{title, why, files}]   shown as Proposed
summary
```

### 10.6 `discovery_task` and `lessons`

`discovery_task`: one task in the shape of 10.3, written when the person adds a proposed task.
`lessons`: up to five `{key, text, from: bead ids}`.

### 10.7 `demo`

`[P]` Asked once, at Report.

```text
chapters [
  title
  format   "screen" | "terminal" | "queries" | "html"
  flow?    id of the flow it shows
  check?   the check command it goes with
  script   what code runs to record it
]
```

| Format | For | `script` is | Recorded as `[A]` |
|---|---|---|---|
| `screen` | anything with a screen | browser or app steps | a video (for example Playwright's recorder) |
| `terminal` | a command line tool, a build, a check run | shell commands | the session's text with timing |
| `queries` | a database or an API | queries or requests | each one with its result |
| `html` | a result that is itself a page or a document | a path in the run branch | the page |

The lead picks the formats; one demo can mix them. Code runs every script in a sandbox with the
same rules as a worker (Section 16): no credentials, no network unless allowed. Recordings go to
the artifact store. The script and what it prints are agent output, so they are data.

---

## 11. Beads

Beads runs in server mode on one Dolt SQL server, because embedded mode allows one writer
`[SPIKE]`. The Beads adapter is the only caller of `bd`. Agents have no `bd` and no Dolt
credentials.

| The adapter does | With | |
|---|---|---|
| Create the epic and its tasks at plan approval | `bd batch` of `bd create -t epic`, `bd create --parent <epic>`, `bd dep add` | `[SPIKE]` child ids `.1`, `.2`; a third level for a project |
| List what can start | `bd ready --json`, for one epic | `[SPIKE]` filter by epic; skips deferred |
| Claim for a worker | `bd update <id> --claim` | `[SPIKE]` behaviour on an already claimed bead |
| Note progress | `bd update <id> --append-notes` | |
| File a discovery | `bd create --deps discovered-from:<id>`, then `bd defer <id>` | |
| Add a proposed task to the run | undo the deferral, update the body | `[SPIKE]` command |
| Close | `bd close <id>` with reason `merged` or `dropped` | |
| Give a task back | release the claim | `[SPIKE]` command |
| Keep or forget a lesson, load lessons | `bd remember`, `bd memories` | `[SPIKE]` scoping, forgetting |
| Save history | `bd dolt push` at the end of a run | `[SPIKE]` server-mode commits |

Beads wins over the ledger for status and dependencies; the ledger never stores them. If the
Beads server is down, the tick is skipped. State is never guessed.

### 11.1 What a task looks like in the console and in Beads

| Console | Colour | `bd` status | Meaning |
|---|---|---|---|
| Blocked | grey | `open` | Waits for a task it needs. |
| Ready | grey | `open` | In the ready list, waiting for a slot. |
| Running | blue | `in_progress`, assignee `worker-N` | A worker session is on it. |
| In gate | blue | `in_progress` | Tests, Lint, Types, Verifier, then the merge. |
| Retry n/m | orange | `in_progress` | The last attempt failed; attempt n of m is starting. |
| Needs you | amber | `in_progress` | The lead passed it to the person. |
| Done | green | `closed`, reason `merged` | Passed the gate and is in the run branch. |
| Dropped | grey | `closed`, reason `dropped` | The person dropped it. |
| Proposed | amber | `deferred` | A discovery or review fix, waiting for the person. |
| Accepted | blue | `open` | The person added it; the lead is writing its criteria. |
| Deferred | grey | `deferred` | The person chose Later. |

Colour means status only: green done, blue running or selected, amber needs you, orange failed,
grey idle.

### 11.2 Beads and the issue tracker

GitLab or GitHub holds the issue people discuss. Beads is the swarm's own task board for one
run. A run started from an issue posts its result back to that issue.

---

## 12. Memory

Six places hold what the swarm knows. Agents share none of them live.

| Place | Lives for | Kept in | Holds |
|---|---|---|---|
| Context | one session | the SDK session | what one agent is thinking |
| Ledger | one run | the service's database | attempts, turns, verdicts |
| Reports | one run | artifact store | HTML reports, diffs, transcripts |
| Tasks | as long as the repo | Beads | briefs, dependencies, discoveries |
| Lessons | until forgotten | Beads (`bd remember`) | short notes that change future briefs |
| Rules | as long as the repo | `CLAUDE.md`, `SWARM.md`, skills | what people wrote down |

| | Tasks | Lessons | Rules | Ledger | Reports |
|---|---|---|---|---|---|
| Lead | reads, writes through answers | reads, proposes | reads | reads | reads |
| Worker | reads its brief, proposes discoveries | reads | reads | – | writes its own |
| Verifier | reads the criteria | – | reads | writes its verdict | reads |
| Person | reads, writes, approves | reads, keeps or forgets | reads, writes | reads | reads |

"Writes" always means through code: the lead's answers and the agents' tool calls are validated,
then the adapter or the ledger writes.

**Lessons.** At Report the lead proposes up to five. Each shows on the Memory screen as Proposed
with Keep and Forget. Keep stores it with `bd remember`; from then on it is loaded into briefs
(newest first, up to `lessons_per_brief`). The verifier does not get lessons, so it judges only
against the spec.

**Skills `[P]`.** Method lives in skills, so role prompts stay a few lines long. Proposed set:
`spec-interview`, `pick-formula`, `write-task-spec`, `propose-lesson` for the lead; `tdd`,
`debug-root-cause`, `boot-and-observe` for workers; `review-against-spec` for the verifier. A
session loads only its role's skills. None is needed for the loop to work, so they can be added
one at a time and measured.

---

## 13. Triggers

A trigger starts a run without anyone typing. The console lists them with On and Paused.

| `on` | Fires when | The ask is |
|---|---|---|
| `schedule` | the cron time comes | the trigger's `ask` |
| `ci_failed` | CI fails on the named branch | the failing job's summary, as data |
| `issue_labelled` | an issue gets the label | the issue's title and body, as data |

A trigger may name a formula and preset its variables; otherwise the lead picks. The runs list
shows where each run came from: you, CI failed, Monday 07:00.

By default a trigger only starts a run. The run drafts spec v1 from the event and then waits as
"Spec to agree", like any other.

### 13.1 Trusted triggers

The person can mark a trigger as trusted. A run it starts goes through both gates on its own.

- Trust is set in the console, by the person, and recorded with who and when. It is kept in the
  ledger, not in `swarm.toml`, so no commit and no agent can grant it.
- A trusted trigger must name a formula and have a **standing spec**: a spec the person agreed and
  locked once, for that trigger, on the usual spec screen. Every run of the trigger starts from
  it, with the event (the failing job, the schedule's ask) added as data. A trigger where the
  lead picks the formula cannot be trusted.
- The plan starts by itself when all eight plan checks pass. If they fail twice, or the lead has
  a question, the run waits for the person like any other.
- Everything after that is unchanged: the same limits, the same gate, and anything that would be
  "Needs you" still waits. A discovery is left as Later unless the person adds it.
- **The result is never merged.** The run ends with its report and an open merge request. Only
  the person merges it.

The runs list marks such a run with its source and "Trusted".

Event text is untrusted. It reaches the lead as data and is never placed in a role prompt.

---

## 14. Console contract

The console shows only what this section gives it. The prototype in `prototype/` is the
reference for layout and wording; its routes are given below. The design rules every screen
follows are in Appendix H.

| Screen | Route | Shows | From |
|---|---|---|---|
| Runs overview | `#home` | runs and projects with source, status and progress; triggers with On, Paused and Trusted | ledger, Beads counts, repo files |
| Spec | `#spec` | chat with the lead on the left; tabs Architecture, Flows, Code tree, Contracts; version pills; one Agree button per tab, then Lock | artifact store, ledger |
| Plan approval, for a run | not in the prototype | plan graph with one lane per chain, the eight checks, the formula pick with its reason; Approve and start, Replan, Run solo | ledger |
| Project plan | `#plan` | tabs Milestones and Who decides; milestone graph; plan checks as a row of ticks; one card for the selected milestone; "Stop after milestone 1 for my review"; Replan; Approve and start | ledger |
| Build | `#build` | asks as one-line rows with their buttons; milestone graph; activity; one card for the selected milestone | Beads, ledger |
| Run | `#run-N` | the run's stages; work graph with one lane per worker; activity; one card for the selected task | Beads, ledger, artifact store |
| Final review | `#review` | every contract with its check and result; every check rerun on the project branch; what is left for the person to judge | ledger |
| Report | `#report` | tabs Demo, Evidence, Lessons; the demo player with its chapters; one summary card; the merge request | artifact store, ledger |
| Memory | `#memory` | the six places, the read and write table, lessons with Keep and Forget | Beads, ledger |
| Formulas | `#formulas` | list, step diagram, step fields, File view, builder | repo files |

A single run uses Runs overview, Spec, Plan approval, Run and Report. A project uses all of them
except Plan approval for a run, because its runs are approved in advance.

**Cards.** A milestone card shows: title, goal, then rows. Before it starts: Depends on,
Parallelism, Budget. Once started: Run, Tasks, Turns. Always: Lead, Workers and Verifier (model
and thinking level each), Check. A task card shows: Worker, Model, Verifier, Depends on, Blocks,
Turns, Files, Done when, Gate, and Failed with the verifier's reason when the last attempt
failed; then Show diff.

API (all under `/api/v1`):

```text
GET  /runs                      GET  /runs/{id}              GET /runs/{id}/events   (stream)
POST /runs {ask}                POST /runs/{id}/stop
GET  /runs/{id}/spec            POST /runs/{id}/spec/messages
POST /runs/{id}/spec/agree {version, part}                   POST /runs/{id}/spec/lock {version}
GET  /runs/{id}/plan            POST /runs/{id}/plan/approve
POST /runs/{id}/plan/replan {comment?, formula?}             POST /runs/{id}/plan/solo
GET  /runs/{id}/graph           GET  /runs/{id}/beads/{bead} (card, report, transcript, diff)
POST /runs/{id}/beads/{bead}/decision {add | later | add_turns | drop}
POST /runs/{id}/limits {add_turns? add_minutes? finish?}
GET  /runs/{id}/report          GET  /runs/{id}/report/demo/{chapter}
GET  /lessons                   POST /lessons/{key} {keep | forget}
GET  /formulas                  PUT  /formulas/{name}
GET  /triggers                  POST /triggers/{name} {on | paused | trusted | not_trusted}
```

For a project `[P]`. An ask always creates a run. When the lead picks `project` (Section 18.7)
that run becomes the project's spec stage, and the project appears under the id of its Beads
epic.

```text
GET  /projects                  GET  /projects/{id}          GET /projects/{id}/events (stream)
GET  /projects/{id}/plan        POST /projects/{id}/plan/approve {stop_after_first?}
POST /projects/{id}/plan/replan {comment?}
GET  /projects/{id}/decides     PUT  /projects/{id}/decides {key: "lead" | "person", ..}
GET  /projects/{id}/graph       GET  /projects/{id}/milestones/{key}   (status, run id, checks)
GET  /projects/{id}/asks        POST /projects/{id}/asks/{ask} {choice}
POST /projects/{id}/stop
GET  /projects/{id}/review      GET  /projects/{id}/report   GET /projects/{id}/report/demo/{chapter}
```

**Asks.** An ask is one thing waiting on the person. It has an id, a kind, the milestone and
task it belongs to, one short title, one short sentence, and its choices. The Build screen shows
each as one row. Only the milestones that need the answer wait.

| Kind | Raised when | Choices |
|---|---|---|
| `discovery` | a worker filed a discovery and its row is set to "Asks you" | add, later |
| `turns` | a milestone ran out of turns or time and `more_turns` is "person" | add_turns, drop |
| `rewrite` | a task used up its attempts and `rewrite_task_spec` is "person" | rewrite, drop |
| `fix` | a check failed at the merge into the project branch and `fix_task` is "person" | add_fix, drop |
| `first_milestone` | the first milestone is merged and the person asked to stop there | continue |
| `spec_issue` | the lead says a contract is impossible or wrong | opens the Spec screen |
| `stalled` | three milestones in a row ended in Needs you | continue, stop |
| `blocked` | the lead passed on a task, or a rewritten task failed again | add_turns, drop, stop |

Every decision endpoint records who and when. Activity lines are events:
`{time, project?, run?, bead?, who, kind, text}`. `who` is Code, Lead, Worker, Verifier or You.
`text` is one short sentence. The kinds: started, planned, claimed, in gate, failed the gate,
retrying, rewritten, closed, discovery filed, merging, merged, merge undone, ask raised, ask
answered, final review, report ready.

No endpoint and no event carries money or token counts.

---

## 15. Staying correct

### 15.1 The tick

```text
every few seconds:
  for each run that is not waiting on the person:
    refresh its beads from Beads               # on failure skip this run this tick
    stop sessions that stalled, expired or hit a limit
    case stage:
      Work:   handle finished attempts (gate → merge → close, or retry / escalate)
              dispatch ready beads into free slots
              if no task is open → Merge
      Merge:  sync with base, run checks, push → Review
      Review: ask the lead, record the review → Report (or wait on proposed fixes)
      Report: ask for the demo, record it, build report, open merge request,
              ask for lessons → Finished
```

### 15.2 Restart

There is no durable execution engine. Each step writes its intent to the ledger before it acts
and its result after, keyed by run, bead, attempt and step, and every step is safe to repeat.
After a restart the service reads the ledger and Beads, treats every live session as lost,
releases leases that expired, and continues each run from its stored stage. A lost attempt is
restarted and not counted.

### 15.3 Failures

| Failure | Behaviour |
|---|---|
| `swarm.toml` invalid, unknown formula | No new runs or dispatches. Running sessions continue. The console says why. |
| Beads server down | Skip the tick. |
| Sandbox or setup script fails | Restart the attempt, up to 3 times, then Needs you. |
| Lead answer invalid twice | Needs you. |
| Verifier session fails | Start a new one. Never pass a task without a verdict. |
| Git host down at Report | Keep the report, retry opening the merge request. |

---

## 16. Safety

- Workers and verifiers run in the sandbox. `sandbox.kind = "none"` is for trusted local use and
  the console shows it.
- No long-lived credential is readable inside a sandbox: no git host token, no Beads or Dolt
  access, no model API key. The agent loop runs outside the sandbox, or model calls go through a
  proxy that holds the key.
- A session that reads untrusted content has no credentials and no way to send data out, so it
  never holds all three of: private data, untrusted input, outside communication.
- Tools are bound to one bead and one worktree. Hooks enforce file scope.
- Only the reporter pushes and opens merge requests, with the service's own token.
- Everything an agent wrote is escaped or cleaned before the console shows it.
- Human gates cannot be answered by a model: the lead has no tool or answer shape that locks a
  spec, approves a plan, adds a task, keeps a lesson or trusts a trigger. A trusted trigger's
  runs pass the gates because the person approved them in advance, and they still cannot merge.

---

## 17. Proving it earns its place

`[P]` Before fan-out is trusted on a repository, run a baseline:

- About 20 real tasks from the repository's own history, each three times.
- Two arms: solo, and the formula the lead picks.
- Record for each: accepted first time (the merge request merged without changes), turns, wall
  clock, and minutes of the person's attention.

Keep fan-out for a formula only where it is accepted at least as often as solo and finishes
sooner. Run the same set again whenever a model in `[models]` changes: a newer model may make a
limit or a whole step unnecessary (Appendix F).

### 17.1 Done for v0

1. A solo run goes from ask to merge request with both human gates.
2. A `feature` run with three parallel tasks and one that needs them does the same.
3. A planted wrong change that passes Tests, Lint and Types is failed by the verifier.
4. Two tasks made to conflict: the second goes back to its worker and lands on retry.
5. Killing the service in the middle of Work loses no task and runs none twice.
6. A discovery can be added to the run or left for later, and both show correctly.
7. Every `[SPIKE]` in Appendix E is confirmed or replaced.
8. A trusted trigger runs from event to open merge request with nobody clicking, and the
   request stays open.
9. The console's screens for a run (Section 14) work on the real API with no sample data.

---

## 18. Projects: one shot from an agreed spec and plan

The purpose of the whole system, in the person's words: once the full spec is done and the plan
is agreed, the swarm builds the project without further input.

A single run (Section 7) is capped at 8 tasks and 2 hours on purpose. A project is not one giant
run. It is one spec, one project plan, and many runs, each started with its two gates already
passed. Everything in Sections 7 to 16 stays as written; this section adds the level above.

Most of this section is the design's proposal `[P]`. The decided part is the goal.

### 18.1 Three sizes

After the spec is locked the lead says which size the work is, with the formula pick.

| Size | Shape | The person agrees |
|---|---|---|
| Solo | one task, one worker | the spec and the one-task plan |
| Run | up to 8 tasks from one formula | the spec and the task plan |
| Project | milestones, each built by its own run | the spec and the milestone plan |

The lead must pick Project when the locked spec does not fit in one run.

### 18.2 A spec that can be checked by a machine

Every large unattended build that worked had a check nobody could argue with: a test suite, a
reference compiler, a proof checker. So a project's spec carries one more thing. Each contract
names its **check**: a command, a test suite, or a comparison against reference files. A
contract without a check cannot be Settled in a project, so the spec cannot be locked.

What cannot be checked by a machine (how a tool feels in the hand) is listed in the spec as
"for you to judge" and is never counted as done by the swarm.

### 18.3 The project plan

The lead returns a `project_plan` (Section 18.7): a graph of milestones. This is the plan the
person agrees. It is small enough to read: tens of milestones, not hundreds of tasks.

Each milestone has a title, a goal, the spec parts it delivers, what it needs first, the area of
the repository it may change, its checks, a shape and a turn budget.

**Shape.** `solo` unless the milestone has parts with separate files that can each be checked
alone and the whole does not fit one worker's turns; then a formula name. The shape in the plan
is the lead's estimate. The milestone's own lead settles it when the milestone starts
(Section 18.4). A milestone does not get the full ceremony because it is a node in the graph.

The lead does not write task specs for the whole project up front. It writes them for one
milestone when that milestone starts, against the code as it then is. Task specs written weeks
ahead would describe code that no longer exists.

The first milestone has no needs and builds the skeleton: the application shell, the build, and
the harness that runs the spec's checks. Interfaces come before the things that use them.

Code runs the project plan checks:

| Check | Rule |
|---|---|
| Schema | The answer matches the `project_plan` schema. |
| Milestones | At most `max_milestones` (40). |
| No cycles | The needs graph has no cycle. |
| Coverage | Every architecture node and every contract is delivered by at least one milestone. |
| Checks | Every milestone has at least one machine check. |
| No area overlap | Two milestones that could run at the same time never share an area. |
| Turns | Each milestone at most `run_turns`. The sum at most `[project] turns`. |

A plan may be wider than `runs_at_once`: ready milestones wait for a free run.

The person decides: **Approve and start** or **Replan**. Beside Approve is one switch, "Stop
after milestone 1 for my review". With it on, the project waits once, after the first milestone
is merged into the project branch, until the person presses Continue. Approving is the last
input the project needs.

On approval the Beads adapter creates the project epic and one epic per milestone, with their
blocked-by links (`bd-7c2e`, `bd-7c2e.1`, …; tasks later become `bd-7c2e.1.1`, … `[SPIKE]`). Code
creates the project branch `project/<id>` from the base branch.

### 18.4 Building

For each ready milestone, at most `runs_at_once` at a time and within `workers_total`:

1. Code starts a run for it. The run's spec is the locked project spec, cut down to the parts the
   milestone delivers. The run branch is cut from the project branch.
2. A fresh lead session gets the spec, the milestone, the titles and notes of finished
   milestones' reports, and the repository. It settles the shape against the code as it now is:
   solo, or the formula, by the rule in Section 18.3. Either way stays inside the milestone's
   area, checks and turns, so it goes ahead without the person. It then writes the task specs,
   as chains (Section 7.3).
3. Code runs the eight plan checks. When they pass the run starts by itself. The person approved
   this in advance.
4. The run works exactly as in Section 7: workers, gate, merge into the run branch, the lead's
   review against the milestone's spec parts.
5. When the review passes, the merge manager merges the run branch into the project branch, one
   at a time, and runs **the checks of every finished milestone**, not only this one. That is
   what stops a late milestone from quietly breaking an early one. If a check fails, the merge
   is undone and the project branch stays as it was. The lead writes one fix task inside the
   milestone's area and turns (the `fix_task` setting, Section 18.5), the run goes back to Work,
   and the merge is tried again. A second failure waits for the person `[P]`.
6. The adapter closes the milestone's epic. Milestones that needed it become ready.

A run inside a project opens no merge request of its own.

If a milestone does not fit in one run, the lead may split it into two to four smaller
milestones that deliver the same spec parts within the same turn budget. Code reruns the project
plan checks on the result.

#### 18.4.1 Milestone statuses

| Console | Colour | Meaning |
|---|---|---|
| Blocked | grey | Waits for a milestone it depends on. |
| Ready | grey | Can start. Waits for a free run. |
| Planning | blue | Its lead is settling the shape and writing the task specs. |
| Working | blue | Its tasks are running. |
| Merge | blue | The run branch is being brought up to date and checked. |
| Review | blue | The lead reviews it against its spec parts. |
| Merging | blue | It is being merged into the project branch and every finished check reruns. |
| Needs you | amber | It waits on an ask. Milestones that do not depend on it continue. |
| Done | green | Merged into the project branch. Its epic is closed. |
| Dropped | grey | The person dropped it. Milestones that depend on it are dropped too, and the report says so. |

The stages of a run inside a project, as the Run screen shows them: Plan, Work, Merge, Review,
Project merge.

### 18.5 What goes ahead and what waits

One rule decides everything that comes up while nobody is watching.

| Inside the agreed spec and budget: goes ahead | Outside it: waits for the person |
|---|---|
| Retries, and the lead rewriting a task spec | More turns or more time |
| Fix tasks from a review, within the milestone's spec parts and turns | A discovery that is not needed to meet the spec |
| Splitting a milestone within its budget | Dropping a milestone |
| A discovery the lead shows is needed to meet a cited contract, within the milestone's turns | Changing the spec |

Something that waits stops only the milestones that need it. The rest of the project continues,
and the project shows Needs you.

**Who decides is a setting.** The table above is the default. The person can move each row
between "Lead decides" and "Asks you" on the plan's Who decides tab, before approving and at any
time after; a change applies to the next event. The values are kept with the project in the
ledger and start from `swarm.toml`:

```toml
[project.decides]            # "lead" or "person"
rewrite_task_spec = "lead"
fix_task          = "lead"
shape             = "lead"   # solo or a formula, per milestone
split_milestone   = "lead"
needed_discovery  = "lead"
more_turns        = "person"
extra_discovery   = "person"
drop_milestone    = "person"
extra_turns_pct   = 30       # when more_turns = "lead": at most this share of the milestone's turns, once
```

| Row on the Who decides tab | Key | Default |
|---|---|---|
| Retry a failed task | – | Automatic |
| Rewrite a task spec | `rewrite_task_spec` | Lead decides |
| Add a fix task | `fix_task` | Lead decides |
| Choose solo or parallel | `shape` | Lead decides |
| Split a milestone inside its budget | `split_milestone` | Lead decides |
| Add a discovery a contract needs | `needed_discovery` | Lead decides |
| Give more turns or time | `more_turns` | Asks you |
| Add a discovery outside the spec | `extra_discovery` | Asks you |
| Drop a milestone | `drop_milestone` | Asks you |
| Change the spec | – | Only you |
| Merge the result | – | Only you |

"The lead" is the lead model. Workers never decide any of these. When a row set to "lead" would
go past a limit (a discovery that does not fit the milestone's turns, extra turns past
`extra_turns_pct` or past `[project] turns`), it asks the person after all `[P]`.

Three things are not settings. A retry after a failed gate is a rule in code, not a decision.
Changing the spec and merging the result are always the person's.

If a contract turns out to be impossible or wrong, the lead raises a `spec_issue`. The person
edits the spec, which makes a new version; the lead replans the unfinished milestones; the person
approves the changed plan. Finished milestones stay.

### 18.6 Staying on course for days

- **Fresh sessions, state outside.** Every milestone gets a new lead session and new workers.
  What carries over is in Beads, the reports and the repository, never in a model's context.
- **Stops, all enforced by code.** `[project] turns`, `[project] days`, the hidden token cap for
  the project, and a no-progress stop: three milestones in a row ending in Needs you pause the
  project.
- **Final review.** After the last milestone a fresh lead session checks the whole project
  against the spec, contract by contract, and code runs every check on the project branch.
- **Report.** One report: a demo of the finished project first (Section 7.7), then the evidence
  per milestone, and one merge request from the project branch. The service never merges it.
- **Restart.** As Section 15.2. The project's stage and each milestone's run are in the ledger.

```toml
[project]
max_milestones = 40
runs_at_once   = 2                      # 2 runs of 4 workers fit workers_total = 8
turns          = 6000
days           = 7
token_cap      = "$SWARM_PROJECT_TOKEN_CAP"   # safety net. Never shown.
```

These numbers are starting points, not findings. Raise them only after a project has finished
inside them.

### 18.7 Lead answers for a project

```text
formula_pick   formula may also be "project"

project_plan   milestones [
                 key, title, goal
                 spec_refs   architecture nodes and contracts it delivers
                 needs       keys of milestones that must finish first
                 area        paths it may change
                 checks      [command, ..]   exit 0 = pass
                 shape       "solo", or a formula name. An estimate; settled when the milestone starts
                 turns
               ]

milestone_split  milestones [..]   same shape, replacing one milestone
spec_issue       ref, what is wrong, what the lead suggests
```

### 18.8 What the console shows for a project

Section 14 lists the screens. The prototype shows each one. The points that matter:

- The milestone graph uses the same node style as the work graph. A node shows its status and
  "n / m tasks", or its turn budget before it starts. In the plan it also says "Solo" or
  "3 workers".
- Above the graph are three quiet chips: milestones done, turns used, time used. No tiles.
- The work graph draws each chain as one lane, labelled with its worker, model and thinking
  level.
- Cards are plain label and value rows (Section 14).
- Asks are one-line rows at the top of Build, and at the top of the run they belong to.
- Activity is a list of one-sentence lines, six shown, with Show all.
- The Who decides tab has one row per kind of decision (Section 18.5).
- The Report is a demo player first (Section 7.7).

### 18.9 What to expect, honestly

- The public builds of this size (a browser of over a million lines, a C compiler of about
  100,000 lines, a formal proof of 13 million lines) took one to two weeks with tens to hundreds
  of agents, and each had a strong machine check (`huge_tasks_and_maths.md`,
  `coding_swarm_case_studies.md`).
- An image editor has good checks for file formats, blend modes and filters (compare with
  reference images) and none for feel. Expect the checked parts to work and the unchecked parts
  to need the person.
- Cursor said of its own three-week migration that it passed CI but "still needs careful
  review". One shot means no input during the build. It does not mean no review after it.

### 18.10 Done for v1

1. A sample project of five milestones goes from approval to an open merge request with nobody
   clicking.
2. A milestone made to fail pauses only the milestones that need it.
3. A change in a late milestone that breaks an early milestone's check is caught at the merge
   into the project branch.
4. Killing the service in the middle of a project loses no milestone and runs none twice.
5. A `spec_issue` leads to a new spec version and a replan of only the unfinished milestones.
6. The report opens with a demo recorded on the project branch, and every chapter either plays
   or is listed as not shown.
7. Moving a Who decides switch during a build changes what happens at the next event.
8. The console's screens for a project (Section 14) work on the real API with no sample data.

Build order: the run (Section 17.1) first, then this.

---

## Appendix A. Decided, proposed, unverified

**Decided by the person**

- The goal: one-shot a whole project once the full spec is done and the plan is agreed
  (2026-11-30).
- The lead picks the shape per milestone, solo by default, and one worker follows a chain of
  dependent tasks (2026-11-30). The 60% cut-off and the chain rule's exact wording are `[P]`.
- Who decides each kind of event is changeable per project, and the decider is the lead model,
  never "the swarm" (2026-11-30). The 30% bound on extra turns is `[P]`.
- For production, inside their existing harness on the Claude Agent SDK.
- Beads is the task store.
- Spec first: iterate on the spec until agreed, then see the proposal.
- No money anywhere. Much less text. Agents hand back HTML, styled like the console.
- Beads and memory are visible in the console.
- Formulas, never templates, and only Gas City's fields.
- The lead writes a spec for every task.
- Settings in TOML, prompts in Markdown.
- Architecture diagrams are detailed and customised: name, technology and role on every node, a
  label on every arrow.
- A trigger the person trusts runs on its own, and its result is not merged for them
  (2026-11-30). The standing spec is the design's way to do this `[P]`.
- The spec shows the program design as a tree (2026-11-30). The checks on it are `[P]`.
- The report is mostly a demo of the result working, and the lead picks its format
  (2026-11-30). How it is recorded is `[P]`.
- The console shows the model and thinking level in use (2026-11-30). The levels themselves are
  `[P]`.
- The console is minimal and functional: no walls of text, no helper captions, plain rows,
  computer science terms such as "Depends on" and "Blocks" (2026-11-30, Appendix H).

**Shown in the console the person reviewed**

- The six stages, the status words and colours, and the screens in Section 14 as the prototype
  shows them.
- The spec as Architecture, Flows, Code tree and Contracts, with versions, agree per part, and
  lock.
- The project plan with its milestone card, the stop after milestone 1, and the Who decides tab.
- The eight plan checks and their numbers; Approve, Replan, Run solo.
- The gate as Tests, Lint, Types, Verifier. Retry counts. Discoveries with Add to run and Later.
- The six places of memory and who reads and writes each.
- Triggers and the four formulas.

**Proposed `[P]`**

- Solo as the lead's default pick; the baseline in Section 17.
- Tasks given to the person, for formula steps that ask for a sign-off.
- Evidence per done-when line in the worker's report.
- The skill set in Section 12.
- No spec change after work has started.
- How a project is built (Section 18): milestones, a check on every contract, task specs written
  when a milestone starts, the inside-or-outside rule, the limits.
- Flows and their checks against the architecture (Section 7.2). The `demo` answer (10.7). Asks
  and the project API (14). One fix task after a failed project merge (18.4).
- Later, not in v0: tests only the verifier can read; a scheduled clean-up formula; a Skills
  screen.

**Unverified `[SPIKE]`**: Appendix E.

## Appendix B. What changed from v0.2, and why

| v0.2 | Now | Why |
|---|---|---|
| Followed the outline of OpenAI's Symphony spec | Follows one run through the six stages the console shows | The product is the console's run, not Symphony's ticket poller. Symphony's useful rules (tick, stall, backoff, restart) are kept in Section 15. |
| "Fable Factory", `factory.toml`, `r-<ulid>`, prefix `fac` | Swarm, `swarm.toml`, `run-0412`, `bd-7c2e.3` | One set of names, the console's. The lead model is a setting, so it does not belong in the name. |
| Spec parts: design, components, contracts | Architecture and Contracts | The person called separate Design and Components "meh" and liked Contracts and the custom diagram. |
| Lead answers through tools | Lead answers with structured output | Matches the design pages; a forced tool call may fail on Fable 5.2. |
| Tools `submit_report`, `report_progress`, `request_help`, `submit_verdict` | `get_brief`, `report_result`, `report_discovery`, `get_result`, `report_verdict` | The names on the published diagrams. Fewer tools. |
| Task states Working, Checking, Verifying, Merging | Running, In gate, Retry n/m, Done and the rest of the console's words | One vocabulary. |
| File overlap was a warning | A plan check that fails the plan | The console shows it as a check, and the person was told code rejects such a plan. |
| A merger agent with a `land` skill resolved conflicts | Code merges; a conflict goes back to the task's own worker | What the person was told when they asked about merging. One less role. |
| Beads closed "after merge", yet the Merge stage began "when all beads are closed" | Each task merges into the run branch as it passes; the Merge stage brings the run branch up to date with the base | Removes the contradiction, and a task that needs another gets its code. |
| Review meant the person reviewing the pull request | Review is the lead's final check against the spec; the person reviews the merge request after the report | The console says "Final review by the lead". |
| `use_when` per formula in settings | The formula's own `description` | The plan screen and the builder already show it. One line, one place. |
| `solo` was a formula | `solo` is a built-in shape and the "Run solo" button | There is no such file, and the console has the button. |
| Formulas in `.beads/formulas/` | `formulas/` | The builder says so, and nothing is poured by `bd`. |
| 6 workers, 240 minutes, no task cap | 4 per run, 8 in total, 2 hours, 8 tasks, 40 turns each | The console's numbers. |
| `light_worker` and `merger` roles | A lookup model for tasks that own no files; no merger | Fewer roles, same effect. |
| Discoveries were a field in the report | Proposed beads with Add to run and Later | It is on the Live run screen. |
| No triggers | Section 13 | They are on the Runs overview. |
| Five memory layers | The six places and the table from the Memory screen | Same picture in both. |
| `FACTORY.md` with template variables | `SWARM.md`, plain prose, optional | Code builds the brief; the file does not need a template language. |
| Hidden scenarios, proof packets, 12 skills, a merger, written as if agreed | Labelled `[P]`, trimmed, or moved to "later" | The person had not confirmed them. |

Conflicts between older sources, resolved the same way:

- The published C4 page still shows budgets in dollars and has no Spec stage. It is older than
  both decisions and should be redrawn from this file.
- Old notes put model and turn limit inside the formula. The person said to comply with Gas
  City's schema, so both live in the plan.

## Appendix C. Open questions, and what the spec assumes until answered

| Question | Assumed |
|---|---|
| Coding only, or research too? | Coding. Lookup tasks cover light research. |
| Language of the harness, database for the ledger | Any; SQLite locally, Postgres in production. |
| Where workers run | Containers on the same host as the service. |
| One team or many tenants | One. |
| Claude only, or other providers | Claude only. |
| GitLab or GitHub | Either, behind one adapter. The person wrote "MR", so GitLab words are used. |
| Which thinking level per role | Lead high, workers medium, lookups low, verifier high. |
| May the lead raise the thinking level for one hard task | No. One level per role. |
| Should each milestone be a vertical slice (something a person can run) instead of a layer | Not required. Suggested to the person, not yet answered. |
| Should the person review after every milestone, not only the first | No. Only the optional stop after milestone 1. Suggested, not yet answered. |
| How the demo is recorded | Playwright video for screens, a text recording for terminals. |

## Appendix D. Where the prototype stops

The prototype in `prototype/` is a mock-up with sample data. Build the screens to look and read
like it, and build the behaviour from this file.

1. Everything in it is sample data for one project, "Layered image editor". `sim.js` plays the
   build as a scripted simulation. No model is called and no code is written.
2. It has no Plan approval screen for a single run (formula pick, eight checks, Run solo). Build
   it in the style of the Project plan screen.
3. The demo player shows a drawn stand-in for the editor. The real one plays the recordings from
   Section 10.7.
4. The simulation raises these asks: discovery, turns, rewrite, fix, first_milestone. It has no
   `spec_issue`, `stalled` or `blocked` ask, and no ask for more time.
5. Three Who decides switches (shape, split, needed discovery) can be moved but nothing in the
   simulation depends on them.
6. There is no Stop button for a run or a project.
7. Trusting a trigger is one confirmation. Agreeing a trigger's standing spec (Section 13.1) is
   not shown.
8. Show diff shows a made-up diff. Open the merge request does nothing.
9. The Formulas and Memory screens are older than the minimal redesign of the other screens.
   Their content is right. Bring their layout in line with Appendix H.
10. The demo bar at the bottom (Play, speed, Restart, Skip to the end) belongs to the prototype,
    not to the product.

## Appendix E. Spike list

Run each against a real Beads server before building on it.

1. `bd init --server`: several writers through one Dolt SQL server; when it commits.
2. Child ids under an epic (`bd-7c2e.1`), a third level (`bd-7c2e.1.1`), and `bd ready` limited
   to one epic.
3. `bd update --claim` on a bead that is already claimed; how to release a claim.
4. `bd defer`: that `bd ready` skips deferred beads; how to undo a deferral.
5. `bd remember` and `bd memories`: scope, and how to forget.
6. `bd dolt push` in server mode.
7. Gas City: the sub-field of `loop`, and the field of `check` that names a script.
8. Agent SDK: session resume for retries; structured output with the lead model; forced tool
   choice on Fable 5.2.
9. Agent SDK: how a session's thinking level is set, which levels each model accepts, and
   whether one session can be moved to a new worktree for the next task of its chain.
10. Recording: a browser video and a terminal session can be recorded inside the sandbox with
    no network.

## Appendix F. Why each limit exists

Each mechanism encodes a belief about today's models. When the baseline in Section 17 shows the
belief no longer holds, remove the mechanism.

| Mechanism | Belief it encodes | Source |
|---|---|---|
| Spec and plan gates | The largest share of multi-agent failures (about 44% in the MAST study) comes from specification and system design, not from weak models | `failure_modes_and_lessons.md` |
| Solo by default | Multi-agent runs tie or lose on most matched tasks and use several times the compute | `cost_routing_and_evaluation.md`, brainstorm page |
| Fan out only for independent parts | Parallel agents helped on separable work (+81%) and hurt on sequential work (−39% to −70%) | `failure_modes_and_lessons.md` |
| Lead writes every task spec | Vague tasks move the cost into the workers | `coding_swarm_case_studies.md` |
| File ownership, one merger | Parallel writers to the same file conflict; a task split by role instead of by files loses context | `coding_swarm_case_studies.md` |
| Verifier with a clean context and explicit lines | Authors over-claim; a reviewer told only "check it" approves | `anthropic_guidance_and_sdk.md` |
| Verifier on Sonnet, lookups checked | A cheaper sub-agent passed a forged record on to a strong lead that would have caught it reading directly | `failure_modes_and_lessons.md` |
| 8 tasks, depth 1, 4 at once | Coordination cost grows faster than the work done; errors multiply without a centre | `failure_modes_and_lessons.md` |
| 40 turns per task | Agents sometimes run far too long and drift; fresh starts help | `failure_modes_and_lessons.md` |
| One worker per chain, fresh session past 60% of context | Every handoff loses context; parallel agents hurt sequential work (−39% to −70%). Long sessions also drift, hence the cut-off | `failure_modes_and_lessons.md` |
| Shape settled per milestone, solo by default | A fixed ceremony per graph node spreads agents thin for no gain; a lead with workers scored below the lead alone in Anthropic's defect-search benchmark | `anthropic_guidance_and_sdk.md` |
| Short gate output | Long logs crowd out the task in the worker's context | `anthropic_guidance_and_sdk.md` |
| A project is many small runs, with fresh sessions | An attempt without a shared graph failed because agents lost track of the project's state; long sessions drift | `huge_tasks_and_maths.md` |
| A machine check on every contract and milestone | Every large build that worked had a checker nobody could argue with | `huge_tasks_and_maths.md` |
| Thin prompts, method in skills | A harness tuned to one model broke on the next one | `coding_swarm_case_studies.md` |

## Appendix G. Sources

- Console prototype: `prototype/` (open `prototype/index.html`; screenshots in
  `prototype/screens/`).
- Research notes cited in Appendix F: `research/*.md`.
- Gas City formula reference and Beads formula and CLI pages, as read on 2026-11-27. They could
  not be reached again from the build environment, which is why Appendix E exists.

## Appendix H. Console design rules

The person set these while reviewing the prototype. Every new screen follows them.

**Minimal and functional.** In the person's words: "UI must be functional and minimal at the
same time", "keep everything minimalistic", "easy to understand and readability".

- No walls of text. One short sentence at most, where a screen cannot be used without it.
- No helper captions, counters or sub-headers next to controls. State shows through the control
  itself: a tick on a tab, a button's label.
- A detail card is a title, at most one sentence, and plain label and value rows. No small
  dashboards, no pictures inside cards, no meter tiles.
- Control labels are full sentences that say what happens ("Stop after milestone 1 for my
  review"). Never abbreviate.
- Use computer science terms: Depends on, Blocks, Parallelism. Not "After" and "Then".
- The decider is "the lead". Never "the swarm".
- Filters list the specific groups first and "All" last.
- Animations play once and stop at their last step.
- Click to pick. Typing is only for free text. No plus and minus steppers.
- No money anywhere. Budgets are turns and time.
- Beads is visible: bead ids on nodes and cards.

**Look.** Taken from `prototype/src/kit.css`.

- One top bar on every screen. Run and project screens add one bar with the name, the status
  and the stage stepper.
- Type sizes 12, 14, 16, 20, 28 only. Weights 400, 500, 600. Space Grotesk for headings, Inter
  for text, JetBrains Mono for ids, code and field names.
- Spacing from 4, 8, 12, 16, 24, 32, 48. Radius 6 for chips, 8 for controls and nodes, 12 for
  panels.
- Three surface levels: page, panel, raised. Diagrams sit on a dotted canvas.
- Colour means status only: green done, blue running or selected, amber needs you, orange
  failed, grey idle. Always a dot or icon with a word. The one exception is syntax colour in
  code, where the function name stands apart from its arguments.
- One primary button per view. One segmented control for every tab or filter. Controls are 44
  px tall.
- One graph node style everywhere, arrows left to right. Select a node, read it in the card on
  the right. Every graph has a Full screen button and is never cut off.
- Architecture diagrams give nodes room, keep labels quiet, show one box per thing, and use
  plain technology words.
