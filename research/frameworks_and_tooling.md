# Multi-agent orchestration frameworks and open-source swarm tooling (state as of 26 November 2026)

Researcher notes on method and reliability, to be read before using anything below:

- All pages were opened on 26 November 2026. The date of each source is given beside its citation.
- The shared web-fetch budget for this session ran out before the last batch of pages could be opened. Pages that were found but not opened are listed under Gaps with their URLs and are never cited as evidence.
- GitHub API access was not available, so star counts and release dates come from secondary sources, mainly one vendor comparison page (BetterClaw, updated 25 November 2026). They are marked as such. Treat them as rough.
- Vendor or competitor-authored sources are marked "(vendor)" or "(competitor)".

## 1. What are the main frameworks, and what is their current status and architecture?

### Takeaway
By November 2026 the field has consolidated around a handful of maintained frameworks: LangGraph with LangChain's Deep Agents harness, Microsoft Agent Framework (which replaced AutoGen and Semantic Kernel), OpenAI Agents SDK, Google ADK 2.x, CrewAI, Pydantic AI, Mastra and AWS Strands. Most of them have moved in the same two directions during 2026: towards a "harness" (filesystem, sandbox, subagents, planning around one strong loop) and towards deterministic graph or workflow runtimes for control flow, and away from free-form LLM-routed agent networks.

### Cited Findings

**Snapshot table (versions, stars and downloads are from one vendor page; dates are as that page reports them)**

| Framework | Version and date | Stars | Notes |
|---|---|---|---|
| LangGraph | Python 1.2.24 (20 Nov 2026), JS 1.7.5 | 45K | MIT. Graph state machines |
| LangChain | 1.5.2 (18 Nov 2026) | 150K | MIT. About 156.9M PyPI downloads last month |
| CrewAI | 1.15.45 (24 Nov 2026) | 61K | MIT, Python only. About 2.5M downloads last month |
| Microsoft Agent Framework | Python 1.26.0, .NET 1.28.0, Go preview | not given | 1.0 GA April 2026 |
| OpenAI Agents SDK | Python 0.26.0, TypeScript 0.22.0 | 31K (Python) | Still pre-1.0 |
| Claude Agent SDK | Python 0.2.189, TypeScript 0.3.332 | 8.6K (Python) | About 39.7M downloads last month |
| Pydantic AI | 2.74.0 | 21K | About 7.2M downloads last month |
| Google ADK | Python 2.15.1, TypeScript 2.5.0 | 22K | Apache 2.0. Python, TypeScript, Java, Go, Kotlin |
| Mastra | @mastra/core 1.86.0 | 30K | Apache 2.0 except `ee/` folders. TypeScript only |
| Strands (AWS) | Python 1.66.0, TypeScript 1.26.0 | 9.3K | Apache 2.0. About 38.5M downloads last month |
| Agno | 3.2.1 | 43K | Apache 2.0. Now calls itself a platform |
| LlamaIndex | not given | 53K (core) | About 5.7M downloads last month |

