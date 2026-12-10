import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SkyPreset} from '../style/tokens';

/**
 * Final look applied over every shot: warm colour wash, soft vignette and a
 * fine paper grain that changes every 2 frames (like printed film).
 */
export const FilmFinish: React.FC<{readonly sky: SkyPreset}> = ({sky}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<>
			<AbsoluteFill
				style={{backgroundColor: sky.grade, mixBlendMode: 'soft-light'}}
			/>
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(90,60,30,0.28) 100%)',
				}}
			/>
			<AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'multiply'}}>
				<svg width={width} height={height}>
					<filter id="paper-grain">
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.85"
							numOctaves={2}
							seed={Math.floor(frame / 2)}
						/>
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={width} height={height} filter="url(#paper-grain)" />
				</svg>
			</AbsoluteFill>
		</>
	);
};
