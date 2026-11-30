# Swarm orchestrator: spec and console prototype

This folder is everything needed to build the Swarm orchestrator. It is written to be handed to a
coding agent.

**The goal.** Once a full spec is done and a plan is agreed, the system builds the whole project
with no further input. It hands back a report and one merge request. Only the person merges it.

## What is here

| Path | What it is |
|---|---|
| `SPEC.md` | The specification to build from. Draft v0.8. It decides how the service behaves. |
| `prototype/index.html` | The console prototype. One page, no server. Open it in a browser. It decides how every screen looks and which words it uses. |
| `prototype/screens/` | A screenshot of every screen, for reading without a browser. |
| `prototype/src/` | The prototype's source: styles, sample data, the build simulation, the screens. |
| `research/` | The research notes that `SPEC.md` Appendix F cites for each limit. Background, not instructions. |
| `REVIEW.md` | What the last review found, what was fixed, and what is still open. |

## How to read it

1. `SPEC.md` Sections 1 to 4: what it is, the ten rules, the words, who does what.
2. Open `prototype/index.html`, press "Skip to the end" in the demo bar, and click through every
   stage. Or read `prototype/screens/` in order.
3. `SPEC.md` Section 7 (one run) and Section 18 (a project of many runs).
4. `SPEC.md` Section 14 (screens and API) and Appendix H (design rules) before any console work.
5. `SPEC.md` Appendix E before any work on Beads, formulas or sessions.

## Labels in the spec

- No label: decided by the person, or shown in the console they reviewed. Do not change it.
- `[P]`: proposed by the design. Safe to build. Cheap to change. Say so if you change it.
- `[A]`: an assumption standing in for a question the person has not answered (Appendix C).
- `[SPIKE]`: read in documentation, never run. Confirm it before you build on it (Appendix E).

## Build order

1. **Spikes.** Run every item in `SPEC.md` Appendix E against a real Beads server and the Agent
   SDK. Replace anything that does not hold, and say what you replaced.
2. **v0, one run.** Sections 5 to 16. Done when the nine points in Section 17.1 pass.
3. **v1, projects.** Section 18. Done when the eight points in Section 18.10 pass.
4. **The console.** Build each screen in Section 14 to look and read like the prototype, on the
   real API. Follow Appendix H on every screen, including new ones.

## Rules that never bend

These come from `SPEC.md` Section 2 and Section 16.

- The service never merges the result and never turns on auto-merge. Only the person merges.
- Only the person locks a spec, approves a plan, adds a task, keeps a lesson or trusts a trigger.
  No model has a tool or an answer shape that does any of these.
- Models write. Code validates every answer, owns state, budgets, merging and permissions.
- Beads is the task store. One component calls `bd`. Agents never do.
- No money anywhere: not in the console, the API, the events or the reports. Budgets are turns
  and time.
- Nothing closes without evidence, and the author never checks their own work.
- Everything an agent writes is data to the next model and to the console, never instructions.
- No credentials inside a sandbox.

## When something is unclear

Do not decide silently.

- If the spec and the prototype disagree about behaviour, the spec wins. About how a screen looks
  or reads, the prototype wins. Report the disagreement either way.
- If a question in `SPEC.md` Appendix C matters to what you are building, build to the assumed
  answer and list it in your report.
- If a `[SPIKE]` fails, stop that part and report what you found.

## The prototype is a mock-up

It runs on sample data and a scripted simulation. No model is called. `SPEC.md` Appendix D lists
exactly what it leaves out or only simulates. Do not copy its code into the product. Copy its
layout, its words and its stylesheet (`prototype/src/kit.css`).
