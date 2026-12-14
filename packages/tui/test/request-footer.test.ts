import { describe, expect, it } from "bun:test";
import type { AgentTool } from "@oh-my-pi/pi-agent-core";
import type { AssistantMessage, Usage } from "@oh-my-pi/pi-ai";
import {
	requestFooterInput,
	TurnActivityTally,
	type RequestFooterLookup,
} from "../../coding-agent/src/session/transcript/request-footer";
import { USAGE_ITEMS } from "../../coding-agent/src/modes/view-model/overlays/usage-row";

const zeroUsage: Usage = {
	input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
};
const billedUsage: Usage = {
	input: 100, output: 20, cacheRead: 0, cacheWrite: 0, totalTokens: 120,
	cost: { input: 0.01, output: 0.01, cacheRead: 0, cacheWrite: 0, total: 0.02 },
};
const items = new Set(USAGE_ITEMS.filter(item => item.startsWith("request.")));

function assistant(
	content: AssistantMessage["content"],
	usage = zeroUsage,
	stopReason: AssistantMessage["stopReason"] = "stop",
): AssistantMessage {
	return {
		role: "assistant", content, api: "anthropic-messages", provider: "anthropic",
		model: "claude-sonnet-4-5", stopReason, usage, timestamp: 1,
	};
}

function call(name: string, args: Record<string, unknown> = {}): AssistantMessage["content"][number] {
	return { type: "toolCall", id: name, name, arguments: args };
}

function footer(
	message: AssistantMessage,
	lookup: RequestFooterLookup = {},
	options: Partial<Parameters<typeof requestFooterInput>[2]> = {},
) {
	return requestFooterInput(message, lookup, {
		showUsage: true, items, hideToolActivity: true, turnActivity: new TurnActivityTally(), ...options,
	});
}

describe("requestFooterInput", () => {
	it("resolves edit aliases and orders batch activity without a redundant total", () => {
		const input = footer(assistant([
			call("mcp__server__unknown"), call("read"), call("grep"), call("bash"),
			call("wire_patch"), call("task", { tasks: [{ task: "one" }, { task: "two" }] }),
		]), {
			getTool: name => name === "wire_patch" ? ({ name: "apply_patch" } as unknown as AgentTool) : undefined,
		});
		expect(input?.activity).toBe("2 agents · 1 edit · 1 command · 1 search · 1 read · 1 tool call");
	});

	it("counts custom built-in shadows and unknown MCP tools as generic calls", () => {
		const input = footer(assistant([call("custom_read"), call("mcp__server__unknown")]), {
			getTool: name => name === "custom_read" ? ({ name: "read" } as unknown as AgentTool) : undefined,
			isBuiltInTool: () => false,
		});
		expect(input?.activity).toBe("2 tool calls");
	});

	it("hides request metrics without losing activity and hides activity without losing billed metrics", () => {
		const message = assistant([call("read")], billedUsage);
		const activityOnly = footer(message, {}, { showUsage: false });
		expect(activityOnly?.activity).toBe("1 read");
		expect([...activityOnly!.items]).toEqual([]);
		const usageOnly = footer(message, {}, { omitActivity: true });
		expect(usageOnly?.activity).toBeUndefined();
		expect(usageOnly?.usage).toEqual(billedUsage);
		expect(usageOnly?.items).toEqual(items);
		expect(footer(message, {}, { hideToolActivity: false })?.activity).toBeUndefined();
	});

	it("omits unbilled text and does not count normalized stripped calls", () => {
		const message = assistant([{ type: "text", text: "done" }]);
		expect(footer(message)).toBeUndefined();
		expect(footer(Object.assign(message, { strippedToolCalls: 2 }))).toBeUndefined();
	});

	it("accumulates finalized calls until a logical turn ends, then starts a new summary", () => {
		const turnActivity = new TurnActivityTally();
		const messages = [
			assistant([call("read")], billedUsage, "toolUse"),
			assistant([call("bash")], billedUsage, "toolUse"),
			assistant([{ type: "text", text: "done" }], billedUsage),
			assistant([call("read")], billedUsage),
		];
		const inputs = messages.map(message => footer(message, {}, { showUsage: false, turnActivity }));
		expect(inputs.map(input => input?.activity)).toEqual([
			"1 read", "1 command · 1 read", "1 command · 1 read", "1 read",
		]);
		expect(inputs.map(input => input?.continuesTurn)).toEqual([false, true, true, false]);
	});

	it("does not carry an interrupted turn's activity into a reset turn", () => {
		const turnActivity = new TurnActivityTally();
		const first = footer(assistant([call("read")], zeroUsage, "toolUse"), {}, { showUsage: false, turnActivity });
		turnActivity.reset();
		const next = footer(assistant([call("bash")]), {}, { showUsage: false, turnActivity });
		expect(first?.activity).toBe("1 read");
		expect(first?.activityTurnId).toBe("read");
		expect(next?.activity).toBe("1 command");
		expect(next?.continuesTurn).toBe(false);
		expect(next?.activityTurnId).toBe("bash");
	});

	it("treats a runnable stop with calls as continuation but ends an errored turn", () => {
		const turnActivity = new TurnActivityTally();
		const input = (message: AssistantMessage) => footer(message, {}, { showUsage: false, turnActivity });
		expect(input(assistant([call("read")]))?.activityTurnId).toBe("read");
		const second = input(assistant([call("bash")]));
		expect(second?.activity).toBe("1 command · 1 read");
		expect(second?.continuesTurn).toBe(true);
		expect(second?.activityTurnId).toBe("read");
		expect(input(assistant([{ type: "text", text: "done" }], billedUsage))?.activity).toBe("1 command · 1 read");
		const error = input(assistant([call("read")], zeroUsage, "error"));
		expect(error?.activity).toBe("1 read");
		expect(error?.continuesTurn).toBe(false);
		const next = input(assistant([call("bash")]));
		expect(next?.activity).toBe("1 command");
		expect(next?.continuesTurn).toBe(false);
	});
});
