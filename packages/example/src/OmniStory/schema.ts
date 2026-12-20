import {z} from 'zod';

export const OMNI_FPS = 30;
export const OMNI_WIDTH = 1080;
export const OMNI_HEIGHT = 1920;

export const expressionSchema = z.enum([
	'neutral',
	'shock',
	'smug',
	'laugh',
	'grumpy',
	'happy',
]);

export const worldSchema = z.enum([
	'sawah',
	'kota',
	'pantai',
	'hutan',
	'rumah',
	'angkasa',
]);

export const sfxSchema = z.object({
	/** Path relatif ke folder public/ atau URL */
	src: z.string(),
	/** Frame lokal scene tempat efek dimulai */
	atFrame: z.number().int().min(0),
	volume: z.number().min(0).max(1),
});

export const sceneSchema = z.object({
	/** Siapa yang bicara. `none` = narasi / tanpa tokoh berbicara */
	speaker: z.enum(['A', 'B', 'none']),
	/** Teks yang tampil sebagai caption. Panjang teks menentukan durasi otomatis. */
	text: z.string(),
	expressionA: expressionSchema,
	expressionB: expressionSchema,
	camera: z.enum([
		'wide',
		'medium',
		'closeA',
		'closeB',
		'low',
		'high',
		'dutch',
		'pushIn',
		'pullOut',
		'over',
	]),
	/** `null` = ikut dunia global (`world` di props) */
	world: worldSchema.nullable(),
	/** `null` = durasi dihitung otomatis (dari voice over kalau ada, kalau tidak dari panjang teks) */
	durationInFrames: z.number().int().min(15).nullable(),
	/** File voice over scene ini. `null` = tanpa suara */
	voiceSrc: z.string().nullable(),
	/** Diisi otomatis oleh calculateMetadata dari panjang file voiceSrc. Isi `null`. */
	voiceDurationInFrames: z.number().int().nullable(),
	/**
	 * Detik mulai tiap kata (dihitung dari awal file voice), urut sesuai `text` yang
	 * dipecah per spasi. Ambil dari `words[].start` hasil ElevenLabs. `null` = caption
	 * muncul dengan kecepatan rata.
	 */
	wordStartSeconds: z.array(z.number().min(0)).nullable(),
	sfx: z.array(sfxSchema),
	/** Gelembung "kaca pembesar" untuk objek yang dibahas. `null` = tanpa inset. */
	inset: z.enum(['zombieAnt']).nullable(),
});

export const characterSchema = z.object({
	name: z.string(),
	shirt: z.string(),
	hair: z.string(),
	/** true = topi, false = rambut klimis */
	cap: z.boolean(),
});

export const omniStorySchema = z.object({
	channel: z.string(),
	scenes: z.array(sceneSchema).min(1),
	characterA: characterSchema,
	characterB: characterSchema,
	/** Dunia default. Tiap scene boleh menimpa lewat `world` miliknya. */
	world: worldSchema,
	theme: z.enum(['day', 'sunset', 'night']),
	/** File musik latar (di-loop otomatis). `null` = tanpa musik */
	musicSrc: z.string().nullable(),
	musicVolume: z.number().min(0).max(1),
	voiceVolume: z.number().min(0).max(1),
	/** Video tidak akan lebih pendek dari ini. Kekurangan dibagi ke semua scene. */
	minDurationInSeconds: z.number().min(5).max(600),
	/** Jumlah frame di akhir video yang di-crossfade ke frame pertama */
	loopFrames: z.number().int().min(6).max(90),
	/** Jarak ikon sosial media dari tepi atas, dalam px (1080x1920) */
	socialTopOffset: z.number().min(0).max(400),
	/** Area bawah yang dikosongkan untuk UI TikTok / Reels / Shorts */
	bottomSafe: z.number().min(0).max(600),
});

export type OmniWorld = z.infer<typeof worldSchema>;
export type OmniScene = z.infer<typeof sceneSchema>;
export type OmniStoryProps = z.infer<typeof omniStorySchema>;

