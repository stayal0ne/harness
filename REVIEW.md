# Review, 2026-11-30

`SPEC.md` v0.7 was read end to end against the console prototype (version 16) and against what the
person decided while reviewing it. The gaps below were closed in v0.8.

## Fixed in v0.8

| Gap | Fix | Where |
|---|---|---|
| The prototype's Spec screen has Flows, a Code tree and an interface on every arrow. The spec had only Architecture and Contracts. | Added all three as parts of the spec, with the checks code runs on them and their place in the lead's answer. | 7.2, 10.1, 3 |
| The report's demo had no answer shape and no recording rule. | Added the `demo` answer, the four formats, and how code records them. | 10.7, 7.7, 5.2, 15.1 |
| Nothing said what happens when a merge into the project branch breaks an earlier milestone's check. | The merge is undone, the lead writes one fix task, the merge is tried again, and a second failure waits for the person. | 18.4 |
| Milestones had no status table. | Added the ten statuses and the stages of a run inside a project. | 18.4.1 |
| The console section listed six old screens and had no API for projects. | Rewrote the screen table with the prototype's routes. Added the project endpoints, asks with their kinds and choices, and the event shape. | 14 |
| The Who decides rows on screen had no stated link to the setting keys. | Added a table: row, key, default. | 18.5 |
| "Approve, pause after the first milestone" did not match the console's switch. | Reworded to "Stop after milestone 1 for my review" and said what it does. | 18.3 |
| "What the console needs" described tiles and wording the prototype no longer has. | Rewrote it from the prototype as it is now. | 18.8 |
| The person's design rules lived only in chat. | Added them as an appendix, with the stylesheet's rules. | Appendix H |
| The old Appendix D listed fixes for an older mock-up. | Replaced with what the prototype leaves out or only simulates. | Appendix D |
| Sources pointed at private links and absolute paths. | Now point at this folder. | Appendix G |
| "Done" lists did not cover the demo, the switches, or the project screens. | Added three points. | 18.10 |

## Still open, for the person

None of these blocks a start. Each has an assumed answer in `SPEC.md` Appendix C.

1. Thinking levels per role. Assumed: lead high, workers medium, lookups low, verifier high.
2. May the lead raise the thinking level for one hard task? Assumed: no.
3. Should each milestone be a vertical slice that a person can run, instead of a layer? Assumed:
   not required.
4. Should the person review after every milestone, not only the first? Assumed: no.
5. GitLab or GitHub. Assumed: either, behind one adapter.
6. Language of the harness and database for the ledger. Assumed: any; SQLite locally, Postgres
   in production.
7. Where workers run. Assumed: containers on the same host as the service.
8. One team or many tenants. Assumed: one.
9. Section 18 as a whole is the design's proposal. The person agreed its goal, the shape and
   chain rules, the Who decides switches, the report demo and the screens. They have not read
   its text line by line.

## Unverified

Every `[SPIKE]` in `SPEC.md` Appendix E. The Beads and Gas City documentation could not be reached
from the environment the spec was written in, so claims about `bd` commands, child ids, deferral,
`bd remember`, the `loop` and `check` fields of a formula, and Agent SDK session behaviour were
read once and never run. Run them first.

## Known limits of the prototype

`SPEC.md` Appendix D. The largest: there is no Plan approval screen for a single run, and the demo
player shows a drawn stand-in, not a recording.
