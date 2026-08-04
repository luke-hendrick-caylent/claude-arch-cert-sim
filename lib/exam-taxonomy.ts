/**
 * Exam taxonomy — the bridge between our enum slugs and the two exam guides'
 * own vocabulary (db/corpus/exam-guide.md for Foundations, db/corpus/
 * arch-pro-exam-guide.md for Professional/CCAR-P), plus the rules for pairing
 * domains with scenarios.
 *
 * Three jobs:
 *   1. Map slugs to the headings/titles the guides use, so the generation agent
 *      can pull the right RAG grounding (the KB `domain` column stores the full
 *      "Domain N: …" heading — see lib/corpus.ts extractTags).
 *   2. Constrain which (domain, scenario) combinations are valid. The Foundations
 *      guide lists "Primary domains" per scenario; we only generate questions for
 *      those pairs so the content stays coherent and exam-aligned. The
 *      Professional guide has no named-scenario taxonomy, so its domains are
 *      generated without a scenario (see DOMAIN_EXAM_TYPE / buildCombos).
 *   3. Track which certification (ExamType) each domain slug belongs to, since
 *      that in turn decides the KB source and exemplar file to ground on.
 */
import {
	DIFFICULTY_ENUM,
	type Difficulty,
	type Domain,
	type ExamType,
	type Scenario,
} from "../db/schema";

/** Total questions in a full certification exam. Foundations-specific; see EXAM_QUESTION_COUNT_BY_EXAM_TYPE for both. */
export const EXAM_QUESTION_COUNT = 60;

/** Total questions in a full exam, per certification. Professional/CCAR-P's 63 matches its real blueprint (db/corpus/arch-pro-exam-guide.md). */
export const EXAM_QUESTION_COUNT_BY_EXAM_TYPE: Record<ExamType, number> = {
	foundations: EXAM_QUESTION_COUNT,
	professional: 63,
};

/** Default questions in a single-domain checkpoint session. */
export const DOMAIN_CHECKPOINT_COUNT = 10;

/** Slug → the exact "Domain N: …" heading used in the exam guide / KB `domain` column. */
export const DOMAIN_HEADINGS: Record<Domain, string> = {
	// Foundations — db/corpus/exam-guide.md
	"agentic-architecture": "Domain 1: Agentic Architecture & Orchestration",
	"tool-design-mcp": "Domain 2: Tool Design & MCP Integration",
	"claude-code-config": "Domain 3: Claude Code Configuration & Workflows",
	"prompt-engineering": "Domain 4: Prompt Engineering & Structured Output",
	"context-reliability": "Domain 5: Context Management & Reliability",
	// Professional (CCAR-P) — db/corpus/arch-pro-exam-guide.md
	"pro-solution-design": "Domain 1: Solution Design & Architecture",
	"pro-model-prompting-context":
		"Domain 2: Claude Models, Prompting & Context Engineering",
	"pro-integration": "Domain 3: Integration",
	"pro-evaluation-optimisation": "Domain 4: Evaluation, Testing & Optimisation",
	"pro-governance-safety-risk":
		"Domain 5: Governance, Safety & Risk Management",
	"pro-stakeholder-lifecycle":
		"Domain 6: Stakeholder Communication & Lifecycle Management",
	"pro-developer-enablement":
		"Domain 7: Developer Productivity & Operational Enablement",
};

/**
 * Domain slug → the certification it belongs to. The single source of truth
 * for which exam a domain is part of — everything else (KB source, exemplar
 * file, whether scenario pairing applies) is keyed off this.
 */
export const DOMAIN_EXAM_TYPE: Record<Domain, ExamType> = {
	"agentic-architecture": "foundations",
	"tool-design-mcp": "foundations",
	"claude-code-config": "foundations",
	"prompt-engineering": "foundations",
	"context-reliability": "foundations",
	"pro-solution-design": "professional",
	"pro-model-prompting-context": "professional",
	"pro-integration": "professional",
	"pro-evaluation-optimisation": "professional",
	"pro-governance-safety-risk": "professional",
	"pro-stakeholder-lifecycle": "professional",
	"pro-developer-enablement": "professional",
};

/** Exam type → the KB `source` column value to ground generation in. */
export const KB_SOURCE_BY_EXAM_TYPE: Record<ExamType, string> = {
	foundations: "exam-guide",
	professional: "arch-pro-exam-guide",
};

