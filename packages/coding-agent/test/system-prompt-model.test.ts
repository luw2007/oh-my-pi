import { afterEach, beforeEach, describe, expect, it, spyOn, vi } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import type { Model } from "@oh-my-pi/pi-ai";
import { resolveDelegationBias } from "@oh-my-pi/pi-catalog/compat/delegation";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { createAgentSession } from "@oh-my-pi/pi-coding-agent/sdk";
import type { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { buildSystemPrompt } from "@oh-my-pi/pi-coding-agent/system-prompt";
import { removeSyncWithRetries } from "@oh-my-pi/pi-utils";
import { cleanupTempHome } from "./helpers/temp-home-cleanup";

describe("system prompt workstation block", () => {
	let tempDir = "";
	let tempHomeDir = "";
	let originalHome: string | undefined;

	beforeEach(() => {
		tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "pi-prompt-model-"));
		tempHomeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pi-prompt-model-home-"));
		originalHome = process.env.HOME;
		process.env.HOME = tempHomeDir;
	});

	afterEach(cleanupTempHome(() => ({ tempDir, tempHomeDir, originalHome })));

	const render = async () =>
		(
			await buildSystemPrompt({
				cwd: tempDir,
				contextFiles: [],
				skills: [],
				rules: [],
				toolNames: [],
				workspaceTree: { rootPath: tempDir, rendered: "", truncated: false, totalLines: 0, agentsMdFiles: [] },
			})
		).systemPrompt.join("\n\n");

	it("keeps workstation facts without exposing a model identifier", async () => {
		const rendered = await render();
		const workstation = rendered.match(/<workstation>[\s\S]*?<\/workstation>/)?.[0];
		expect(workstation).toContain("OS:");
		expect(workstation).toContain("Arch:");
		expect(rendered).not.toContain("Model:");
	});

	// Regression (#4141): Bun on macOS 15+ makes `os.version()` return "unknown"; the block must identify the
	// host from platform + release instead.
	it(`identifies the host even when os.version() returns "unknown"`, async () => {
		spyOn(os, "version").mockReturnValue("unknown");
		spyOn(os, "platform").mockReturnValue("darwin");
		spyOn(os, "release").mockReturnValue("25.5.0");
		try {
			const rendered = await render();
			expect(rendered).toContain("OS: darwin 25.5.0");
			expect(rendered).not.toContain("unknown");
		} finally {
			vi.restoreAllMocks();
		}
	});

	it("renders the first-turn reminder date from the startup local timezone rather than UTC", async () => {
		// The timezone is fixed at process start, so the scenario runs in a child process.
		const scenarioPath = path.join(tempDir, "prompt-date-timezone.test.ts");
		const source = (file: string) => JSON.stringify(path.resolve(import.meta.dir, "../src", file));
		await Bun.write(
			scenarioPath,
			`import { setSystemTime } from "bun:test";
import { renderDateCwdReminder } from ${source("session/date-cwd-reminder.ts")};
import { formatLocalCalendarDate } from ${source("utils/local-date.ts")};
setSystemTime(new Date("2026-07-01T03:15:00Z"));
const reminder = renderDateCwdReminder(formatLocalCalendarDate(), "/cwd");
setSystemTime();
if (!reminder.includes("Today: 2026-06-30") || reminder.includes("Today: 2026-07-01")) throw new Error(reminder);
`,
		);
		const child = Bun.spawn([process.execPath, scenarioPath], {
			cwd: tempDir,
			env: { ...process.env, HOME: tempHomeDir, TZ: "America/Los_Angeles" },
			stdout: "pipe",
			stderr: "pipe",
		});
		const [stdout, stderr, exitCode] = await Promise.all([
			new Response(child.stdout).text(),
			new Response(child.stderr).text(),
			child.exited,
		]);
		expect(exitCode, `${stdout}\n${stderr}`).toBe(0);
	});
});

