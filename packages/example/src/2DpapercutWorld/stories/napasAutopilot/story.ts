import type {CameraKey} from '../../engine/camera';
import type {Story} from '../../story/types';
import {
	CO2,
	KAPTEN,
	LABEL_BATANG,
	LABEL_DIAFRAGMA,
	LABEL_PARU,
	LABEL_RITME,
	RAKA,
	SENSI,
	SINYAL,
} from './characters';
import {
	AliranDarah,
	DadaRitme,
	DadaSinyal,
	KamarMalam,
	RuangKendali,
} from './sets';

/**
 * "NAPAS AUTOPILOT" — why we keep breathing while asleep.
 * 60 s, 9:16, seamless loop: the last chapter ends on exactly the first
 * frame of chapter 1 (same set, same camera, breathing in phase), and the
 * narration ends on "Dan malam ini pun…" which flows into "Sssst… Raka
 * sudah tidur pulas."
 *
 * Narration: public/2dpapercut/napas-autopilot/vo-1…6.mp3 (one file per
 * chapter). Subtitle timings come from the voice-over word timestamps.
 */
const VO = '2dpapercut/napas-autopilot';

const key = (
	frame: number,
	position: readonly [number, number, number],
	target: readonly [number, number, number],
): CameraKey => ({frame, position, target});

// Bedroom: loop start/end pose and the push-in pose on Raka
const BEDROOM_WIDE = {
	position: [0.2, 2.5, 8.8],
	target: [0, 1.55, -1],
} as const;
const BEDROOM_CLOSE = {
	position: [-0.35, 1.75, 5.6],
	target: [-0.4, 1.0, -0.5],
} as const;

