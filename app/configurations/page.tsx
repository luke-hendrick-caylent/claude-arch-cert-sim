import { ConfigurationsPanel } from "@/components/configurations/configurations-panel";
import { getQuestionCount } from "@/lib/questions";
import { getUser } from "@/lib/user";

export default function ConfigurationsPage() {
	const count = getQuestionCount();
	const globalExamType = getUser()?.examType ?? "foundations";
	return (
		<ConfigurationsPanel initialCount={count} globalExamType={globalExamType} />
	);
}
