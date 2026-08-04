import { describe, expect, it } from "vitest";
import type { QuestionCombo } from "./exam-taxonomy";
import { parseQuestion } from "./question-generator";

const combo: QuestionCombo = {
	domain: "tool-design-mcp",
	scenario: "customer-support-agent",
	difficulty: "medium",
};

const valid = {
	question:
		"Production logs show the agent misroutes order lookups. What is the most effective first step?",
	difficulty: "medium",
	domain: "tool-design-mcp",
	scenario: "customer-support-agent",
	alternatives: { a: "Option A", b: "Option B", c: "Option C", d: "Option D" },
	correct_alternative: "b",
	insights: {
		a: "Wrong because A.",
		b: "Correct because B.",
		c: "Wrong because C.",
		d: "Wrong because D.",
	},
};

describe("parseQuestion", () => {
	it("accepts a well-formed question matching the combo", () => {
		const result = parseQuestion(valid, combo);
		expect(result.correct_alternative).toBe("b");
		expect(Object.keys(result.alternatives)).toEqual(["a", "b", "c", "d"]);
		expect(result.domain).toBe("tool-design-mcp");
	});

	it("rejects a difficulty that does not match the requested combo", () => {
		expect(() =>
			parseQuestion({ ...valid, difficulty: "hard" }, combo),
		).toThrow(/difficulty/);
	});

	it("rejects a domain that does not match the requested combo", () => {
		expect(() =>
			parseQuestion({ ...valid, domain: "prompt-engineering" }, combo),
		).toThrow(/domain/);
	});

	it("rejects when correct_alternative is not one of a–d", () => {
		expect(() =>
			parseQuestion({ ...valid, correct_alternative: "e" }, combo),
		).toThrow(/correct_alternative/);
	});

	it("rejects a missing alternative option", () => {
		const missing = { ...valid, alternatives: { a: "A", b: "B", c: "C" } };
		expect(() => parseQuestion(missing, combo)).toThrow(/alternatives\.d/);
	});

	it("rejects an extra alternative key beyond a–d", () => {
		const extra = {
			...valid,
			alternatives: { ...valid.alternatives, e: "extra" },
		};
		expect(() => parseQuestion(extra, combo)).toThrow(/unexpected key/);
	});

	it("rejects insights with an empty entry", () => {
		const blank = { ...valid, insights: { ...valid.insights, c: "" } };
		expect(() => parseQuestion(blank, combo)).toThrow(/insights\.c/);
	});

	it("rejects non-object input", () => {
		expect(() => parseQuestion(null, combo)).toThrow();
		expect(() => parseQuestion("nope", combo)).toThrow();
	});
});

describe("parseQuestion — scenario-less combo (Professional/CCAR-P)", () => {
	const proCombo: QuestionCombo = {
		domain: "pro-integration",
		difficulty: "medium",
	};

	const proValid = {
		question:
			"An agent has grown to 45 registered tools spanning six business domains and tool-selection accuracy has dropped. What should the architect do first?",
		difficulty: "medium",
		domain: "pro-integration",
		alternatives: {
			a: "Option A",
			b: "Option B",
			c: "Option C",
			d: "Option D",
		},
		correct_alternative: "d",
		insights: {
			a: "Wrong because A.",
			b: "Wrong because B.",
			c: "Wrong because C.",
			d: "Correct because D.",
		},
	};

	it("accepts a well-formed question with no scenario field", () => {
		const result = parseQuestion(proValid, proCombo);
		expect(result.domain).toBe("pro-integration");
		expect(result.scenario).toBeUndefined();
	});

	it("rejects a question that returns a scenario when none was requested", () => {
		expect(() =>
			parseQuestion(
				{ ...proValid, scenario: "customer-support-agent" },
				proCombo,
			),
		).toThrow(/scenario/);
	});
});

describe("parseQuestion — recovers leaked <parameter> tag format", () => {
	// Reproduces a real malformed tool call observed from Claude Sonnet 5 via
	// the Bedrock Mantle route: `alternatives`/`insights` arrived as a string
	// containing leaked internal tool-call XML syntax instead of a JSON object.
	const leakedAlternatives =
		'\n<parameter name="a">Option A text<parameter name="b">Option B text<parameter name="c">Option C text<parameter name="d">Option D text';

	it("recovers alternatives from the leaked tag string", () => {
		const result = parseQuestion(
			{ ...valid, alternatives: leakedAlternatives },
			combo,
		);
		expect(result.alternatives).toEqual({
			a: "Option A text",
			b: "Option B text",
			c: "Option C text",
			d: "Option D text",
		});
	});

	it("recovers insights from the leaked tag string", () => {
		const leakedInsights =
			'<parameter name="a">Why A</parameter><parameter name="b">Why B</parameter><parameter name="c">Why C</parameter><parameter name="d">Why D</parameter>';
		const result = parseQuestion({ ...valid, insights: leakedInsights }, combo);
		expect(result.insights).toEqual({
			a: "Why A",
			b: "Why B",
			c: "Why C",
			d: "Why D",
		});
	});

	it("still enforces missing-key validation on a recovered map", () => {
		const missingD =
			'<parameter name="a">A</parameter><parameter name="b">B</parameter><parameter name="c">C</parameter>';
		expect(() =>
			parseQuestion({ ...valid, alternatives: missingD }, combo),
		).toThrow(/alternatives\.d/);
	});

	it("still rejects a plain string with no recognizable tag structure", () => {
		expect(() =>
			parseQuestion({ ...valid, alternatives: "just a plain string" }, combo),
		).toThrow(/alternatives.*must be an object/);
	});
});
