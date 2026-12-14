import { expect, it } from "bun:test";
import { createRoot } from "@oh-my-pi/pi-tui";
import { Composer } from "../../coding-agent/src/ui/composer";
import { key, sendKey } from "../../coding-agent/test/ui/composer/harness";

it("restores the current line after Command+Backspace with Ctrl+Z", () => {
	const { composer, dispose } = createRoot(dispose => ({ composer: new Composer(), dispose }));
	try {
		composer.setText("first line\nsecond line");
		sendKey(composer.node, composer.field, key("\x1b[127;9u"));
		expect(composer.text()).toBe("first line\n");
		sendKey(composer.node, composer.field, key("\x1a"));
		expect(composer.text()).toBe("first line\nsecond line");
	} finally {
		dispose();
	}
});
