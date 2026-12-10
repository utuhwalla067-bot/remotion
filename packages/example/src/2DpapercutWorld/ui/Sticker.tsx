import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_FAMILY} from '../style/fonts';
import {INK, PALETTE, PAPER} from '../style/tokens';

export type StickerIcon =
	| 'question'
	| 'brain'
	| 'plane'
	| 'magnifier'
	| 'warning'
	| 'bolt'
	| 'lungs'
	| 'repeat'
	| 'moon';

/** A paper sticker icon that pops in for a while (chapter-relative frames). */
export type StickerCue = {
	readonly icon: StickerIcon;
	readonly from: number;
	readonly to: number;
	/** Centre in screen px (1080×1920) */
	readonly x: number;
	readonly y: number;
};

const ink = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

// Original icon drawings, 100×100, papercut look (flat fills + ink line)
const ICONS: Record<StickerIcon, string> = {
	question: '',
	brain: `<path d="M50 24 Q34 14 24 28 Q12 32 16 48 Q8 60 20 70 Q24 84 40 80 Q46 86 50 80 Q54 86 60 80 Q76 84 80 70 Q92 60 84 48 Q88 32 76 28 Q66 14 50 24 Z" fill="${PALETTE.blush}" ${ink}/><path d="M50 26 L50 78 M32 40 Q40 44 36 54 M68 40 Q60 44 64 54 M28 62 Q38 60 40 68 M72 62 Q62 60 60 68" fill="none" ${ink} stroke-width="4"/>`,
	plane: `<path d="M14 52 L86 22 L62 82 L48 60 Z" fill="${PALETTE.paper}" ${ink}/><path d="M48 60 L86 22 L40 56 Z" fill="${PALETTE.denim}" ${ink}/><path d="M48 60 L46 76 L56 68" fill="${PALETTE.denim}" ${ink}/>`,
	magnifier: `<circle cx="42" cy="42" r="24" fill="#d9eef0" ${ink}/><path d="M60 60 L84 84" ${ink} stroke-width="11"/><path d="M60 60 L84 84" stroke="${PALETTE.wood}" stroke-width="5" stroke-linecap="round"/><path d="M30 36 Q34 28 42 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
	warning: `<path d="M50 14 L88 82 L12 82 Z" fill="${PALETTE.butter}" ${ink}/><path d="M50 38 L50 60" ${ink} stroke-width="8"/><circle cx="50" cy="71" r="4.5" fill="${INK}"/>`,
	bolt: `<path d="M58 10 L22 56 L46 56 L38 90 L78 40 L54 40 Z" fill="${PALETTE.butter}" ${ink}/>`,
	lungs: `<path d="M50 14 L50 44" ${ink} stroke-width="8"/><path d="M50 44 Q40 46 36 54 M50 44 Q60 46 64 54" fill="none" ${ink}/><path d="M44 30 Q22 30 18 58 Q16 82 34 84 Q44 84 44 70 Z" fill="${PALETTE.blush}" ${ink}/><path d="M56 30 Q78 30 82 58 Q84 82 66 84 Q56 84 56 70 Z" fill="${PALETTE.blush}" ${ink}/>`,
	repeat: `<path d="M24 50 A26 26 0 0 1 70 32" fill="none" ${ink} stroke-width="9"/><path d="M24 50 A26 26 0 0 1 70 32" fill="none" stroke="${PALETTE.sage}" stroke-width="4" stroke-linecap="round"/><path d="M62 20 L76 32 L60 40 Z" fill="${PALETTE.sage}" ${ink}/><path d="M76 50 A26 26 0 0 1 30 68" fill="none" ${ink} stroke-width="9"/><path d="M76 50 A26 26 0 0 1 30 68" fill="none" stroke="${PALETTE.sage}" stroke-width="4" stroke-linecap="round"/><path d="M38 80 L24 68 L40 60 Z" fill="${PALETTE.sage}" ${ink}/>`,
	moon: `<path d="M62 16 A34 34 0 1 0 84 66 A28 28 0 1 1 62 16 Z" fill="${PALETTE.butter}" ${ink}/><path d="M78 20 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" fill="${PALETTE.paper}" ${ink} stroke-width="3"/>`,
};

/** Pops in with a spring, bobs gently, shrinks away 8 frames before `to`. */
export const Sticker: React.FC<{readonly cue: StickerCue}> = ({cue}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const local = frame - cue.from;
	const enter = spring({frame: local, fps, config: {damping: 9, mass: 0.5}});
	const exit = interpolate(frame, [cue.to - 8, cue.to], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	if (frame < cue.from || frame >= cue.to) {
		return null;
	}
	const size = 150;
	return (
		<div
			style={{
				position: 'absolute',
				left: cue.x - size / 2,
				top: cue.y - size / 2 + Math.sin(local / 14) * 6,
				width: size,
				height: size,
				borderRadius: size / 2,
				backgroundColor: PAPER,
				border: `5px solid ${INK}`,
				boxShadow: '6px 8px 0 rgba(59,58,82,0.25)',
				transform: `scale(${enter * exit}) rotate(${Math.sin(local / 20) * 5}deg)`,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			{cue.icon === 'question' ? (
				<span
					style={{
						fontFamily: FONT_FAMILY,
						fontWeight: 900,
						fontSize: 96,
						lineHeight: 1,
						color: PALETTE.coral,
						WebkitTextStroke: `3px ${INK}`,
					}}
				>
					?
				</span>
			) : (
				<svg
					width={104}
					height={104}
					viewBox="0 0 100 100"
					dangerouslySetInnerHTML={{__html: ICONS[cue.icon]}}
				/>
			)}
		</div>
	);
};
