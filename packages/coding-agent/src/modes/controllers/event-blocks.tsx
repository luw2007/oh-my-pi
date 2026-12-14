/** @jsxImportSource @oh-my-pi/pi-tui */
/** Transcript blocks the event controller mounts for session events (recap, usage row). */
import { type JSXNode, read, signal, type Signal } from "@oh-my-pi/pi-tui";
import type { TranscriptBlock } from "../../ui/shell";
import type { ReplayTarget } from "../utils/ui-helpers";
import { UsageRow, type UsageRowProps } from "../../ui/overlays/panels/usage-row";
import { Recap } from "../../ui/transcript/messages/notices";

const usageInputs = Symbol("transcript.usageInputs");

interface UsageBlock extends TranscriptBlock {
	[usageInputs]?: UsageRowProps;
	usageState?: { latest: Signal<boolean>; activityVisible: Signal<boolean>; pending?: { latest: boolean; activityVisible: boolean } };
}

type UsageHost = Pick<ReplayTarget, "present" | "shell">;

function setUsageState(host: UsageHost, block: UsageBlock, patch: { latest?: boolean; activityVisible?: boolean }): void {
	const state = block.usageState;
	if (!state) return;
	const next = { latest: state.latest.peek(), activityVisible: state.activityVisible.peek(), ...state.pending, ...patch };
	const apply = () => host.shell.transcript.redraw([block], () => {
		const changed = state.latest.peek() !== next.latest || state.activityVisible.peek() !== next.activityVisible;
		state.latest.set(next.latest);
		state.activityVisible.set(next.activityVisible);
		state.pending = undefined;
		return changed;
	});
	if (host.shell.transcript.repairing) {
		state.pending = next;
		host.shell.transcript.onRepairCommit(block, apply, () => { state.pending = undefined; });
	} else apply();
}

/** A new reply hides the preceding request's metrics, not the completed turn's activity. */
export function demoteLatestUsageRow(host: UsageHost): void {
	const blocks = host.shell.transcript.blocks();
	for (let i = blocks.length - 1; i >= 0; i--) {
		const block = blocks[i] as UsageBlock;
		if (!block.usageState) continue;
		setUsageState(host, block, { latest: false });
		return;
	}
}

/** Reconcile an assembled replay, including a retained prefix or live tail, by actual transcript order. */
export function refreshUsageRows(host: UsageHost): void {
	const blocks = host.shell.transcript.blocks();
	const activityTurns = new Set<string>();
	let latest = true;
	for (let i = blocks.length - 1; i >= 0; i--) {
		const block = blocks[i] as UsageBlock;
		const props = block[usageInputs];
		if (!props) continue;
		const id = props.activityTurnId;
		setUsageState(host, block, { latest, activityVisible: id === undefined || !activityTurns.has(id) });
		if (id !== undefined) activityTurns.add(id);
		latest = false;
	}
}

/** Present a row fully described by a scalar key, keeping an identical parked row during repair. */
export function presentKeyedRow(host: Pick<ReplayTarget, "present" | "shell">, key: string, draw: () => JSXNode): void {
	const transcript = host.shell.transcript;
	if (transcript.reuse(key, () => true)) return;
	const block = host.present(draw);
	transcript.remember(block, () => key);
}

/** Mount or retain a usage row. A late step caption changes only the row recording that particular request. */
export function presentUsageRow(host: Pick<ReplayTarget, "present" | "shell">, props: UsageRowProps): void {
	const key = `usage:${props.timestamp ?? ""}`;
	const transcript = host.shell.transcript;
	const same = (block: UsageBlock) => {
		const old = block[usageInputs];
		return (
			old !== undefined &&
			old.durationMs === props.durationMs &&
			old.ttftMs === props.ttftMs &&
			old.turnElapsedMs === props.turnElapsedMs &&
			old.model === props.model &&
			old.activity === props.activity &&
			old.activityTurnId === props.activityTurnId &&
			Bun.deepEquals(old.turnUsage, props.turnUsage) &&
			Bun.deepEquals(old.items, props.items) &&
			read(old.summary) === read(props.summary) &&
			Bun.deepEquals(old.usage, props.usage)
		);
	};
	demoteLatestUsageRow(host);
	if (props.continuesTurn && props.activityTurnId !== undefined) {
		const blocks = transcript.blocks();
		for (let i = blocks.length - 1; i >= 0; i--) {
			const old = blocks[i] as UsageBlock;
			if (old[usageInputs]?.activityTurnId === props.activityTurnId) {
				setUsageState(host, old, { activityVisible: false });
				break;
			}
		}
	}
	const reused = transcript.reuse(key, same) as UsageBlock | undefined;
	if (reused) {
		setUsageState(host, reused, { latest: true, activityVisible: true });
		return;
	}
	const latest = signal(true);
	const activityVisible = signal(true);
	const input = { ...props, latest, activityVisible };
	const block: UsageBlock = host.present(() => <col><UsageRow {...input} /></col>);
	block[usageInputs] = input;
	block.usageState = { latest, activityVisible };
	transcript.remember(block, () => key);
}

/** The idle recap line. */
export function recapBlock(recap: string): JSXNode {
	return <Recap recap={recap} />;
}
