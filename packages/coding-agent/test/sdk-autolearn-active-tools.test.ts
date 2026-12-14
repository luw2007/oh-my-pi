import { afterAll, describe, expect, it } from "bun:test";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import type { CreateAgentSessionOptions } from "@oh-my-pi/pi-coding-agent/sdk";
import { LeanSessionKit } from "./helpers/sdk-lean-session";

// Restricted top-level tool lists retain live-memory learn, but manage_skill remains opt-in.
describe("createAgentSession force-included tool activation", () => {
	const kit = new LeanSessionKit("pi-autolearn-active-");
	afterAll(() => kit[Symbol.asyncDispose]());

	it.each<{
		name: string;
		settings: Record<string, unknown>;
		options: Partial<CreateAgentSessionOptions>;
		active: string[];
		inactive?: string[];
	}>([
		{
			name: "activates learn but not manage_skill with an explicit tool list",
			settings: { "autolearn.enabled": true, "memory.backend": "local" },
			options: { toolNames: ["read"] },
			active: ["read", "learn"],
			inactive: ["manage_skill"],
		},
		{
			name: "keeps both tools absent without memory unless manage_skill is requested",
			settings: { "autolearn.enabled": true, "memory.backend": "off" },
			options: { toolNames: ["read"] },
			active: ["read"],
			inactive: ["learn", "manage_skill"],
		},
		{
			name: "activates an explicitly requested manage_skill without memory",
			settings: { "autolearn.enabled": true, "memory.backend": "off" },
			options: { toolNames: ["read", "manage_skill"] },
			active: ["read", "manage_skill"],
			inactive: ["learn"],
		},
		{
			name: "omits manage_skill from a restricted session when auto-learn is off",
			settings: {},
			options: { toolNames: ["read"] },
			active: ["read"],
			inactive: ["manage_skill"],
		},
		{
			name: "activates checkpoint with an explicit rewind",
			settings: { "checkpoint.enabled": true },
			options: { toolNames: ["rewind"], requireYieldTool: true },
			active: ["checkpoint", "rewind"],
		},
		{
			name: "activates rewind with an explicit checkpoint in a restricted session",
			settings: { "checkpoint.enabled": true },
			options: { toolNames: ["checkpoint"], requireYieldTool: true, restrictToolNames: true },
			active: ["checkpoint", "rewind"],
		},
	])("$name", async ({ settings, options, active, inactive = [] }) => {
		const names = (await kit.start({ settings: Settings.isolated(settings), ...options })).getActiveToolNames();
		for (const name of active) expect(names).toContain(name);
		for (const name of inactive) expect(names).not.toContain(name);
	});

	it("initializes the selected memory backend before an auto-learn session can run", async () => {
		const session = await kit.start({
			settings: Settings.isolated({
				"autolearn.enabled": true,
				"memory.backend": "hindsight",
				"hindsight.apiUrl": "http://127.0.0.1:1",
				"hindsight.mentalModelsEnabled": false,
			}),
			toolNames: ["read"],
		});
		expect(session.getHindsightSessionState()).toBeDefined();
	});
});