— all rows from [BetterClaw, "Best AI Agent Frameworks 2026" (vendor; published 26 May 2026, updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks). The same page notes that download counts include CI runs.

**LangGraph, LangChain and Deep Agents**
- LangGraph is described as "a durable graph runtime" with checkpointing, interrupts, streaming and node policies (timeouts, retries, error handlers). `create_agent` plus middleware is the agent layer, and an agent built that way is itself a LangGraph graph. Deep Agents adds a harness with filesystem, subagents, planning and a code interpreter. — [Developers Digest, "LangChain and LangGraph in Late 2026" (17 Oct 2026, updated 17 Nov 2026)](https://www.developersdigest.tech/blog/langchain-langgraph-whats-new-2026)
- Versions reported there: Python `langchain` 1.5.0 and `langchain-core` 1.8.0 (11 to 12 Nov 2026); `deepagents` 0.7.28 (Python) and 1.15.1 (npm) as of 17 Oct 2026. — [Developers Digest (updated 17 Nov 2026)](https://www.developersdigest.tech/blog/langchain-langgraph-whats-new-2026)
- Release cadence is a stated cost: `langchain-core` shipped at least 25 PyPI releases between 11 June and 16 October 2026, several headline features are beta (`langchain.mcp`, `DeltaChannel`, v3 streaming), Python features land before JS, and delta checkpoints are not readable by older versions. — [Developers Digest (updated 17 Nov 2026)](https://www.developersdigest.tech/blog/langchain-langgraph-whats-new-2026)
- `langgraph-supervisor` is retired in practice: "The langgraph-supervisor package is no longer actively maintained." The recommended replacement is the subagents pattern, a main `create_agent` with each worker wrapped as a `@tool` that calls the worker's `invoke(...)`. — [LangChain docs, migration guide (undated, opened 26 Nov 2026)](https://docs.langchain.com/oss/python/migrate/langgraph-supervisor.md)
- Deep Agents v0.5 (7 April 2026) added async subagents. Inline subagents "block the supervisor's execution loop while they run"; async subagents return a task ID at once and are managed with five tools (start, check, update, cancel, list). Remote agents must implement LangChain's Agent Protocol; the post says ACP and A2A were considered but not chosen for now. — [LangChain blog, "Deep Agents v0.5" (7 Apr 2026)](https://www.langchain.com/blog/deep-agents-v0-5)
- DeepAgents 0.6 was presented at LangChain Interrupt 2026 as a "batteries-included" harness packaging sandboxing, context management, human-in-the-loop controls and sub-agent delegation. — [BigStep, "Production LangGraph: 7 Lessons From Interrupt" (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)

**Microsoft Agent Framework, AutoGen, Semantic Kernel**
- Agent Framework 1.0 shipped on 3 April 2026 for .NET and Python: stable single-agent APIs, middleware, memory and context providers, a graph-based workflow engine, multi-agent orchestration, declarative YAML definitions, MCP and A2A support. Named orchestration patterns: sequential, concurrent, handoff, group chat and Magentic-One, all with streaming, checkpointing, human-in-the-loop approval and pause/resume. — [Microsoft devblog, "Microsoft Agent Framework Version 1.0" (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/)
- The post treats AutoGen and Semantic Kernel as migration sources with migration guides: "Now is the time to migrate to Microsoft Agent Framework." — [Microsoft devblog (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/)
- AutoGen is archived. Its README says it "has been archived and is no longer actively maintained by Microsoft"; last release 0.7.5 (September 2025). — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks). An April 2026 article still described AutoGen as "in maintenance mode", so archiving appears to have come later. — [Micheal Lanham, Medium (26 Apr 2026)](https://medium.com/@Micheal-Lanham/multi-agent-in-production-in-2026-what-actually-survived-f86de8bb1cd1)
- Security incident, current: on 17 November 2026 two malicious versions of the `agent-framework` PyPI package (1.26.1 and 1.26.2) were published with a credential stealer that ran at Python startup even without import. The second appeared about 2.5 minutes after the first and was quarantined about eight minutes later. The safe version is 1.26.0. How the attacker obtained publishing access was unknown at publication. — [BleepingComputer (18 Nov 2026)](https://bleepingcomputer.com/news/security/microsofts-agent-framework-pypi-package-compromised-to-steal-credentials)
- One source says the GitHub repo is private during the investigation. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks). BleepingComputer does not confirm this, so treat it as unverified.

**OpenAI Agents SDK and Swarm**
- Described as "a lightweight loop with handoffs, guardrails and tracing". Weaknesses listed: still pre-1.0 with breaking minor versions, several features OpenAI-only, and tracing sends data to OpenAI unless disabled. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- On 15 April 2026 OpenAI added a model-native harness (configurable memory, sandbox-aware orchestration, Codex-like filesystem tools, MCP, skills, AGENTS.md, shell and apply-patch tools) and native sandbox execution with a Manifest abstraction. Built-in sandbox providers: Blaxel, Cloudflare, Daytona, E2B, Modal, Runloop and Vercel. Harness and compute are separated to keep credentials away from model-generated code, with snapshot and rehydration. Subagents and code mode were announced as "coming", Python first. — [OpenAI, "The next evolution of the Agents SDK" (15 Apr 2026)](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)
- OpenAI's Agent Builder retires on 30 November 2026. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)

**Google ADK**
- ADK 2.0 adds a structured, graph-based Workflow runtime and a task-collaboration model on top of v1. It supports static graphs, dynamic workflows written with native Python control flow and asyncio, nested sub-workflows, and several specialised agents in one graph, each receiving only the context it needs. Python workflows have existed since March 2026; Go launched with the post. — [Google Developers Blog, "Why we built ADK 2.0" (1 Jul 2026)](https://developers.googleblog.com/en/why-we-built-adk-20/)
- Google's stated reason: "For production-grade reliability, you need full deterministic control over your application flow." — [Google Developers Blog (1 Jul 2026)](https://developers.googleblog.com/en/why-we-built-adk-20/)
- ADK's `SequentialAgent` and `ParallelAgent` are flagged as moving to Workflow. — [Developers Digest, "Multi-Agent Orchestration Patterns" (17 Oct 2026)](https://www.developersdigest.tech/blog/multi-agent-orchestration-patterns)

**CrewAI**
- Role-based agents coordinated in a "crew". Strength: fast prototyping. Weaknesses: no hosting in the open-source version, enterprise pricing not public, Python only. Usage by IBM, PepsiCo and DocuSign is "per CrewAI's own count" (vendor claim). — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- Default process is sequential. `Process.hierarchical` adds a manager agent that delegates and reviews; `manager_llm` or a custom `manager_agent` is required. — [CrewAI docs, hierarchical process (undated, opened 26 Nov 2026)](https://docs.crewai.com/en/learn/hierarchical-process.md)

**Pydantic AI**
- Typed agents with validated outputs, dependency injection and easy model switching, with Pydantic Evals and Logfire. Weaknesses: Python only, "less opinionated about multi-agent", fewer integrations than LangChain. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- Durable execution integrations: Temporal, DBOS, Prefect, Restate, Apache Airflow, plus AWS Lambda, Absurd, pgtask and Azure Durable Task shipped in a separate "Pydantic AI Harness" package, which also provides `StepPersistence` and workspace capabilities (`Coder`, `Shell`, `FileSystem`). — [Pydantic AI docs, durable execution overview (undated, opened 26 Nov 2026)](https://pydantic.dev/docs/ai/capabilities/durable_execution/overview/index.md)

**Mastra**
- TypeScript-native framework covering agents, workflows, memory, RAG and evals. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- Timeline reconstructed by a competitor: Agent Network (LLM-driven routing) introduced 3 July 2025; v1.0 stable around January 2026; supervisor pattern launched 26 February 2026 as the first-class multi-agent primitive, with `.network()` later deprecated ("no new features will be added to it"); $22M Series A on 9 April 2026; A2A interop on 19 May 2026. — [JackChen, dev.to (competitor; 21 May 2026, edited 20 Jun 2026)](https://dev.to/jackchenme/5-walls-multi-agent-frameworks-hit-receipts-from-mastras-year-of-network-to-supervisor-3am3)

**Strands (AWS)**
- A model-driven loop packaged as a harness, Bedrock the default provider. Open-sourced May 2025; moved into a `harness-sdk` repo in September 2026. "Most natural on AWS." — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)

**Newcomers in 2026**
- DeepSeek Harness (dsh): open-sourced 13 August 2026, MIT, a micro-kernel "everything is a plugin" execution runtime built on the Cordis meta-framework, with an append-only event log that records sub-agent dispatches. Version 0.1 developer preview; extension contracts may change in breaking ways. — [InfoQ (20 Aug 2026)](https://infoq.com/news/2026/08/deep-seek-harness)
- One source gives it 287K stars and version 0.2.2-rc.5, and recommends "experimenting, not shipping". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks). The star figure is unverified; a search result title mentions 177K, so the number is at least fast-moving.
- Google AX: Go runtime, first released as v0.3.0 on 20 September 2026, declarative YAML tasks run in Kubernetes sandboxes with suspend and resume; README says "in heavy development". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks). Not verified against a primary source.
- Devin Fusion (Cognition, closed product): a two-model harness with a frontier lead and a cheaper "sidekick" worker; see question 4. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)

### Inferences
- The frameworks have converged. LangChain (Deep Agents), OpenAI (April 2026 harness), Pydantic (Harness package), Strands (harness-sdk) and DeepSeek all now ship something called a harness. The Claude Agent SDK was already this shape, which is why it is the natural comparison point for a Claude-only build.
- Three separate vendors retired or demoted LLM-routed "network" abstractions within about a year: LangChain (`langgraph-supervisor` unmaintained), Mastra (`.network()` deprecated), Google (ADK 2.0 Workflow replacing agent-driven sequencing), and Microsoft folded AutoGen's group chat into a workflow engine. The surviving primitive everywhere is "subagent as a tool call under one coordinator".
- For a Python project, the realistic shortlist is LangGraph/Deep Agents, Pydantic AI, OpenAI Agents SDK and the Claude Agent SDK. Microsoft Agent Framework has a live supply-chain incident; pin to 1.26.0 or wait.

### Gaps
- Star counts, versions and download figures could not be checked against GitHub or PyPI (no API access; fetch budget exhausted). They rest on one vendor page.
- Semantic Kernel's exact support status (maintenance window, end date) was not confirmed from a primary source.
- OpenAI Swarm: not opened in this session. Background knowledge only (not verified today): Swarm was an experimental, educational library from October 2024 and was superseded by the Agents SDK in March 2025. Treat as older material.
- LlamaIndex Workflows / AgentWorkflow: not opened. Leads: [Developers Digest, "LlamaIndex in 2026"](https://www.developersdigest.tech/blog/llamaindex-workflows-agents-whats-new-2026), [LlamaIndex, "Announcing Workflows 1.0"](https://www.llamaindex.ai/blog/announcing-workflows-1-0-a-lightweight-framework-for-agentic-systems), [LlamaIndex multi-agent docs](https://developers.llamaindex.ai/python/framework/understanding/agent/multi_agent/).
- Whether OpenAI Agents SDK subagents have shipped since the April announcement was not confirmed.
- CrewAI Flows (the event-driven layer beside Crews) was not covered by the pages opened.
- Whether ADK 2.0 is formally GA: a dev.to title says "Google ADK 2.0 is now stable" ([link, not opened](https://dev.to/peytongreen_dev/google-adk-20-is-now-stable-workflow-runtimes-breaking-changes-and-how-to-migrate-4ah8)).

## 2. Which named patterns do the frameworks implement, and how do sources define and compare them?

### Takeaway
Sources agree that every multi-agent design reduces to two moves, delegate-and-return (subagent, agent-as-tool, orchestrator-worker, supervisor) or transfer of control (handoff, swarm), plus code-driven structure around them (pipeline, parallel fan-out, graph). Vendor guidance is consistent: start with one agent, default to subagents-as-tools, and choose the most deterministic structure that solves the problem.

### Cited Findings

**Definitions**
- "Every multi-agent system composes two moves: delegate-and-return, or transfer control." Orchestrator-worker: a central model breaks a task into subtasks at runtime, delegates and merges. Supervisor: an orchestrator that persists for the whole conversation. Router: one classification step that dispatches and steps away. Handoff: a tool call that transfers control so the receiver answers the user. Swarm: handoffs with no central router. Subagents: delegate-and-return where each subagent starts with a fresh context window and returns only its final message. — [Developers Digest, "Multi-Agent Orchestration Patterns" (17 Oct 2026)](https://www.developersdigest.tech/blog/multi-agent-orchestration-patterns)
- LangChain's five patterns: subagents ("A main agent coordinates subagents as tools"), handoffs ("Tool calls update a state variable that triggers routing or configuration changes"), skills ("Specialized prompts and knowledge loaded on-demand"), router, and custom workflow built with LangGraph. — [LangChain docs, multi-agent (undated, opened 26 Nov 2026)](https://docs.langchain.com/oss/python/langchain/multi-agent.md)
- OpenAI distinguishes orchestration via LLM from orchestration via code. Code orchestration makes tasks "more deterministic and predictable, in terms of speed, cost and performance", using structured-output classification, chaining, evaluator `while` loops, and `asyncio.gather` for parallel runs. Agents-as-tools: a manager keeps control and calls specialists through `Agent.as_tool()`. Handoffs: a triage agent routes and the specialist becomes the active agent. — [OpenAI Agents SDK docs, multi_agent.md (undated, opened 26 Nov 2026)](https://raw.githubusercontent.com/openai/openai-agents-python/main/docs/multi_agent.md)
- Strands asks "who decides the next step": Workflow (you), Graph (you define structure, conditions choose the route), Agents as tools (the orchestrator model), Swarm (the agents themselves), A2A (each service). Rule of thumb: "choose the most deterministic structure that still solves the problem." — [AWS Builder Center (1 Nov 2026)](https://builder.aws.com/content/3LUbHxhsYgloMVN8Isrcp6q1ALB/who-decides-the-next-step-multi-agent-patterns-in-strands-agents)
- Microsoft's five named orchestrations are sequential, concurrent, handoff, group chat and Magentic-One. — [Microsoft devblog (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/)

**Framework support matrix** (from one independent comparison; "via tools" means you write the delegation yourself)

| Framework | Agent-as-tool | Orchestrator / supervisor | Handoff | Swarm | Parallel fan-out | A2A |
|---|---|---|---|---|---|---|
| OpenAI Agents SDK | Native | Via tools | Native | Via handoffs | Via code | No |
| LangChain / LangGraph | Native | Native (subagents) | Native | Native | Native | Native (LangSmith) |
| Mastra | Via supervisor | Native | Via tools | No | Via workflows | Native |
| Claude Agent SDK | Native | Native | No | No | Native | No |
| Google ADK | Native | Native | Native | No | Native | Native (experimental) |
| CrewAI | Via tools | Native (hierarchical) | No | No | Via code | Native |
| Microsoft Agent Framework | Native | Native | Native | Native | Native | Native |

— [Developers Digest, "Multi-Agent Orchestration Patterns" (17 Oct 2026)](https://www.developersdigest.tech/blog/multi-agent-orchestration-patterns)

**Comparisons with numbers**
- LangChain's own worked comparison: one-shot request, subagents 4 model calls against 3 for skills, handoffs and router. Repeat request over two turns: subagents 8, skills and handoffs 5, router 6. Multi-domain query: subagents 5 calls and about 9K tokens, skills 3 calls and about 15K, handoffs 7+ calls and about 14K+, router 5 calls and about 9K. — [LangChain docs (opened 26 Nov 2026)](https://docs.langchain.com/oss/python/langchain/multi-agent.md); same figures in [LangChain blog, Sydney Runkle (14 Jan 2026)](https://www.langchain.com/blog/choosing-the-right-multi-agent-architecture)
- LangChain rates subagents five stars for distributed development, parallelisation and multi-hop, and one star for direct user interaction. — [LangChain docs (opened 26 Nov 2026)](https://docs.langchain.com/oss/python/langchain/multi-agent.md)
- A Google 2026 scaling study of 180 configurations, as reported second-hand: centralised coordination improved parallelisable work by 80.9%, every multi-agent variant degraded sequential planning by 39 to 70%, independent systems amplified errors 17.2x against 4.4x for centralised. — [Lanham, Medium (26 Apr 2026)](https://medium.com/@Micheal-Lanham/multi-agent-in-production-in-2026-what-actually-survived-f86de8bb1cd1). Not checked against the paper.
- "From Spark to Fire" cascade paper, second-hand: an error injected at the hub caused 100% system-wide failure, against 9.7% from a leaf (LangGraph) and 15.9% (CrewAI). — [Lanham, Medium (26 Apr 2026)](https://medium.com/@Micheal-Lanham/multi-agent-in-production-in-2026-what-actually-survived-f86de8bb1cd1). Not checked against the paper.

**Recommendations**
- "Default to agent-as-tool or subagents." Use handoffs when a specialist needs a multi-turn exchange with the user; use orchestrator-worker when subtasks are unknown until the input is seen; "if the steps are always the same, a fixed pipeline or parallel calls are cheaper and easier to debug." — [Developers Digest (17 Oct 2026)](https://www.developersdigest.tech/blog/multi-agent-orchestration-patterns)
- "You should start here—single agents are simpler to build, reason about, and debug" and "Graduate to multi-agent patterns only when you hit clear limits." — [LangChain blog (14 Jan 2026)](https://www.langchain.com/blog/choosing-the-right-multi-agent-architecture)
- Production survey: orchestration is "the true winner"; open peer mesh "did not survive as an outer architecture"; collaboration survives only when bounded by artifacts, phases or a final arbiter. — [Lanham, Medium (26 Apr 2026)](https://medium.com/@Micheal-Lanham/multi-agent-in-production-in-2026-what-actually-survived-f86de8bb1cd1)

### Inferences
- The reader's design (Fable lead, Sonnet and Haiku workers, coding and research) is the orchestrator-worker / subagents-as-tools pattern, the one pattern every framework supports natively and every source recommends as the default. No framework is needed to get the pattern itself.
- Parallel fan-out is where frameworks differ most. LangGraph, ADK and Microsoft make it a runtime feature; OpenAI Agents SDK and CrewAI leave it to `asyncio.gather` in your own code. A thin custom layer gives up nothing here.
- The cascade and scaling findings point the same way: the lead is the single point of failure, so its brief-writing and verification of worker output matter more than worker count.

### Gaps
- Debate and blackboard / shared-state patterns were not defined by any source opened. Microsoft's group chat and Magentic-One are the nearest named equivalents; LangGraph's shared graph state is the nearest thing to a blackboard. No source compared debate with orchestrator-worker using numbers.
- "Hierarchical" (managers of managers) appears only as CrewAI's process name and in the Interrupt lesson "flat over hierarchical"; no source gave a formal definition.
- Map-reduce as a named pattern was not covered separately from parallel fan-out.

## 3. What open-source projects orchestrate many Claude Code or coding-agent instances, what architecture do they use, and what do users report?

### Takeaway
Nearly all of these tools share one recipe: one git worktree per agent for isolation, a terminal multiplexer or desktop app for sessions, and a human or lead agent handing out tasks. Few have real agent-to-agent coordination, and the category churns fast: Gas Town, Vibe Kanban, Crystal, Terragon and opcode were all shut down, superseded or went dormant within 2026.

### Cited Findings

**Claude Code agent teams (first-party baseline)**
- One lead session spawns teammates that are full Claude Code instances with their own context windows. A shared task list holds pending, in-progress and completed tasks with dependency blocking and file locking for claims; a mailbox lets teammates message each other directly. Display is in-process or tmux/iTerm2 split panes. State lives in `~/.claude/teams/{team-name}/config.json` and `~/.claude/tasks/{team-name}/`. — [Addy Osmani (5 Feb 2026)](https://addyosmani.com/blog/claude-code-agent-teams/)
- Reported limits at research preview: the lead sometimes implements instead of delegating, teammates sometimes fail to mark tasks complete (blocking dependents), `/resume` does not restore teammates, one team per session, no nested teams, teammates inherit the lead's permissions. Advice: about 5 to 6 self-contained tasks per teammate and no two teammates on the same file. — [Addy Osmani (5 Feb 2026)](https://addyosmani.com/blog/claude-code-agent-teams/). Older (February 2026); may have changed.
- In July 2026 Agent Teams was still "experimental and off by default", with "rough edges" and fast token use. — [Pivio (vendor; 19 Jul 2026)](https://pivio.app/blog/best-claude-code-orchestrators-2026)

**Gas Town (Steve Yegge)**
- Architecture: a Mayor agent the user talks to, which never writes code; Polecats (temporary workers on single tasks); a Witness that supervises them; a Refinery that manages the merge queue and resolves conflicts; a Deacon and "dogs" that nudge and maintain. Work items are Beads, stored in Git with ID, status and assignee; agent identities are also beads, so sessions are disposable and a new session recovers identity and tasks from Git. — [Maggie Appleton (23 Jan 2026)](https://maggieappleton.com/gastown)
- v1.0.0 of Gas Town and Beads shipped 3 April 2026. Beads moved from SQLite plus JSONL to Dolt to remove merge conflicts and "two sources of truth". About 13K stars at three months; Beads over 20K. Gas Town was in "maintenance mode" and users were being nudged to Gas City (alpha), a modular platform for building custom orchestrators with "multi-model dispatch". The author admits early worker crashes and "massive data loss". — [Steve Yegge, Medium (author's own project; 3 Apr 2026)](https://steve-yegge.medium.com/gas-town-from-clown-show-to-v1-0-c239d9a407ec)
- Yegge later wrote that Gas Town effectively died: it worked with Opus 4.6 but broke with Opus 4.7, which kept wanting to modify Gas Town itself and never considered itself ready for real work. — [Simon Willison quoting Yegge (4 Aug 2026)](https://simonwillison.net/2026/Aug/4/steve-yegge/)
- User report: throughput rose from 5 PRs in the first three hours to 36 PRs in the last four, but work "depressingly often" sat unstarted with prompts "sitting there in the Claude terminal unsubmitted", agents not in YOLO mode "get stuck on the first permission check", and the user had to cycle through tmux sessions to find stuck agents. — [Mike Lady, dev.to (4 Jan, year inferred as 2026)](https://dev.to/mike_lady_d0e50f634af72dd/10-hours-with-gas-town-out-of-a-possible-48-2272)
- Critique: "vibe designed", overlapping concepts, agents stall, forget tasks or duplicate work, and continuous nudging is a "band-aid". Estimated spend $2,000 to $5,000 per month. Design lessons: persistent roles and tasks with disposable sessions, state stored outside agent memory, merge queues with agent-managed conflict resolution, and design/planning becoming the bottleneck. — [Maggie Appleton (23 Jan 2026)](https://maggieappleton.com/gastown)

**Ruflo (formerly claude-flow)**
- Self-described as "an agent meta-harness for Claude Code and Codex". `npx ruflo@latest init` adds agents, hooks, memory and an MCP server to a project. Claims hierarchical, mesh and adaptive swarm topologies with a "Queen-led hierarchy (Raft, Byzantine, Gossip)", vector memory, federation, 27 hooks, and multi-provider "smart routing" across Claude, GPT, Gemini, Cohere and Ollama. — [Ruflo README (opened 26 Nov 2026)](https://raw.githubusercontent.com/ruvnet/ruflo/HEAD/README.md)
- Its performance claims (wins of "1.3×–1953×" against LangGraph, AutoGen and CrewAI; "89% accuracy" routing) are the project's own and were not independently verified. — [Ruflo README (opened 26 Nov 2026)](https://raw.githubusercontent.com/ruvnet/ruflo/HEAD/README.md)

**Worktree and session managers**

| Tool | Architecture | Licence | Status and reported weaknesses |
|---|---|---|---|
| Claude Squad | tmux sessions plus git worktrees, TUI | AGPL-3.0 | No agent-to-agent communication or task dependency graph; no native Windows. About 8,140 stars and "maintenance mode" (v1.0.19, 17 Jun 2026) per Pivio |
| Conductor (conductor.build) | macOS app, parallel worktrees, human in the loop | Closed source | Apple Silicon only; $22M Series A per Pivio |
| Microsoft Conductor | YAML workflows with parallel groups, CLI and dashboard | MIT | v0.1.27; supports GitHub Copilot and Claude |
| Vibe Kanban | Kanban board, MCP-driven card creation, worktree per workspace | Apache-2.0 | Bloop shut down 10 Apr 2026; community-maintained; about 27K stars per Pivio; 20 tasks produced 20 worktree folders |
| Crystal → Nimbalyst | Worktree per session, human-dispatched | Nimbalyst MIT per Pivio | Crystal deprecated February 2026 |
| Agent Orchestrator (ex-Composio) | Worktree per session, desktop app plus local daemon | Apache-2.0 | 26 worker harnesses; agents idled 90+ seconds on tool approval in two of four test sessions |
| Emdash (YC W26) | Worktrees locally or over SSH, per-task setup scripts | Apache-2.0 | No agent-to-agent coordination; 34 CLI providers |
| Baton | Poll-dispatch-reconcile over GitHub Issues, worktree per issue | MIT | No automated merge-conflict resolution |
| Bernstein | Deterministic Python scheduler (no LLM calls for scheduling), "Janitor" verification, worktrees, `.sdd/` state directory | Apache-2.0 | Solo-maintained; single-host bottleneck |

— rows from [Augment Code, "9 Open-Source Agent Orchestrators" (vendor; 27 Apr 2026, updated 12 Aug 2026)](https://www.augmentcode.com/tools/open-source-agent-orchestrators), with star counts and status notes from [Pivio (vendor; 19 Jul 2026)](https://pivio.app/blog/best-claude-code-orchestrators-2026)

- Also dormant or closed: Terragon (cloud service shut down 9 February 2026) and opcode, formerly Claudia (about 22,200 stars, no commits since October 2025). — [Pivio (vendor; 19 Jul 2026)](https://pivio.app/blog/best-claude-code-orchestrators-2026)

**What practitioners conclude about parallel coding agents**
- Cognition: "Our original observations still hold today for parallel-writer swarms"; unstructured agent networks are "mostly a distraction". What works is where "writes stay single-threaded and the additional agents contribute intelligence rather than actions": a clean-context review agent (about 2 bugs caught per Devin PR, roughly 58% severe), read-only search subagents, and a manager with child agents, which "required substantial extra context engineering". — [Cognition, Walden Yan, "Multi-Agents: What's Actually Working" (22 Apr 2026)](https://cognition.com/blog/multi-agents-working)

### Inferences
- The durable ideas in this category are few and simple enough to build directly: worktree per writer, task state in files or Git rather than in any agent's context, a merge queue, disposable sessions, and a lead that does not write code. These are Appleton's lessons and also how Claude Code agent teams work.
- The Gas Town story is a direct warning for a model-specific orchestrator: a harness tuned to one model's behaviour (Opus 4.6) broke on the next release (4.7). A design built around Fable 5.2 should keep prompts and coordination logic thin enough to re-tune.
- Licence matters if the reader builds on one of these: Claude Squad is AGPL-3.0, Agent Kanban is ELv2, Conductor is closed.
- Project mortality is high. Depending on any community orchestrator as a foundation is riskier than depending on a framework from LangChain, OpenAI, Google or Anthropic.

### Gaps
- ccswarm and oh-my-claudecode: found but not opened (fetch budget ran out), so no architecture or user reports. Leads: [oh-my-claudecode write-up, 20 Mar 2026](https://ice-ice-bear.github.io/posts/2026-03-20-oh-my-claudecode/), [oh-my-claudecode site](https://yeachan-heo.github.io/oh-my-claudecode-website).
- Independent assessment of Ruflo: not opened. Lead: ["Claude Flow is dead, long live Ruflo"](https://dev.to/stevengonsalvez/claude-flow-is-dead-long-live-ruflo-5coi). Without it, Ruflo's claims stand unverified.
- Gas City's status after August 2026 is unknown.
- An academic source-code study of eleven coding-agent harnesses exists but was not opened: ["Harness Engineering: Anatomy, Architecture, and Evolution of Coding Agents"](https://arxiv.org/pdf/2609.00006).
- No quantitative user data (success rates, cost per merged PR) was found for any community orchestrator. Reports are anecdotal.

## 4. Which frameworks support mixing models per agent, and how do they support Claude?

### Takeaway
Every general-purpose framework lets each agent carry its own model, and most list Anthropic as a provider, so "strong lead, cheap workers" is a configuration choice rather than a framework feature. The best 2026 evidence that the split pays off comes from a product, not a framework: Cognition's Devin Fusion matched Claude Code's benchmark score with a Fable 5.1 lead and a cheaper worker at about 36% lower cost per task.

### Cited Findings
- Microsoft Agent Framework 1.0 lists Microsoft Foundry, Azure OpenAI, OpenAI, Anthropic Claude, Amazon Bedrock, Google Gemini and Ollama as providers. — [Microsoft devblog (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/)
- Deep Agents takes provider-prefixed model strings (the v0.5 example sets the supervisor to `anthropic:claude-sonnet-4-6`), and async subagents allow "heterogeneous deployments" where "a lightweight orchestrator delegates to specialized remote agents" on different models. — [LangChain blog (7 Apr 2026)](https://www.langchain.com/blog/deep-agents-v0-5)
- CrewAI sets the manager's model separately through `manager_llm`. The page says the hierarchical process is "designed to leverage advanced models like GPT-4" and its examples use `gpt-4o`. — [CrewAI docs (opened 26 Nov 2026)](https://docs.crewai.com/en/learn/hierarchical-process.md)
- OpenAI Agents SDK: "several features OpenAI-only"; the April 2026 harness is built "correctly for OpenAI models". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks); [OpenAI (15 Apr 2026)](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)
- Claude Agent SDK: "Claude models only", "less suited to rigid workflows", needs a trusted sandbox for shell access. — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- Google ADK is "Gemini-tuned but model-agnostic"; Strands defaults to Bedrock; Pydantic AI offers "easy model switching". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- A Claude-specific fragility in a framework: "A trailing whitespace in a routing prompt breaks the entire routing chain on Bedrock Claude" (Mastra issue #13621). — [JackChen, dev.to (competitor; 21 May 2026)](https://dev.to/jackchenme/5-walls-multi-agent-frameworks-hit-receipts-from-mastras-year-of-network-to-supervisor-3am3)

**Evidence on strong-lead, cheap-worker designs**
- Devin Fusion: the lead (for example Claude Fable 5.1) clarifies the request, writes the plan, delegates with briefs that set constraints and success criteria, reviews results, and reclaims a task if the worker struggles. The worker (SWE-2, fine-tuned from Kimi K3) does the reading, editing and testing. The two exchange briefs and results rather than full conversations, so each keeps its own context and prompt cache; Cognition argues that ordinary mid-session model routing loses cache savings. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)
- Artificial Analysis Coding Agent Index v1.5: Fusion with Fable 5.1 lead plus SWE-2 scored 62 at $7.90 per task and 35.8 minutes; Claude Code with Fable 5.1 alone scored 62 at $12.40 and 34.8 minutes. Fusion used about 70% more tokens and nearly three times as many turns yet cost less. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)
- Vals AI Code Migration: the Fable pairing scored 57.3% at $42.00 per task against Claude Code's 54.6% at $70.97. With a GPT-6 Astra lead the pairing trailed Codex (61.3% against 67.7%) while costing less. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)
- "A lower per-token price doesn't guarantee lower total cost": SWE-2 reportedly outperformed and cost less overall than a model priced lower per token. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)
- The inverse design (cheap primary that escalates to a strong "smart friend") "works today when both models are strong" and failed when "the primary wasn't strong enough". — [Cognition (22 Apr 2026)](https://cognition.com/blog/multi-agents-working)
- Older reference point quoted by LangChain: Anthropic's research system with Claude Opus 4 lead and Sonnet 4 subagents "outperformed single-agent Claude Opus 4 by 90.2% on internal research evaluations". — [LangChain blog (14 Jan 2026)](https://www.langchain.com/blog/choosing-the-right-multi-agent-architecture). The underlying Anthropic post is from 2025 and is covered by the other researcher.
- An alternative design: Sakana AI's Fugu uses a low-cost dispatcher that splits tasks and routes each to a model from a pool, rather than keeping one frontier model in charge. — [The Batch (25 Sep 2026)](https://www.deeplearning.ai/the-batch/one-agent-works-another-directs)

### Inferences
- For a Claude-only fleet, per-agent model choice is not a differentiator between frameworks. What differs is how much Claude-specific capability each exposes (prompt caching control, extended thinking, Claude's own tools). The Claude Agent SDK is Claude-native; the model-agnostic frameworks reach Claude through an adapter and tend to lag on provider-specific features. This is an inference; no source opened today compared feature parity.
- The Fusion results give three design rules worth carrying over: pass briefs and results between lead and worker rather than transcripts; keep each agent's context and cache separate; and measure cost per task, not tokens, because a cheaper worker can use more tokens and still cost less.
- Cognition's failed weak-primary experiment supports putting the strongest model in the lead seat, which matches the reader's plan.

### Gaps
- No primary documentation was opened showing the exact per-agent model syntax for OpenAI Agents SDK (non-OpenAI providers), Pydantic AI, ADK or Strands with Claude. Background knowledge, not verified today: OpenAI Agents SDK reaches other providers through a LiteLLM adapter; Pydantic AI, Strands and ADK each have an Anthropic model class or wrapper; CrewAI agents accept their own `llm`.
- No source reported results for a Fable 5.2 lead with Sonnet 5.5 or Haiku 5.5 workers specifically. The Fusion data uses Fable 5.1 and a non-Claude worker.
- BetterClaw lists Claude prices (Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20 per million tokens). These were not checked against Anthropic's pricing page and should not be used without verification.

## 5. What do practitioners say about framework versus no framework, and what do production case studies report?

### Takeaway
The practitioner consensus in 2026 is that the agent loop is easy and the surrounding work (context management, orchestration, evals, observability) is hard; frameworks earn their place mainly through tracing and durable state, and lose it through abstraction that hides what is sent to the model. Production reports show teams simplifying: flatter architectures, thin supervisors, deterministic code for critical paths.

### Cited Findings

**Arguments against frameworks** (Hacker News thread under an Apache Burr announcement, about June 2026; the page shows only "5 months ago")
- brotchie: frameworks "purely get in the way and obfuscate core agent logic". — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- kristjansson: hiding what is sent to and returned from the model is the worst part. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- cpard: framework vendors earn revenue from observability products, so they have little incentive to simplify the core. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- lukebuehler: if an agent needs heavy custom loop logic it is really a workflow; use a workflow engine plus a small LLM library. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- trollbridge: simple agents are easy to write, so ask your coding harness to build one. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)

**Arguments for frameworks** (same thread)
- fxwin: the main value is tooling and observability; tracing through a framework is far easier than building it by hand. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- tcdent: primitives such as tool definitions and API clients are reusable, and a harness is a layer above the API client. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- peterbell_nyc: agents are not the hard part; orchestration, context management, evals and observability are. He also advises against depending on one model provider. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)
- mbreese: bespoke agents fit specific problems, but maintaining older ones as techniques change is a real cost. — [HN item 48478157](https://news.ycombinator.com/item?id=48478157)

**Framework-specific complaints**
- LangChain: "abstraction bloat" and "framework fatigue" from frequent changes; LangGraph: "steep learning curve and inherited LangChain abstractions". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- "Releases land weekly", so pinning and changelog-reading are part of the job. — [Developers Digest (updated 17 Nov 2026)](https://www.developersdigest.tech/blog/langchain-langgraph-whats-new-2026)
- Mastra issue-tracker evidence of five recurring problem areas in framework-managed multi-agent: context not passed to sub-agents ("the message history is not transferred to the secondary agent"), routing fragility, no tracing of routing calls, streaming broken at three levels of nesting, and per-step memory overhead. — [JackChen, dev.to (competitor; 21 May 2026)](https://dev.to/jackchenme/5-walls-multi-agent-frameworks-hit-receipts-from-mastras-year-of-network-to-supervisor-3am3)
- Supply-chain exposure is a concrete cost of dependency: the November 2026 `agent-framework` compromise harvested cloud and CI credentials from anyone who installed 1.26.1 or 1.26.2. — [BleepingComputer (18 Nov 2026)](https://bleepingcomputer.com/news/security/microsofts-agent-framework-pypi-package-compromised-to-steal-credentials)

**Production case studies** (from LangChain's own conference, so the sample is LangGraph users)
- Rippling moved from hierarchical multi-agent to a flat single agent with declarative skills. — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- Monday.com: a v2 with 400+ tools across domains failed; its self-healing middleware reports a 94% recovery rate from agent failures. — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- Cisco runs a multi-agent system over $26B+ of recurring revenue, with slash commands such as /qbr executed as deterministic workflows. — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- Clay: a TCP-style backpressure system gave a 4 to 10x throughput improvement. Lyft built an offline simulator for evaluation. — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- Seven lessons drawn: harness over bare agent, lean supervisors (routing, metadata and policy only), deterministic paths for critical work, flat over hierarchical, self-healing, evaluation-driven development, code as the core primitive. — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- LangSmith handles 150M+ weekly agent traces (vendor keynote figure). — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- Shopify advises "Avoid multi-agent architectures early." Meta's tribal-knowledge engine used 50+ specialised agents to build 59 context files, yielding 40% fewer tool calls per task. — [Lanham, Medium (26 Apr 2026)](https://medium.com/@Micheal-Lanham/multi-agent-in-production-in-2026-what-actually-survived-f86de8bb1cd1). Second-hand; originals not opened.
- Cognition: Devin usage in its largest enterprise segment grew about 8x in six months, and the manager-with-children pattern needed "substantial extra context engineering to feel coherent". — [Cognition (22 Apr 2026)](https://cognition.com/blog/multi-agents-working)

### Inferences
- For this reader the decision is between three options, in rising order of weight: (a) a thin custom loop on the Anthropic API or Claude Agent SDK with their own fan-out code; (b) a harness-style framework (Deep Agents, Pydantic AI plus Harness) for provider independence and built-in tracing hooks; (c) a graph runtime (LangGraph, ADK, Microsoft) when the workflow has fixed stages, approvals or must survive restarts.
- The evidence favours (a) for a Claude-only orchestrator-worker system: the pattern is a few hundred lines, every vendor is converging on it, the frameworks' retired abstractions were exactly the LLM-routed layers a thin build would not write, and what frameworks do add (tracing, durability) can be bought separately (see question 7). The case for (c) strengthens if runs last hours and must resume.
- The strongest counter-argument is maintenance, not capability: a custom layer has to track model behaviour changes itself, and Gas Town shows that this can sink a project.

### Gaps
- No named-company case study was found of a team that built a thin custom orchestrator and reported numbers. The "no framework" case rests on forum argument and on Cognition's product writing.
- No case study outside the LangChain ecosystem was opened at primary-source level. The Meta, Shopify, Exa and S&P Global items are second-hand.
- The HN thread's absolute date is not shown on the page.
- No 2026 conference talk recordings were reviewed.

## 6. What role do MCP and A2A play in multi-agent systems today?

### Takeaway
The two protocols have settled into separate jobs and now share a home: MCP connects an agent to tools and data, A2A connects independent agents across service or organisation boundaries, and both sit under the Linux Foundation's Agentic AI Foundation. Inside a single-codebase swarm, MCP matters as the tool layer for every agent, and A2A is unnecessary.

### Cited Findings
- A2A reached 1.0, its first stable specification, with more than 150 supporting organisations (up from 50+ in April 2025), production-ready SDKs in Python, JavaScript, Java, Go and .NET, more than 22,000 stars on the core repo, and integrations in Azure AI Foundry, Copilot Studio and Amazon Bedrock AgentCore Runtime. The release calls it "complementary to the Model Context Protocol (MCP)". No specific production deployers are named. — [Linux Foundation press release (9 Apr 2026)](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- A2A is moving from the Linux Foundation's general portfolio into the Agentic AI Foundation, to sit beside MCP. AAIF membership grew from fewer than 40 at its December 2025 launch to more than 250; backers include Google, Microsoft, Amazon, Anthropic, OpenAI, Bloomberg, Shopify and Block. AAIF's executive director: "Companies don't want just one protocol; they want the whole stack to be open." — [Axios (17 Aug 2026, date from URL)](https://axios.com/2026/08/17/a2a-agentic-ai-foundation-open-ai-standards)
- "Use A2A only when the other agent belongs to another service, team, or stack." A2A is "the same delegation patterns across a network boundary", with an opaque remote agent discovered through an Agent Card. — [Developers Digest (17 Oct 2026)](https://www.developersdigest.tech/blog/multi-agent-orchestration-patterns)
- LangChain chose its own Agent Protocol over ACP and A2A for Deep Agents' remote subagents "for now". — [LangChain blog (7 Apr 2026)](https://www.langchain.com/blog/deep-agents-v0-5)
- Microsoft Agent Framework 1.0 shipped MCP support with "A2A 1.0 support coming soon". — [Microsoft devblog (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/)
- MCP's 2026 roadmap ranks four priorities: transport evolution and scalability, agent communication (iterating on the Tasks primitive, SEP-1686, which shipped experimental and showed gaps in retry semantics and result expiry), governance maturation, and enterprise readiness. — [MCP blog, David Soria Parra (9 Mar 2026)](https://blog.modelcontextprotocol.io/posts/2026-mcp-roadmap/)
- The MCP 2026-07-28 release candidate proposes a stateless core (removing the initialize handshake and `Mcp-Session-Id`, so round-robin load balancing works), a Tasks extension (durable `taskId`, polling with `tasks/get`, an `input_required` state, cancellation), OAuth 2.1 / OIDC alignment with enterprise-managed authorisation, and deprecation of Roots, Sampling, Logging, Dynamic Client Registration and HTTP+SSE with removal no earlier than 28 July 2027. — [AAIF blog (21 Jul 2026, written from the release candidate)](https://aaif.io/blog/mcp-2026-07-28-whats-changing-and-how-to-migrate)
- MCP is also used as glue inside coding-agent tooling: Vibe Kanban creates cards through MCP, and Ruflo installs itself as an MCP server. — [Augment Code (vendor; updated 12 Aug 2026)](https://www.augmentcode.com/tools/open-source-agent-orchestrators); [Ruflo README (opened 26 Nov 2026)](https://raw.githubusercontent.com/ruvnet/ruflo/HEAD/README.md)
- OpenAI's harness lists MCP, skills and AGENTS.md as standard integrations. — [OpenAI (15 Apr 2026)](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)

### Inferences
- For a Fable-led swarm in one codebase, workers are in-process subagents or child processes; A2A adds a network protocol where a function call will do. A2A becomes relevant only if workers are separately deployed services or someone else's agents.
- MCP is the practical way to give lead and workers the same tool surface, and to restrict it per role (read-only tools for research workers, for example).
- MCP Tasks overlaps with A2A's task model for long-running delegated work. If Sampling is removed, MCP servers can no longer borrow the client's model, which weakens "MCP server as sub-agent" designs that relied on it. Both points are inferences from the release candidate, not statements in the sources.

### Gaps
- Whether the MCP 2026-07-28 specification shipped as proposed was not confirmed; the source describes the release candidate.
- The Axios piece does not state its own date in the text; 17 August 2026 comes from the URL.
- No named production deployment of A2A between organisations was found; the Linux Foundation release names supporters, not deployers.
- No source opened described using A2A inside a coding-agent swarm.

## 7. What supporting infrastructure do people pair with these systems?

### Takeaway
Practitioners treat the stack as three layers bought separately: control flow (framework or own code), durable execution (Temporal, Restate, Inngest, DBOS or a framework checkpointer), and observability (LangSmith, Langfuse, Phoenix, Logfire, increasingly over OpenTelemetry). Sandboxing became a fourth standard layer in 2026, with frameworks shipping pluggable sandbox providers.

### Cited Findings

**Durable execution**
- One comparison separates control-flow expression (LangGraph, Mastra), durable execution (Temporal, Restate, Inngest, Cloudflare Workflows, Azure Durable Task, AWS Step Functions) and observability, and warns that "durable" can mean graph checkpointing, journaled side effects or simple platform retries, with different guarantees. — [Arize (vendor; modified 10 Sep 2026, details verified 24 Aug 2026)](https://arize.com/resources/best-agent-orchestration-tools/)
- Temporal "is not an agent framework"; it suits multi-day, cross-service work and is operationally heavier. Temporal Cloud has a $100 monthly plan fee plus usage. — [Arize (vendor; modified 10 Sep 2026)](https://arize.com/resources/best-agent-orchestration-tools/)
- Inngest: durable `step.run` steps for JavaScript/TypeScript event-driven apps; every run and step consumes an execution, so step-heavy agents can get expensive (Hobby $0 with 50,000 executions; Pro $99/month with 1 million). — [Arize (vendor; modified 10 Sep 2026)](https://arize.com/resources/best-agent-orchestration-tools/)
- Restate: journals invocations, steps, timers and state; open source with a free cloud tier of 50,000 actions/month; smaller ecosystem than Temporal. — [Arize (vendor; modified 10 Sep 2026)](https://arize.com/resources/best-agent-orchestration-tools/)
- LangGraph gives durable graph execution through checkpoints, which "is not the same as a cross-service workflow engine". Mastra persists workflow snapshots and can run on Inngest or Temporal, with differing semantics. — [Arize (vendor; modified 10 Sep 2026)](https://arize.com/resources/best-agent-orchestration-tools/)
- Pydantic AI's model: "A durable engine journals the agent's model requests and the tool calls it wraps"; a restarted run replays completed steps and retries the one in flight. Supported engines include Temporal, DBOS, Prefect and Restate. — [Pydantic AI docs (opened 26 Nov 2026)](https://pydantic.dev/docs/ai/capabilities/durable_execution/overview/index.md)
- Microsoft Agent Framework and OpenAI's harness build resumption in: checkpointing and hydration in the former, snapshot and rehydration into a fresh container in the latter. — [Microsoft devblog (3 Apr 2026)](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/); [OpenAI (15 Apr 2026)](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)

**Tracing and observability**
- OpenTelemetry GenAI semantic conventions are still not stable: as of mid-July 2026 every `gen_ai.*` item carries the "Development" badge. v1.41.0 (28 April 2026) added `invoke_workflow` and split `invoke_agent` into client and internal spans; v1.42.0 (12 June 2026) moved the GenAI and MCP conventions to a separate `semantic-conventions-genai` repo with no tagged release. The agent span tree is `invoke_agent` at the root with `chat` and `execute_tool` spans beneath. — [dev.to, azena-ai (16 Jul 2026)](https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke)
- VS Code Copilot, OpenAI Codex and Claude Code (beta) already emit OTel GenAI traces. Datadog supports the conventions natively; Langfuse accepts OTLP and maps `gen_ai.*` to its own model; Arize Phoenix uses OpenInference with a translation layer. — [dev.to, azena-ai (16 Jul 2026)](https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke)
- OpenAI Agents SDK tracing "sends data to OpenAI unless disabled". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- LangSmith has moved to new LSU-based pricing, and its surface is described as large. — [Developers Digest (updated 17 Nov 2026)](https://www.developersdigest.tech/blog/langchain-langgraph-whats-new-2026)

**Sandboxing**
- OpenAI's Agents SDK ships built-in sandbox providers Blaxel, Cloudflare, Daytona, E2B, Modal, Runloop and Vercel, or bring your own, and separates harness from compute so credentials stay away from model-generated code. — [OpenAI (15 Apr 2026)](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)
- Deep Agents 0.6 packages sandboxing in the harness; "code generation and sandboxes can replace many specialized tools". — [BigStep (20 May 2026)](https://bigsteptech.com/blog/production-langgraph-interrupt-2026)
- The Claude Agent SDK "needs a trusted sandbox for shell access". — [BetterClaw (vendor; updated 25 Nov 2026)](https://www.betterclaw.io/blog/ai-agent-frameworks)
- Worktree isolation is repo-level only: "shared services still collide" (ports, databases). Emdash works around this with per-task setup and teardown scripts and port injection. — [Augment Code (vendor; updated 12 Aug 2026)](https://www.augmentcode.com/tools/open-source-agent-orchestrators)

### Inferences
- A thin custom orchestrator does not have to give up tracing or durability. Emitting OTel `invoke_agent` / `execute_tool` spans to Langfuse or Phoenix covers observability, and a journal of model calls and tool results (Pydantic's description) is the whole durability mechanism if a workflow engine is not wanted. Because the conventions are still unstable, expect attribute renames.
- For a local coding swarm, git worktrees plus containers are the standard isolation; hosted sandboxes (E2B, Modal, Daytona) matter when workers run in the cloud or execute untrusted code. Separating the orchestrator's credentials from worker execution environments is the design point OpenAI emphasises, and the November 2026 PyPI incident shows why.
- Durable execution is worth its weight only when a run outlives a process: multi-hour research, approval gates, or scheduled work. For interactive coding sessions, file-based task state (as in agent teams and Beads) is what practitioners actually use.

### Gaps
- No sandbox comparison was opened (fetch budget ran out), so there are no figures here on isolation technology, cold-start time or price for E2B, Modal or Daytona. Leads: [Upstash, 15 providers compared](https://upstash.com/blog/ai-agent-sandbox-providers-compared-2026), [Superagent benchmark](https://www.superagent.sh/blog/ai-code-sandbox-benchmark-2026), [LogRocket comparison](https://blog.logrocket.com/comparing-ai-agent-sandbox-platforms-e2b-modal-daytona-and-more/).
- No head-to-head of LangSmith, Langfuse, Phoenix, Braintrust and Logfire was opened. A search-result title says two observability platforms "just got acquired"; which two, and by whom, is unverified. Lead: [Morph, "AI Agent Observability Tools (2026)"](https://www.morphllm.com/ai-agent-observability-tools).
- DBOS was not covered by the Arize comparison; a lead that compares it directly was not opened: [HackerNoon, LangGraph, DBOS, Inngest and Temporal compared](https://hackernoon.com/durable-execution-for-ai-agents-langgraph-dbos-inngest-and-temporal-compared).
- Temporal's own integrations with agent SDKs were found but not opened: [Temporal, "Build durable AI agents with Pydantic AI and Temporal"](https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal).
- OTel GenAI status after mid-July 2026 was not checked; it may have changed by November.
