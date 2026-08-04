import type { ExamType, User } from "../db/schema";
import {
	createUser as dbCreateUser,
	getUser as dbGetUser,
	resetUserData as dbResetUserData,
	updateUserExamType as dbUpdateUserExamType,
} from "../db/users";

export function getUser(): User | undefined {
	return dbGetUser();
}

export function createUser(name: string): User {
	return dbCreateUser(name);
}

export function resetUserData(): void {
	dbResetUserData();
}

/**
 * Sets the single local user's global exam-type ("which certification am I
 * studying for") setting. No-ops if no user exists yet (e.g. before the
 * welcome-screen name form has been submitted).
 */
export function setUserExamType(examType: ExamType): void {
	const user = dbGetUser();
	if (!user) return;
	dbUpdateUserExamType(user.id, examType);
}
