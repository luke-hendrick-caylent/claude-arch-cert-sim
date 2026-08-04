import { connection } from "next/server";
import { RandomQuestions } from "@/components/random-questions/random-questions";
import { getRandomPracticeQuestion } from "@/lib/practice";
import { getUser } from "@/lib/user";

export default async function RandomQuestionsPage() {
	await connection();

	const examType = getUser()?.examType ?? "foundations";
	const initialQuestion = getRandomPracticeQuestion([], examType);

	return (
		<RandomQuestions initialQuestion={initialQuestion} examType={examType} />
	);
}
