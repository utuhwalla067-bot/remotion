import type {CharacterRef} from '../characters/registry';
import type {CameraKey} from '../engine/camera';
import type {EnvironmentRef} from '../environment/sets';
import type {CastMember} from '../stage/cast';
import type {SkyId} from '../style/tokens';
import type {StickerCue} from '../ui/Sticker';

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
	/** Narration audio for this chapter (file in public/), null = silent */
	readonly voiceover: {readonly src: string; readonly from: number} | null;
	/** Paper sticker icons that pop in to illustrate the narration */
	readonly stickers: readonly StickerCue[];
};

export type Story = {
	readonly id: string;
	readonly title: string;
	/** Number of dots in the progress indicator */
	readonly totalChapters: number;
	readonly showBrand: boolean;
	/** 'paper' = translucent pill, 'chalk' = white chalk marks, no pill */
	readonly brandStyle: 'paper' | 'chalk';
	/** Show story.title for the whole video instead of per-chapter tags */
	readonly titleCard: boolean;
	/**
	 * Seamless loop: the first chapter opens without the paper transition
	 * and camera drift is off in the first and last chapter, so the last
	 * frame can match the first one exactly.
	 */
	readonly loop: boolean;
	/**
	 * Background soundtrack for the whole story (file in public/), or null.
	 * Ducked automatically while narration or dialogue lines are on screen.
	 */
	readonly music: {readonly src: string; readonly volume: number} | null;
	/** Full-length sound-effects track (file in public/), or null */
	readonly sfx: {readonly src: string; readonly volume: number} | null;
	readonly chapters: readonly Chapter[];
};

export const storyDuration = (story: Story) =>
	story.chapters.reduce((sum, c) => sum + c.durationInFrames, 0);
