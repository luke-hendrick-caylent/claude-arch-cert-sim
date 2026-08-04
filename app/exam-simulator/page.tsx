import { connection } from "next/server";
import { ExamSimulator } from "@/components/exam-simulator/exam-simulator";
import { getExamQuestions } from "@/lib/exam";
import { getUser } from "@/lib/user";

export default async function ExamSimulatorPage() {
	await connection();
	const examType = getUser()?.examType ?? "foundations";
	const initialQuestions = getExamQuestions(examType);
	return (
		<ExamSimulator initialQuestions={initialQuestions} examType={examType} />
	);
}
