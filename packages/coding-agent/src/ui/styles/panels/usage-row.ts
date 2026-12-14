/**
 * A request's usage in the terminal: a blank row, then the metrics (`⤵ 18K
 * ⤴ 640  💾 12K`) two spaces apart, dim, with the standard horizontal padding.
 * A step caption (`› Ran the tests`, accent marker and muted italics) takes its
 * own line between the blank row and the metrics.
 */
import type { UiNode } from "@oh-my-pi/pi-tui";
import { type Block, defineRolePainter, type PaintContext } from "@oh-my-pi/pi-tui/term/paint";
import { truncate, wrap } from "@oh-my-pi/pi-tui/text/width";
import { terminalPaddingX } from "../terminal-padding";
import { STEP_CAPTION_MAX_WIDTH, STEP_SUMMARY_MARKER } from "../../../utils/caption";
import type { UsageMetric } from "../../overlays/panels/usage-row";
import { termOf } from "./common";

/** Width a caption row is painted at before it is cut to the pane: the marker, its space, and a full caption. */
const CAPTION_PAINT_WIDTH = Bun.stringWidth(STEP_SUMMARY_MARKER) + 1 + STEP_CAPTION_MAX_WIDTH;

/** The metric strip's padded lines, without the blank row above them. */
function metricLines(node: UiNode, cx: PaintContext): string[] {
	const metrics = termOf<{ metrics: readonly UsageMetric[] }>(node).metrics ?? [];
	const theme = cx.theme;
	const strip = metrics
		.map(metric => (metric.icon ? `${theme.symbols.symbol(metric.icon)} ${metric.value}` : metric.value))
		.join("  ");
	const paddingX = terminalPaddingX();
	const pad = " ".repeat(paddingX);
	return wrap(theme.fg("dim", strip), Math.max(1, cx.width - 2 * paddingX)).map(line => pad + line);
}

defineRolePainter("row", "omp.usage.turn", (node, cx): Block => ({ rows: ["", ...metricLines(node, cx)] }));
defineRolePainter("row", "omp.usage.activity", (node, cx): Block => ({ rows: metricLines(node, cx) }));

function footerLines(node: UiNode, cx: PaintContext, hasCaption: boolean): Block {
	const children = node.children();
	if (children.length === 0) return { rows: [] };
	const paddingX = terminalPaddingX();
	const pad = " ".repeat(paddingX);
	const rows = [""];
	for (let i = 0; i < children.length; i++) {
		if (hasCaption && i === 0) {
			const row = cx.paint(children[i]!, CAPTION_PAINT_WIDTH).rows[0] ?? "";
			rows.push(pad + truncate(row, Math.max(1, cx.width - 2 * paddingX)));
		} else rows.push(...metricLines(children[i]!, cx));
	}
	return { rows };
}

defineRolePainter("col", "omp.usage.step", (node, cx) => footerLines(node, cx, true));
defineRolePainter("col", "omp.usage.footer", (node, cx) => footerLines(node, cx, false));