describe("model-independent session prompts", () => {
	let authStorage: AuthStorage;
	let tempDir: string;
	const sessions: AgentSession[] = [];

	beforeEach(async () => {
		tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "pi-prompt-model-session-"));
		authStorage = await AuthStorage.create(path.join(tempDir, "auth.db"));
	});

	afterEach(async () => {
		for (const session of sessions.splice(0)) await session.dispose();
		authStorage.close();
		removeSyncWithRetries(tempDir);
	});

	async function createSession(modelRegistry: ModelRegistry, model: Model, toolNames: string[] = []) {
		const { session } = await createAgentSession({
			cwd: tempDir,
			agentDir: tempDir,
			modelRegistry,
			sessionManager: SessionManager.inMemory(),
			settings: Settings.isolated({
				"compaction.enabled": false,
				"features.unexpectedStopDetection": "none",
				"compaction.keepRecentTokens": 1,
				"compaction.methodOrder": ["soft"],
				inlineToolDescriptors: "off",
			}),
			model,
			disableExtensionDiscovery: true,
			skills: [],
			contextFiles: [],
			promptTemplates: [],
			slashCommands: [],
			enableMCP: false,
			enableLsp: false,
			skipPythonPreflight: true,
			toolNames,
		});
		sessions.push(session);
		return session;
	}

	it("keeps prompt bytes stable across switching and compaction while routing requests to the correct models", async () => {
		type RequestBody = { model: string; messages: Array<{ role: string; content: unknown }> };
		const requests: RequestBody[] = [];
		const summary = "## Summary\nCompleted the first task; continue with the next user request.";
		const server = Bun.serve({
			hostname: "127.0.0.1",
			port: 0,
			async fetch(request) {
				const body = (await request.json()) as RequestBody;
				requests.push(body);
				const chunk = (delta: object, finishReason: string | null) =>
					`data: ${JSON.stringify({
						id: "prompt-model-regression",
						object: "chat.completion.chunk",
						created: 1,
						model: body.model,
						choices: [{ index: 0, delta, finish_reason: finishReason }],
					})}\n\n`;
				return new Response(
					chunk({ role: "assistant", content: body.model === "compact-c" ? summary : "Acknowledged." }, null) +
						chunk({}, "stop") +
						"data: [DONE]\n\n",
					{ headers: { "content-type": "text/event-stream" } },
				);
			},
		});
		try {
			const modelsPath = path.join(tempDir, "models.yml");
			await Bun.write(
				modelsPath,
				`providers:
  smoke:
    baseUrl: http://127.0.0.1:${server.port}/v1
    auth: none
    api: openai-completions
    models:
      - id: active-a
        reasoning: false
      - id: active-b
        reasoning: false
        compactionModel: smoke/compact-c
      - id: compact-c
        reasoning: false
`,
			);
			const registry = new ModelRegistry(authStorage, modelsPath, { settings: Settings.isolated() });
			const modelA = registry.find("smoke", "active-a")!;
			const modelB = registry.find("smoke", "active-b")!;
			const session = await createSession(registry, modelA);
			const initial = [...session.agent.state.systemPrompt];
			expect(initial.join("\n")).not.toContain("Model:");
			await session.prompt("Record the first task.");
			await session.waitForIdle();
			await session.setModel(modelB);
			expect(session.agent.state.systemPrompt).toEqual(initial);
			await session.prompt("Continue the second task.");
			await session.waitForIdle();
			const compact = await session.compact();
			expect(compact.summary).toContain("Completed the first task");
			expect(session.model?.id).toBe("active-b");
			expect(session.agent.state.systemPrompt).toEqual(initial);
			await session.prompt("Continue after compact.");
			await session.waitForIdle();
			const chatRequests = requests.filter(request => request.model !== "compact-c");
			expect(chatRequests.map(request => request.model)).toEqual(["active-a", "active-b", "active-b"]);
			expect(requests.some(request => request.model === "compact-c")).toBe(true);
			const systemMessages = chatRequests.map(request =>
				request.messages.filter(message => message.role === "system" || message.role === "developer"),
			);
			expect(systemMessages[0]).toEqual(systemMessages[1]);
			expect(systemMessages[1]).toEqual(systemMessages[2]);
			expect(JSON.stringify(systemMessages)).not.toContain("Model:");
		} finally {
			await server.stop(true);
		}
	});

	it("updates delegation policy on a model switch to match a fresh session for that model", async () => {
		const registry = new ModelRegistry(authStorage, path.join(tempDir, "models.yml"), { settings: Settings.isolated() });
		const models = registry.getAll();
		const gated = models.find(model => resolveDelegationBias(model) === "gated")!;
		const restrained = models.find(model => resolveDelegationBias(model) === "restrained")!;
		authStorage.keys.setRuntime(gated.provider, "test-key");
		authStorage.keys.setRuntime(restrained.provider, "test-key");
		const session = await createSession(registry, gated, ["task"]);
		const fresh = await createSession(registry, restrained, ["task"]);
		expect(session.agent.state.systemPrompt).not.toEqual(fresh.agent.state.systemPrompt);
		await session.setModel(restrained);
		expect(session.agent.state.systemPrompt).toEqual(fresh.agent.state.systemPrompt);
	});
});
