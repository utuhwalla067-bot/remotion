import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {FilmFinish} from '../effects/FilmFinish';
import type {CameraKey} from '../engine/camera';
import {PaperStage} from '../stage/PaperStage';
import {SKY} from '../style/tokens';

/**
 * WORLD TEST — the camera orbits the village set. If the world is truly 3D,
 * volume and perspective change while the paper characters keep facing us.
 */
export const WorldOrbit: React.FC = () => {
	const {durationInFrames} = useVideoConfig();
	const keys: CameraKey[] = new Array(9).fill(true).map((_, i) => {
		const a = -0.7 + (i / 8) * 1.4;
		return {
			frame: Math.round((i / 8) * durationInFrames),
			position: [Math.sin(a) * 13, 2.6, Math.cos(a) * 13],
			target: [0, 1.4, -0.8],
		};
	});
	return (
		<AbsoluteFill>
			<PaperStage
				sky="senja"
				environment="desaRumah"
				camera={keys}
				cast={[
					{character: 'lola', start: [-1.3, 0, 0.5]},
					{character: 'miu', start: [0.2, 0, 0.7]},
					{character: 'pakKodok', start: [1.3, 0, 0.4], facing: -1},
					{character: 'kunang', start: [0.8, 2.6, -0.4]},
				]}
				talking={[]}
				drift
			/>
			<FilmFinish sky={SKY.senja} />
		</AbsoluteFill>
	);
};
