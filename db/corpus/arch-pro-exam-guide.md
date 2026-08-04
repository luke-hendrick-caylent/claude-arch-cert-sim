---
source: arch-pro-exam-guide
title: Claude Certified Architect – Professional Certification Exam Guide
type: exam-guide
---

# Claude Certified Architect – Professional Certification Exam Guide

## Introduction

The Claude Certified Architect – Professional certification (exam code CCAR-P) validates that a practitioner can own a production Claude system end to end: discovery, architecture, integration with enterprise systems, evaluation, governance, and the stakeholder conversations that surround all of it. This is the Professional tier of the Architect track, distinct from and built on top of the Foundations certification — where Foundations tests hands-on implementation with the Claude Agent SDK, Claude Code, the Claude API, and MCP, the Professional exam tests the architectural judgment that sits above that implementation layer: translating an ambiguous business problem into a scoped, defensible solution architecture; sizing and integrating that solution into a regulated enterprise stack; proving it works through evaluation and experimentation; governing its safety, fairness, and compliance posture; and carrying it through discovery, handoff, and iteration with the stakeholders who fund and depend on it. Questions on this exam are grounded in realistic scenarios involving enterprise buyers in high-stakes, often regulated settings — healthcare, financial services, insurance, the public sector — where a design choice that looks clean in a demo becomes an audit finding or a stalled deal three months later. Candidates must demonstrate not only conceptual knowledge but practical judgment about architecture, trade-offs, and the failure modes that recur when systems move from proof-of-concept to production.

## Target Candidate Description

Anthropic aims this exam at mid- to senior-level practitioners: solution architects, AI/ML engineers, technical leads, and senior software engineers who translate business problems into scalable Claude-based systems. The guide recommends three or more years of systems-architecture or platform-engineering experience, and at least six months of hands-on production work with Claude or comparable large language model (LLM) systems. This experience is recommended, not required — the credential is awarded on exam performance alone. The ideal candidate has practiced:

- Translating an ambiguous stakeholder request into a decomposed, scoped, and defensible architecture
- Choosing among augmented-LLM, workflow, and agent patterns, and among reference architectures (RAG, document-processing pipelines, routing, coding agents, multi-agent orchestration)
- Sizing a use case for cost, latency, and feasibility before committing to a build
- Designing evaluation suites as acceptance criteria and gating every model or prompt change behind them
- Integrating Claude into an enterprise stack with identity, authorization, data-handling, and observability controls that survive a security review
- Placing guardrails, human-in-the-loop routing, and a compliance control register for regulated deployments
- Running structured discovery, presenting trade-offs to non-technical stakeholders, and documenting a system so it survives a handoff
- Enabling a team to adopt and operate Claude tooling, including Claude Code, sustainably

## Exam Content

### Exam Facts at a Glance

- **Exam code:** CCAR-P
- **Number of items:** 63
- **Item format:** Multiple-choice and multiple-response; each item states how many responses to select. Unanswered questions are scored as incorrect; there is no penalty for guessing.
- **Time limit:** 120 minutes
- **Delivery:** Through Pearson VUE, online proctored or at a test centre
- **Passing score:** A scaled score of 720 on a scale of 100–1,000. Scaled scoring equates results across exam forms of slightly different difficulty.
- **Anthropic's exam fee:** $175 USD per attempt
- **Validity:** 12 months from the date the credential is awarded
- **Result reporting:** Pass/fail with a scaled score, plus percent-correct by domain on the score report
- **Retakes:** Waiting periods of 14, 30, and 90 days after failed attempts, up to four attempts in a rolling twelve months, fee due per attempt
- **Renewal:** Free on-time renewal via a non-proctored assessment on the Anthropic Partner Academy; a lapsed credential requires the full exam at the full fee

### Response Types

Questions are multiple-choice (select one correct response from four options) or multiple-response (select a stated number of correct responses from a larger option set). Every multiple-response item states up front how many responses to select — read that instruction before evaluating options, since a fully correct set of choices with the wrong count is still scored incorrect.

## Content Outline

This exam guide includes weightings and content domains for the exam. The exam has the following content domains and weightings:

- Domain 1: Solution Design & Architecture (17% of scored content)
- Domain 2: Claude Models, Prompting & Context Engineering (13% of scored content)
- Domain 3: Integration (19% of scored content)
- Domain 4: Evaluation, Testing & Optimisation (16% of scored content)
- Domain 5: Governance, Safety & Risk Management (14% of scored content)
- Domain 6: Stakeholder Communication & Lifecycle Management (14% of scored content)
- Domain 7: Developer Productivity & Operational Enablement (7% of scored content)

Domain 3 (Integration) carries the most weight, reflecting how much of a Professional-tier Architect's judgment is spent on connecting Claude to an enterprise stack safely and efficiently. Domain 7 carries the least weight — it is tested, but as a narrower slice covering team enablement rather than architecture proper.

## Domain 1: Solution Design & Architecture

### Task Statement 1.1: Translate business problems into Claude-based AI solutions

**Knowledge of:**

- The four properties of generative AI that shape every design decision: next-token prediction, knowledge, working memory, and steerability — each pairs a capability with a matching limitation and a mitigation an architect designs around, not a flaw to be engineered away
- Three ownership buckets for any request: what Claude does (language understanding, summarization, planning, drafting, tool-mediated action), what existing systems do (anything the partner has already paid to make reliable — an order-status service, a policy engine, a rules table, a database of record), and what humans do (judgment calls, exception paths, approvals)
- Delegation criteria for justifying each assignment: reversibility (can a wrong call be undone), stakes (what does a wrong call cost), and accountability (who must answer for it)
- The common over-assignment failure: routing a deterministic business rule (e.g., a claim-priority threshold, a refund-approval cutoff) to Claude instead of the rule engine or SQL check that already enforces it correctly every time — a probabilistic system substituted for a rule the business is counting on to be right every time, producing silent misroutes that surface in an audit rather than a system alert

**Skills in:**

- Decomposing a multi-step partner request into per-step ownership using the four-properties lens ("where do the four properties argue for Claude over the system that already does this right?") rather than asking "where can Claude help?"
- Recognizing when the model "has no reliable way to know its information is out of date" disqualifies Claude from owning a lookup that a live system already answers correctly
- Splitting a composite step (e.g., "email the adjuster") into a Claude-drafts / system-sends / human-approves-above-threshold split rather than assigning the whole step to Claude
- Producing a delegation map documenting each assignment, so a rule the business is counting on is tested, watched, and owned by a human — not silently assumed to be handled because clean demo cases worked

### Task Statement 1.2: Design end-to-end architectures (input → processing → output → feedback loops)

**Knowledge of:**

- Entry points, build-time interfaces, and delivery routes as three distinct architecture layers, each chosen for a different stakeholder: entry points are what a user or system directly talks to (Claude.ai, Claude Code, a custom application); build-time interfaces are what an engineer programs against (the direct API, SDKs, MCP, the Agent SDK); delivery routes are where API traffic terminates (Anthropic directly, AWS Bedrock, GCP Vertex AI, Microsoft Foundry)
- The seven composable primitives an architecture is assembled from: Tools (act — call a function or fetch a result), MCP (connect — expose tools across multiple clients), Subagents (isolate/parallelize — scoped sub-tasks in separate context), Hooks (guarantee — deterministic code firing on defined events), Skills (package a procedure — a versioned, reusable instructions-plus-scripts unit), Agent Teams (coordinate peers — multiple agents working as coordinated peers), Dynamic Workflows (compose at runtime — assembling steps at runtime rather than fixing them in advance)
- A feedback loop as the decision layer that sits above the observability stack, answering Signals → Triage → Decide → Act → Review — a signal alone (a spike, a score) is not yet a decision about whether it matters
- Reference architectures (Agent, RAG, document-processing/evaluator-optimizer, routing, coding agent) as documented, provenaced blueprints to adapt, not rigid templates to implement as drawn

**Skills in:**

