import React from 'react';
import {Composition, Folder} from 'remotion';
import {CharacterSheet} from './sheets/CharacterSheet';
import {WorldOrbit} from './sheets/WorldOrbit';
import {JALAN_PULANG} from './stories/jalanPulang';
import {StoryPlayer} from './story/StoryPlayer';
import {storyDuration} from './story/types';
import {LAYOUT} from './style/tokens';

const JalanPulang: React.FC = () => <StoryPlayer story={JALAN_PULANG} />;

/** Every composition of the papercut-world style. Add new stories here. */
export const PapercutWorldCompositions: React.FC = () => (
	<Folder name="papercut-world">
		<Composition
			id="papercut-jalan-pulang"
			component={JalanPulang}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={storyDuration(JALAN_PULANG)}
		/>
		<Composition
			id="papercut-character-sheet"
			component={CharacterSheet}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={90}
		/>
		<Composition
			id="papercut-world-orbit"
			component={WorldOrbit}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={180}
		/>
	</Folder>
);
