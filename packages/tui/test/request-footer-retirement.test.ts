import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import type { Usage } from "@oh-my-pi/pi-ai";
import { UiNode } from "@oh-my-pi/pi-tui/node";
import { createTestTerminal, type TestTerminal } from "@oh-my-pi/pi-tui/testing/terminal";
import { stripEscapes } from "@oh-my-pi/pi-tui/text/ansi";
import { resetSettingsForTest, Settings } from "../../coding-agent/src/config/settings";
import { demoteLatestUsageRow, presentUsageRow } from "../../coding-agent/src/modes/controllers/event-blocks";
import type { InteractiveModeContext } from "../../coding-agent/src/modes/types";
import { createInteractiveModeContext } from "../../coding-agent/test/helpers/interactive-mode-context";

const usageMarker = "retirement-usage-model";
const usage: Usage = {
	input: 100, output: 20, cacheRead: 0, cacheWrite: 0, totalTokens: 120,
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
};
let ctx: InteractiveModeContext;
let term: TestTerminal | undefined;

beforeEach(async () => {
	resetSettingsForTest();
	await Settings.init({ inMemory: true });
	ctx = createInteractiveModeContext();
});

afterEach(() => {
	ctx.shell.transcript.attach(undefined);
	term?.dispose();
	term = undefined;
	ctx.shell.transcript.clear();
	resetSettingsForTest();
});

function terminal(rows: number): TestTerminal {
	presentUsageRow(ctx, {
		activity: "2 reads", activityTurnId: "turn-read", usage, model: usageMarker,
		items: new Set(["request.input", "request.output"]), timestamp: 1,
	});
	const transcript = ctx.shell.transcript;
	const attached = createTestTerminal(() => ({ main: transcript.nodes }), {
		columns: 120, rows, separator: transcript.separator,
	});
	term = attached;
	transcript.attach({
		retired: node => attached.backend.retired(node),
		contentInHistory: node => attached.backend.contentInHistory(node),
		replayHistory: options => attached.backend.replayHistory(options),
		redescribe: () => {}, renew: () => {},
	});
	return attached;
}

function append(rows: string[], live = false): void {
	ctx.present(() => new UiNode("text", { text: rows.join("\n") }), { live });
}

function written(attached: TestTerminal): string[] {
	return [...attached.history(), ...attached.rows()].map(row => stripEscapes(row).trim());
}

describe("request footer retirement", () => {
	it("replays demoted metrics without losing or duplicating later rows", () => {
		const attached = terminal(3);
		const following = Array.from({ length: 8 }, (_, index) => `following-${index}`);
		append(following);
		attached.render();
		expect(attached.history().join("\n")).toContain(usageMarker);

		demoteLatestUsageRow(ctx);
		attached.render();
		const rows = written(attached);
		expect(rows.join("\n")).not.toContain(usageMarker);
		expect(rows.filter(row => row === "2 reads")).toHaveLength(1);
		for (const row of following) expect(rows.filter(value => value === row)).toHaveLength(1);
	});

	it("removes remaining metrics when the activity row has already retired", () => {
		const attached = terminal(3);
		append(["next request"], true);
		attached.render();
		expect(attached.history().join("\n")).toContain("2 reads");
		expect(attached.history().join("\n")).not.toContain(usageMarker);
		expect(attached.screen().join("\n")).toContain(usageMarker);

		demoteLatestUsageRow(ctx);
		attached.render();
		const rows = written(attached);
		expect(rows.join("\n")).not.toContain(usageMarker);
		expect(rows.filter(row => row === "2 reads")).toHaveLength(1);
		expect(rows.filter(row => row === "next request")).toHaveLength(1);
	});

	it("keeps stale metrics out of history while the next long answer streams", () => {
		const attached = terminal(4);
		expect(attached.screen().join("\n")).toContain(usageMarker);
		demoteLatestUsageRow(ctx);
		const answer = Array.from({ length: 20 }, (_, index) => `answer-${index}`);
		append(answer, true);
		attached.render();
		expect(written(attached).join("\n")).not.toContain(usageMarker);
		expect(attached.screen()).toEqual(answer.slice(-4).map(row => ` ${row}`));
	});
});
