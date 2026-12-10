import {Easing, interpolate} from 'remotion';
import type {CharacterRef} from '../characters/registry';
import type {Action} from '../characters/types';
import type {Vec3} from '../engine/camera';
import type {PropId} from '../props/registry';

export type CastAction = {
	/** Frame (relative to the chapter) at which the action starts */
	readonly from: number;
	readonly action: Action;
	/** Optional destination; the character travels there during this action */
	readonly moveTo?: Vec3;
	/** Frames the move takes (default: until the next action, max 60) */
	readonly duration?: number;
	readonly facing?: 1 | -1;
};

export type CastMember = {
	readonly character: CharacterRef;
	/** [x, hover height, z] — hover height is 0 for walkers */
	readonly start: Vec3;
	readonly facing?: 1 | -1;
	readonly scale?: number;
	readonly actions?: readonly CastAction[];
	readonly holding?: {
		readonly prop: PropId;
		/** Prop centre in the character's design px */
		readonly at: readonly [number, number];
		readonly z?: number;
		readonly attachTo?: string;
		readonly rotate?: number;
	};
};

/** Where a cast member is and what it is doing at a given chapter frame. */
export const resolveCast = (member: CastMember, frame: number) => {
	const actions = [...(member.actions ?? [])].sort((a, b) => a.from - b.from);
	let position: Vec3 = member.start;
	let facing: 1 | -1 = member.facing ?? 1;
	let action: Action = 'idle';
	let actionFrame = frame;

	for (let i = 0; i < actions.length; i++) {
		const a = actions[i];
		if (a.from > frame) {
			break;
		}
		const next = actions[i + 1]?.from ?? Infinity;
		action = a.action;
		actionFrame = frame - a.from;
		if (a.facing) {
			facing = a.facing;
		}
		if (a.moveTo) {
			const duration = a.duration ?? Math.min(60, next - a.from);
			const t = interpolate(frame, [a.from, a.from + duration], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
				easing: Easing.inOut(Easing.quad),
			});
			const from = position;
			const to = a.moveTo;
			if (!a.facing && to[0] !== from[0]) {
				facing = to[0] > from[0] ? 1 : -1;
			}
			position = [
				from[0] + (to[0] - from[0]) * t,
				from[1] + (to[1] - from[1]) * t,
				from[2] + (to[2] - from[2]) * t,
			];
			// Walkers stop walking when they arrive
			if (t >= 1 && (a.action === 'walk' || a.action === 'run')) {
				action = 'idle';
			}
		}
	}
	return {position, facing, action, actionFrame};
};
