import {shot} from '../engine/camera';
import type {Story} from '../story/types';

/**
 * DEMO STORY — rebuilds the six reference frames ("Jalan Pulang").
 * Text is copied exactly from the references. Use this file as the template
 * for new stories: copy it, change the data, register a composition.
 */
export const JALAN_PULANG: Story = {
	id: 'jalan-pulang',
	title: 'Jalan Pulang',
	totalChapters: 9,
	showBrand: true,
	brandStyle: 'paper',
	titleCard: false,
	loop: false,
	music: null,
	sfx: null,
	chapters: [
		{
			number: 3,
			title: 'Jembatan Kertas',
			durationInFrames: 120,
			sky: 'pagi',
			environment: 'jembatan',
			camera: [shot(0, 'medium', -0.3), shot(120, 'medium', 0.1, {side: 0.3})],
			cast: [
				{
					character: 'miu',
					start: [-1.2, 0, 0.8],
					actions: [
						{from: 0, action: 'walk', moveTo: [-0.6, 0, 0.8], duration: 70},
					],
				},
				{character: 'kunang', start: [0.5, 2.1, -0.2]},
			],
			lines: [],
			effects: [],
			voiceover: null,
			stickers: [],
		},
		{
			number: 4,
			title: 'Pak Kodok',
			durationInFrames: 135,
			sky: 'pagi',
			environment: 'kolam',
			camera: [shot(0, 'medium', 0), shot(135, 'medium', -0.2, {side: -0.3})],
			cast: [
				{character: 'miu', start: [-0.95, 0, 0.9]},
				{character: 'pakKodok', start: [0.8, 0, -1.0], facing: -1},
				{character: 'kunang', start: [-1.1, 2.4, 0.4]},
			],
			lines: [
				{
					from: 12,
					to: 135,
					speaker: 'pakKodok',
					text: 'Pak Kodok: "Hati-hati, lantainya licin!"',
				},
			],
			effects: [],
			voiceover: null,
			stickers: [],
		},
		{
			number: 5,
			title: 'Peta Lola',
			durationInFrames: 135,
			sky: 'siang',
			environment: 'hutan',
			camera: [shot(0, 'medium', 0.1), shot(135, 'close', 0.15)],
			cast: [
				{character: 'miu', start: [-0.85, 0, 0.9]},
				{
					character: 'lola',
					start: [0.75, 0, 0.2],
					facing: -1,
					holding: {prop: 'peta', at: [200, 455], z: 6},
				},
				{character: 'kunang', start: [0.9, 2.6, -0.6]},
			],
			lines: [
				{
					from: 12,
					to: 135,
					speaker: 'lola',
					text: 'Lola: "Peta ini menunjukkan jalan pulang."',
				},
			],
			effects: [],
			voiceover: null,
			stickers: [],
		},
		{
			number: 6,
			title: 'Kejar-kejaran',
			durationInFrames: 120,
			sky: 'siang',
			environment: 'hutan',
			camera: [shot(0, 'medium', -0.6), shot(120, 'medium', 0.8)],
			cast: [
				{
					character: 'burung',
					start: [0.0, 2.5, -0.4],
					actions: [
						{from: 0, action: 'fly', moveTo: [2.2, 2.8, -0.8], duration: 120},
					],
					holding: {prop: 'surat', at: [205, 175], z: 3, rotate: -8},
				},
				{
					character: 'miu',
					start: [-1.0, 0, 0.7],
					actions: [
						{from: 0, action: 'run', moveTo: [1.0, 0, 0.7], duration: 120},
					],
				},
				{
					character: 'lola',
					start: [-2.4, 0, 0.2],
					actions: [
						{from: 0, action: 'run', moveTo: [-0.9, 0, 0.2], duration: 120},
					],
				},
				{
					character: 'kunang',
					start: [-0.4, 2.0, 0.2],
					actions: [
						{from: 0, action: 'fly', moveTo: [1.4, 2.2, 0.2], duration: 120},
					],
				},
			],
			lines: [
				{from: 10, to: 120, speaker: 'miu', text: 'Miu: "Hei! Kembalikan!"'},
			],
			effects: ['speedLines'],
			voiceover: null,
			stickers: [],
		},
		{
			number: 8,
			title: 'Jalan Pulang',
			durationInFrames: 120,
			sky: 'senja',
			environment: 'desaRumah',
			camera: [shot(0, 'wide', -0.2), shot(120, 'medium', 0, {targetX: -0.1})],
			cast: [
				{character: 'lola', start: [-1.2, 0, 0.6]},
				{character: 'miu', start: [0.3, 0, 0.7]},
				{character: 'kunang', start: [0.3, 2.5, 0.2]},
				{character: 'burung', start: [1.45, 2.4, -1.2], facing: -1},
			],
			lines: [
				{from: 12, to: 120, speaker: null, text: 'Teman-teman berkumpul.'},
			],
			effects: [],
			voiceover: null,
			stickers: [],
		},
		{
			number: 9,
			title: 'Rumah Baru',
			durationInFrames: 150,
			sky: 'senja',
			environment: 'desaRumah',
			camera: [shot(0, 'wide', 0, {side: 0.4}), shot(150, 'wide', 0)],
			cast: [
				{
					character: 'lola',
					start: [-1.4, 0, 0.4],
					actions: [{from: 50, action: 'cheer'}],
				},
				{
					character: 'miu',
					start: [0, 0, 0.6],
					actions: [{from: 44, action: 'cheer'}],
				},
				{
					character: 'pakKodok',
					start: [1.3, 0, 0.5],
					facing: -1,
					actions: [{from: 56, action: 'hop'}],
				},
				{character: 'kunang', start: [0.7, 2.6, -0.6]},
				{character: 'burung', start: [1.5, 2.7, -1.4], facing: -1},
			],
			lines: [
				{
					from: 12,
					to: 150,
					speaker: null,
					text: '...selalu berakhir dengan teman baru.',
				},
			],
			effects: [],
			voiceover: null,
			stickers: [],
		},
	],
};
