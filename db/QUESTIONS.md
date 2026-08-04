# Questions: JSON Schema and Import Process

Pre-authored exam questions live in `db/questions.json`. The seed script imports them into the `questions` runtime table and their vector embeddings into `questions_vec`.

This app supports two certifications — Foundations and Professional (CCAR-P) — sharing one `questions` table. A row's certification is derived from its `domain` value via `DOMAIN_EXAM_TYPE` in `lib/exam-taxonomy.ts`, not a separate stored column: Foundations domains are bare slugs, Professional domains are `pro`-prefixed (see the domain tables below). `db/questions.json` (imported by `pnpm db:seed`) contains only Foundations questions today.

## JSON record format

Each record in `db/questions.json` must conform to this shape:

```json
{
  "question": "string — the question stem",
  "difficulty": "easy" | "medium" | "hard",
  "domain": "agentic-architecture" | "tool-design-mcp" | "claude-code-config" | "prompt-engineering" | "context-reliability",
  "scenario": "customer-support-agent" | "code-generation" | "multi-agent-research" | "developer-productivity" | "ci-cd-integration" | "structured-data-extraction",
  "alternatives": {
    "a": "string",
    "b": "string",
    "c": "string",
    "d": "string"
  },
  "correct_alternative": "b",
  "insights": {
    "a": "Why A is wrong...",
    "b": "Why B is correct...",
    "c": "Why C is wrong...",
    "d": "Why D is wrong..."
  }
}
```

### Field reference

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `question` | string | yes | The question stem. Also used as the dedup key (SHA-256 hash). |
| `difficulty` | enum | yes | `easy`, `medium`, or `hard` |
| `domain` | enum | no | Primary exam domain this question tests (see below). Determines which certification the question belongs to. |
| `scenario` | enum | no | Exam scenario this question belongs to (see below). **Foundations only** — Professional (CCAR-P) has no named-scenario taxonomy, so its questions always omit this field. |
| `alternatives` | object | yes | Keys must be letters from `a`–`e`. Standard questions use `a`–`d`. |
| `correct_alternative` | enum | yes | Must be a key that exists in `alternatives` |
| `insights` | object | yes | One entry per alternative explaining why it is correct or incorrect |

### Domain enum values — Foundations

| Value | Exam domain |
|-------|-------------|
| `agentic-architecture` | Domain 1: Agentic Architecture & Orchestration (27%) |
| `tool-design-mcp` | Domain 2: Tool Design & MCP Integration (18%) |
| `claude-code-config` | Domain 3: Claude Code Configuration & Workflows (20%) |
| `prompt-engineering` | Domain 4: Prompt Engineering & Structured Output (20%) |
| `context-reliability` | Domain 5: Context Management & Reliability (15%) |

### Domain enum values — Professional (CCAR-P)

Grounded in `db/corpus/arch-pro-exam-guide.md`. `pro`-prefixed so a row's certification is
visible at a glance without cross-referencing `DOMAIN_EXAM_TYPE`.

| Value | Exam domain |
|-------|-------------|
| `pro-solution-design` | Domain 1: Solution Design & Architecture (17%) |
| `pro-model-prompting-context` | Domain 2: Claude Models, Prompting & Context Engineering (13%) |
| `pro-integration` | Domain 3: Integration (19%) |
| `pro-evaluation-optimisation` | Domain 4: Evaluation, Testing & Optimisation (16%) |
| `pro-governance-safety-risk` | Domain 5: Governance, Safety & Risk Management (14%) |
| `pro-stakeholder-lifecycle` | Domain 6: Stakeholder Communication & Lifecycle Management (14%) |
| `pro-developer-enablement` | Domain 7: Developer Productivity & Operational Enablement (7%) |

### Scenario enum values (Foundations only)

| Value | Scenario |
|-------|----------|
| `customer-support-agent` | Scenario 1: Customer Support Resolution Agent |
| `code-generation` | Scenario 2: Code Generation with Claude Code |
| `multi-agent-research` | Scenario 3: Multi-Agent Research System |
| `developer-productivity` | Scenario 4: Developer Productivity with Claude |
| `ci-cd-integration` | Scenario 5: Claude Code for Continuous Integration |
| `structured-data-extraction` | Scenario 6: Structured Data Extraction |

