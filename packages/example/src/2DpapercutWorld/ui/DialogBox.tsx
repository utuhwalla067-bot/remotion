import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_FAMILY} from '../style/fonts';
import {INK, LAYOUT, PAPER, TYPE} from '../style/tokens';

/**
 * Bottom dialog card. Narration: centred text, no tag.
 * Dialogue: a coloured speaker pill sits on the top-left edge.
 * `frame` is relative to the start of the line.
 */
export const DialogBox: React.FC<{
	readonly text: string;
	readonly speaker: {readonly name: string; readonly color: string} | null;
	readonly durationInFrames: number;
}> = ({text, speaker, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({frame, fps, config: {damping: 13, mass: 0.5}});
	const exit = interpolate(
		frame,
		[durationInFrames - 6, durationInFrames],
		[1, 0],
		{
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		},
	);
	return (
		<div
			style={{
				position: 'absolute',
				left: LAYOUT.dialog.left,
				right: LAYOUT.dialog.right,
				bottom: LAYOUT.dialog.bottom,
				minHeight: LAYOUT.dialog.minHeight,
				transform: `translateY(${(1 - enter) * 40}px) rotate(-0.4deg)`,
				opacity: Math.min(enter, exit),
				backgroundColor: PAPER,
				border: `4px solid ${INK}`,
				borderRadius: 28,
				boxShadow: '6px 8px 0 rgba(59,58,82,0.2)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				padding: '34px 56px 30px',
				boxSizing: 'border-box',
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				fontSize: TYPE.dialogSize,
				lineHeight: 1.25,
				color: INK,
				textAlign: 'center',
			}}
		>
			{speaker ? (
				<div
					style={{
						position: 'absolute',
						left: 30,
						top: -30,
						backgroundColor: speaker.color,
						border: `4px solid ${INK}`,
						borderRadius: 30,
						padding: '6px 22px',
						fontSize: TYPE.speakerSize,
						letterSpacing: 2,
						textTransform: 'uppercase',
						boxShadow: '3px 4px 0 rgba(59,58,82,0.2)',
					}}
				>
					{speaker.name}
				</div>
			) : null}
			{text}
		</div>
	);
};
