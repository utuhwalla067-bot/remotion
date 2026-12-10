import {shot} from '../../engine/camera';
import type {Story} from '../../story/types';
import {BOLPI} from './characters';
import {Pelabuhan} from './sets';

/**
 * CONTENT-FREEDOM SAMPLE (STYLE ≠ CONTENT): new character, new location,
 * new prop, none of them from the reference images. Only the visual
 * identity is shared. Characters and sets live next to the story.
 */
export const SURAT_DARI_LAUT: Story = {
	id: 'surat-dari-laut',
	title: 'Surat dari Laut',
	totalChapters: 3,
	showBrand: true,
	brandStyle: 'paper',
	titleCard: false,
	loop: false,
	music: null,
	sfx: null,
	chapters: [
		{
			number: 1,
			title: 'Surat dari Laut',
			durationInFrames: 150,
			sky: 'senja',
			environment: Pelabuhan,
			camera: [shot(0, 'wide', 0), shot(150, 'medium', 0.1, {side: 0.3})],
			cast: [
				{
					character: BOLPI,
					start: [-1.3, 0, 0.6],
					actions: [
						{from: 0, action: 'walk', moveTo: [0.1, 0, 0.5], duration: 60},
						{from: 75, action: 'wave'},
					],
				},
			],
			lines: [
				{
					from: 80,
					to: 150,
					speaker: BOLPI,
					text: 'Bolpi: "Satu surat lagi untuk pelabuhan!"',
				},
			],
			effects: [],
			voiceover: null,
			stickers: [],
		},
	],
};
