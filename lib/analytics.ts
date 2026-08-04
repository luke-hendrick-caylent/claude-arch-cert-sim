import type { RawAnswer } from "@/db/analytics";
import { getRawAnswers, getRawExams } from "@/db/analytics";
import type { Domain, ExamType, Scenario } from "@/db/schema";
import { domainsForExamType } from "./exam-taxonomy";

export type Period = "1d" | "7d" | "30d" | "60q" | "300q" | "all";

export interface GroupStat {
	slug: string;
	label: string;
	correct: number;
	total: number;
}

export interface Batch {
	label: string;
	value: number;
	count: number;
}

export interface AnalyticsData {
	totalAnswers: number;
	correctnessRate: number | null;
	examPassCount: number;
	avgAnswerDurationMs: number | null;
	avgExamDurationMs: number | null;
	correctnessByDomain: GroupStat[];
	correctnessByScenario: GroupStat[];
	correctnessBatches: Batch[];
	responseTimeBatches: Batch[];
}

const PASSING_SCORE = 720;
const MIN_BATCH_SIZE = 10;
const MAX_BATCHES = 30;

// Covers both Foundations and Professional (CCAR-P) domains in one flat map,
// same design as lib/exam-taxonomy.ts's DOMAIN_HEADINGS — disambiguated by the
// `pro-` prefix, not by map structure. getAnalyticsData() already scopes
// `answers` to the current exam type's domains at the query level, so only
// the relevant half of this map ever surfaces in a given breakdown.
const DOMAIN_LABELS: Partial<Record<Domain, string>> = {
	// Foundations
	"agentic-architecture": "Agentic Architecture",
	"tool-design-mcp": "Tool Design & MCP",
	"claude-code-config": "Claude Code",
	"prompt-engineering": "Prompt Engineering",
	"context-reliability": "Context & Reliability",
	// Professional (CCAR-P)
	"pro-solution-design": "Solution Design & Architecture",
	"pro-model-prompting-context": "Models, Prompting & Context",
	"pro-integration": "Integration",
	"pro-evaluation-optimisation": "Evaluation, Testing & Optimisation",
	"pro-governance-safety-risk": "Governance, Safety & Risk",
	"pro-stakeholder-lifecycle": "Stakeholder & Lifecycle",
	"pro-developer-enablement": "Developer Enablement",
};

const SCENARIO_LABELS: Record<Scenario, string> = {
	"customer-support-agent": "Customer Support",
	"code-generation": "Code Generation",
	"multi-agent-research": "Multi-Agent Research",
	"developer-productivity": "Dev Productivity",
	"ci-cd-integration": "CI/CD Integration",
	"structured-data-extraction": "Data Extraction",
};

export function getAnalyticsData(
	period: Period,
	examType: ExamType = "foundations",
): AnalyticsData {
	const filter = periodToFilter(period);
	const allowedDomains = domainsForExamType(examType);
	const rawAnswers = getRawAnswers(filter, allowedDomains);

	// For count-based periods, scope exams to the same time window as the N answers
	const examSince =
		filter.type === "count" && rawAnswers.length > 0
			? rawAnswers[0].createdAt
			: filter.type === "time"
				? filter.since
				: undefined;

	const rawExams = getRawExams(examSince, allowedDomains);

	return compute(rawAnswers, rawExams);
}

function periodToFilter(
	period: Period,
):
	| { type: "time"; since: Date }
	| { type: "count"; limit: number }
	| { type: "all" } {
	const now = new Date();
	switch (period) {
		case "1d":
			return { type: "time", since: new Date(now.getTime() - 86_400_000) };
		case "7d":
			return { type: "time", since: new Date(now.getTime() - 7 * 86_400_000) };
		case "30d":
			return { type: "time", since: new Date(now.getTime() - 30 * 86_400_000) };
		case "60q":
			return { type: "count", limit: 60 };
		case "300q":
			return { type: "count", limit: 300 };
		case "all":
			return { type: "all" };
	}
}

function compute(
	answers: RawAnswer[],
	exams: { score: number; duration: number; completed: boolean }[],
): AnalyticsData {
	const total = answers.length;
	const correctCount = answers.filter((a) => a.isCorrect).length;

	const correctnessRate = total > 0 ? (correctCount / total) * 100 : null;

	const examPassCount = exams.filter((e) => e.score >= PASSING_SCORE).length;

	const answersWithDuration = answers.filter((a) => a.duration !== null);
	const avgAnswerDurationMs =
		answersWithDuration.length > 0
			? answersWithDuration.reduce((s, a) => s + (a.duration ?? 0), 0) /
				answersWithDuration.length
			: null;

	const avgExamDurationMs =
		exams.length > 0
			? exams.reduce((s, e) => s + e.duration, 0) / exams.length
			: null;

	const batchSize =
		total > MAX_BATCHES * MIN_BATCH_SIZE
			? Math.ceil(total / MAX_BATCHES)
			: MIN_BATCH_SIZE;

	return {
		totalAnswers: total,
		correctnessRate,
		examPassCount,
		avgAnswerDurationMs,
		avgExamDurationMs,
		correctnessByDomain: computeGroupStats(answers, "domain", DOMAIN_LABELS),
		correctnessByScenario: computeGroupStats(
			answers,
			"scenario",
			SCENARIO_LABELS,
		),
		correctnessBatches: computeCorrectnessBatches(answers, batchSize),
		responseTimeBatches: computeResponseTimeBatches(answers, batchSize),
	};
}

function computeGroupStats(
	answers: RawAnswer[],
	key: "domain" | "scenario",
	labels: Record<string, string>,
): GroupStat[] {
	const map = new Map<string, { correct: number; total: number }>();

	for (const answer of answers) {
		const slug = answer[key];
		if (!slug) continue;
		const entry = map.get(slug) ?? { correct: 0, total: 0 };
		entry.total++;
		if (answer.isCorrect) entry.correct++;
		map.set(slug, entry);
	}

	return Object.entries(labels)
		.filter(([slug]) => map.has(slug))
		.map(([slug, label]) => ({
			slug,
			label,
			correct: map.get(slug)?.correct ?? 0,
			total: map.get(slug)?.total ?? 0,
		}));
}

function computeCorrectnessBatches(
	answers: RawAnswer[],
	batchSize: number,
): Batch[] {
	const batches: Batch[] = [];
	const completeBatches = Math.floor(answers.length / batchSize);
	for (let i = 0; i < completeBatches; i++) {
		const slice = answers.slice(i * batchSize, (i + 1) * batchSize);
		const correct = slice.filter((a) => a.isCorrect).length;
		batches.push({
			label: String(i + 1),
			value: Math.round((correct / slice.length) * 1000) / 10,
			count: slice.length,
		});
	}
	return batches;
}

function computeResponseTimeBatches(
	answers: RawAnswer[],
	batchSize: number,
): Batch[] {
	const batches: Batch[] = [];
	const completeBatches = Math.floor(answers.length / batchSize);
	for (let i = 0; i < completeBatches; i++) {
		const slice = answers
			.slice(i * batchSize, (i + 1) * batchSize)
			.filter((a) => a.duration !== null);
		const avg =
			slice.length > 0
				? slice.reduce((s, a) => s + (a.duration ?? 0), 0) / slice.length
				: 0;
		batches.push({
			label: String(i + 1),
			value: Math.round(avg),
			count: slice.length,
		});
	}
	return batches;
}
