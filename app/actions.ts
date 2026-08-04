"use server";

import { refresh } from "next/cache";
import {
	ALTERNATIVE_ENUM,
	type Alternative,
	EXAM_TYPE_ENUM,
	type ExamType,
} from "@/db/schema";
import {
	type Domain,
	type ExamGradeResult,
	type ExamQuestion,
	finalizeExamSession,
	getExamQuestions,
	getExamQuestionsByDomain,
	recordExamAnswer,
	startExamSession,
} from "@/lib/exam";
import {
	type AnswerResult,
	getRandomPracticeQuestion,
	gradeAndRecordAnswer,
	type PracticeQuestion,
} from "@/lib/practice";
import {
	createUser,
	getUser,
	resetUserData,
	setUserExamType,
} from "@/lib/user";
import type { CreateUserState } from "@/lib/user-form";

export async function createLocalUser(
	_previousState: CreateUserState,
	formData: FormData,
): Promise<CreateUserState> {
	const rawName = formData.get("name");

	if (typeof rawName !== "string") {
		return { error: "Enter your name to begin." };
	}

	const name = rawName.trim().replace(/\s+/g, " ");

	if (name.length === 0) {
		return { error: "Enter your name to begin." };
	}

	if (name.length > 80) {
		return { error: "Keep your name to 80 characters or fewer." };
	}

	const existingUser = getUser();

	if (!existingUser) {
		createUser(name);
	}

	refresh();
	return {};
}

/** Fetches a fresh random question for the practice page (initial load + Next). */
export async function fetchRandomQuestion(
	excludeIds: readonly number[] = [],
	examType?: ExamType,
): Promise<PracticeQuestion | null> {
	return getRandomPracticeQuestion(excludeIds, examType);
}

/** Grades and persists a submitted practice answer, returning the result. */
export async function submitPracticeAnswer(
	questionId: number,
	selected: Alternative,
	durationMs?: number,
): Promise<AnswerResult> {
	if (!ALTERNATIVE_ENUM.includes(selected)) {
		throw new Error(`Invalid alternative: ${selected}`);
	}

	return gradeAndRecordAnswer(questionId, selected, durationMs);
}

/**
 * Fetches an exam question set for the given certification.
 * - No domain → balanced full exam (60 Foundations / 63 Professional).
 * - With domain → up to `count` questions from that domain (checkpoint mode).
 */
export async function fetchExamQuestions(
	examType: ExamType,
	domain?: Domain,
	count?: number,
): Promise<ExamQuestion[]> {
	return domain
		? getExamQuestionsByDomain(domain, count)
		: getExamQuestions(examType);
}

/** Creates the exam_simulations row and returns its ID. Call when the exam starts. */
export async function startExamSimulation(): Promise<number> {
	return startExamSession();
}

/**
 * Persists one submitted answer during an active exam.
 * Call immediately when the user clicks "Submit answer" on each question.
 */
export async function recordSingleExamAnswer(
	examSimulationId: number,
	questionId: number,
	selected: Alternative,
	durationMs: number,
): Promise<void> {
	if (!ALTERNATIVE_ENUM.includes(selected)) {
		throw new Error(`Invalid alternative: ${selected}`);
	}
	recordExamAnswer(examSimulationId, questionId, selected, durationMs);
}

/** Wipes all user progress (answers, exam simulations, user profile). */
export async function resetUserDataAction(): Promise<void> {
	resetUserData();
	refresh();
}

/**
 * Sets the global exam-type ("which certification am I studying for") toggle.
 * Every exam-type-aware page re-renders with the new value via `refresh()`.
 */
export async function setExamTypeAction(examType: ExamType): Promise<void> {
	if (!EXAM_TYPE_ENUM.includes(examType)) {
		throw new Error(`Invalid exam type: ${examType}`);
	}
	setUserExamType(examType);
	refresh();
}

/**
 * Grades the exam from persisted answers, updates the simulation row, and
 * returns the full result. Call when the user finishes or time expires.
 *
 * Pass `totalQuestions` to scale the 1000-point score correctly for domain
 * checkpoints (default 60 keeps the full-exam behaviour unchanged).
 */
export async function finalizeExamSimulation(
	examSimulationId: number,
	totalExamTimeMs: number,
	completed: boolean,
	totalQuestions?: number,
): Promise<ExamGradeResult> {
	return finalizeExamSession(
		examSimulationId,
		totalExamTimeMs,
		completed,
		totalQuestions,
	);
}
