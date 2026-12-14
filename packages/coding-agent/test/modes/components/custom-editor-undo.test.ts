import { afterEach, describe, expect, it } from "bun:test";
import type { ImageContent } from "@oh-my-pi/pi-ai";
import { createRoot } from "@oh-my-pi/pi-tui";
import { Composer } from "../../../src/ui/composer";
import { key, sendKey } from "../../ui/composer/harness";

const disposers: (() => void)[] = [];
afterEach(() => {
	for (const dispose of disposers.splice(0)) dispose();
});

/** A rooted composer receiving keys through the terminal's editor dispatch. */
function editor() {
	return createRoot(dispose => {
		disposers.push(dispose);
		const composer = new Composer();
		return {
			composer,
			press: (raw: string) => sendKey(composer.node, composer.field, key(raw)),
		};
	});
}

describe("composer undo", () => {
	it("recovers a cleared draft with its attachment payloads", () => {
		const image: ImageContent = { type: "image", data: "aGVsbG8=", mimeType: "image/png" };
		const { composer, press } = editor();
		composer.setDraft("look [Image #1]", [image]);
		composer.insertTextAttachment("important paste");
		const original = composer.expandedText();
		composer.clearDraftUndoably({ recall: true });
		expect(composer.text()).toBe("");

		press("\x1a");
		expect(composer.expandedText()).toBe(original);
		expect(composer.pendingImages).toEqual([image]);
		expect(composer.chips().map(chip => chip.data.type)).toEqual(["image", "paste"]);
	});

	it("rebuilds a pending image link when undo restores a cleared draft", async () => {
		const { composer, press } = editor();
		const image: ImageContent = { type: "image", data: "aGVsbG8=", mimeType: "image/png" };
		const first = Promise.withResolvers<(string | undefined)[]>();
		const restored = Promise.withResolvers<(string | undefined)[]>();
		let calls = 0;
		composer.setImageLinkResolver(() => (++calls === 1 ? first.promise : restored.promise));
		try {
			composer.setDraft("[Image #1]", [image]);
			composer.clearDraftUndoably({ recall: true });
			press("\x1a");
			expect(calls).toBe(2);
			restored.resolve(["file:///tmp/restored.png"]);
			await restored.promise;
			const chip = composer.chips()[0];
			expect(chip?.data.type).toBe("image");
			expect(composer.imageLink(chip!)).toBe("file:///tmp/restored.png");
			first.resolve(["file:///tmp/stale.png"]);
			await first.promise;
			expect(composer.imageLink(chip!)).toBe("file:///tmp/restored.png");
		} finally {
			first.resolve([]);
			restored.resolve([]);
			await Promise.all([first.promise, restored.promise]);
		}
	});

	it("recovers a draft cleared beneath an Ask overlay", () => {
		const { composer } = editor();
		composer.setText("unfinished response");
		// Dialogs route editor-local keys without the application's abort shortcuts.
		composer.handleDraftKey(key("\x03"));
		expect(composer.text()).toBe("");
		composer.handleDraftKey(key("\x1a"));
		expect(composer.text()).toBe("unfinished response");
	});

	it("does not revive an already submitted draft", () => {
		const { composer, press } = editor();
		composer.setText("sent response");
		composer.addToHistory("sent response");
		composer.clearDraft({ recall: false });
		press("\x1a");
		expect(composer.text()).toBe("");
	});
});