export const omniStoryDefaultProps: OmniStoryProps = {
	channel: 'OmniSpotClips',
	world: 'sawah',
	theme: 'day',
	musicSrc: null,
	musicVolume: 0.5,
	voiceVolume: 1,
	minDurationInSeconds: 20,
	loopFrames: 24,
	socialTopOffset: 56,
	bottomSafe: 380,
	characterA: {
		name: 'Budi',
		shirt: '#1f4e8c',
		hair: '#1c2b4a',
		cap: true,
	},
	characterB: {
		name: 'Joko',
		shirt: '#2f6b3a',
		hair: '#0b0b0f',
		cap: false,
	},
	scenes: [
		{
			speaker: 'A',
			text: 'Eh, kamu lagi ngapain di tengah sawah?',
			expressionA: 'shock',
			expressionB: 'smug',
			camera: 'wide',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
		{
			speaker: 'B',
			text: 'Lagi nanam pepaya. Tahun depan panen!',
			expressionA: 'neutral',
			expressionB: 'happy',
			camera: 'medium',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
		{
			speaker: 'A',
			text: 'Serius? Itu kan baru bibit kecil.',
			expressionA: 'smug',
			expressionB: 'grumpy',
			camera: 'closeA',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
		{
			speaker: 'B',
			text: 'Sabar. Semua yang besar mulai dari yang kecil.',
			expressionA: 'neutral',
			expressionB: 'smug',
			camera: 'closeB',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
		{
			speaker: 'none',
			text: 'Beberapa bulan kemudian...',
			expressionA: 'happy',
			expressionB: 'happy',
			camera: 'low',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
		{
			speaker: 'A',
			text: 'Wah, ternyata beneran berbuah!',
			expressionA: 'laugh',
			expressionB: 'smug',
			camera: 'medium',
			world: null,
			durationInFrames: null,
			voiceSrc: null,
			voiceDurationInFrames: null,
			wordStartSeconds: null,
			sfx: [],
			inset: null,
		},
	],
};

export const VOICE_LEAD_FRAMES = 6;
const VOICE_TAIL_FRAMES = 14;
const MIN_SCENE_FRAMES = 60;
const MAX_SCENE_FRAMES = 360;

/**
 * Durasi tiap scene:
 *  1. Kalau `durationInFrames` diisi, pakai itu.
 *  2. Kalau ada voice over, panjang suara + jeda.
 *  3. Kalau tidak, dihitung dari jumlah kata (waktu baca) + jeda.
 *  4. Kalau total masih di bawah `minDurationInSeconds`, sisanya dibagi rata.
 */
export const computeSceneDurations = (props: OmniStoryProps): number[] => {
	const base = props.scenes.map((scene) => {
		if (scene.durationInFrames !== null) {
			return scene.durationInFrames;
		}

		// Ada voice over: scene selesai sedikit setelah suara selesai
		if (scene.voiceDurationInFrames !== null) {
			return Math.max(
				MIN_SCENE_FRAMES,
				VOICE_LEAD_FRAMES + scene.voiceDurationInFrames + VOICE_TAIL_FRAMES,
			);
		}

		const words = scene.text.trim().split(/\s+/).filter(Boolean).length;
		const seconds = 0.9 + words * 0.38;
		return Math.min(
			MAX_SCENE_FRAMES,
			Math.max(MIN_SCENE_FRAMES, Math.round(seconds * OMNI_FPS)),
		);
	});

	const total = base.reduce((a, b) => a + b, 0);
	const minTotal = Math.round(props.minDurationInSeconds * OMNI_FPS);
	if (total >= minTotal) {
		return base;
	}

	const missing = minTotal - total;
	const share = Math.floor(missing / base.length);
	const remainder = missing - share * base.length;
	return base.map((d, i) => d + share + (i === base.length - 1 ? remainder : 0));
};

export const computeTotalFrames = (props: OmniStoryProps): number => {
	return computeSceneDurations(props).reduce((a, b) => a + b, 0);
};