export const NAPAS_AUTOPILOT: Story = {
	id: 'napas-autopilot',
	title: 'Napas Autopilot',
	totalChapters: 6,
	showBrand: true,
	brandStyle: 'chalk',
	titleCard: true,
	loop: true,
	// Soundtrack for this video only (lullaby, pre-looped to exactly 60 s)
	music: {src: `${VO}/music.mp3`, volume: 0.32},
	// Original procedural SFX (breathing, page swish, beeps, pops), 60 s
	sfx: {src: `${VO}/sfx.mp3`, volume: 0.8},
	chapters: [
		{
			number: 1,
			title: 'Raka Tidur',
			durationInFrames: 300,
			sky: 'malam',
			environment: KamarMalam,
			camera: [
				key(0, BEDROOM_WIDE.position, BEDROOM_WIDE.target),
				key(300, BEDROOM_CLOSE.position, BEDROOM_CLOSE.target),
			],
			cast: [
				{
					character: RAKA,
					start: [-0.25, 0.66, -0.2],
					actions: [{from: 0, action: 'sleep'}],
				},
			],
			lines: [
				{
					from: 15,
					to: 102,
					speaker: null,
					text: 'Sssst… Raka sudah tidur pulas.',
				},
				{
					from: 108,
					to: 280,
					speaker: null,
					text: 'Tapi tunggu… kalau Raka tidur, siapa yang mengatur napasnya?',
				},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-1.mp3`, from: 15},
			stickers: [{icon: 'question', from: 140, to: 285, x: 800, y: 760}],
		},
		{
			number: 2,
			title: 'Batang Otak',
			durationInFrames: 330,
			sky: 'tubuh',
			environment: RuangKendali,
			camera: [
				key(0, [0, 2.6, 11], [0, 1.6, -1]),
				key(330, [0.1, 1.95, 8.4], [0, 1.3, -0.6]),
			],
			cast: [
				{
					character: KAPTEN,
					start: [-0.6, 0, 0.35],
					actions: [
						{from: 0, action: 'idle'},
						{from: 140, action: 'wave'},
						{from: 230, action: 'idle'},
					],
				},
				{character: LABEL_BATANG, start: [-0.55, 2.85, -1.6]},
			],
			lines: [
				{
					from: 15,
					to: 132,
					speaker: null,
					text: 'Ayo kita intip. Di pangkal otak, ada batang otak.',
				},
				{
					from: 137,
					to: 325,
					speaker: null,
					text: 'Di sanalah pusat napas bekerja… seperti pilot otomatis yang tidak pernah ikut tidur.',
				},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-2.mp3`, from: 12},
			stickers: [
				{icon: 'brain', from: 25, to: 135, x: 840, y: 420},
				{icon: 'plane', from: 150, to: 322, x: 840, y: 420},
			],
		},
		{
			number: 3,
			title: 'Sensor CO₂',
			durationInFrames: 300,
			sky: 'tubuh',
			environment: AliranDarah,
			camera: [
				key(0, [0, 2.2, 10], [0, 1.55, -1]),
				key(190, [0, 2.1, 8.6], [0, 1.5, -0.8]),
				key(300, [0.1, 2.0, 7.8], [0, 1.5, -0.6]),
			],
			cast: [
				{
					character: SENSI,
					start: [-0.85, 1.35, 0.3],
					actions: [
						{from: 0, action: 'idle'},
						{from: 192, action: 'surprised'},
						{from: 212, action: 'hop'},
					],
				},
				{
					character: SENSI,
					start: [0.95, 1.75, -0.3],
					facing: -1,
					actions: [
						{from: 0, action: 'idle'},
						{from: 196, action: 'surprised'},
						{from: 216, action: 'hop'},
					],
				},
				...(
					[
						[3.2, 2.6, -0.6, 0.2, 2.0, -0.8, 40],
						[-3.2, 2.9, -1.0, -0.4, 2.5, -1.2, 118],
						[3.4, 1.1, -1.2, 0.6, 0.95, -1.4, 132],
						[-3.3, 1.2, -0.5, -0.2, 0.8, -0.9, 146],
						[3.3, 3.3, -1.6, 0.9, 2.95, -1.8, 158],
						[-3.4, 2.0, -1.5, -1.1, 2.4, -1.9, 170],
					] as const
				).map(([sx, sy, sz, tx, ty, tz, from]) => ({
					character: CO2,
					start: [sx, sy, sz] as const,
					actions: [
						{
							from,
							action: 'idle' as const,
							moveTo: [tx, ty, tz] as const,
							duration: 45,
							// Keep the printed formula readable (no mirroring)
							facing: 1 as const,
						},
					],
				})),
			],
			lines: [
				{
					from: 20,
					to: 118,
					speaker: null,
					text: 'Setiap saat, sensor kecil memeriksa darah.',
				},
				{
					from: 120,
					to: 190,
					speaker: null,
					text: 'Begitu karbon dioksida mulai menumpuk…',
				},
				{
					from: 192,
					to: 292,
					speaker: null,
					text: '“Tit, tit!” Waktunya bernapas!',
				},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-3.mp3`, from: 10},
			stickers: [
				{icon: 'magnifier', from: 25, to: 118, x: 840, y: 420},
				{icon: 'warning', from: 192, to: 295, x: 840, y: 420},
			],
		},
		{
			number: 4,
			title: 'Diafragma',
			durationInFrames: 330,
			sky: 'tubuh',
			environment: DadaSinyal,
			camera: [
				key(0, [0, 2.6, 11.5], [0, 2.2, -3]),
				key(130, [-0.2, 2.4, 10.8], [-0.1, 2.0, -3]),
				key(330, [0, 2.4, 10.4], [0, 2.0, -3]),
			],
			cast: [
				{
					character: SINYAL,
					start: [-1.75, 4.3, -2.35],
					actions: [
						{
							from: 18,
							action: 'idle',
							moveTo: [-1.75, 1.05, -2.35],
							duration: 100,
						},
						{
							from: 122,
							action: 'idle',
							moveTo: [-0.8, 1.1, -2.2],
							duration: 20,
						},
					],
				},
				{character: LABEL_PARU, start: [1.05, 3.55, -2.1]},
				{character: LABEL_DIAFRAGMA, start: [0.95, 0.45, -1.9]},
			],
			lines: [
				{
					from: 18,
					to: 134,
					speaker: null,
					text: 'Pesan itu meluncur lewat saraf, menuju diafragma.',
				},
				{
					from: 138,
					to: 322,
					speaker: null,
					text: 'Diafragma turun… paru-paru mengembang… udara segar pun masuk.',
				},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-4.mp3`, from: 12},
			stickers: [
				{icon: 'bolt', from: 22, to: 130, x: 260, y: 420},
				{icon: 'lungs', from: 190, to: 322, x: 260, y: 420},
			],
		},
		{
			number: 5,
			title: 'Ritme Napas',
			durationInFrames: 300,
			sky: 'tubuh',
			environment: DadaRitme,
			camera: [
				key(0, [0, 2.4, 10.4], [0, 2.0, -3]),
				key(300, [0, 2.5, 11.6], [0, 2.1, -3]),
			],
			cast: [
				{
					character: LABEL_RITME,
					start: [0, 6.5, -2.0],
					actions: [
						{from: 108, action: 'idle', moveTo: [0, 3.75, -2.0], duration: 22},
					],
				},
			],
			lines: [
				{from: 30, to: 108, speaker: null, text: 'Tarik… lalu embuskan.'},
				{
					from: 112,
					to: 290,
					speaker: null,
					text: 'Belasan kali setiap menit, tanpa perlu kita pikirkan.',
				},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-5.mp3`, from: 15},
			stickers: [{icon: 'repeat', from: 118, to: 290, x: 230, y: 420}],
		},
		{
			number: 6,
			title: 'Selamat Tidur',
			durationInFrames: 240,
			sky: 'malam',
			environment: KamarMalam,
			camera: [
				key(0, BEDROOM_CLOSE.position, BEDROOM_CLOSE.target),
				key(240, BEDROOM_WIDE.position, BEDROOM_WIDE.target),
			],
			cast: [
				{
					character: RAKA,
					start: [-0.25, 0.66, -0.2],
					actions: [{from: 0, action: 'sleep'}],
				},
			],
			lines: [
				{
					from: 18,
					to: 168,
					speaker: null,
					text: 'Jadi, tidurlah yang nyenyak… pilot kecilmu selalu terjaga.',
				},
				{from: 174, to: 236, speaker: null, text: 'Dan malam ini pun…'},
			],
			effects: [],
			voiceover: {src: `${VO}/vo-6.mp3`, from: 10},
			stickers: [{icon: 'moon', from: 25, to: 228, x: 820, y: 560}],
		},
	],
};