/**
 * Exam type → the JSON file of quality-exemplar questions shown to the
 * generation agent for craft/structure reference (never seeded into the
 * runtime question bank — see db/professional-exemplars.json's header).
 */
export const EXEMPLARS_PATH_BY_EXAM_TYPE: Record<ExamType, string> = {
	foundations: "db/questions.json",
	professional: "db/professional-exemplars.json",
};

/** All domain slugs belonging to a given exam type, in enum declaration order. */
export function domainsForExamType(examType: ExamType): Domain[] {
	return (Object.keys(DOMAIN_EXAM_TYPE) as Domain[]).filter(
		(domain) => DOMAIN_EXAM_TYPE[domain] === examType,
	);
}

/** Slug → the scenario title used in the exam guide's "Exam Scenarios" section. */
export const SCENARIO_TITLES: Record<Scenario, string> = {
	"customer-support-agent": "Customer Support Resolution Agent",
	"code-generation": "Code Generation with Claude Code",
	"multi-agent-research": "Multi-Agent Research System",
	"developer-productivity": "Developer Productivity with Claude",
	"ci-cd-integration": "Claude Code for Continuous Integration",
	"structured-data-extraction": "Structured Data Extraction",
};

/**
 * The "Primary domains" each scenario is tagged with in the exam guide. A
 * question is only generated for a (scenario, domain) pair listed here, keeping
 * generated content aligned with how the real exam pairs them.
 */
export const SCENARIO_PRIMARY_DOMAINS: Record<Scenario, Domain[]> = {
	"customer-support-agent": [
		"agentic-architecture",
		"tool-design-mcp",
		"context-reliability",
	],
	"code-generation": ["claude-code-config", "context-reliability"],
	"multi-agent-research": [
		"agentic-architecture",
		"tool-design-mcp",
		"context-reliability",
	],
	"developer-productivity": [
		"tool-design-mcp",
		"claude-code-config",
		"agentic-architecture",
	],
	"ci-cd-integration": ["claude-code-config", "prompt-engineering"],
	"structured-data-extraction": ["prompt-engineering", "context-reliability"],
};

/**
 * One generation target: a domain plus a difficulty to aim for. `scenario` is
 * only meaningful for Foundations — Professional (CCAR-P) has no named-scenario
 * taxonomy, so its combos always carry `scenario: undefined`.
 */
export interface QuestionCombo {
	domain: Domain;
	scenario?: Scenario;
	difficulty: Difficulty;
}

/** Every valid (scenario, domain) pair, in a stable order. Foundations only. */
export function validPairs(): { domain: Domain; scenario: Scenario }[] {
	const pairs: { domain: Domain; scenario: Scenario }[] = [];
	for (const scenario of Object.keys(SCENARIO_PRIMARY_DOMAINS) as Scenario[]) {
		for (const domain of SCENARIO_PRIMARY_DOMAINS[scenario]) {
			pairs.push({ domain, scenario });
		}
	}
	return pairs;
}

function randomDifficulty(): Difficulty {
	return DIFFICULTY_ENUM[Math.floor(Math.random() * DIFFICULTY_ENUM.length)];
}

/**
 * Builds `count` generation targets for the given exam type. Shuffles the
 * candidate pool so each run visits it in a different order, and picks a
 * random difficulty per combo so the bank accumulates a balanced distribution
 * across runs rather than always starting at easy. With `count <= pool.length`
 * every combo is distinct; beyond that, entries repeat with freshly randomised
 * difficulties.
 *
 * Foundations draws from the (scenario, domain) pairs the guide defines.
 * Professional has no scenario taxonomy, so it draws from its domains alone
 * and every combo's `scenario` is left undefined.
 */
export function buildCombos(
	count: number,
	examType: ExamType = "foundations",
): QuestionCombo[] {
	if (examType === "professional") {
		const domains = shuffle(domainsForExamType("professional"));
		const combos: QuestionCombo[] = [];
		for (let i = 0; i < count; i++) {
			combos.push({
				domain: domains[i % domains.length],
				difficulty: randomDifficulty(),
			});
		}
		return combos;
	}

	const pairs = shuffle(validPairs());
	const combos: QuestionCombo[] = [];
	for (let i = 0; i < count; i++) {
		const pair = pairs[i % pairs.length];
		combos.push({ ...pair, difficulty: randomDifficulty() });
	}
	return combos;
}

/** Fisher-Yates shuffle — returns a new array, does not mutate the input. */
function shuffle<T>(arr: T[]): T[] {
	const out = [...arr];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
