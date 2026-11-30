# Swarms on very large tasks, and how the labs approach hard maths

Looked up on 2026-11-27 through a summarising fetch. Quote exact wording from the originals.

## Hard maths

- **Anthropic, Riemann zeta zeros** (10 Aug 2026, https://www.anthropic.com/research/riemann-zeta). Unreleased Claude research model raised the proven share of zeta zeros on the critical line from 41.6% to 67.2%. Not a proof of the Riemann hypothesis. Phase 1: 650 ideas tried, none worked. Phase 2: the main Claude instance coordinated about 60 subagents for a day and a half: 2 developed the key ideas, 13 fed ideas to them, 30 tried and failed, 13 validators, 2 wrote the paper. Subagents refereed each other, ran thousands of numerical checks, re-proved the result from scratch. 31M output tokens, two Claude Code sessions. Then human mathematicians and a Lean formalisation. Human input was mostly encouragement.
- **Anthropic, Fermat's Last Theorem formalised in Lean** (4 Sep 2026, https://www.anthropic.com/research/formalizing-fermats-last-theorem). Dozens of Claude agents, 11 days, about 6 billion output tokens, 13M lines of Lean, 30,300 verified theorems. Internal model "roughly comparable to Claude Fable 5.1". Coordination through Prove2Me (Columbia, Tianyi Peng): a DAG of theorem statements that agents use to choose what to attempt next, statements separated from proofs, a natural-language description per statement for search. An earlier attempt without that structure failed because agents lost track of project state. Lean compiler is the gate.
- **OpenAI, planar unit distance conjecture disproved** (20 May 2026, https://openai.com/index/model-disproves-discrete-geometry-conjecture/). One internal general-purpose reasoning model, explicitly not a scaffold or multi-agent search. Scaled test-time compute. Checked by external mathematicians. No Lean mentioned.
- **Quanta survey** (13 Apr 2026, https://www.quantamagazine.org/the-ai-revolution-in-math-has-arrived-20260413/). AlphaEvolve (Gemini writes programs, evolved with genetic algorithms, scored by an evaluator), Gemini Deep Think, mostly human-in-the-loop. Tao: successes sit in a sea of unreported failures; validation is essential.

## Pattern across the large-task cases (maths plus the coding cases in coding_swarm_case_studies.md)

1. A machine-checkable oracle: Lean kernel, a test suite, GCC as a reference compiler.
2. A dependency graph as shared state (Prove2Me's DAG, Cursor's planner tree). Free-form shared notes and lock files failed.
3. Workers that do not talk to each other; hierarchy of planners above them.
4. Many attempts, most fail; independent validators.
5. Fresh contexts and durable external state, because long sessions drift.