- Keeping entry point, build-time interface, and delivery route as three separate conversations with three separate stakeholders (the user, the engineering team, and the partner's cloud/compliance posture) rather than collapsing them into one decision
- Building a production signal-governance table before launch that names the review trigger, the architect's action, and any regulated-industry checkpoint for each signal type (quality, latency, cost, residency)
- Recognizing that a dashboard collecting the right signal is not the same as a feedback loop — a governance rule mapping that signal to a trigger and an owner is what prevents a slow drift from running for months before anyone notices
- Combining more than one reference architecture only when the two parts of a problem genuinely break in different ways worth managing separately, and picking a single pattern when the real issue is an undecided scope, not a genuine architectural split

### Task Statement 1.3: Select appropriate architectural patterns (workflow, agentic, augmented LLM)

**Knowledge of:**

- The three patterns on the predictability/autonomy grid: an augmented LLM (high predictability, low autonomy — one bounded model call, optionally with tools, retrieval, or extended thinking, where control flow never branches on what the model decides); a workflow (predictable overall shape, bounded model judgment inside each step); an agent (high autonomy, low predictability — the model's own trajectory is the control flow)
- Four workflow sub-patterns: chaining (step 2 consumes step 1's output, sequential stages with clear handoffs), routing (a classifier, often Claude itself, sends different input kinds down different downstream paths), parallelization (independent sub-tasks run concurrently and are aggregated or voted on), evaluator-optimizer (a generator produces an attempt, an evaluator grades it against a rubric and requests revision, the loop repeats until a quality bar or retry limit is hit)
- Five factors walked in sequence to choose a pattern — predictability, error cost, observability, latency budget, cost — where the first factor that rules out a pattern is the deciding one
- The progression to try before fine-tuning: optimize the prompt, add tool use or retrieval, move to a stronger pattern such as evaluator-optimizer, only then consider fine-tuning — which is not broadly available, locks the design to a fixed model version, and fits only very high-volume, latency-critical, or format-consistency-driven cases

**Skills in:**

- Recognizing when a task "feels open-ended" but its steps are actually enumerable in advance (mining production traces might reveal only four shapes, i.e., a router plus four chains), which argues for a workflow over an agent
- Naming the compliance cost of agent autonomy explicitly: a non-deterministic trajectory has no discrete, auditable step an auditor can point to, whereas a workflow's steps are inspectable and its model version is pinned and re-validated
- Choosing the workflow sub-pattern that matches the task shape: chaining for staged extract-then-classify-then-summarize pipelines, routing for heterogeneous ticket types, parallelization for independent per-file or per-contract review, evaluator-optimizer for verifiable-quality generation such as code against a test suite or schema-constrained extraction
- Applying the delegation lens to the pattern choice itself: does an agent's autonomy match the reversibility and stakes of the actions it can take, or is the team paying for flexibility (tokens, latency, audit gaps) it will never use

### Task Statement 1.4: Design multi-agent systems and orchestration strategies

**Knowledge of:**

- Two roles in a multi-agent system: the orchestrator (owns the goal, decomposes work, decides what to delegate, synthesizes results — never does sub-task work itself) and subagents (own scoped sub-tasks, each running in its own context)
- The fan-out pattern: an orchestrator splits a work item too large for one context (a 400-file audit, a 200-document corpus, a 50-section filing) into independent units, dispatches one subagent per unit (in parallel where units don't depend on each other), then synthesizes the returned results into one deliverable
- The failure-recoverability asymmetry: a subagent failure is usually recoverable (retry the unit, route it elsewhere, or drop it and flag the gap while the rest of the work proceeds); an orchestrator failure — losing the goal or the synthesis state — is usually not recoverable and can strand partial subagent work
- The silent-completeness failure: an orchestrator that counts only the results it received, with no rule that the count must equal the units dispatched, can synthesize a confident, complete-looking summary over work that was never finished — the most dangerous multi-agent failure because the output reads as complete

**Skills in:**

- Designing a coverage check at synthesis — results returned must equal units dispatched, or the run flags the difference before anyone reads the summary
- Giving the orchestrator an explicit conflict-resolution rule (or an escalation path to a human) for when two subagents return conflicting results
- Protecting orchestrator state with checkpointing so a failed run can resume rather than restart, and propagating a shared trace identifier so a run is reconstructable end to end across the orchestrator and every subagent
- Placing a human-in-the-loop checkpoint before any irreversible or high-stakes action a subagent would otherwise take autonomously, and sampling lower-stakes actions instead of gating every one

### Task Statement 1.5: Apply decomposition techniques for complex problem solving

**Knowledge of:**

- The four-step use-case scoping sequence: business requirement to capability list (naming each capability separately rather than accepting a single vague goal like "process insurance claims"); capability list to architecture sketch (deciding, per capability, whether Claude, an existing system, or a human owns it); architecture sketch to boundary conditions (stating explicitly the conditions under which the architecture works and the conditions under which it does not); boundary conditions to scope in the statement of work
- Feasibility as a verdict plus the constraints that make it true, in one of three forms: feasible as scoped, feasible with constraints, or not feasible — skipping any scoping step produces a commitment that will not survive the next conversation with the business owner
- The four AI properties reused as a technical-feasibility lens: next-token prediction (precision on names, dates, specifics), knowledge (topics that are rare, private, or fast-changing), working memory (the fixed token budget of the context window), steerability (whether instructions are specific, concrete, and verifiable)

**Skills in:**

- Naming each capability in a composite request separately (e.g., extracting structured fields, looking up coverage, routing to a queue, drafting a notification) so each is assigned to its correct owner rather than bundled into "what Claude does"
- Documenting an explicit boundary condition (e.g., "works for documents up to 20 pages but fails for longer ones") in the design and the statement of work rather than leaving it implicit
- Gathering volume, latency, and input-size constraints before issuing a feasibility verdict — a verdict issued before constraints are known is a capability check, not a feasibility assessment, and risks a commitment made before the design is actually possible

### Task Statement 1.6: Align solutions to business value pillars (efficiency, transformation, productivity, cost, performance SLAs)

**Knowledge of:**

- The five business-case pillars: efficiency (the same work done faster or cheaper), transformation (work that was not feasible before becoming possible), productivity (more output from the same people), solution cost (the run cost of the system itself), and performance SLAs (the service levels the deployment must hold)
- The ROI mechanism as a comparison of two states measured in a unit the business already tracks: the baseline (how the work is done today) versus the projected state (how the work is done once Claude is in the workflow), minus the recurring run cost taken from the sizing model
- The four-step ROI mapping: name the baseline in a business unit (analyst hours per claim, days to resolution); predict the post-deployment state in the identical unit; subtract the run cost from the sizing model; state the payback period and its sensitivity to volume and gain-per-task assumptions

**Skills in:**

- Grounding the baseline in the business owner's own operational data rather than intuition, since an estimated baseline collapses under a finance team's first question during business-case review
- Modeling the projected state as reduced labor rather than eliminated labor whenever the design specifies a human-in-the-loop review gate — projecting full automation when a review gate is required overstates the value and produces a number operations will reject
- Using the sizing model's token-distribution figure (not an average) as the recurring run cost, since heavy-tailed inputs make an average understate cost and therefore overstate net value
- Mapping each ROI claim explicitly to the pillar it advances, so the value statement captures both a number and the kind of value it represents, in language a budget holder can defend upward

## Domain 2: Claude Models, Prompting & Context Engineering

### Task Statement 2.1: Select appropriate Claude models based on trade-offs

**Knowledge of:**

- The three-tier model family (Opus, Sonnet, Haiku) and the default-to-Sonnet rule: move up to Opus only when an eval set shows Sonnet misses the quality bar; move down to Haiku only when an eval set confirms the quality trade-off is acceptable for the specific task — the decision to move tiers is measured, never reflexive
- Treating a model swap as a release: it needs a curated, stratified test set with known-good outputs covering the real production distribution, a grading function, and a delta/rollback threshold set in advance — before the data comes in, not after
- Extended thinking as a per-request, billed reasoning pass: adaptive thinking with an effort parameter is the recommended control on current model generations (Opus 4.6+, Sonnet 4.6+, Sonnet 5, and the only mode on Claude Fable 5); the older manual thinking-token budget is deprecated on the 4.6 generation and removed on Sonnet 5. Thinking tokens bill as output tokens and add latency; nothing is generated or billed when extended thinking is not engaged
- Why "use the best available model" is an implicit and expensive decision: absent a deliberate per-step model choice, the system defaults to the most expensive tier at every step, including steps — such as a routing classifier — that never needed it, and extended thinking left on for a step that doesn't need reasoning adds cost and latency with no accuracy gain

**Skills in:**

- Running an eval-gated model migration: build a representative, stratified sample; score both models with the same rubric; set the rollback criterion (e.g., no single document type may drop below a floor score) before the data comes in; route only the segments that pass to the cheaper tier rather than an all-or-nothing swap
- Deciding to enable extended thinking only after running evals without it and finding an accuracy gap the prompt alone cannot close, since the case for turning it on must come from a measured gap, not the assumption that "it can't hurt"
- Assigning a model tier per pipeline step (e.g., Haiku for classification, Sonnet for summarization, Opus reserved for the one step an eval shows earns the higher tier) instead of one tier for an entire pipeline

### Task Statement 2.2: Design system prompts, templates, and guardrails

**Knowledge of:**

- The structural difference between a one-off prompt and an enterprise system prompt: a clear statement of role and scope, the constraints the model must hold (what it must never do, what it must always do), and an output contract naming the exact shape the response must take
- A template as a system prompt with parameterized slots plus fixed scaffolding, designed so that filling a slot cannot accidentally remove a constraint — the fixed scaffolding carries the safety and consistency guarantee, so the person filling the template inherits the guardrails without re-authoring them
- Underspecification as the core prompt-design failure: where the prompt is silent, the model improvises differently each time — exactly the non-determinism a reused, at-scale asset cannot tolerate

**Skills in:**

- Diagnosing underspecification by checking, for each requirement the output must meet, whether the prompt actually states it or merely hopes for it
- Naming the scope (what's in and out of bounds), the format (the exact output contract), and the constraints (rules that must never be violated) explicitly, per the Description AI Fluency competency
- Recognizing that an underspecified guardrail is worse than a missing one, because it creates the appearance of a control that the model can quietly route around

### Task Statement 2.3: Apply prompt engineering techniques (zero-shot, few-shot, chain-of-thought)

**Knowledge of:**

- Technique selection by task complexity: zero-shot (instruction only) for well-specified tasks the model already handles reliably and is the default to try first; few-shot (a handful of input/output examples) when the desired format or judgment is easier to show than to describe; chain-of-thought (reason step by step before answering) for multi-step reasoning, arithmetic-like logic, or tasks where the path to the answer matters
- The deliberate progression: start zero-shot, add examples only if the task needs them, add explicit reasoning only if the task's structure demands it — each added technique costs tokens and latency
- Behavioral differences across models and generations: a more capable model may need less scaffolding (fewer examples, less explicit step-by-step instruction) to reach the same quality; a prompt tuned for one model is a starting point for another, not a finished artifact — which is why a model swap is treated as a release and gated with an evaluation
- Bias sources in prompt construction: leading phrasing, unbalanced few-shot example sets (showing only one kind of case), and assumptions baked into the instruction that presume an answer the prompt should instead be eliciting

**Skills in:**

- Matching technique to task complexity rather than habit, and reaching for the lightest technique that meets the requirement
- Treating any model swap as re-triggering technique validation, since the prompt-model pairing — not the prompt alone — is what is actually being shipped
- Auditing a prompt for neutral phrasing and example coverage balanced across the cases the system will actually see in production, rather than examples that skew toward one kind of case

### Task Statement 2.4: Optimise context windows and manage token usage

**Knowledge of:**

- The context window as the model's active attention space with a hard token limit — everything inside is available for reasoning, everything outside doesn't exist to the model, and the window resets between calls unless the application explicitly manages continuity
- The working-memory cliff: things work until they don't, and the transition is abrupt — the practical design rule is to budget for the largest realistic conversation plus retrieved context plus the system prompt plus working scratch plus a growth margin, never the full window
- Four distinct terms often conflated, each producing a different design mistake when confused with another: context window (the model's attention space), retrieval (fetched external knowledge that augments but does not replace the window), persistent application state (owned by the partner's system, not the model — requires a tool call), and summaries/memory layers (application-managed continuity across turns, not a native model capability)
- Tokens as the true unit of cost and limit measurement — every API response reports actual token counts in its usage field, and measured counts, not a fixed characters-per-token estimate, are what the context limit and billing apply to

**Skills in:**

- Budgeting the context window against the largest realistic conversation plus retrieval plus system prompt plus scratch plus a growth margin, not against the ceiling itself, since designing toward the ceiling means hitting it in production
- Distinguishing a context-sizing decision (how much fits) from a context-strategy decision (how content reaches the model across calls) — treating them as one decision is a common design error
- Recognizing token-distribution skew (a long tail of large requests driving a disproportionate share of total cost) rather than assuming average token counts represent the real cost profile

### Task Statement 2.5: Implement prompt reuse strategies (caching, modular prompts, Skills)

**Knowledge of:**

- Progressive versus monolithic as the two poles of a context-strategy spectrum, with retrieval (RAG) and compaction (periodic summarization) as two additional strategies that combine with the poles in practice — most production workloads layer several strategies rather than committing to one
- Prompt caching mechanics: the cache matches on a stable prefix, so fixed, stable content must be ordered before dynamic per-request content or the cache never hits; savings scale with prefix length and reuse frequency; a cache write costs more than a standard input token on first use, and the default cache TTL means low-frequency workloads may not realize consistent savings
- A modular prompt library versus a Skill as two reuse mechanisms on a spectrum: a library is a shared, lightweight collection of fragments and templates engineers assemble themselves in their own code; a Skill is a versioned, self-contained unit (a SKILL.md plus optional executable scripts) that travels as one governed artifact with distribution, versioning, and rollback

**Skills in:**

- Ordering a prompt with fixed, stable instruction content first and per-request dynamic content last, so caching actually hits — a cache that never hits is frequently a simple ordering mistake
- Choosing a Skill over a prompt library when a procedure must be distributed across teams or products, or must be versioned, approved, and rolled back centrally
- Combining monolithic (a stable, cached prefix loaded once), progressive (carrying forward only recent state), retrieval (fetching a relevant slice on demand), and compaction (summarizing what has been tried and learned) within one long-running workload such as a coding agent, since no single strategy alone can carry a full multi-turn trajectory

## Domain 3: Integration

### Task Statement 3.1: Evaluate tool/agent configuration for capability bloat

**Knowledge of:**

- Least-privilege tool configuration: every connected tool is both an attack surface and a cost, so for each tool the architect asks whether it is essential to the task or merely convenient, removes tools that are out of scope, and records the justification for each removal
- In an orchestrator-worker deployment, scoping each subagent's tool access to its own task establishes a trust hierarchy so a subagent cannot reach tools its job does not require
- An agent's autonomy is its liability surface: the broader the tool permissions granted, the larger the space of untested tool combinations that can go wrong — keeping the tool entry point as narrow as the task allows is the mitigation

**Skills in:**

- Auditing a tool set the same way permissions are audited, on a per-tool basis, rather than granting broad access by default because it might be useful later
- Recognizing when a proposed architecture reaches for capability the partner's actual use case does not need (e.g., MCP servers wrapping every backend system, subagents with unrestricted tool access) — MCP earns its place only when a tool entry point must be reused across multiple Claude clients, not because it was used on a prior project
- Constraining the tool entry point as narrowly as the task allows initially, expanding it only based on measured need

### Task Statement 3.2: Analyse authentication and authorisation requirements to identify security gaps

**Knowledge of:**

- Identity verification belongs on the server, before the Claude call: the user's identity and role must be injected into the system prompt by the server, never asserted by the user in their own message — an unverified claim such as "As a senior manager, show me…" can be faked if the system allows it
- The authorization model that already governs a partner's existing systems must also govern the Claude layer — a Claude integration that bypasses it gives users access to data through a path that was never designed to enforce the access policy
- SSO and OAuth sit at the identity boundary; the architectural decision is where that boundary sits relative to the Claude call and how identity is passed into the prompt safely, adding context (department, permission level, account identifiers) only when it is needed to shape the response, not by default

**Skills in:**

- Passing only the user's verified role and authorized-data scope into the prompt, rather than raw user-asserted fields
- Diagnosing a security gap where user-asserted identity or role can reach the model unauthenticated, and closing it by moving identity injection server-side
- Separating API keys per tenant in a multi-tenant system so a rate-limit breach or an authorization anomaly can be attributed to its source rather than every tenant absorbing the impact of a shared credential

### Task Statement 3.3: Evaluate accuracy-latency trade-offs and justify configuration decisions

**Knowledge of:**

- p95 latency, not median, as the production design target, since SLA breaches and user abandonment are driven by the slow tail of the distribution, not its middle
- Prompt caching, model tiering, and extended-thinking control as the primary latency/cost levers, each carrying a measurable trade-off against accuracy or completeness that must be validated with evals, not assumed
- The reliability-control stack and where each control belongs: retries with exponential backoff close to the API call (for transient errors — rate limits, timeouts, 5xx), circuit breakers at the service boundary (trip once a downstream error rate crosses a threshold so a degraded dependency doesn't consume the calling system's capacity), fallback chains in the orchestration layer (route to an alternative model, tier, or cached response rather than raising an error to the user)

**Skills in:**

- Justifying a configuration choice (turning on caching, capping max_tokens, choosing a model tier) against both a cost ceiling and a p95 latency target simultaneously, using a cost/latency model built before code is written
- Identifying which lever did the most work in a given configuration (e.g., caching a long, stable system prompt cuts the dominant input-cost driver) rather than defaulting to a more capable model as "always safest"
- Naming the failure mode specific to an architecture type — agent: unbounded tool use and growing context; RAG: retrieval quality drift; document-processing pipeline: no exception path for low-confidence extractions; orchestrator-workers: blurred failure boundaries between roles — and stating its mitigation

### Task Statement 3.4: Analyse observability challenges and select monitoring strategies at scale

**Knowledge of:**

- Four questions production observability must answer, each needing a different instrumentation layer: what is the system doing (request-level tracing), how well is it performing (metric aggregation), when did it change (anomaly detection), and why did it change (change attribution)
- Why aggregate-only metrics can look healthy while a small fraction of requests consumes most of the budget or produces wrong outputs — per-request decomposition is what catches the failures aggregate dashboards mask
- A failure taxonomy with distinct root causes and fixes: prompt failure (an ambiguous instruction the model filled a gap in — fix the prompt), hallucination (confident, fluent, ungrounded content — fix by grounding via retrieval, tool use, or verification; a stronger instruction will not resolve it), model mismatch (the wrong tier, or an unvalidated swap — fix via eval-gated model selection), orchestrator-workers failure (requires a trace spanning both the orchestrator and its subagents)

**Skills in:**

- Building request-level traces (model, model version, input/output token counts, latency, stop reason, tool calls) as the raw material every dashboard and alert derives from
- Setting anomaly thresholds calibrated to the deployment (e.g., a cost spike beyond a defined percentage of a trailing average) and using periodic distribution comparison for model or data drift, which threshold alerts alone will not catch
- Building a translation layer that maps technical metrics (latency, task success rate, error rate) to the business metrics a stakeholder actually tracks (handle time, first-contact resolution, satisfaction), designed at build time rather than reconstructed after the first business review raises the question

### Task Statement 3.5: Design a RAG pipeline with appropriate chunking and indexing strategies

**Knowledge of:**

- Three chunking approaches matched to source structure: fixed-size (uniform spans with overlap, for homogeneous unstructured text with weak natural boundaries), semantic (split on meaning boundaries, for prose that needs a self-contained chunk to answer well), hierarchical (preserve section/subsection structure, for contracts, manuals, and policies where structure carries meaning)
- Three indexing strategies matched to query pattern: dense/embeddings (semantic similarity — paraphrase, intent, concept matching), sparse/keyword such as BM25 (exact terms, identifiers, part numbers, statute citations), hybrid (both, merged — the common production case, recovering the exact-match results dense-only retrieval misses)
- Reciprocal rank fusion as the standard, low-tuning way to merge two ranked lists in hybrid retrieval, scoring each result by its rank position in each list so items ranking well in both are favored
- The retrieval design trade-off triangle: retrieval quality, latency, and maintenance cost — smaller chunks and hybrid indexing raise quality and latency together; larger chunks and dense-only indexing lower latency and maintenance but miss exact-match queries

**Skills in:**

- Choosing a chunking approach from the structure of the source material, not from a default chunk size
- Choosing dense, sparse, or hybrid indexing from the query pattern the system will actually see, defaulting to hybrid for mixed production traffic
- Sizing the pipeline (chunk size, indexing strategy) to the corpus and query patterns actually observed, not to the most thorough option imaginable, and stating the resulting trade-off explicitly and defensibly

### Task Statement 3.6: Apply retrieval strategies matched to data shape and query pattern

**Knowledge of:**

- The retrieval principle: retrieval is for stable knowledge — things true yesterday and still true tomorrow (documentation, policy text, product manuals); tool use is for live state — things whose current value is owned by a system and changes independently of any index (order status, inventory, price)
- The most common reference-architecture mistake: using retrieval where a tool call belongs, recognizable by stale chunks, results that shift with each index refresh, and answers that contradict what's in the database — a better embedding model or a shorter refresh interval does not fix this; only calling the system that owns the live state does
- Why this failure is especially dangerous: the system shows no error signal and normal latency, and returns a fluent, confident, wrong answer — detection cost is high because nothing looks broken from the outside

**Skills in:**

- Diagnosing "stale but confident" symptoms as a data-architecture problem (retrieval applied to live state) rather than a retrieval-quality problem to be fixed by re-tuning the index
- Replacing a retrieval lookup with a direct tool call to the system of record whenever an answer's correctness depends on a value that can change independently of the index's last refresh
- Separating live-state queries from static-knowledge queries explicitly in any architecture that combines RAG with tool use, rather than routing every query through one retrieval layer

### Task Statement 3.7: Evaluate connection protocols and select the appropriate integration mechanism (MCP, API/CLI, agent-to-agent)

**Knowledge of:**

- MCP as a protocol for exposing a set of tools so multiple Claude clients can reach the same entry point; it earns its place when a tool must be reused across multiple clients, not merely because a prior project used it
- API tool use and MCP as different layers, not alternatives: an MCP server exposes tools that any MCP-aware client calls using ordinary API tool use under the hood
- The Claude Agent SDK as the managed agent-loop runtime — the same one that powers Claude Code — for embedding multi-turn, tool-using agent behavior inside a partner's own product; distinct from the plain Anthropic SDK, which is a convenience wrapper over the API with no agent loop
- CSP delivery routes (the direct API, AWS Bedrock, GCP Vertex AI, Microsoft Foundry) as a decision governed by the partner's existing cloud contract, identity system, and compliance posture, not by any difference in model behavior — though CSP-mediated routes typically lag the first-party API on newly shipped features

**Skills in:**

- Choosing MCP only when the reusability argument actually applies (multiple clients genuinely need the same tool surface), and using direct API tool use when the tools live inside one product only
- Selecting the Agent SDK when Claude must act across multiple turns inside the partner's own product, versus the plain API or SDK for a single request/response
- Matching the delivery route to the partner's existing commitment (an AWS shop to Bedrock, a GCP shop to Vertex, an Azure shop to Foundry; no strong cloud preference or a need for day-one features to the direct API)
- Recognizing an entry-point mismatch — such as Claude Code deployed in front of a non-engineering audience running a banking or retail workflow — as a governance and usability failure, not a cosmetic one, and replacing it with a custom application calling the API directly, authenticated via the partner's own SSO

### Task Statement 3.8: Evaluate progressive discovery vs. monolithic context strategy

**Knowledge of:**

- Monolithic context (load everything into one prompt: the full document, history, and corpus) versus progressive context (stage what's needed just-in-time) as the two poles an integration must choose between, with the monolithic pole hitting the working-memory cliff silently as context accumulates across turns
- MCP resources as a mechanism for exposing content catalogs — issue summaries, documentation hierarchies, database schemas — so an agent can see what is available without needing exploratory tool calls first, a progressive-discovery pattern applied at the integration layer
- Compaction (periodically summarizing accumulated context) as a strategy that complements monolithic, progressive, and retrieval approaches rather than replacing any of them

**Skills in:**

- Recognizing when a monolithic integration design is the right, simple choice for a bounded, predictable-size task, and when it will silently exceed the working-memory budget as the workload scales
- Layering monolithic (a stable, cached prefix), progressive (recent state), retrieval (on-demand fetch), and compaction (summarized history) deliberately for a long-running integration such as an agent exploring a codebase or a corpus over many turns
- Justifying a progressive-discovery integration design (e.g., exposing MCP resources instead of requiring exhaustive exploratory tool calls) by weighing the cost of monolithic loading against production volume, not just prototype convenience

## Domain 4: Evaluation, Testing & Optimisation

### Task Statement 4.1: Define evaluation metrics (accuracy, latency, cost, safety, security)

**Knowledge of:**

- Evals as structured tests that check whether a system returns expected, accurate output — written before production code, not as a QA afterthought, so success is measurable, design assumptions surface early, and every later change has a gate to pass through
- Three grading methods on a cost/reliability ladder: code-based (deterministic checks — schema validation, regex, exact match, length; milliseconds, near-zero cost, for unambiguous behaviors only), model-based/LLM-as-judge (a judge model scored against a rubric, for behaviors requiring interpretation; costs roughly a model call), human review (highest-stakes or novel behaviors neither code nor a calibrated judge can be trusted on yet; slowest and most expensive, and not viable at scale without sampling)
- Judge calibration: an LLM judge must be run against human-labeled outputs and confirmed to agree with human judgment closely enough to trust — an uncalibrated judge produces confident scores that may not be high quality, which is worse than no automated grade because it looks trustworthy

**Skills in:**

- Reaching for the cheapest reliable grading method first — code-based wherever the behavior allows it, then LLM-as-judge with detailed rubrics, constrained verdicts, calibration against human-labeled examples, and grading with a different model than the one being evaluated to avoid self-preference, then human grading as the last resort
- Turning a vague business requirement ("summarize claims accurately") into a specific behavior, a numeric threshold grounded in the business requirement (not the first prototype's score), named failure-mode categories, and adversarial or edge-case inputs in the golden dataset
- Defining separate metrics per architecture concern: accuracy and hallucination rate for extraction, p95 latency for responsiveness, cost per interaction for the budget, safety criteria (e.g., no auto-deny) for high-stakes actions, and no cross-record data leakage for multi-tenant or multi-claimant systems

### Task Statement 4.2: Design evaluation datasets and test frameworks using mixed methodologies

**Knowledge of:**

- The eval workflow stages, each producing an artifact that feeds the next: define the task (behavior, prompt, pass criteria) → build the golden dataset (representative inputs including edge cases and counterexamples) → run automated checks → score with a judge → interpret and act
- Multi-turn evals as a distinct category from single-turn evals, requiring their own golden dataset of full conversation transcripts, because a single-turn eval set cannot show whether the system keeps prior context straight, avoids inventing details, or holds quality steady as a conversation runs longer
- The danger of an eval suite that predates a prompt or system change: it keeps "passing" because it is still measuring the old behavior, producing false confidence at exactly the moment a real regression is most likely

**Skills in:**

- Building a golden dataset from a representative sample of the actual production input distribution, not the convenient inputs used during development
- Re-running or rebuilding the eval set whenever the system's behavior changes — a model swap, a prompt revision, a retrieval or context-strategy update — so the gate measures the shipped system, not a prior one
- Including adversarial and edge-case inputs (missing fields, unusual formatting, non-standard layouts) deliberately, since a golden dataset built only from clean inputs will not predict production performance

### Task Statement 4.3: Conduct A/B testing and iterative improvements

**Knowledge of:**

- The five components an A/B test needs: a specific, falsifiable hypothesis naming the treatment, the metric, and the threshold; random, consistent treatment/control assignment; a single primary metric chosen before the experiment runs; a sample size calculated from the minimum detectable effect and baseline variance; and reading results without overclaiming — statistical significance is not the same as an effect large enough to justify the operational cost of shipping
- Interaction effects as an LLM-specific failure mode: a prompt change that improves typical inputs can silently degrade rare edge-case inputs that appear infrequently in the test window but frequently in a future seasonal spike, so test-period input-distribution alignment matters more here than in most software experiments
- Shadow testing as an alternative to a live A/B test: run the new version in parallel on a copy of live traffic, serve every user only the current version's response, and score the new version's logged outputs offline — used when a single bad output carries too much risk, traffic is too low to reach a meaningful live split, or a regulated setting forbids exposing users to an unvalidated change

**Skills in:**

- Calculating and enforcing a sample size adequate for the expected effect size, rather than declaring a winner from a comparison of a few dozen sessions per group that cannot distinguish signal from noise
- Pre-registering the primary metric and any constraints on secondary metrics before running the test, to avoid choosing the metric after seeing which one moved favorably
- Choosing between a live A/B test (bounded exposure is acceptable and traffic is high enough) and shadow testing (a bad output is too risky, or regulated constraints preclude live exposure), and checking whether any secondary metric degraded before declaring a winner

### Task Statement 4.4: Diagnose system issues (prompt failure, hallucinations, model mismatch)

**Knowledge of:**

- A failure taxonomy with distinct root causes and fixes: prompt failure (an ambiguous or underspecified instruction the model filled a gap in — fix in the prompt), hallucination (fluent, confident, ungrounded content — fix via grounding: retrieval, tool use, or verification, not a stronger instruction), model mismatch (the wrong tier, or a swap that was never re-validated — fix via eval-gated model selection)
- Change attribution as distinguishing model drift (the model's behavior on stable inputs changed), data drift (the input distribution changed), and model-version-update effects (a new model version behaves differently on existing inputs) — mixing these up produces the wrong fix
- Discernment, one of the four AI Fluency competencies, as the discipline of judging whether an output is acceptable, needs revision, or needs override, and feeding that judgment back into evals and monitoring rather than watching metrics move without checking underlying output quality

**Skills in:**

- Tracing a reported symptom (a latency spike, degraded output, a failing tool) back to its architecture cause using a symptom-to-cause-to-first-action path, rather than treating the symptom itself as the diagnosis
- Distinguishing "the model became less accurate" from "the corpus grew stale" from "the model version silently rolled forward" using request-level traces that capture model version alongside output quality over time
- Building a runbook of known symptom-to-cause-to-action paths and a named escalation path so recurring issues can be resolved without escalating every time, and so a slow decline (e.g., quality drift with no code change) is caught in the runbook rather than waiting for a scheduled review

### Task Statement 4.5: Optimise token usage, latency, and cost-performance trade-offs

**Knowledge of:**

- Cost and latency modeling built from three inputs before any code is written: call volume (sourced from the business owner, not a sample dataset), token budget per request (input plus output, modeled as a distribution, not an average), and model tier
- Why average-based cost models systematically underestimate: token distributions are often skewed, with a long tail of large requests consuming a disproportionate share of total cost — often understating true cost by a factor of two or three
- The Message Batches API's cost/latency trade-off: a substantial discount (roughly half of standard pricing) with an asynchronous processing window of up to 24 hours and no guaranteed latency SLA — appropriate for latency-tolerant workloads (overnight reports, weekly audits), inappropriate for blocking workflows (pre-merge checks, real-time flows); custom_id fields correlate batch request/response pairs, and only failed items need resubmission

**Skills in:**

- Sizing a use case's monthly cost using volume × token rate at each tier, checking the projection against a hard budget ceiling before committing to an architecture
- Running sensitivity analysis (what happens if volume doubles, or the token distribution shifts toward the tail) to know how fragile the cost model is before the business owner is asked to commit to it
- Choosing prompt caching, model tiering, or the Batch API as the specific lever that addresses a given workload's actual cost or latency bottleneck, rather than defaulting to a larger context window or a more capable model as a blanket fix

### Task Statement 4.6: Monitor system performance using logging and observability tools

**Knowledge of:**

- The reliability-control triad and where each belongs: retries with exponential backoff close to the API call (for transient errors — rate limits, timeouts, 5xx server errors), circuit breakers at the service boundary (trip once a downstream error rate crosses a threshold, so a degraded dependency doesn't consume the calling system's capacity), fallback chains in the orchestration layer (route to an alternative model, tier, or cached response rather than raising an error to the user)
- Model version pinning as an operational discipline applying equally across every architecture type: pin versions in configuration, monitor the model-deprecation page, and maintain a version-update runbook so a model roll-forward is a deliberate, re-validated event, not a silent one
- The four dimensions a proof of concept never reveals: cost (negligible at demo volume), latency (median under one concurrent request looks nothing like p95 under load), reliability (no retry, fallback, or circuit breaker until real users are actually waiting), and failure modes (specific to the architecture type, visible only on inputs the developer didn't anticipate)

**Skills in:**

- Building retries, fallback chains, and circuit breakers into the initial design rather than retrofitting them after the first production incident, since retrofitting reliability into a system not designed for it is materially harder than designing it in from the start
- Testing fallback behavior as part of the eval suite rather than assuming it works because it was configured
- Treating any proof-of-concept cost, latency, or reliability figure as a sample to be scaled to production volume with explicit error bounds — never presented to a stakeholder as a production estimate on its own

## Domain 5: Governance, Safety & Risk Management

### Task Statement 5.1: Implement guardrails and safety controls

**Knowledge of:**

- The boundary between training-time alignment (broad, general safety behavior built into the model — refusing dangerous requests, defaulting toward safer responses; owned by Anthropic; does not know a partner's domain policy, data-handling rules, or authorization model) and inference-time control (the runtime guardrails an operator configures — system instructions, input/output screening, tool permissions, human review; owned by the deployment team)
- Three control points on a guarded request path, each answering a different question: input screening (should this request reach the model at all), output screening (is this response safe to return to the user), tool-call authorization (may this caller perform this action in this context) — a single filter at one point does not cover the other two, and a side-effecting tool call can execute before an end-of-path output filter ever runs
- Model-based versus deterministic checks by decision point: model-based classifiers suit ambiguous intent (jailbreak or injection patterns too varied to enumerate) but can be evaded; deterministic rules (blocklists, regex, allowlists) suit crisp, well-defined patterns and are fast, predictable, and auditable — tool-call authorization should be deterministic almost always, since it must be provable and replayable
- Fail-open versus fail-closed as the deliberate choice for what a guardrail does when it errors: failing open silently passes traffic through unscreened and gives the appearance of protection with none of the function; failing closed blocks until the control is healthy again — the most dangerous failure is assuming Claude enforces a domain rule that lives in no layer at all
- Indirect prompt injection arriving via retrieved content or tool outputs as a second injection vector distinct from direct user input, requiring a separate control: screening retrieved content and tool outputs before they enter the model's context, using the same model-based classifier applied to user input

**Skills in:**

- Placing all three controls — input screening, output screening, tool-call authorization — rather than treating one end-of-path output filter as a complete guarded system
- Choosing fail-closed for safety-relevant controls the team itself builds and operates (this does not apply to Anthropic's own API-level model safety controls, which are not operator-configurable)
- Reading the Messages API's stop_reason: "refusal" and its stop_details object (a policy category plus a readable explanation, where supported) to route different refusal classes appropriately, and resetting conversation context after a refusal rather than resending the same refused turn
- Auditing Skills for supply-chain risk before trusting them — reviewing for anomalous calls (network requests, shell execution, file-system access, credential reads) and out-of-scope operations against the skill's stated purpose — then running approved skills with least privilege in a sandbox as an independent, second control, and preferring skills from a vetted internal registry or verified publishers

### Task Statement 5.2: Identify risks, limitations, and failure modes of LLM systems

**Knowledge of:**

- Recurring LLM-system risk categories: direct prompt injection (user input overriding the system's instructions), indirect prompt injection (malicious instructions arriving via retrieved content or tool outputs), token-budget exhaustion (oversized or adversarially padded input consuming the context or output budget), tool and action abuse (a side-effecting tool called outside policy), data exposure (sensitive fields entering the context window or the logs where they should not)
- A documented risk assessment as a required security deliverable: for each identified risk, record the category, the affected component, a likelihood-and-impact judgment, and the mitigation control with a named owner and an evidence artifact
- The four AI properties (next-token prediction, knowledge, working memory, steerability) as recurring sources of failure mode, each paired with a capability, a limitation, and a mitigation the architect designs around

**Skills in:**

- Walking the request and data path together (user input, retrieved content, tool outputs, model output, logs) and asking, at each point, what an adversary could do and which control stands in the way
- Producing a written risk-assessment artifact a security reviewer can sign off on, rather than an informal verbal assurance
- Recognizing that a demo running cleanly several times is evidence of nothing about determinism — non-determinism, working-memory limits, and confident-but-wrong output are present whether or not the architecture acknowledges them, and drift can go unnoticed until an audit or an angry user finds it

### Task Statement 5.3: Apply human-in-the-loop validation strategies

**Knowledge of:**

- Human review as a budget problem: reversibility (how easily a wrong decision can be undone) and the cost of a wrong decision jointly set the stakes; confidence (a calibrated self-reported score) determines how much of that stakes-weighted volume can safely pass unreviewed
- The routing rule: send a decision to a human when it is low-confidence and either irreversible or high-cost; let confident, reversible, low-cost decisions through automatically — routing by volume alone either floods the review queue or leaves a genuinely high-stakes action ungated
- Three placement options with different safety/speed trade-offs: pre-action approval (nothing irreversible happens unreviewed, but adds latency and does not scale to high volume), post-action audit (throughput stays high, but a wrong action has already taken effect before it's caught), sampled review (monitors quality without slowing the process, but a bad decision can slip through unsampled)
- Consent fatigue: requiring sign-off on every action erodes review quality without a meaningful safety gain, since reviewers start clicking through to keep up; Anthropic's agent-autonomy research favors moving review to higher-value checkpoints (e.g., plan-level review, as in Claude Code) over per-step approval

**Skills in:**

- Building a reviewer interface that surfaces the inputs that drove the decision, the model's output, and the specific reason it was flagged — a reviewer given only an output and an approve button cannot meaningfully judge anything
- Designing checkpoint gates in agent workflows specifically before irreversible or high-stakes actions, and sampling lower-stakes actions instead of gating every one
- Diagnosing a review-routing design that floods the queue, gives reviewers no context, or both, as independent, individually sufficient causes of review collapsing into rubber-stamp approval, and fixing the routing rule and the reviewer's context separately

### Task Statement 5.4: Ensure compliance with regulations (e.g., GDPR, HIPAA, FedRAMP)

**Knowledge of:**

- Frameworks such as GDPR, HIPAA, and FedRAMP state outcomes, not implementations — each surviving compliance obligation becomes three things the architect owns: a specific technical control, a named accountable owner, and an evidence artifact a reviewer can inspect
- HIPAA specifically requires a signed Business Associate Agreement (BAA) before a vendor may process protected health information on a covered entity's behalf; BAA coverage is configuration-specific — the same product surface may be BAA-covered on one delivery route and not on another
- The distinction between data excluded from model training by default and data still retained or monitored for logging, abuse prevention, legal compliance, or configured audit purposes — these are two separate claims that must not be collapsed into one
- Compliance and regulated-industry constraints eliminate entry points and delivery routes before any cost or ergonomics trade-off is considered — this pre-filter runs before model, pattern, or entry-point preference enters the design conversation

**Skills in:**

- Building a control register that maps each obligation to a control, a named owner, and a living evidence artifact, revalidated on a regular cadence as configurations drift
- Recognizing that passing the entry-point or delivery-route compliance pre-filter is a prerequisite, not proof — a reviewer accepts a signed agreement, a configuration screen, an authorization record, or a returned log query, not an assertion in a design document
- Verifying BAA coverage, FedRAMP authorization level, or data-residency pinning at the specific configuration actually in use, rather than assuming it from a product name or general product posture

### Task Statement 5.5: Address ethical AI considerations (bias, fairness, transparency)

**Knowledge of:**

- Four fairness injection points that are architectural properties, not model attributes: the retrieval corpus (over- or under-representing groups), prompt framing (encoding an assumption that pushes outcomes in one direction), few-shot examples (carrying the same skew as the corpus), downstream routing (directing different groups down different paths after the model's output is produced)
- Decision logging as what makes an outcome explainable to three distinct audiences: an affected user (why a decision affecting them was made, in terms they can act on), a regulator (evidence that comparable cases are treated consistently and any specific decision can be reconstructed on demand), and the build team (the full trace — prompt, retrieved context, model output, and routing — to diagnose a flagged decision)
- Discernment, an AI Fluency competency, applied to fairness as recognizing a skewed or unjustified outcome rather than only confirming that an output was produced

**Skills in:**

- Instrumenting all four fairness injection points with decision-level logging rather than treating fairness as a property the model vendor already tested and cleared
- Applying minimization, retention limits, and access controls to decision logs, since the log itself is in scope for the compliance register whenever it contains sensitive personal data
- Answering the fairness-and-transparency checklist for a given system: which entry points could skew this outcome and are they instrumented; can an adverse decision be explained in terms the affected person can act on; can a regulator's comparability question be answered by query; can the full trace be pulled for any flagged decision — a "no" anywhere is a design gap

## Domain 6: Stakeholder Communication & Lifecycle Management

### Task Statement 6.1: Conduct structured discovery and requirement gathering

**Knowledge of:**

- Discovery as a three-step filter, not a conversation: listen to the business goal in plain language, translate it into requirements, assumptions, and unresolved constraints, and write each item down before the conversation moves on
- Translation as the core discovery skill: a stakeholder preference ("seamless," "fast," "simple," "intuitive") signals that more discovery is needed, not a requirement to record as-is — the follow-up question ("what would make it feel not seamless?") is what surfaces the real, testable, bounded constraint
- Four question categories that force a vague statement into a design-ready requirement: what the system must do, what it must not do, what it must cost, and what it must prove (evidence obligations, which are especially critical in regulated workflows)
- The translation table as discovery's output artifact: one row per item, capturing the stakeholder statement as said, the implied constraint, the required architectural decision, and any assumption being documented pending confirmation

**Skills in:**

- Resisting the move to sketch a solution before the four question categories are exhausted — a plausible, confident-sounding sketch is exactly what makes a stakeholder stop asking (and answering) further questions
- Converting an experience word into a testable constraint (a latency budget, an integration requirement, a handoff rule, a safe-failure path) through targeted follow-up questions
- Writing each discovery finding down as a translation-table row immediately, rather than trusting memory to carry it forward into the design phase

### Task Statement 6.2: Communicate architectural decisions and trade-offs

**Knowledge of:**

- The three-element (four in regulated settings) trade-off frame: what we gain, what we give up, what a reversal costs once the system is built around the choice, and — in regulated environments — what the choice does to compliance posture
- Reversal cost as the element most presentations skip and the one most likely to change the outcome of the meeting, turning "what's the better technical answer?" into "what's the better business choice?"
- Description, an AI Fluency competency, applied to stakeholder communication: lead with the business outcome rather than the architecture, frame limitations honestly, and anticipate that the stakeholder will need to justify the choice to their own leadership afterward

**Skills in:**

- Presenting a decision as a package (options considered, criteria weighed, a recommendation, and remaining risks) rather than a verdict, so the stakeholder is making an informed choice they can defend later
- Naming the reversal cost explicitly, especially when a choice "feels obviously simpler," since that is precisely when it goes unstated
- Translating a technical trade-off (context window size versus retrieval, logging depth versus latency, single- versus multi-platform delivery) into stakeholder-legible gain/give-up/reversal-cost language using a tradeoff translation map

### Task Statement 6.3: Manage stakeholder feedback loops and expectation alignment (including SLAs)

**Knowledge of:**

- The feedback loop as a decision layer above observability, answering Signals → Triage → Decide → Act → Review — a signal alone (a spike, a score) is not yet a decision about whether it matters
- An SLA naming three things: what is measured, what counts as a breach, and what happens when a breach occurs — with thresholds tracing to a tangible source (latency to a user-experience expectation, availability to business criticality, quality to eval acceptance criteria) rather than an arbitrary number
- Regulated deployments requiring review checkpoints that fire on a schedule regardless of whether a metric crossed a threshold (a periodic output audit, a scheduled data-residency confirmation) — these are design-time obligations, not tasks to bolt on after launch
- Cost as the expectation most likely to break after launch, since production volume routinely runs one to two orders of magnitude above a pilot's volume

**Skills in:**

- Building a governance table before launch that maps each signal type to its review trigger, the architect's action, and any regulated-industry checkpoint
- Distinguishing a dashboard (collects and displays signals) from a feedback loop (maps each signal to a trigger, an owner, and a required action) — a monitored-but-ungoverned signal can drift for weeks or months before anyone connects it to a cause
- Pre-empting a cost SLA break by giving the stakeholder a production-volume consumption forecast and a named spend-control posture (caching, tiering, budget alerts) before the first invoice arrives, not after

### Task Statement 6.4: Document architectures and provide implementation guidance

**Knowledge of:**

- The documentation-completeness test: can a competent architect who was not in the design sessions make a safe change to the system after reading the document alone
- Three distinct readers a single document must serve: the handoff recipient (needs the rejected alternatives and the tradeoff each resolved, or they will reverse the right decision for the wrong reason), the compliance reviewer (needs each obligation's control, owner, and evidence artifact — assertions without evidence are not accepted), the returning architect (needs dated decisions, assumptions explicitly labeled as assumptions, and open items with owners and resolution criteria)
- The control register, carried forward from the governance work, as the living document that governs the deployment's production life rather than a one-time design artifact

**Skills in:**

- Recording the decision, the rejected alternatives, and the tradeoff each resolved at design time, since that reasoning exists only in the architect's head otherwise and leaves with them when the engagement ends
- Labeling assumptions explicitly as assumptions rather than embedding them as facts, so a successor can tell what still needs confirming
- Auditing an existing document against the completeness checklist (decision, rejected alternatives, tradeoff named, owner, evidence artifact, audit-ready status) before a handoff, not after a successor breaks a load-bearing decision

### Task Statement 6.5: Support lifecycle phases (discovery, design, handoff, monitoring, iteration)

**Knowledge of:**

- The deployment lifecycle phases in order: discovery → design → handoff → monitoring → iteration, with discovery and tradeoff-framing covering discovery-and-design, the feedback loop covering monitoring-and-iteration, documentation covering handoff, and entry-point selection with the outcome document closing the loop
- The entry-point-responsibility map required for any multi-entry-point deployment: which entry point owns which task and why, documented before integration begins, to prevent an entry point chosen for one task from silently taking on another because the routing was never documented
- The customer outcome document's six required fields: the use case with its scope boundary, the metric before deployment, the metric after deployment (measured using the same definition), the control that makes the comparison auditable, the measurement owner, and the reuse potential — technical metrics (volume, latency, error rate) alone do not make this document usable for an expansion decision

**Skills in:**

- Identifying which lifecycle phase a given decision belongs to, since that determines what "ready to move to the next phase" means for that decision
- Capturing the before-metric and naming the auditable control at design time, not retroactively when a sponsor asks a CFO-facing question the technical dashboard cannot answer
- Verifying region and residency configuration explicitly on each entry point in a cross-platform deployment, rather than defaulting to a global endpoint that quietly breaks a residency requirement

## Domain 7: Developer Productivity & Operational Enablement

### Task Statement 7.1: Configure Claude tools and environments for teams (e.g., Claude Code)

**Knowledge of:**

- A team environment as shared configuration: a project-level baseline (a shared CLAUDE.md, an agreed set of tools and MCP servers, a permission posture) that everyone starts from, reviewable and versionable centrally rather than drifting across individual setups
- The champion-per-department rollout pattern: a champion is granted access first, converts a real workflow, then runs a session for a first batch of peers — avoiding both a confusing mass-enablement and the lumpy-adoption failure where only early adopters benefit
- Four Skills-distribution mechanisms chosen by reach and governance need: owner-provisioned Skills (Organization settings, org-wide, simplest, no built-in rollback); plugins (bundle Skills, assign to a group, with install preferences, group targeting, version-controlled updates, and rollback — the only mechanism built for centralized rollback); Claude Code project Skills (filesystem artifacts in the project's `.claude/skills/`, versioned with the repository, scoped to that project); API Skills (called programmatically by the partner's own products)
- Spend posture as a deliberate team-setup decision: model defaults, model allowlists and restrictions, effort guidance, and spend/rate/per-user caps — leaving model choice unmanaged quietly routes work to a more capable, more expensive tier than the task requires, multiplied across every team member and every request

**Skills in:**

- Choosing the distribution mechanism a shared asset needs by its governance requirement — a procedure needing centralized versioning and rollback belongs in a plugin, not a flat org-wide push with no way back
- Rolling out a new team capability through a champion-and-batch sequence rather than a single all-hands switch-on
- Setting model defaults, allowlists, and spend caps at team setup rather than inheriting whatever default the platform ships with

### Task Statement 7.2: Improve developer workflows using AI-assisted tooling

**Knowledge of:**

- AI tooling paying off only when integrated into the existing workflow (the editor, the review process, the test loop) rather than living in a separate chat window visited occasionally — this integration is also how a team's conventions and review standards get encoded as Skills and project configuration that travel with the tooling
- Two recurring adoption failure modes: lumpy adoption (a few developers use it heavily, the rest barely touch it, and the team never realizes or standardizes the gain) and stalling at basic chat (never advancing past question-answering to tool use, repository-aware assistance, or packaged skills)
- Diligence, an AI Fluency competency, as holding AI-generated code to the same correctness/security/maintainability bar as any other code, and specifically watching for engineers accepting output they no longer fully understand because it looks right and passes a shallow check
- The verification checklist as the concrete deliverable of diligence: an explicit, team-produced set of checks spanning correctness, security, maintainability, and human understanding that AI-generated output must pass before production

**Skills in:**

- Automating every checklist item that can be automated (a regression suite, an eval set) so correctness becomes a repeatable gate rather than a reviewer's fresh judgment call each time
- Holding a merge to the same bar as hand-written code even when it shipped faster and looks plausible — specifically requiring that the person merging can explain what the change does and why
- Diagnosing which of the two adoption failure modes (lumpy adoption or stalling at basic chat) is occurring and applying the matching fix (a champion rollout, or enabling higher-value workflows past first-step access)

### Task Statement 7.3: Support debugging and operational issue resolution

**Knowledge of:**

- The Architect's support role as translation, not firefighting: connecting an operational symptom (a latency spike, degraded output, a failing tool) to its architecture cause, and teaching the team that symptom-to-cause path so they can resolve the next occurrence themselves
- A runbook as the captured set of known symptom-to-cause-to-action paths, and an escalation path as the named definition of who handles what and when an issue leaves the team — both are what let a team reach self-sufficiency
- Gradual quality decline with no code change as a recognizable symptom pattern pointing at the model, the prompt, or retrieval/corpus drift — dashboards staying green does not mean nothing is wrong, since aggregate metrics can mask a slow decline no one has connected to a cause

**Skills in:**

- Resolving the immediate incident while also writing the symptom-to-cause-to-action path into a runbook entry, so a first-line engineer can handle the next occurrence without escalating
- Distinguishing a slow-drift symptom (pointing to model, prompt, or retrieval degradation) from a hard-failure symptom (pointing to a code or infrastructure defect), using the same diagnostic discipline applied to production systems generally
- Defining a clear escalation boundary so the team knows what they can resolve themselves and what must reach the architect or a specialist

## Recurring Failure Patterns

The exam draws heavily on realistic production postmortems. The following patterns recur across regulated, enterprise Claude deployments and are worth recognizing by name:

- **Demo-as-determinism:** A demo running cleanly several times is mistaken for proof of deterministic behavior, leading to a production system with no checks around model output — non-determinism surfaces later as unexplained drift on unchanged inputs.
- **Deterministic rule handed to a probabilistic system:** A business rule that must be right every time (e.g., a dollar threshold triggering senior review) is folded into a prompt instead of kept in the existing rule engine, producing silent misroutes on messy inputs (e.g., an amount stated in prose rather than digits) that surface in an audit, not a system alert.
- **Entry point chosen before the user was named:** An engineering entry point (Claude Code, a terminal-based tool) is proposed for a non-engineering audience because "it's all Claude," collapsing the distinct entry-point / build-time-interface / delivery-route layers into one decision.
- **Retrieval applied to live state:** RAG is used to answer a question whose correct value changes independently of the index (order status, price, inventory), producing a fluent, confident, and wrong answer with no error signal.
- **Agent chosen for flexibility, not necessity:** A team picks an agent because a task "feels" open-ended, then discovers months later — after rebuilding the same structure by hand inside the agent loop — that production traces fall into a small, enumerable number of paths a workflow could have modeled from day one, and that the agent's non-deterministic trajectory has no discrete step an auditor can point to.
- **Silent incomplete synthesis in multi-agent fan-out:** An orchestrator reports on the results it received without checking that the count matches the units dispatched, producing a fluent, complete-looking summary over work that was never finished.
- **Model-tier default becomes a budget line:** No explicit model-tier decision was made at any step, so the system defaults to the most expensive tier everywhere, including steps that need no reasoning at all — the fix is an eval-gated per-step downgrade, not a blanket cost review.
- **A cache that never hits:** Dynamic per-request content is placed before the large, stable instruction block, so the prefix changes every request and caching never activates — the fix is pure content reordering.
- **One filter treated as a whole guarded path:** A single output-screening filter is treated as covering the request path, while a side-effecting tool call (e.g., a refund) already executed upstream of it with no input screening or tool-call authorization in place.
- **Fairness assumed to be the model vendor's job:** A system's retrieval corpus over-represents certain cases, and the resulting unequal outcomes go undetected because the team assumed fairness was fully covered by the model provider's own evaluations and built no decision logging at the corpus injection point.
- **Review-routing collapse:** Every output is routed to a human reviewer regardless of stakes, and the reviewer is given only the output and an approve button — volume and missing context independently degrade review into rubber-stamping.
- **A compliant control register with no owner or evidence:** A control is named in a design document at project kickoff but never assigned an owner or a living evidence artifact, so it can silently stop operating (e.g., a logging configuration change that starts writing data outside the approved region) with nothing catching the drift until an audit.
- **A shared team asset shipped with no rollback:** A skill or shared configuration is distributed as a flat bundle (bypassing plugin-level versioning and rollback), so a bad edit propagates to the whole team before anyone can revert it.
- **Judgment erosion in AI-assisted code review:** A team ships AI-generated code faster, and a change that passes tests and review still leaks data through an unvalidated input, because no one on the team could explain why the code handled that input the way it did — the verification checklist's human-understanding check was missing.
- **Discovery skipped in favor of an early, confident sketch:** An architect begins proposing a solution partway through a discovery call because the sketch sounds competent, and the constraints that would have ruled it out (a mandatory human-authorization gate, a data-residency rule, PHI in the request) surface weeks later in a compliance review instead of at design time.
- **A trade-off presentation missing the reversal cost:** A stakeholder approves a per-call cost figure and a simplicity argument without ever being told what unwinding the choice would cost once the system depends on it — the approval was not fully informed.
- **A feedback loop that was never wired to a trigger:** Every metric a deployment needed was already being collected, but no governance rule mapped a slow quality drift to a review trigger, so the decline ran for weeks before a scheduled review caught it.
- **Design rationale that lived only in the departed architect's head:** An architecture diagram survives a handoff, but the reasoning behind a load-bearing decision (e.g., a context strategy chosen specifically to satisfy data residency) does not, and a well-intentioned successor reverses it for a plausible but wrong reason.
- **An outcome document with no business metric:** A deployment's outcome document reports volume, latency, and error rate — real but not business value — and cannot answer a sponsor's CFO-facing question about what the deployment actually saved or produced.
- **An eval suite that measured the wrong thing:** A golden dataset built from a handful of convenient, already-familiar inputs keeps "passing" after a prompt change, because it was never rebuilt to test the behavior the change actually altered, and a real regression ships undetected.
- **A demo cost profile mistaken for a production model:** A proof of concept's negligible bill, uniform-token assumption, and complete absence of tested failure paths are each, independently, mistaken for evidence about production cost, input distribution, and reliability — none of which a POC actually establishes.
- **An underpowered, cherry-picked A/B test:** A team compares a few dozen sessions per group, does not control the input distribution between groups, and selects the primary metric after seeing which one moved favorably — producing a result indistinguishable from noise that reverts once real volume arrives.

## Out-of-Scope Topics

The following topics are Partner-Track content used in Anthropic's own go-to-market enablement and are explicitly **not tested** on the Architect exam:

- Leading a partner go-to-market motion, including scenario-based demo design and limit placement in a sales demo
- Joint scoping sessions with the Anthropic Applied AI team and preparing inputs for that session
- Technical objection handling in a sales cycle (capability, governance/compliance, and design-choice objection categories)
- Partner IP-contribution and reuse-potential framing for outcome documents used in Anthropic's own partner program

## Glossary

Key terms used across the Professional-tier Architect curriculum, in alphabetical order.

- **Adaptive thinking** — Extended thinking where the model itself decides whether to think and how much, steered by an effort level rather than a configured token budget. The recommended control on current Claude model generations, and the only mode on Claude Fable 5.
- **Agent (pattern)** — The high-autonomy, low-predictability structural pattern in which the model's own trajectory is the control flow: it chooses its own sequence of tool calls, observes results, and adjusts its plan mid-execution.
- **BAA (Business Associate Agreement)** — A contract required under HIPAA between a covered entity and a vendor handling protected health information on its behalf. BAA coverage is configuration-specific, not product-wide.
- **Circuit breaker** — A reliability control that trips and blocks further requests to a downstream dependency once its error rate crosses a threshold, sitting at the service boundary — distinct from retries (close to the API call) and fallback chains (in the orchestration layer).
- **Consent fatigue** — The breakdown of oversight when a reviewer is asked to approve too many actions and begins approving almost everything without real review.
- **Constitution** — The written document Anthropic uses during training to shape Claude's values and behavior, prioritizing broadly safe, ethical, guideline-compliant, and genuinely helpful behavior. It shapes trained behavior but does not encode any one deployment's domain policy.
- **Control register** — A table mapping each compliance obligation to its technical control, an accountable owner, and an evidence artifact, so a regulated deployment can be audited as a register rather than asserted as a narrative.
- **CSP delivery route** — The path API traffic takes to reach Claude: the direct Anthropic API, AWS Bedrock, GCP Vertex AI, or Microsoft Foundry. Determines billing account, identity system, and region; does not change model behavior.
- **Data residency** — The requirement that data is processed and stored within a specified geographic region, including copies in logs and caches.
- **Decision logging** — Capturing the inputs, retrieved context, model output, and routing for each decision, keyed so a single decision can be replayed and explained later.
- **Delegation** — The discipline of deciding not just whether Claude can do a piece of work, but whether it should own it, justified by reversibility, stakes, and accountability.
- **Description** — One of the four AI Fluency competencies: communicating precisely with and about AI systems, including naming scope, format, and constraints in a prompt, and framing trade-offs for a stakeholder audience.
- **Diligence** — One of the four AI Fluency competencies: taking responsibility for verifying and vouching for AI-produced outputs, holding them to the same standard as any other work product.
- **Discernment** — One of the four AI Fluency competencies: judging whether an AI output is acceptable, needs revision, or needs override, rather than accepting it at face value.
- **Entry point** — What a person or system directly interacts with (Claude.ai, Claude Code, a custom application) — the wrapper deciding who can talk to Claude and how.
- **Entry-point-responsibility map** — A documented record of which Claude entry point owns which task and why in a multi-entry-point deployment, preventing an entry point chosen for one task from silently taking on another.
- **Evaluator-optimizer** — A workflow sub-pattern in which a generator produces an attempt, an evaluator grades it against a rubric, and the loop repeats until a quality bar or retry limit is met.
- **Evidence artifact** — Concrete proof that a control is live: a signed agreement, a configuration screen, an authorization record, or a returning log query — as opposed to an assertion in a design document.
- **Fail open vs. fail closed** — How a guardrail behaves when it itself errors: failing open passes traffic through unscreened; failing closed blocks until the control is healthy. Failing closed is the deliberate choice for safety-relevant, operator-built controls.
- **FedRAMP** — The US federal classification (low, moderate, high) setting the security controls a cloud service must meet to handle government workloads of a given sensitivity.
- **Feedback loop** — The decision layer sitting above the observability stack, mapping each signal (Signals → Triage → Decide → Act → Review) to a trigger, an owner, and an action.
- **Fine-tuning** — Adapting a model's weights to a narrow task; on Claude, treated as a last resort after prompting, tool use/retrieval, and stronger patterns have been tried, and appropriate mainly for very high-volume, latency-critical, or format-consistency-driven cases. Availability is limited and varies by model and delivery route.
- **GDPR** — The EU regulation governing personal data of individuals in the EU/EEA, establishing lawful-basis, data-minimization, and data-subject-rights requirements.
- **Governance table** — The pre-launch table mapping each production signal to its review trigger, the architect's action, and any scheduled regulated checkpoint.
- **Human-in-the-loop routing** — A rule sending decisions to a person based on confidence, reversibility, and cost of a wrong answer, rather than by volume, placed pre-action, post-action, or in a sample.
- **Indirect prompt injection** — Malicious instructions arriving through retrieved content or tool outputs that the model treats as trusted, distinct from direct user-input injection and requiring a separate screening control.
- **Joint scoping** *(Partner Track — not tested)* — A working session with Anthropic's Applied AI team to refine architectural choices using pre-prepared requirements, candidate patterns, and open questions.
- **Judge model** — A model used to score another model's output against a rubric for qualities a deterministic rule can't reliably encode; must be calibrated against human-labeled examples before being trusted.
- **Live state** — Data that changes during the lifetime of a process (order status, inventory, price) and therefore requires a direct tool-call lookup rather than a retrieved snapshot.
- **MCP (Model Context Protocol)** — An open protocol exposing tools, prompts, and resources through a dedicated server so any MCP-aware client can reuse the same integration.
- **Modular prompt library** — A shared collection of prompt fragments and templates engineers assemble in their own code, lighter-weight than a Skill and without built-in versioning or rollback.
- **Monolithic context strategy** — Loading the full document, history, and corpus into a single prompt; simple for bounded tasks, but silently hits the working-memory cliff as context accumulates.
- **Multi-agent orchestration** — An architecture with an orchestrator (owns the goal, decomposes, delegates, synthesizes) and subagents (own scoped sub-tasks in isolated context), typically in a fan-out shape over a large work item.
- **Outcome document** — The artifact making a deployment's value legible to a sponsor who wasn't on the build: use case and scope boundary, metric before, metric after, the auditable control, the measurement owner, and reuse potential.
- **p95 latency** — The latency value below which 95% of requests complete; the production design target, since SLA breaches are driven by the slow tail, not the median.
- **Progressive context strategy** — Staging context just-in-time (retrieval, recent-state carryover, or on-demand loading) rather than loading everything up front; the strategy most production workloads default to.
- **Reciprocal rank fusion** — The standard method for merging dense and sparse retrieval result lists in hybrid indexing, scoring by rank position in each list.
- **Reference architecture** — A documented, proven blueprint (Agent, RAG, document-processing/evaluator-optimizer, routing, coding agent) to adapt to a specific workload, not a template to implement unchanged.
- **Reversal cost** — What it costs to undo a decision once the system is built around it — the trade-off element most presentations skip and the one most likely to change a stakeholder's decision.
- **RAG (retrieval-augmented generation)** — Chunking and indexing a knowledge corpus so relevant passages can be retrieved at query time and passed into the model's context; suited to stable reference material, not live transactional state.
- **Shadow testing** — Running a new version in parallel on a copy of live traffic without exposing it to users, scoring its logged output offline before deciding whether to ship — used when a live A/B test carries too much risk or lacks sufficient traffic.
- **Skill** — A versioned, self-contained, reusable unit (a SKILL.md plus optional scripts) that packages instructions and procedure as one governed, distributable, and rollback-capable artifact.
- **Tool-call authorization** — A deterministic check before any side-effecting action, deciding whether this caller may perform this action in this context; must be auditable and replayable.
- **Translation (discovery)** — The core discovery move: converting a stakeholder preference into a testable, bounded constraint by asking what would break the experience and what must still be true when something goes wrong.
- **Translation table** — Discovery's output artifact: one row per finding, capturing the stakeholder statement as said, the implied constraint, the required architectural decision, and any assumption pending confirmation.
- **Working-memory cliff** — The abrupt failure point of the context window: performance is fine until the budget is exceeded, and then it fails hard rather than degrading gradually.

## Sources

This corpus is derived from Anthropic's Claude Certified Architect (Professional) course materials:

- Exam-Guide.md — official CCAR-P exam facts, domain weightings, and task-statement outline
- Platform-Solution-Design.md (Module 1) — decomposition, pattern selection, multi-agent orchestration, reference architectures, model/context strategy, entry points and delivery routes
- Enterprise-Integration.md (Module 2) — evals as acceptance criteria, POC-to-production reliability, use-case sizing and feasibility, enterprise integration patterns, A/B testing and observability at scale
- AI-Safety.md (Module 3) — the alignment boundary, guardrail placement, fairness and transparency, human-review routing, the compliance control register
- Stakeholder-GTM.md (Module 4) — structured discovery, tradeoff framing and go-to-market, feedback loops and SLAs, documentation for handoff and audit, entry-point selection and outcome documents
- Enablement-and-Productivity.md (Module 5) — team tooling and environment setup, developer workflow diligence, operational debugging and support

_Version 1.0 · Effective July 2026_
