import { describe, expect, it } from "vitest";
import { DIFFICULTY_ENUM, DOMAIN_ENUM } from "../db/schema";
import {
	buildCombos,
	DOMAIN_EXAM_TYPE,
	DOMAIN_HEADINGS,
	domainsForExamType,
	SCENARIO_PRIMARY_DOMAINS,
	SCENARIO_TITLES,
	validPairs,
} from "./exam-taxonomy";

const isValidPair = (domain: string, scenario: string | undefined): boolean =>
	scenario !== undefined &&
	(
		SCENARIO_PRIMARY_DOMAINS[
			scenario as keyof typeof SCENARIO_PRIMARY_DOMAINS
		] ?? []
	).includes(domain as never);

describe("validPairs", () => {
	it("contains only scenario/primary-domain combinations", () => {
		const pairs = validPairs();
		expect(pairs.length).toBeGreaterThan(0);
		for (const { domain, scenario } of pairs) {
			expect(isValidPair(domain, scenario)).toBe(true);
		}
	});

	it("covers every scenario and every Foundations domain at least once", () => {
		const pairs = validPairs();
		const scenarios = new Set(pairs.map((p) => p.scenario));
		const domains = new Set(pairs.map((p) => p.domain));
		expect(scenarios.size).toBe(Object.keys(SCENARIO_TITLES).length);
		expect(domains.size).toBe(domainsForExamType("foundations").length);
	});
});

describe("DOMAIN_EXAM_TYPE", () => {
	it("assigns every DOMAIN_ENUM value to an exam type", () => {
		for (const domain of DOMAIN_ENUM) {
			expect(DOMAIN_EXAM_TYPE[domain]).toBeDefined();
		}
	});

	it("has a matching DOMAIN_HEADINGS entry for every domain", () => {
		for (const domain of DOMAIN_ENUM) {
			expect(DOMAIN_HEADINGS[domain]).toMatch(/^Domain \d+:/);
		}
	});
});

describe("domainsForExamType", () => {
	it("partitions DOMAIN_ENUM exactly across the two exam types", () => {
		const foundations = domainsForExamType("foundations");
		const professional = domainsForExamType("professional");
		expect(foundations.length + professional.length).toBe(DOMAIN_ENUM.length);
		expect(new Set([...foundations, ...professional]).size).toBe(
			DOMAIN_ENUM.length,
		);
	});

	it("only returns professional domains for 'professional'", () => {
		for (const domain of domainsForExamType("professional")) {
			expect(domain.startsWith("pro-")).toBe(true);
		}
	});
});

describe("buildCombos", () => {
	it("returns exactly `count` combos, all valid", () => {
		const combos = buildCombos(5);
		expect(combos).toHaveLength(5);
		for (const combo of combos) {
			expect(isValidPair(combo.domain, combo.scenario)).toBe(true);
			expect(DIFFICULTY_ENUM).toContain(combo.difficulty);
		}
	});

	it("assigns only valid difficulty values", () => {
		// Difficulty is now random per combo, so we can only assert each value is
		// drawn from the allowed set — not that all three appear in a small batch.
		const combos = buildCombos(6);
		for (const combo of combos) {
			expect(DIFFICULTY_ENUM).toContain(combo.difficulty);
		}
	});

	it("produces distinct pairs while count <= number of valid pairs", () => {
		const total = validPairs().length;
		const combos = buildCombos(total);
		const keys = combos.map((c) => `${c.scenario}/${c.domain}`);
		expect(new Set(keys).size).toBe(total);
	});

	it("defaults to foundations when examType is omitted", () => {
		const combos = buildCombos(3);
		for (const combo of combos) {
			expect(DOMAIN_EXAM_TYPE[combo.domain]).toBe("foundations");
			expect(combo.scenario).toBeDefined();
		}
	});

	it("builds scenario-less professional combos", () => {
		const combos = buildCombos(5, "professional");
		expect(combos).toHaveLength(5);
		for (const combo of combos) {
			expect(DOMAIN_EXAM_TYPE[combo.domain]).toBe("professional");
			expect(combo.scenario).toBeUndefined();
			expect(DIFFICULTY_ENUM).toContain(combo.difficulty);
		}
	});

	it("produces distinct professional domains while count <= pool size", () => {
		const total = domainsForExamType("professional").length;
		const combos = buildCombos(total, "professional");
		expect(new Set(combos.map((c) => c.domain)).size).toBe(total);
	});
});
