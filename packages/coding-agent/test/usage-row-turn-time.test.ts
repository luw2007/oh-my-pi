import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "bun:test";
import { Agent, type AgentMessage } from "@oh-my-pi/pi-agent-core";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { Effort } from "@oh-my-pi/pi-catalog/effort";
import { createMockModel } from "@oh-my-pi/pi-ai/providers/mock";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { resetSettingsForTest, Settings, settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import type { ExtensionRunner } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/runner";
import { EventController } from "@oh-my-pi/pi-coding-agent/modes/controllers/event-controller";
import { cfgDisplayShowTokenUsage, cfgDisplayUsageItems } from "@oh-my-pi/pi-coding-agent/modes/settings";
import { formatUsageModel, requestUsage, USAGE_ITEMS } from "@oh-my-pi/pi-coding-agent/modes/view-model/overlays/usage-row";
import type { InteractiveModeContext } from "@oh-my-pi/pi-coding-agent/modes/types";
import { UiHelpers } from "@oh-my-pi/pi-coding-agent/modes/utils/ui-helpers";
import { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
import { convertToLlm } from "@oh-my-pi/pi-coding-agent/session/messages";
import { isTranscriptEntry, type SessionContext } from "@oh-my-pi/pi-coding-agent/session/session-context";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { removeSyncWithRetries, TempDir } from "@oh-my-pi/pi-utils";
import { usageMetrics } from "../src/ui/overlays/panels/usage-row";
import { createAssistantMessage, createInMemoryAuthStorage } from "./helpers/agent-session-setup";
import { createInteractiveModeContext, renderTranscript } from "./helpers/interactive-mode-context";

// 60s of elapsed: 30s between the prompt and the final response's creation,
// plus a 30s provider request — formatDuration renders this as "1m".
const PROMPT_AT = new Date(2026, 0, 2, 3, 4, 5).getTime();
const RESPONSE_CREATED_AT = PROMPT_AT + 30_000;
const REQUEST_DURATION_MS = 30_000;
const USAGE_LABEL = "4.2K";
const TURN_ELAPSED_LABEL = "Δ 1m";

type AssistantFixture = Extract<AgentMessage, { role: "assistant" }>;

function assistantMessage(overrides: Partial<AssistantFixture> = {}): AssistantFixture {
	const message = createAssistantMessage("done");
	return {
		...message,
		model: "claude-sonnet-4-5",
		usage: { ...message.usage, input: 4242, output: 7, totalTokens: 4249 },
		timestamp: RESPONSE_CREATED_AT,
		duration: REQUEST_DURATION_MS,
		completedAt: PROMPT_AT + 60_000,
		...overrides,
	};
}

const userMessage = (): Extract<AgentMessage, { role: "user" }> => ({ role: "user", content: "build it", timestamp: PROMPT_AT });
const developer = (synthetic: boolean, userInitiated?: boolean): AgentMessage => ({
	role: "developer",
	content: "continue",
	synthetic,
	userInitiated,
	timestamp: userInitiated ? PROMPT_AT : RESPONSE_CREATED_AT + 5_000,
});
const userPrompt = (customType: "skill-prompt" | "collab-prompt"): AgentMessage => ({
	role: "custom",
	customType,
	attribution: "user",
	content: "build it",
	display: customType === "collab-prompt",
	timestamp: PROMPT_AT,
});
const elapsedRows = (text: string): string[] => text.match(/Δ [^\s]+/g) ?? [];

const transcriptText = (ctx: InteractiveModeContext): string => renderTranscript(ctx).join("\n");

describe("usage row turn elapsed", () => {
	const ALL_USAGE = new Set(USAGE_ITEMS);
	const { usage } = assistantMessage();

	it("renders a sanitized resolved model and omits missing identities", () => {
		const values = (model?: string) => usageMetrics({ usage, items: ALL_USAGE, model }).map(metric => metric.value);
		expect(values("traex/openrouter-3o")).toContain("traex/openrouter-3o");
		expect(values("\u001b[31m").join(" ")).not.toContain("model ");
		expect(values("\u001b[31m").join(" ")).not.toContain("\u001b");
		expect(values().join(" ")).not.toContain("model ");
	});

	it("renders effective thinking effort after the requested model identity", () => {
		const label = formatUsageModel("codex_gpt", "gpt-5.6-terra", Effort.High);
		expect(label).toBe("codex_gpt/gpt-5.6-terra:high");
		expect(formatUsageModel("codex_gpt", "gpt-5.6-terra")).toBe("codex_gpt/gpt-5.6-terra");
		expect(usageMetrics({ usage, items: ALL_USAGE, model: label }).map(metric => metric.value)).toContain(label);
	});

	it("shows only Magpie's canonical served identity without inventing requested effort", () => {
		for (const actual of ["traex/gpt-5.6-luna:medium", "traex/gpt-5.6-luna"]) {
			const label = formatUsageModel("magpie", "group/iq-task", Effort.High, actual);
			expect(label).toBe(actual);
			expect(usageMetrics({ usage, items: ALL_USAGE, model: label }).map(metric => metric.value)).toContain(actual);
		}
		expect(formatUsageModel("magpie", "group/iq-task", Effort.High)).toBe("magpie/group/iq-task:high");
		expect(formatUsageModel("magpie", "group/iq-task", Effort.High, "gpt-5.6-luna")).toBe("magpie/group/iq-task:high");
		expect(formatUsageModel("openrouter", "requested", Effort.High, "traex/actual")).toBe("openrouter/requested:high");
	});

	it("projects the served model and effective effort through requestUsage", () => {
		const message = assistantMessage({ provider: "magpie", model: "group/iq-task", reasoningEffort: Effort.High, upstreamModel: "traex/gpt-5.6-luna:medium" });
		const request = requestUsage(message, PROMPT_AT, ALL_USAGE)!;
		expect(usageMetrics(request).map(metric => metric.value)).toContain("traex/gpt-5.6-luna:medium");
		expect(JSON.stringify(usageMetrics(request))).not.toContain("magpie/group/iq-task");
	});

	it("puts the bare-delta prompt→yield time right after the timestamp, apart from the ttft", () => {
		const metrics = usageMetrics({
			usage,
			durationMs: REQUEST_DURATION_MS,
			ttftMs: 6_700,
			timestamp: PROMPT_AT,
			turnElapsedMs: 60_000,
			items: ALL_USAGE,
		});
		expect(metrics.slice(0, 2)).toEqual([{ value: "2026-01-02 03:04:05" }, { value: TURN_ELAPSED_LABEL }]);
		expect(metrics).toContainEqual({ icon: "icon.time", value: "6.7s" });
	});

	it("omits the delta when no elapsed is supplied", () => {
		expect(usageMetrics({ usage, items: ALL_USAGE }).some(metric => metric.value.includes("Δ"))).toBe(false);
	});

	it("rounds fractional elapsed so the label never prints a raw float", () => {
		// `message.duration` comes from performance.now(); the combined value must
		// not leak the fraction into the label (roboomp: unstable oversized text).
		const values = usageMetrics({
			usage,
			turnElapsedMs: 347.28381699998863,
			items: ALL_USAGE,
		}).map(metric => metric.value);
		expect(values).toContain("Δ 347ms");
		expect(values.join(" ")).not.toContain("347.28381699998863");
	});
});

describe("transcript replay turn elapsed", () => {
	/** Replay `messages` with token usage shown and the turn time on or off; returns the transcript text. */
	function replay(messages: AgentMessage[], turnTime = true): string {
		const ctx = createInteractiveModeContext({
			settings: Settings.isolated({
				"display.usage.items": USAGE_ITEMS.filter(item => item.startsWith("request.") && (turnTime || item !== "request.delta")),
			}),
		});
		const helpers = new UiHelpers(ctx);
		ctx.addMessageToChat = message => helpers.addMessageToChat(message);
		helpers.renderSessionContext({ messages } as SessionContext);
		return transcriptText(ctx);
	}

	it("replays effective thinking effort in the latest request row", () => {
		expect(replay([userMessage(), assistantMessage({ reasoningEffort: Effort.High })], false)).toContain("anthropic/claude-sonnet-4-5:high");
	});

	it("replays Magpie's persisted served identity instead of its route and requested effort", async () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pi-magpie-replay-"));
		const manager = SessionManager.create(process.cwd(), dir);
		let reopened: SessionManager | undefined;
		try {
			manager.appendMessage(userMessage());
			manager.appendMessage(assistantMessage({ provider: "magpie", model: "group/iq-task", reasoningEffort: Effort.High, upstreamModel: "traex/gpt-5.6-luna:medium", upstreamProvider: "traex" }));
			await manager.ensureOnDisk();
			const file = manager.getSessionFile()!;
			await manager.close();
			reopened = await SessionManager.open(file, dir);
			const entries = reopened.getEntries();
			const messages = entries.filter(isTranscriptEntry).flatMap(entry => entry.type === "message" ? [entry.message] : []);
			const saved = messages.find(message => message.role === "assistant");
			expect(saved?.role === "assistant" && saved.upstreamProvider).toBe("traex");
			const rendered = replay(messages);
			expect(rendered).toContain("traex/gpt-5.6-luna:medium");
			expect(rendered).not.toContain("magpie/group/iq-task");
			expect(rendered).not.toContain("medium:high");
		} finally {
			await reopened?.close();
			await manager.close();
			removeSyncWithRetries(dir);
		}
	});

	it("renders Magpie's actual model when rebuilding session context", () => {
		const rendered = replay([userMessage(), assistantMessage({ provider: "magpie", model: "group/iq-task", reasoningEffort: Effort.High, upstreamModel: "traex/gpt-5.6-luna" })], false);
		expect(rendered).toContain("traex/gpt-5.6-luna");
		expect(rendered).not.toContain("magpie/group/iq-task");
		expect(rendered).not.toContain("luna:high");
	});

	const user = userMessage();
	const reply = assistantMessage();
	it.each([
		["enabled", [user, reply], true, 1],
		["disabled", [user, reply], false, 0],
		["missing anchor", [reply], true, 0],
		["missing provider duration", [user, assistantMessage({ duration: undefined })], true, 1],
		["legacy reply without local completion", [user, assistantMessage({ completedAt: undefined })], true, 0],
		["automatic synthetic run clears anchor", [user, reply, developer(true), reply], true, 0],
		["same-turn reminder keeps anchor", [user, reply, developer(false), reply], true, 1],
		["operator continue supplies an anchor", [developer(true, true), reply], true, 1],
		["user-invoked skill supplies an anchor", [userPrompt("skill-prompt"), reply], true, 1],
		["peer prompt supplies an anchor", [userPrompt("collab-prompt"), reply], true, 1],
		[
			"agent redirect keeps anchor",
			[
				user,
				reply,
				{
					role: "user",
					content: "stop looping",
					synthetic: true,
					attribution: "agent",
					timestamp: RESPONSE_CREATED_AT + 5_000,
				},
				reply,
			],
			true,
			1,
		],
	] satisfies Array<[string, AgentMessage[], boolean, number]>)("%s", (_name, messages, enabled, count) => {
		const rendered = replay(messages, enabled);
		if (_name === "enabled") expect(rendered).toContain(USAGE_LABEL);
		expect(elapsedRows(rendered)).toEqual(Array.from({ length: count }, () => TURN_ELAPSED_LABEL));
	});
});

describe("focus-attach mid-turn keeps the prompt→yield delta", () => {
	beforeEach(async () => {
		resetSettingsForTest();
		await Settings.init({ inMemory: true, cwd: process.cwd() });
		cfgDisplayUsageItems.set(settings, USAGE_ITEMS.filter(item => item.startsWith("request.")));
	});
	afterEach(() => {
		vi.restoreAllMocks();
		resetSettingsForTest();
	});

	function createFixture() {
		const streamState = { isStreaming: false };
		const ctx = createInteractiveModeContext({
			session: {
				get isStreaming() {
					return streamState.isStreaming;
				},
			},
		});
		const helpers = new UiHelpers(ctx);
		ctx.addMessageToChat = (message, options) => helpers.addMessageToChat(message, options);
		const controller = new EventController(ctx);
		ctx.eventController = controller;
		return { ctx, controller, helpers, streamState };
	}

	async function driveAssistantTurn(controller: EventController, input?: AgentMessage, message = assistantMessage()): Promise<void> {
		if (input) await controller.handleEvent({ type: "message_start", message: input });
		await controller.handleEvent({ type: "message_start", message });
		await controller.handleEvent({ type: "message_end", message });
	}

	it("demotes the previous request row as the next assistant message starts", async () => {
		const { ctx, controller } = createFixture();
		controller.resetTranscriptAnchors();
		await driveAssistantTurn(controller, userMessage());
		expect(transcriptText(ctx)).toContain(USAGE_LABEL);
		const next = assistantMessage({ usage: { ...assistantMessage().usage, input: 2121, totalTokens: 2128 } });
		await controller.handleEvent({ type: "message_start", message: next });
		expect(transcriptText(ctx)).not.toContain(USAGE_LABEL);
		await controller.handleEvent({ type: "message_end", message: next });
		expect(transcriptText(ctx)).toContain("2.1K");
		expect(transcriptText(ctx)).not.toContain(USAGE_LABEL);
	});

	it("showTokenUsage=false omits live request metrics", async () => {
		const { ctx, controller } = createFixture();
		cfgDisplayShowTokenUsage.set(ctx.settings, false);
		await driveAssistantTurn(controller);
		expect(transcriptText(ctx)).toContain("done");
		expect(transcriptText(ctx)).not.toContain(USAGE_LABEL);
	});

	it("includes effective thinking effort in live request rows", async () => {
		const { ctx, controller } = createFixture();
		await driveAssistantTurn(controller, undefined, assistantMessage({ reasoningEffort: Effort.High }));
		expect(transcriptText(ctx)).toContain("anthropic/claude-sonnet-4-5:high");
	});

	it("renders Magpie's actual model on live message_end", async () => {
		const { ctx, controller } = createFixture();
		await driveAssistantTurn(controller, undefined, assistantMessage({ provider: "magpie", model: "group/iq-task", reasoningEffort: Effort.High, upstreamModel: "traex/gpt-5.6-luna:medium" }));
		const rendered = transcriptText(ctx);
		expect(rendered).toContain("traex/gpt-5.6-luna:medium");
		expect(rendered).not.toContain("magpie/group/iq-task");
		expect(rendered).not.toContain("medium:high");
	});

	it("extends a replayed partial turn's activity on live continuation without duplicating it", async () => {
		const { ctx, controller, helpers, streamState } = createFixture();
		ctx.toolActivity = "hidden";
		streamState.isStreaming = true;
		controller.resetTranscriptAnchors();
		const toolUse = (id: string, name: string, arguments_: Record<string, unknown>) => assistantMessage({ content: [{ type: "toolCall", id, name, arguments: arguments_ }], stopReason: "toolUse" });
		helpers.renderSessionContext({ messages: [userMessage(), toolUse("replayed-read", "read", { path: "a.ts" }), { role: "toolResult", toolCallId: "replayed-read", toolName: "read", content: [{ type: "text", text: "contents" }], timestamp: PROMPT_AT, isError: false }] } as SessionContext);
		try {
			await driveAssistantTurn(controller, undefined, toolUse("live-bash", "bash", { command: "echo ok" }));
			await driveAssistantTurn(controller);
			const lines = transcriptText(ctx).split("\n").map(line => line.trim());
			expect(lines.filter(line => line === "1 command · 1 read")).toHaveLength(1);
			expect(lines).not.toContain("1 read");
			expect(lines).not.toContain("1 command");
		} finally {
			for (const tool of ctx.pendingTools.values()) tool.seal();
		}
	});

	it("hands the replayed user timestamp to the controller during a streaming attach", async () => {
		const { ctx, controller, helpers, streamState } = createFixture();
		streamState.isStreaming = true;
		controller.resetTranscriptAnchors();
		helpers.renderSessionContext({ messages: [userMessage(), assistantMessage()] } as SessionContext);
		await driveAssistantTurn(controller);
		expect(transcriptText(ctx)).toContain(TURN_ELAPSED_LABEL);
		expect(transcriptText(ctx)).toContain(USAGE_LABEL);
	});

	it.each(["next run", "same run"])("clears a stale live prompt anchor in the %s", async when => {
		const { ctx, controller } = createFixture();
		controller.resetTranscriptAnchors();
		await driveAssistantTurn(controller, userMessage());
		expect(elapsedRows(transcriptText(ctx))).toEqual([TURN_ELAPSED_LABEL]);
		if (when === "next run") {
			await controller.handleEvent({ type: "agent_end", messages: [] });
			await controller.handleEvent({ type: "agent_start" });
		}
		await driveAssistantTurn(controller, when === "same run" ? developer(true) : undefined);
		expect(elapsedRows(transcriptText(ctx))).toEqual([]);
	});

	it("times no prompt-less run from the prompt of an idle view shown again", async () => {
		const { ctx, controller } = createFixture();
		controller.resetTranscriptAnchors();
		await driveAssistantTurn(controller, userMessage());
		await controller.handleEvent({ type: "agent_end", messages: [] });
		const anchors = controller.parkAnchors();
		if (!anchors) throw new Error("an idle view parks its anchors");
		controller.resetTranscriptAnchors();
		controller.restoreParkedAnchors(anchors);
		await controller.handleEvent({ type: "agent_start" });
		await driveAssistantTurn(controller);
		expect(elapsedRows(transcriptText(ctx))).toEqual([]);
	});

	it("seeds the delta from a user-invoked skill prompt in the live path", async () => {
		const { ctx, controller } = createFixture();
		controller.resetTranscriptAnchors();
		await driveAssistantTurn(controller, userPrompt("skill-prompt"));
		expect(elapsedRows(transcriptText(ctx))).toEqual([TURN_ELAPSED_LABEL]);
	});
});

describe("AgentSession synthetic follow-up marking", () => {
	let dir: TempDir;
	let authStorage: AuthStorage;
	let modelRegistry: ModelRegistry;

	beforeAll(() => {
		dir = TempDir.createSync("pi-turn-time-");
		authStorage = createInMemoryAuthStorage();
		authStorage.keys.setRuntime("anthropic", "test-key");
		modelRegistry = new ModelRegistry(authStorage, dir.join("models.yml"));
	});
	afterAll(async () => {
		authStorage.close();
		await dir.remove();
	});

	function createSession() {
		const model = getBundledModel("anthropic", "claude-sonnet-4-5")!;
		const mock = createMockModel({
			handler: () => ({ content: ["Done"] }),
		});
		const agent = new Agent({
			getApiKey: () => "test-key",
			initialState: { model, systemPrompt: ["Test"], tools: [] },
			streamFn: mock.stream,
			convertToLlm,
		});
		const sessionManager = SessionManager.inMemory();
		const session = new AgentSession({
			agent,
			sessionManager,
			settings: Settings.isolated(),
			modelRegistry,
			extensionRunner: {
				emit: async () => undefined,
				emitBeforeAgentStart: async () => undefined,
				hasHandlers: () => false,
				emitSessionStop: async () => undefined,
			} as unknown as ExtensionRunner,
		});
		return { agent, session, sessionManager };
	}

	it("marks a queued synthetic follow-up as a run-initiating developer message", async () => {
		const { agent, session } = createSession();
		try {
			// The approved-plan execution path queues the hidden directive this way
			// (plan approval racing a busy turn); the queued developer message must
			// carry the run-initiating synthetic marker so replay clears the
			// preceding user prompt's anchor.
			await session.followUp("approved plan", undefined, { synthetic: true });
			const developer = agent.peekFollowUpQueue().find(message => message.role === "developer");
			expect(developer?.synthetic).toBe(true);
		} finally {
			await session.dispose();
		}
	});
	it("persists a user-attributed custom prompt with its submission timestamp", async () => {
		const { session, sessionManager } = createSession();
		const entered = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const mock = createMockModel({ handler: async () => { entered.resolve(); await release.promise; return { content: ["Done"] }; } });
		session.agent.streamFn = mock.stream;
		let now = PROMPT_AT;
		const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
		const running = session.promptCustomMessage({ customType: "collab-prompt", content: "hello from the peer", display: true, attribution: "user" });
		try {
			expect(await Promise.race([entered.promise.then(() => true), running.then(() => false)])).toBe(true);
			now += 60_000;
			release.resolve();
			await running;
			await session.waitForIdle();
			const entry = sessionManager.getEntries().find(entry => entry.type === "custom_message");
			expect(Date.parse(entry?.timestamp ?? "")).toBe(PROMPT_AT);
		} finally {
			release.resolve();
			try {
				await running;
			} finally {
				try {
					await session.dispose();
				} finally {
					clock.mockRestore();
				}
			}
		}
	});
});
