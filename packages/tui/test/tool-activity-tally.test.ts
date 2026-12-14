import { describe, expect, it } from "bun:test";
import type { AssistantMessage, Usage } from "@oh-my-pi/pi-ai";
import { requestFooterInput, TurnActivityTally } from "../../coding-agent/src/session/transcript/request-footer";

const zeroUsage: Usage = {
	input: 0,
	output: 0,
	cacheRead: 0,
	cacheWrite: 0,
	totalTokens: 0,
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
};

function activity(name: string, args: Record<string, unknown> = {}): string | undefined {
	const message: AssistantMessage = {
		role: "assistant",
		content: [{ type: "toolCall", id: "call", name, arguments: args }],
		api: "anthropic-messages",
		provider: "anthropic",
		model: "claude-sonnet-4-5",
		stopReason: "stop",
		usage: zeroUsage,
		timestamp: 1,
	};
	return requestFooterInput(message, {}, {
		showUsage: false,
		items: new Set(),
		hideToolActivity: true,
		turnActivity: new TurnActivityTally(),
	})?.activity;
}

describe("tool activity taxonomy", () => {
	it("summarizes built-in calls in semantic buckets", () => {
		const groups = {
			agent: ["task", "vibe_spawn"],
			edit: ["edit", "apply_patch", "ast_edit", "write"],
			command: ["bash", "eval", "debug"],
			search: ["grep", "glob", "find", "ast_grep", "web_search", "recall", "lsp"],
			read: ["read"],
		};
		for (const [kind, names] of Object.entries(groups)) {
			for (const name of names) expect(activity(name)).toBe(`1 ${kind}`);
		}
		expect(activity("read", { path: "https://example.com" })).toBe("1 read");
	});

	it("classifies rename actions as edits, including persisted device writes", () => {
		for (const action of ["references", "rename", "rename_file"]) {
			const expected = action === "references" ? "1 search" : "1 edit";
			expect(activity("lsp", { action })).toBe(expected);
			expect(activity("write", { path: "xd://lsp", content: JSON.stringify({ action }) })).toBe(expected);
		}
		expect(activity("write", { path: "xd://task", content: '{"tasks":[{},{},{}]}' })).toBe("3 agents");
	});

	it("counts task batch members rather than the dispatch call", () => {
		expect(activity("task", { task: "single" })).toBe("1 agent");
		expect(activity("task", { tasks: [{}, {}, {}, {}] })).toBe("4 agents");
		expect(activity("task", { tasks: [] })).toBeUndefined();
	});

	it("leaves messaging, lifecycle and memory mutations as generic calls", () => {
		for (const name of [
			"retain", "reflect", "wait", "todo", "ask", "think", "yield", "github",
			"vibe_send", "vibe_wait", "vibe_kill", "vibe_list",
		]) expect(activity(name)).toBe("1 tool call");
		for (const path of ["agent://peer", "proc://job", "cfg://settings", "xd://unregistered", "xd://retain"]) {
			expect(activity("write", { path, content: "{}" })).toBe("1 tool call");
		}
	});
});
