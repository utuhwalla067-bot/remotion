import type {CharacterRef} from '../characters/registry';
import type {CameraKey} from '../engine/camera';
import type {EnvironmentRef} from '../environment/sets';
import type {CastMember} from '../stage/cast';
import type {SkyId} from '../style/tokens';

/**
 * STORY DATA FORMAT. A story is pure data: it chooses characters, sets,
 * sky, camera and text, but never draws anything itself.
 * All frame numbers are relative to the start of the chapter.
 */
export type DialogueLine = {
	readonly from: number;
	readonly to: number;
	/** null = narration (no speaker pill, nobody's mouth moves) */
	readonly speaker: CharacterRef | null;
	/** Shown exactly as written, e.g. 'Miu: "Hei! Kembalikan!"' */
	readonly text: string;
};

export type ChapterEffect = 'speedLines';

export type Chapter = {
	/** Number shown in the chapter tag ("05 / PETA LOLA") */
	readonly number: number;
	readonly title: string;
	readonly durationInFrames: number;
	readonly sky: SkyId;
	readonly environment: EnvironmentRef;
	readonly camera: readonly CameraKey[];
	readonly cast: readonly CastMember[];
	readonly lines: readonly DialogueLine[];
	readonly effects: readonly ChapterEffect[];
};

export type Story = {
	readonly id: string;
	readonly title: string;
	/** Number of dots in the progress indicator */
	readonly totalChapters: number;
	readonly showBrand: boolean;
	readonly chapters: readonly Chapter[];
};

export const storyDuration = (story: Story) =>
	story.chapters.reduce((sum, c) => sum + c.durationInFrames, 0);
