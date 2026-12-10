import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_FAMILY} from '../style/fonts';
import {INK, LAYOUT, PALETTE, PAPER, TYPE} from '../style/tokens';

/** "• 05 / PETA LOLA" — chapter label, top-left, slightly tilted. */
export const ChapterTag: React.FC<{
	readonly index: number;
	readonly title: string;
}> = ({index, title}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({frame, fps, config: {damping: 14, mass: 0.6}});
	return (
		<div
			style={{
				position: 'absolute',
				left: LAYOUT.chapterTag.left,
				top: LAYOUT.chapterTag.top,
				transform: `translateX(${(1 - enter) * -40}px) rotate(-1.2deg)`,
				opacity: enter,
				backgroundColor: PAPER,
				border: `4px solid ${INK}`,
				borderRadius: 14,
				boxShadow: `5px 6px 0 rgba(59,58,82,0.22)`,
				padding: '12px 22px',
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				fontSize: TYPE.chapterSize,
				letterSpacing: TYPE.chapterLetterSpacing,
				color: INK,
				textTransform: 'uppercase',
			}}
		>
			<span
				style={{
					width: 12,
					height: 12,
					borderRadius: 6,
					border: `3px solid ${INK}`,
					backgroundColor: PALETTE.coral,
				}}
			/>
			{String(index).padStart(2, '0')} / {title}
		</div>
	);
};
