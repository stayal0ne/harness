# Swarm console prototype

One clickable page that walks a whole project through the console. Open `index.html` in a
browser. It needs no server. It loads three fonts from Google Fonts and falls back to system
fonts without a network.

## Using it

The bar at the bottom belongs to the prototype, not the product. Play runs the build. 1x, 2x and
4x set the speed. "Skip to the end" finishes it. Opening a later stage directly skips ahead too.

| Route | Screen | `SPEC.md` |
|---|---|---|
| `#home` | Runs overview, triggers | 13, 14 |
| `#spec` | Spec: chat, Architecture, Flows, Code tree, Contracts | 7.2, 10.1, 18.2 |
| `#plan` | Project plan: Milestones, Who decides | 18.3, 18.5 |
| `#build` | Build: asks, milestone graph, activity | 18.4, 14 |
| `#run-1` to `#run-9` | One milestone's run: work graph, task card | 7.4, 18.4 |
| `#review` | Final review | 18.6 |
| `#report` | Report: Demo, Evidence, Lessons | 7.7, 10.7 |
| `#memory` | Memory | 12 |
| `#formulas` | Formulas | 8 |

`screens/` holds one screenshot per screen, numbered in the order of a build.

## Source

| File | Holds |
|---|---|
| `src/kit.css` | The console's stylesheet: type, spacing, colours, controls. Reuse it. |
| `src/app.css` | Styles for the screens in this prototype. |
| `src/data.js` | The sample project: "Layered image editor", 9 milestones, 44 tasks, its spec. |
| `src/sim.js` | The build simulation. A tick-by-tick state machine with scripted events. |
| `src/ui1.js` | Shared parts, Runs, Spec, Project plan. |
| `src/ui2.js` | Build, Run, Final review, Report, Memory, Formulas, actions, routes. |
| `build.py` | `python3 build.py` joins `src/` into `index.html`. |

The page is plain JavaScript with no framework. Each screen is a function that returns HTML.
Buttons carry `data-act` and `data-arg`, which map to the `ACT` table in `ui2.js`.

## What the simulation scripts

So that every kind of event can be seen in one build:

- Task `bd-7c2e.4.2` fails its gate twice. The lead rewrites its task spec and it passes.
- A worker on milestone 5 finds "Pen pressure curves", which is outside the spec. It waits for
  the person: Add to the project, or Later.
- Milestone 6 runs out of turns. It waits for the person: Give 80 more turns, or Drop.
- Milestone 7's first merge into the project branch breaks a milestone 4 check. The merge is
  undone, the lead writes one fix task, and the second merge passes.
- On the Who decides tab, moving a switch changes which of these wait for the person.

What it does not show is listed in `SPEC.md` Appendix D.
