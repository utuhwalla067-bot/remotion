import React from 'react';
import {INK, LAYOUT, PALETTE, PAPER} from '../style/tokens';

/** Vertical chapter progress on the right edge; current chapter in coral. */
export const ProgressDots: React.FC<{
	readonly total: number;
	readonly current: number;
}> = ({total, current}) => (
	<div
		style={{
			position: 'absolute',
			right: LAYOUT.progress.right,
			top: LAYOUT.progress.top,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: LAYOUT.progress.gap - 12,
		}}
	>
		{new Array(total).fill(true).map((_, i) => {
			const active = i === current;
			return (
				<div
					key={i}
					style={{
						width: active ? 18 : 12,
						height: active ? 18 : 12,
						borderRadius: 10,
						border: `${active ? 3 : 2.5}px solid ${INK}`,
						backgroundColor: active ? PALETTE.coral : PAPER,
					}}
				/>
			);
		})}
	</div>
);
