import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
	function MockAnthropic(
		this: { _apiKey?: string | null; _authToken?: string | null },
		opts: { apiKey?: string | null; authToken?: string | null },
	) {
		this._apiKey = opts.apiKey;
		this._authToken = opts.authToken;
	}
	function MockAnthropicBedrockMantle(this: { _bedrock: true }) {
		this._bedrock = true;
	}
	return {
		AnthropicConstructor: vi.fn(MockAnthropic),
		AnthropicBedrockConstructor: vi.fn(MockAnthropicBedrockMantle),
	};
});

vi.mock("@anthropic-ai/sdk", () => ({
	default: mocks.AnthropicConstructor,
}));

vi.mock("@anthropic-ai/bedrock-sdk", () => ({
	AnthropicBedrockMantle: mocks.AnthropicBedrockConstructor,
}));

async function loadSubject() {
	return import("./anthropic");
}

describe("getDefaultModel", () => {
	beforeEach(() => {
		vi.resetModules();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('returns "claude-sonnet-4-6" when ANTHROPIC_MODEL is not set', async () => {
		const saved = process.env.ANTHROPIC_MODEL;
		delete process.env.ANTHROPIC_MODEL;
		try {
			const { getDefaultModel } = await loadSubject();
			expect(getDefaultModel()).toBe("claude-sonnet-4-6");
		} finally {
			if (saved !== undefined) process.env.ANTHROPIC_MODEL = saved;
		}
	});

	it("returns the value of ANTHROPIC_MODEL when set to a non-empty string", async () => {
		vi.stubEnv("ANTHROPIC_MODEL", "claude-opus-4-8");
		const { getDefaultModel } = await loadSubject();
		expect(getDefaultModel()).toBe("claude-opus-4-8");
	});

	it("returns ANTHROPIC_BEDROCK_MODEL on the Bedrock route, ignoring ANTHROPIC_MODEL", async () => {
		vi.stubEnv("AWS_BEARER_TOKEN_BEDROCK", "bedrock-key");
		vi.stubEnv("ANTHROPIC_BEDROCK_MODEL", "anthropic.claude-sonnet-5");
		vi.stubEnv("ANTHROPIC_MODEL", "claude-opus-4-8");
		const { getDefaultModel } = await loadSubject();
		expect(getDefaultModel()).toBe("anthropic.claude-sonnet-5");
	});

	it("throws a descriptive error on the Bedrock route when ANTHROPIC_BEDROCK_MODEL is unset", async () => {
		vi.stubEnv("AWS_BEARER_TOKEN_BEDROCK", "bedrock-key");
		const saved = process.env.ANTHROPIC_BEDROCK_MODEL;
		delete process.env.ANTHROPIC_BEDROCK_MODEL;
		try {
			const { getDefaultModel } = await loadSubject();
			expect(() => getDefaultModel()).toThrow(/ANTHROPIC_BEDROCK_MODEL/);
		} finally {
			if (saved !== undefined) process.env.ANTHROPIC_BEDROCK_MODEL = saved;
		}
	});
});

describe("getDefaultConcurrency", () => {
	beforeEach(() => {
		vi.resetModules();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("returns 5 when QUESTION_GEN_CONCURRENCY is not set", async () => {
		const saved = process.env.QUESTION_GEN_CONCURRENCY;
		delete process.env.QUESTION_GEN_CONCURRENCY;
		try {
			const { getDefaultConcurrency } = await loadSubject();
			expect(getDefaultConcurrency()).toBe(5);
		} finally {
			if (saved !== undefined) process.env.QUESTION_GEN_CONCURRENCY = saved;
		}
	});

	it("returns the integer value of QUESTION_GEN_CONCURRENCY when set", async () => {
		vi.stubEnv("QUESTION_GEN_CONCURRENCY", "10");
		const { getDefaultConcurrency } = await loadSubject();
		expect(getDefaultConcurrency()).toBe(10);
	});

	it("falls back to 5 when QUESTION_GEN_CONCURRENCY is a non-integer string", async () => {
		vi.stubEnv("QUESTION_GEN_CONCURRENCY", "abc");
		const { getDefaultConcurrency } = await loadSubject();
		expect(getDefaultConcurrency()).toBe(5);
	});

	it("falls back to 5 when QUESTION_GEN_CONCURRENCY is a float", async () => {
		vi.stubEnv("QUESTION_GEN_CONCURRENCY", "2.5");
		const { getDefaultConcurrency } = await loadSubject();
		expect(getDefaultConcurrency()).toBe(5);
	});

	it("falls back to 5 when QUESTION_GEN_CONCURRENCY is zero", async () => {
		vi.stubEnv("QUESTION_GEN_CONCURRENCY", "0");
		const { getDefaultConcurrency } = await loadSubject();
		expect(getDefaultConcurrency()).toBe(5);
	});

	it("falls back to 5 when QUESTION_GEN_CONCURRENCY is negative", async () => {
		vi.stubEnv("QUESTION_GEN_CONCURRENCY", "-3");
		const { getDefaultConcurrency } = await loadSubject();
		expect(getDefaultConcurrency()).toBe(5);
	});
});

describe("getAnthropic", () => {
	beforeEach(() => {
		vi.resetModules();
		mocks.AnthropicConstructor.mockClear();
		mocks.AnthropicBedrockConstructor.mockClear();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("throws a descriptive error when neither credential is set", async () => {
		const savedApiKey = process.env.ANTHROPIC_API_KEY;
		const savedBedrock = process.env.AWS_BEARER_TOKEN_BEDROCK;
		delete process.env.ANTHROPIC_API_KEY;
		delete process.env.AWS_BEARER_TOKEN_BEDROCK;
		try {
			const { getAnthropic } = await loadSubject();
			expect(() => getAnthropic()).toThrow(
				/AWS_BEARER_TOKEN_BEDROCK.*ANTHROPIC_API_KEY/,
			);
		} finally {
			if (savedApiKey !== undefined)
				process.env.ANTHROPIC_API_KEY = savedApiKey;
			if (savedBedrock !== undefined)
				process.env.AWS_BEARER_TOKEN_BEDROCK = savedBedrock;
		}
	});

	it("routes to AnthropicBedrock when AWS_BEARER_TOKEN_BEDROCK is set", async () => {
		vi.stubEnv("AWS_BEARER_TOKEN_BEDROCK", "bedrock-key");
		const { getAnthropic } = await loadSubject();
		const client = getAnthropic();
		expect(client).toBeDefined();
		expect(mocks.AnthropicBedrockConstructor).toHaveBeenCalledTimes(1);
		expect(mocks.AnthropicConstructor).not.toHaveBeenCalled();
	});

	it("prefers Bedrock when both AWS_BEARER_TOKEN_BEDROCK and ANTHROPIC_API_KEY are set", async () => {
		vi.stubEnv("AWS_BEARER_TOKEN_BEDROCK", "bedrock-key");
		vi.stubEnv("ANTHROPIC_API_KEY", "sk-ant-api03-abc123");
		const { getAnthropic } = await loadSubject();
		getAnthropic();
		expect(mocks.AnthropicBedrockConstructor).toHaveBeenCalledTimes(1);
		expect(mocks.AnthropicConstructor).not.toHaveBeenCalled();
	});

	it("returns an Anthropic client when ANTHROPIC_API_KEY is set", async () => {
		vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
		const { getAnthropic } = await loadSubject();
		const client = getAnthropic();
		expect(client).toBeDefined();
		expect(mocks.AnthropicConstructor).toHaveBeenCalledWith({
			apiKey: "test-key",
		});
	});

	it("authenticates a Console API key via apiKey (x-api-key auth)", async () => {
		vi.stubEnv("ANTHROPIC_API_KEY", "sk-ant-api03-abc123");
		const { getAnthropic } = await loadSubject();
		getAnthropic();
		expect(mocks.AnthropicConstructor).toHaveBeenCalledWith({
			apiKey: "sk-ant-api03-abc123",
		});
	});

	it("authenticates a `claude setup-token` OAuth token via authToken (Bearer auth)", async () => {
		vi.stubEnv("ANTHROPIC_API_KEY", "sk-ant-oat01-abc123");
		const { getAnthropic } = await loadSubject();
		getAnthropic();
		expect(mocks.AnthropicConstructor).toHaveBeenCalledWith({
			apiKey: null,
			authToken: "sk-ant-oat01-abc123",
		});
	});

	it("returns the same singleton instance on repeated calls", async () => {
		vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
		const { getAnthropic } = await loadSubject();
		const first = getAnthropic();
		const second = getAnthropic();
		expect(first).toBe(second);
		expect(mocks.AnthropicConstructor).toHaveBeenCalledTimes(1);
	});
});
