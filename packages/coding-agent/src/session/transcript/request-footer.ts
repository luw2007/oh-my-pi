import type { AgentTool } from "@oh-my-pi/pi-agent-core";
import type { AssistantMessage } from "@oh-my-pi/pi-ai";
import { formatCount, isRecord, parseStreamingJson } from "@oh-my-pi/pi-utils";
import {
	type RequestUsage,
	requestUsage,
	showsUsage,
	type TurnUsageSummary,
	type UsageItem,
} from "../../modes/view-model/overlays/usage-row";
import { toolRenderName } from "./tool-execution";
import { assistantUsageIsBilled } from "./transcript-render-helpers";

export interface RequestFooterLookup {
	getTool?: (name: string) => AgentTool | undefined;
	isBuiltInTool?: (name: string) => boolean;
}

const TOOL_ACTIVITY_KINDS = ["agent", "edit", "command", "search", "read"] as const;
type ToolActivityKind = (typeof TOOL_ACTIVITY_KINDS)[number];
interface ActivityCount {
	kind: ToolActivityKind;
	count?: number;
}

/** Final call arguments classify activity independently of the transcript presenter. */
function toolActivity(name: string, args: unknown, lookup: RequestFooterLookup): ActivityCount | undefined {
	if (lookup.isBuiltInTool?.(name) === false) return undefined;
	const record = isRecord(args) ? args : undefined;
	switch (name) {
		case "task":
			return { kind: "agent", count: Array.isArray(record?.tasks) ? record.tasks.length : 1 };
		case "vibe_spawn":
			return { kind: "agent" };
		case "edit":
		case "apply_patch":
		case "ast_edit":
			return { kind: "edit" };
		case "bash":
		case "eval":
		case "debug":
			return { kind: "command" };
		case "find":
		case "glob":
		case "grep":
		case "ast_grep":
		case "web_search":
		case "recall":
			return { kind: "search" };
		case "read":
			return { kind: "read" };
		case "lsp":
			return { kind: record?.action === "rename" || record?.action === "rename_file" ? "edit" : "search" };
		case "write": {
			const path = typeof record?.file_path === "string"
				? record.file_path
				: typeof record?.path === "string" ? record.path : "";
			if (/^(agent|proc|cfg):\/\//.test(path)) return undefined;
			// Old transcripts can still contain device writes; live command transport uses bash.
			if (path.startsWith("xd://")) {
				const device = path.slice(5).split(/[/?#]/, 1)[0];
				const inner = typeof record?.content === "string" ? parseStreamingJson(record.content) : record?.content;
				return device && device !== "write" ? toolActivity(device, inner, lookup) : undefined;
			}
			return { kind: "edit" };
		}
	}
	return undefined;
}

/** One request's metrics and the running activity of its logical turn. */
export interface RequestFooterInput extends RequestUsage {
	readonly activity?: string;
	readonly continuesTurn?: boolean;
	readonly activityTurnId?: string;
	readonly turnUsage?: TurnUsageSummary;
}

const NO_USAGE_ITEMS: ReadonlySet<UsageItem> = new Set();

/**
 * Sums the tool calls of one logical turn: consecutive `toolUse` requests up to
 * the terminal stop. Final arguments only; progress frames and tool results
 * never affect accounting.
 */
export class TurnActivityTally {
	#counts = new Map<ToolActivityKind | "tool call", number>();
	#shown = false;
	#activityTurnId: string | undefined;

	/** Drop a partial turn (a new prompt, a rebuild). */
	reset(): void {
		this.#counts.clear();
		this.#shown = false;
		this.#activityTurnId = undefined;
	}

	/** Fold in one request; a stop the agent loop will not continue closes the turn after reporting it. */
	add(
		message: AssistantMessage,
		lookup: RequestFooterLookup,
		omitActivity?: boolean,
	): { activity: string | undefined; continuesTurn: boolean; activityTurnId: string | undefined } {
		// Only a request that already showed a summary leaves a partial one to supersede.
		const continuesTurn = this.#shown;
		if (!omitActivity) {
			for (const call of message.content) {
				if (call.type !== "toolCall") continue;
				this.#activityTurnId ??= call.id;
				const name = toolRenderName(call.name, lookup.getTool?.(call.name));
				const tally = toolActivity(name, call.arguments, lookup);
				const kind = tally?.kind ?? "tool call";
				this.#counts.set(kind, (this.#counts.get(kind) ?? 0) + (tally?.count ?? 1));
			}
		}
		const activity =
			[...TOOL_ACTIVITY_KINDS, "tool call" as const]
				.flatMap(kind => {
					const count = this.#counts.get(kind) ?? 0;
					return count > 0 ? [formatCount(kind, count)] : [];
				})
				.join(" · ") || undefined;
		this.#shown = activity !== undefined;
		// Mirrors the agent loop's `runnableStop`: `toolUse` and `stop` with calls run tools and continue the turn.
		const turnOpen =
			(message.stopReason === "toolUse" || message.stopReason === "stop") &&
			message.content.some(block => block.type === "toolCall");
		const activityTurnId = this.#activityTurnId;
		if (!turnOpen) this.reset();
		return { activity, continuesTurn, activityTurnId };
	}
}

/** `turnActivity` accumulates across the turn's requests; `activity` is the turn's running total. */
export function requestFooterInput(
	message: AssistantMessage,
	lookup: RequestFooterLookup,
	options: {
		showUsage: boolean;
		items: ReadonlySet<UsageItem>;
		turnStartedAt?: number;
		turnUsage?: TurnUsageSummary;
		omitActivity?: boolean;
		turnActivity: TurnActivityTally;
		hideToolActivity: boolean;
	},
): RequestFooterInput | undefined {
	const { activity, continuesTurn, activityTurnId } = options.turnActivity.add(message, lookup, options.omitActivity);
	const request = options.showUsage && assistantUsageIsBilled(message.usage)
		? requestUsage(message, options.turnStartedAt, options.items)
		: undefined;
	const shownActivity = options.hideToolActivity ? activity : undefined;
	const turnUsage = showsUsage(options.items, "turn") ? options.turnUsage : undefined;
	if (!shownActivity && !request && !turnUsage) return undefined;
	return {
		usage: message.usage,
		items: turnUsage ? options.items : NO_USAGE_ITEMS,
		...request,
		activity: shownActivity,
		continuesTurn,
		activityTurnId,
		durationMs: message.duration,
		ttftMs: message.ttft,
		timestamp: message.timestamp,
		turnUsage,
	};
}
