import {random} from 'remotion';
import type {Action, CharacterDesign, PartPose, Pose} from './types';

const wave = (frame: number, period: number, phase = 0) =>
	Math.sin(((frame + phase) / period) * Math.PI * 2);

/**
 * Shared animation for every character, driven only by the part roles.
 * Deterministic: same inputs → same pose.
 *
 * @param actionFrame frames since the current action started
 * @param frame absolute frame, used for blinking and idle cycles
 */
export const computePose = ({
	design,
	action,
	actionFrame,
	frame,
	talking,
}: {
	design: CharacterDesign;
	action: Action;
	actionFrame: number;
	frame: number;
	talking: boolean;
}): Pose => {
	const seed = random(design.id) * 100;
	const root = {x: 0, y: 0, rot: 0, sx: 1, sy: 1};
	const parts: Record<string, PartPose> = {};

	// Blink: 4 frames, every 75–115 frames per character
	const blinkPeriod = 75 + Math.round(random(`${design.id}-blink`) * 40);
	const blinkPhase = (frame + Math.round(seed)) % blinkPeriod;
	const blink = blinkPhase < 4 ? [0.6, 0.1, 0.1, 0.6][blinkPhase] : 1;

	// Talking: mouth opens and closes in an uneven 3–5 frame rhythm
	const talkOpen =
		talking && Math.floor((frame + Math.floor(frame / 7)) / 4) % 2 === 0;

	const breath = 1 + wave(frame, 70, seed) * 0.012;

	for (const part of design.parts) {
		const p: PartPose = {x: 0, y: 0, rot: 0, sx: 1, sy: 1, visible: true};
		switch (part.role) {
			case 'body':
				p.sy = breath;
				p.sx = 2 - breath;
				break;
			case 'head':
				p.rot =
					wave(frame, 110, seed) * 2 + (talking ? wave(frame, 18) * 2.5 : 0);
				break;
			case 'eyeL':
			case 'eyeR':
				p.sy = blink;
				p.x = wave(frame, 160, seed) * 3;
				break;
			case 'mouth':
				p.visible = !talkOpen;
				break;
			case 'mouthOpen':
				p.visible = talkOpen;
				break;
			case 'armL':
			case 'armR':
				p.rot = wave(frame, 80, part.role === 'armL' ? 0 : 40) * 4;
				break;
			case 'tail':
				p.rot = wave(frame, 50, seed) * 10;
				break;
			case 'earL':
			case 'earR':
				p.rot =
					wave(frame, 90, part.role === 'earL' ? seed : seed + 20) * 3 +
					(Math.floor(frame / 120) % 3 === 0
						? Math.max(0, wave(frame, 12)) * 6
						: 0);
				break;
			case 'wingL':
				p.rot = wave(frame, 6) * 22;
				break;
			case 'wingR':
				p.rot = -wave(frame, 6) * 22;
				break;
			case 'antenna':
				p.rot = wave(frame, 40, seed) * 8;
				break;
			default:
				break;
		}
		parts[part.id] = p;
	}

	const byRole = (role: string) =>
		design.parts.filter((pt) => pt.role === role).map((pt) => parts[pt.id]);

	if (design.flying) {
		root.y = wave(frame, 45, seed) * 14;
		root.rot = wave(frame, 90, seed) * 4;
	}

	switch (action) {
		case 'walk':
		case 'run': {
			const fast = action === 'run';
			const period = fast ? 10 : 18;
			const swing = fast ? 34 : 20;
			root.y += Math.abs(wave(actionFrame, period * 2)) * (fast ? 26 : 14);
			root.rot += fast ? -7 : -2;
			byRole('legL').forEach(
				(l) => (l.rot = wave(actionFrame, period * 2) * swing),
			);
			byRole('legR').forEach(
				(l) => (l.rot = -wave(actionFrame, period * 2) * swing),
			);
			byRole('armL').forEach(
				(a) => (a.rot = -wave(actionFrame, period * 2) * swing * 0.8),
			);
			byRole('armR').forEach(
				(a) => (a.rot = wave(actionFrame, period * 2) * swing * 0.8),
			);
			byRole('tail').forEach((t) => (t.rot = wave(actionFrame, period) * 18));
			break;
		}
		case 'wave':
			byRole('armR').forEach(
				(a) => (a.rot = -120 + wave(actionFrame, 14) * 22),
			);
			break;
		case 'surprised': {
			// Anticipation squash → jump → settle
			const t = actionFrame;
			const squash = t < 4 ? 1 - t * 0.04 : t < 14 ? 1.08 : 1;
			root.sy *= squash;
			root.sx *= 2 - squash;
			root.y += t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) * 40 : 0;
			byRole('eyeL').forEach((e) => {
				e.sx = 1.25;
				e.sy = 1.25;
			});
			byRole('eyeR').forEach((e) => {
				e.sx = 1.25;
				e.sy = 1.25;
			});
			byRole('mouth').forEach((m) => (m.visible = false));
			byRole('mouthOpen').forEach((m) => (m.visible = true));
			byRole('armL').forEach((a) => (a.rot = 70));
			byRole('armR').forEach((a) => (a.rot = -70));
			byRole('earL').forEach((e) => (e.rot = -8));
			byRole('earR').forEach((e) => (e.rot = 8));
			break;
		}
		case 'hop': {
			const cycle = actionFrame % 20;
			root.y += Math.sin((cycle / 20) * Math.PI) * 50;
			const land = cycle < 3 ? 0.9 : 1;
			root.sy *= land;
			root.sx *= 2 - land;
			break;
		}
		case 'cheer': {
			const cycle = actionFrame % 24;
			root.y += Math.sin((cycle / 24) * Math.PI) * 30;
			byRole('armL').forEach((a) => (a.rot = 140 + wave(actionFrame, 12) * 15));
			byRole('armR').forEach(
				(a) => (a.rot = -140 - wave(actionFrame, 12) * 15),
			);
			byRole('mouth').forEach((m) => (m.visible = false));
			byRole('mouthOpen').forEach((m) => (m.visible = true));
			break;
		}
		case 'sleep': {
			// Slow, even sleep breathing: one breath every 120 frames (15/min).
			// Uses the absolute frame so a looping story stays in phase.
			const sleepBreath = Math.sin((frame / 120) * Math.PI * 2);
			byRole('body').forEach((b) => {
				b.sy = 1 + sleepBreath * 0.045;
				b.sx = 1 - sleepBreath * 0.01;
			});
			byRole('head').forEach((h) => {
				h.rot = 0;
				h.y = -sleepBreath * 3;
			});
			byRole('mouth').forEach((m) => (m.visible = true));
			byRole('mouthOpen').forEach((m) => (m.visible = false));
			break;
		}
		case 'fly':
			byRole('wingL').forEach((w) => (w.rot = wave(frame, 4) * 32));
			byRole('wingR').forEach((w) => (w.rot = -wave(frame, 4) * 32));
			root.rot -= 5;
			break;
		default:
			break;
	}

	return {root, parts};
};
