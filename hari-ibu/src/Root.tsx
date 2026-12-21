import React from 'react';
import {Composition} from 'remotion';
import {HariIbu, DURATION, FPS, W, H} from './HariIbu';

export const Root: React.FC = () => (
	<Composition
		id="HariIbu"
		component={HariIbu}
		durationInFrames={DURATION}
		fps={FPS}
		width={W}
		height={H}
	/>
);