## Import process

Questions are imported by `pnpm db:seed`, which:

1. Reads `db/questions.json`
2. Batch-embeds all question texts with the local BGE-small-en-v1.5 model
3. For each question, computes its SHA-256 content hash and skips it if already present
4. Inserts new questions into the `questions` table and their vectors into `questions_vec`

Re-running `pnpm db:seed` is safe — it only adds new questions and never removes existing ones.

## Adding questions

1. Append one or more records to `db/questions.json`
2. Run `pnpm db:seed`
3. Verify the logged "Imported N authored questions" count

## AI-generated questions

The `lib/questions.ts` facade (`importSingleQuestion`, `importQuestionsFromFile`) uses the same underlying functions and the same idempotency logic. AI-generated questions are stored with `source = 'generated'` (the default `source = 'authored'` only applies when importing from `db/questions.json`).

## Generating questions with the agent

`lib/question-generator.ts` is an agent that calls the Anthropic API to author new questions, grounded in the relevant exam guide via RAG and forced into the schema above using tool use. Run it with:

```sh
pnpm questions:generate                  # generate QUESTION_GEN_CONCURRENCY foundations questions (default 5)
pnpm questions:generate 8                # generate 8 foundations questions in parallel
pnpm questions:generate 8 professional   # generate 8 professional (CCAR-P) questions in parallel
```

The `/api/generate-questions` route takes the same exam type as an `?examType=` query
param (`foundations` | `professional`, defaults to `foundations`).

### Required environment (`.env.local`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `ANTHROPIC_API_KEY` | — (required) | API key for the generation agent |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Model the agent uses (overridable per call) |
| `QUESTION_GEN_CONCURRENCY` | `5` | Default number of agents run in parallel |

### How it works

- **One question per agent session.** Each question is its own isolated API conversation, so contexts never bleed between agents.
- **Distinct, valid combos.** `buildCombos(count, examType)` assigns each agent a different combo drawn from the requested exam type's domain pool. Foundations combos are domain/scenario pairs constrained to the scenario's **primary domains** (`SCENARIO_PRIMARY_DOMAINS` in `lib/exam-taxonomy.ts`); Professional combos are domain-only (no scenario taxonomy exists for CCAR-P). Difficulty cycles randomly either way.
- **Exam type derived from domain.** `generateQuestion` looks up `DOMAIN_EXAM_TYPE[combo.domain]` to decide everything else: which KB `source` to ground in (`exam-guide` vs `arch-pro-exam-guide`), which exemplar file to read (`db/questions.json` vs `db/professional-exemplars.json`), and the system prompt's certification name and scenario-grounding rule.
- **RAG grounding.** Each agent pulls the relevant task-statement extracts (`retrieveGrounding`, filtered by domain). Foundations agents also pull the named scenario's description; Professional agents instead pull the domain's "Recurring Failure Patterns" content plus a couple of matching sample questions from `db/corpus/arch-pro-practice-questions.md` (KB source `arch-pro-practice-questions`), since there's no named scenario to ground on.
- **Tool use.** The agent must call the `emit_question` tool (forced `tool_choice`), guaranteeing schema-shaped output. The tool's `scenario` field is only marked required when the combo has one. Output is validated; malformed results trigger a retry with feedback.
- **Vector dedup.** Each candidate is embedded and compared (kNN over `questions_vec`) against the existing bank; a hit below `DUP_DISTANCE_THRESHOLD` triggers a retry asking for a materially different question.

Generated rows are `source = 'generated'`. They live in the runtime `questions` table and **survive `pnpm db:seed`** — the seed only rebuilds knowledge-base tables and re-imports authored questions; it never deletes generated ones.

### `db/professional-exemplars.json`

A small, hand-curated set of Professional-style questions shown to the generation agent as
craft/structure reference (the same role `db/questions.json` plays for Foundations). It is
**not** read by `pnpm db:seed` and is never inserted into the runtime question bank — only
`selectExemplars` in `lib/question-generator.ts` reads it. Adapted from
`arch-pro/CCAP-Practice-Test.md` (see `db/corpus/arch-pro-practice-questions.md` for
attribution).
