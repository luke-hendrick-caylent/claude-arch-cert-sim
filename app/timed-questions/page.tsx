import { connection } from "next/server";
import { TimedQuestions } from "@/components/timed-questions/timed-questions";
import { getRandomPracticeQuestion } from "@/lib/practice";
import { getUser } from "@/lib/user";

export default async function TimedQuestionsPage() {
	await connection();
	const examType = getUser()?.examType ?? "foundations";
	const initialQuestion = getRandomPracticeQuestion([], examType);
	return (
		<TimedQuestions initialQuestion={initialQuestion} examType={examType} />
	);
}
