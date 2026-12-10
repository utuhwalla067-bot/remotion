import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';

/** Diagonal white streaks for chases and fast moments. */
export const SpeedLines: React.FC<{readonly count?: number}> = ({
	count = 16,
}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={width} height={height}>
				{new Array(count).fill(true).map((_, i) => {
					const y = random(`sl-y-${i}`) * height;
					const len = 180 + random(`sl-l-${i}`) * 260;
					const speed = 40 + random(`sl-s-${i}`) * 40;
					const x =
						((random(`sl-x-${i}`) * (width + len) + frame * speed) %
							(width + len)) -
						len;
					return (
						<line
							key={i}
							x1={x}
							y1={y}
							x2={x + len}
							y2={y - len * 0.14}
							stroke="rgba(255,255,255,0.55)"
							strokeWidth={3}
							strokeLinecap="round"
						/>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
