"use client";

import { SegmentedControl } from "@mantine/core";
import { useState, useTransition } from "react";
import { setExamTypeAction } from "@/app/actions";
import type { ExamType } from "@/db/schema";
import classes from "./exam-type-toggle.module.css";

const EXAM_TYPE_DATA = [
	{ value: "foundations", label: "Foundations" },
	{ value: "professional", label: "Professional" },
];

interface Props {
	currentExamType: ExamType;
}

/**
 * Always-visible global switch between the two certifications this app
 * supports. Every exam-type-aware page (Exam Simulator, Random/Timed
 * Questions, Analytics, AI Tutor) reads the persisted value via getUser() —
 * this is the one place it's changed.
 */
export function ExamTypeToggle({ currentExamType }: Props) {
	const [value, setValue] = useState<string>(currentExamType);
	const [, startTransition] = useTransition();

	function onChange(next: string) {
		setValue(next);
		startTransition(async () => {
			await setExamTypeAction(next as ExamType);
		});
	}

	return (
		<SegmentedControl
			className={classes.toggle}
			data={EXAM_TYPE_DATA}
			value={value}
			onChange={onChange}
			size="sm"
			aria-label="Certification"
		/>
	);
}
