import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import { getDb } from "./drizzle";
import type { Domain, Scenario } from "./schema";
import { answers, examSimulations, questions } from "./schema";

export interface RawAnswer {
	id: number;
	isCorrect: boolean;
	duration: number | null;
	createdAt: Date;
	domain: Domain | null;
	scenario: Scenario | null;
}

export interface RawExam {
	id: number;
	completed: boolean;
	duration: number;
	score: number;
	createdAt: Date;
}

export type AnalyticsFilter =
	| { type: "time"; since: Date }
	| { type: "count"; limit: number }
	| { type: "all" };

const ANSWER_COLS = {
	id: answers.id,
	isCorrect: answers.isCorrect,
	duration: answers.duration,
	createdAt: answers.createdAt,
	domain: questions.domain,
	scenario: questions.scenario,
} as const;

/**
 * Fetches answers matching `filter`, optionally restricted to a domain
 * allow-list (used to scope a period like "last 60 answers" to one
 * certification's domains — see lib/exam-taxonomy.ts's domainsForExamType).
 * The allow-list is applied at the query level, before any count-based
 * `limit`, so "last 60 answers" means the last 60 *for that exam type*, not
 * the last 60 overall with some filtered back out afterward.
 */
export function getRawAnswers(
	filter: AnalyticsFilter,
	allowedDomains?: readonly Domain[],
): RawAnswer[] {
	const db = getDb();
	const domainFilter =
		allowedDomains && allowedDomains.length > 0
			? inArray(questions.domain, [...allowedDomains])
			: undefined;

	if (filter.type === "time") {
		const where = domainFilter
			? and(gte(answers.createdAt, filter.since), domainFilter)
			: gte(answers.createdAt, filter.since);
		return db
			.select(ANSWER_COLS)
			.from(answers)
			.innerJoin(questions, eq(answers.questionId, questions.id))
			.where(where)
			.orderBy(asc(answers.createdAt))
			.all() as RawAnswer[];
	}

	if (filter.type === "count") {
		let query = db
			.select(ANSWER_COLS)
			.from(answers)
			.innerJoin(questions, eq(answers.questionId, questions.id))
			.$dynamic();
		if (domainFilter) {
			query = query.where(domainFilter);
		}
		const rows = query
			.orderBy(desc(answers.createdAt))
			.limit(filter.limit)
			.all() as RawAnswer[];
		return rows.reverse();
	}

	let query = db
		.select(ANSWER_COLS)
		.from(answers)
		.innerJoin(questions, eq(answers.questionId, questions.id))
		.$dynamic();
	if (domainFilter) {
		query = query.where(domainFilter);
	}
	return query.orderBy(asc(answers.createdAt)).all() as RawAnswer[];
}

/**
 * `exam_simulations` rows don't record which certification they belonged to,
 * but every answer in a given exam points to a question whose domain does —
 * and an exam's questions are drawn from a single exam type's domains by
 * construction. So scoping by exam type means joining through answers to
 * find exams with at least one answer in an allowed domain, deduped by
 * exam id (an inner join alone would return one row per answer).
 */
export function getRawExams(
	since?: Date,
	allowedDomains?: readonly Domain[],
): RawExam[] {
	const db = getDb();
	const domainFilter =
		allowedDomains && allowedDomains.length > 0
			? inArray(questions.domain, [...allowedDomains])
			: undefined;

	if (domainFilter) {
		const where = since
			? and(gte(examSimulations.createdAt, since), domainFilter)
			: domainFilter;
		return db
			.selectDistinct({
				id: examSimulations.id,
				completed: examSimulations.completed,
				duration: examSimulations.duration,
				score: examSimulations.score,
				createdAt: examSimulations.createdAt,
			})
			.from(examSimulations)
			.innerJoin(answers, eq(answers.examSimulationId, examSimulations.id))
			.innerJoin(questions, eq(answers.questionId, questions.id))
			.where(where)
			.all();
	}

	if (since) {
		return db
			.select()
			.from(examSimulations)
			.where(gte(examSimulations.createdAt, since))
			.all();
	}
	return db.select().from(examSimulations).all();
}
