/**
 * Anthropic API client + generation-agent configuration.
 *
 * The question-generation agent (lib/question-generator.ts) is the only consumer
 * today. Config is read from the environment so the same code works from the CLI
 * runner and, later, from app/server code. See .env.example.
 */

import { AnthropicBedrockMantle } from "@anthropic-ai/bedrock-sdk";
import Anthropic from "@anthropic-ai/sdk";

/** Sensible default when ANTHROPIC_MODEL is unset. */
const DEFAULT_MODEL = "claude-sonnet-4-6";
/** Number of generation agents to run in parallel when not overridden. */
const DEFAULT_CONCURRENCY = 5;

let client: Anthropic | AnthropicBedrockMantle | null = null;

/** Prefix on OAuth tokens issued by `claude setup-token` (Bearer auth), as opposed to a Console API key (x-api-key auth). */
const OAUTH_TOKEN_PREFIX = "sk-ant-oat";

/**
 * Whether to route through AWS Bedrock instead of the direct Anthropic API.
 * Signaled purely by the presence of AWS_BEARER_TOKEN_BEDROCK (AWS's own env var
 * name for its Bedrock API key bearer-token feature) — if set, it takes priority
 * over ANTHROPIC_API_KEY, since setting it is a deliberate choice to use Bedrock.
 */
function isBedrockRoute(): boolean {
	return Boolean(process.env.AWS_BEARER_TOKEN_BEDROCK);
}

/**
 * Returns a singleton Anthropic-compatible client. Throws a clear error if the
 * required credential for the active route is missing, rather than failing deep
 * inside an API call.
 *
 * Two delivery routes, chosen automatically by which credential is present:
 *
 * - AWS Bedrock: set AWS_BEARER_TOKEN_BEDROCK (a Bedrock API key — the bearer-
 *   token credential, not classic IAM access-key/secret-key pairs). Uses
 *   AnthropicBedrockMantle, which targets the Anthropic-Messages-API-compatible
 *   `bedrock-mantle.{region}.api.aws` endpoint (only `messages`/`beta.messages`
 *   are supported there) — NOT `AnthropicBedrock`, which targets the classic
 *   Converse/InvokeModel-style `bedrock-runtime` endpoint and doesn't understand
 *   Messages-shaped requests, failing with a 200 OK wrapping a Coral
 *   `UnknownOperationException` body rather than a normal error. Reads
 *   AWS_REGION (or AWS_DEFAULT_REGION) directly from the environment — unlike
 *   AnthropicBedrock, AnthropicBedrockMantle does NOT default this to
 *   us-east-1; it throws a clear error if neither is set.
 * - Direct Anthropic API: ANTHROPIC_API_KEY accepts either a Console API key
 *   (sk-ant-api03-...), sent as the x-api-key header, or a Claude Code /
 *   subscription-plan OAuth token from `claude setup-token` (sk-ant-oat...),
 *   which authenticates via Bearer auth instead — passing an OAuth token as
 *   apiKey (or a Console key as authToken) fails with a 401.
 */
export function getAnthropic(): Anthropic | AnthropicBedrockMantle {
	if (!client) {
		if (isBedrockRoute()) {
			client = new AnthropicBedrockMantle();
		} else {
			const key = process.env.ANTHROPIC_API_KEY;
			if (!key) {
				throw new Error(
					"Neither AWS_BEARER_TOKEN_BEDROCK nor ANTHROPIC_API_KEY is set. Copy .env.example to .env.local and add one of them.",
				);
			}
			client = key.startsWith(OAUTH_TOKEN_PREFIX)
				? new Anthropic({ apiKey: null, authToken: key })
				: new Anthropic({ apiKey: key });
		}
	}
	return client;
}

/**
 * The model the agent should use. On the Bedrock route (via AnthropicBedrockMantle)
 * this is a bare, anthropic.-prefixed model ID (e.g. anthropic.claude-sonnet-5) —
 * NOT a cross-region inference profile ID or ARN; those belong to the older,
 * unrelated Converse/InvokeModel bedrock-runtime API. See the "Supported models"
 * table at platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock
 * for current IDs. ANTHROPIC_BEDROCK_MODEL is required on this route — we won't
 * guess one, since it changes as new models ship. On the direct API route,
 * behavior is unchanged: ANTHROPIC_MODEL or the default.
 */
export function getDefaultModel(): string {
	if (isBedrockRoute()) {
		const model = process.env.ANTHROPIC_BEDROCK_MODEL;
		if (!model) {
			throw new Error(
				"ANTHROPIC_BEDROCK_MODEL is not set. Claude in Amazon Bedrock (the Mantle Messages API) uses a bare anthropic.<model-name> ID, e.g. anthropic.claude-sonnet-5 — not a cross-region inference profile ARN. See the Supported models table at platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock.",
			);
		}
		return model;
	}
	return process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL;
}

/** Default batch parallelism: QUESTION_GEN_CONCURRENCY or the default. */
export function getDefaultConcurrency(): number {
	const raw = Number(process.env.QUESTION_GEN_CONCURRENCY);
	return Number.isInteger(raw) && raw > 0 ? raw : DEFAULT_CONCURRENCY;
}
