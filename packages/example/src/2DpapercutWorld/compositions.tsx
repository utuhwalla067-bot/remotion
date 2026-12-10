import React from 'react';
import {Composition, Folder} from 'remotion';
import {CharacterSheet} from './sheets/CharacterSheet';
import {WorldOrbit} from './sheets/WorldOrbit';
import {JALAN_PULANG} from './stories/jalanPulang';
import {NAPAS_AUTOPILOT} from './stories/napasAutopilot/story';
import {SURAT_DARI_LAUT} from './stories/suratDariLaut/story';
import {StoryPlayer} from './story/StoryPlayer';
import {storyDuration} from './story/types';
import {LAYOUT} from './style/tokens';

const JalanPulang: React.FC = () => <StoryPlayer story={JALAN_PULANG} />;
const SuratDariLaut: React.FC = () => <StoryPlayer story={SURAT_DARI_LAUT} />;
const NapasAutopilot: React.FC = () => <StoryPlayer story={NAPAS_AUTOPILOT} />;

/** Every composition of the papercut-world style. Add new stories here. */
export const TwoDPapercutWorldCompositions: React.FC = () => (
	<Folder name="2DpapercutWorld">
		<Composition
			id="2DpapercutWorld-jalan-pulang"
			component={JalanPulang}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={storyDuration(JALAN_PULANG)}
		/>
		<Composition
			id="2DpapercutWorld-napas-autopilot"
			component={NapasAutopilot}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={storyDuration(NAPAS_AUTOPILOT)}
		/>
		<Composition
			id="2DpapercutWorld-surat-dari-laut"
			component={SuratDariLaut}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={storyDuration(SURAT_DARI_LAUT)}
		/>
		<Composition
			id="2DpapercutWorld-character-sheet"
			component={CharacterSheet}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={90}
		/>
		<Composition
			id="2DpapercutWorld-world-orbit"
			component={WorldOrbit}
			width={LAYOUT.width}
			height={LAYOUT.height}
			fps={LAYOUT.fps}
			durationInFrames={180}
		/>
	</Folder>
);
