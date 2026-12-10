/**
 * MASTER VISUAL STYLE SYSTEM — design tokens.
 *
 * This file is the single source of truth for colours, line weights, light,
 * camera and layout. Never hard-code these values in a scene or story:
 * import them from here. See STYLE_GUIDE.md for the rules behind each value.
 */

// ---------------------------------------------------------------- Colours
export const INK = '#3b3a52'; // every outline, text and dark detail
export const PAPER = '#fbf5ea'; // UI cards, dialog box, character highlights

export const PALETTE = {
	ink: INK,
	paper: PAPER,
	// Warm neutrals
	cream: '#f6e9cf',
	sand: '#efd9b6',
	sandDark: '#d9bf98',
	stone: '#d8b993',
	wood: '#b3835a',
	woodLight: '#c8955f',
	// Accents (bunting, scarves, confetti). Use only these five.
	coral: '#e2704f',
	butter: '#f2c063',
	sage: '#6fa37f',
	denim: '#5c7fb0',
	blush: '#e8968f',
	// Greens
	leaf: '#7fb08a',
	leafLight: '#a9cfa3',
	leafDark: '#5f9470',
	pine: '#6a9a73',
	// Water
	water: '#a8d4d4',
	waterDeep: '#4a6a94',
	// Light
	glow: '#fff1b8',
	windowLight: '#fdf3cc',
} as const;

// Character colours: change only on explicit instruction (see STYLE_GUIDE §4)
export const CHARACTER_COLORS = {
	miu: {
		fur: '#f5a24b',
		muzzle: '#fbd59a',
		earInner: '#e8968f',
		cheek: '#e2704f',
		nose: '#e8968f',
		scarf: '#7db48c',
		scarfTag: '#e2704f',
		tagBg: '#e2704f',
	},
	lola: {
		fur: '#fbf3e3',
		earInner: '#e8908a',
		nose: '#e8908a',
		scarf: '#e2704f',
		tagBg: '#e8a0a0',
	},
	pakKodok: {
		skin: '#7fb08a',
		belly: '#b9dcb9',
		eyeWhite: '#fbf5ea',
		tuft: '#e2704f',
		tagBg: '#7fb08a',
	},
	burung: {
		body: '#86a7cf',
		wing: '#5c7fb0',
		beak: '#f2c063',
		tagBg: '#86a7cf',
	},
	kunang: {
		face: '#fbf6c8',
		wing: '#efe8d0',
		bulb: '#f6e58a',
		glow: '#fff3a8',
		tagBg: '#f2c063',
	},
} as const;

// ---------------------------------------------------------------- Lines
export const LINE = {
	// Stroke widths in character design pixels (characters are drawn ~600px tall)
	character: 7,
	characterDetail: 4,
	// 3D outline thickness as a fraction of the mesh size (inverted hull)
	world: 0.035,
	ui: 4,
} as const;

// ---------------------------------------------------------------- Sky / light
export type SkyPreset = {
	top: string;
	horizon: string;
	ground: string;
	fog: string;
	fogNear: number;
	fogFar: number;
	sun: string;
	sunIntensity: number;
	skyLight: string;
	groundLight: string;
	ambient: number;
	grade: string; // full-frame colour wash (overlay blend)
	tint: string; // multiplies the flat character paper so it sits in the light
};

export type SkyId = 'senja' | 'pagi' | 'siang' | 'malam' | 'tubuh';

export const SKY: Record<SkyId, SkyPreset> = {
	// Warm golden hour: chapters about home, gathering, endings
	senja: {
		top: '#e3bf98',
		horizon: '#f1d9b8',
		ground: '#f4e3c3',
		fog: '#efd3ad',
		fogNear: 14,
		fogFar: 42,
		sun: '#ffd9a8',
		sunIntensity: 2.2,
		skyLight: '#ffe6c4',
		groundLight: '#d8b48a',
		ambient: 0.55,
		grade: 'rgba(255,190,120,0.16)',
		tint: '#fff3e4',
	},
	// Cool, misty morning: journeys, water, quiet moments
	pagi: {
		top: '#d5d8cf',
		horizon: '#e6e4d6',
		ground: '#f3dfbf',
		fog: '#dfe0d4',
		fogNear: 14,
		fogFar: 44,
		sun: '#fff4dc',
		sunIntensity: 1.9,
		skyLight: '#eef2ea',
		groundLight: '#d9c7a6',
		ambient: 0.6,
		grade: 'rgba(200,215,205,0.10)',
		tint: '#fbfbf6',
	},
	// Neutral bright day: action, chases
	siang: {
		top: '#e9d6bd',
		horizon: '#f4e4cb',
		ground: '#f3dcb8',
		fog: '#efdcc0',
		fogNear: 14,
		fogFar: 44,
		sun: '#fff0d6',
		sunIntensity: 2.1,
		skyLight: '#fff3e0',
		groundLight: '#d9be98',
		ambient: 0.6,
		grade: 'rgba(255,210,160,0.10)',
		tint: '#fff8ee',
	},
	// Soft paper night: muted denim, never black. Bedtime, dreams, stars
	malam: {
		top: '#4d5a85',
		horizon: '#7483a8',
		ground: '#8c8fae',
		fog: '#6f7aa0',
		fogNear: 12,
		fogFar: 40,
		sun: '#c9d3ff',
		sunIntensity: 1.3,
		skyLight: '#b9c3e8',
		groundLight: '#6c6a8c',
		ambient: 0.62,
		grade: 'rgba(120,140,220,0.10)',
		tint: '#e9ebf7',
	},
	// Warm pink "inside the body": anatomy explainers, cosy and not gory
	tubuh: {
		top: '#e7a9a2',
		horizon: '#f2c7bb',
		ground: '#f1cfc0',
		fog: '#eebcb0',
		fogNear: 10,
		fogFar: 34,
		sun: '#ffe2cf',
		sunIntensity: 2.0,
		skyLight: '#ffe0d4',
		groundLight: '#d79a8f',
		ambient: 0.6,
		grade: 'rgba(255,150,140,0.10)',
		tint: '#fff1ec',
	},
};

// ---------------------------------------------------------------- World scale
export const WORLD = {
	// 1 world unit = 1 metre. Characters are 1.4–1.8 tall.
	characterHeight: 1.6,
	groundY: 0,
	// Main action lane. A 9:16 frame only shows about ±1.6 units at camera
	// distance 10, so keep characters within x ∈ [-1.6, 1.6].
	actionLaneX: [-1.6, 1.6] as const,
	actionLaneZ: [-1, 1.5] as const,
} as const;

// ---------------------------------------------------------------- Camera
export const CAMERA = {
	fov: 30,
	// Shot sizes (portrait 9:16, fov 30). Visible half-width at the action
	// lane ≈ 0.15 × distance: wide ≈ ±2.0, medium ≈ ±1.5, close ≈ ±1.1.
	shots: {
		wide: {distance: 13, height: 2.4, lookHeight: 1.55},
		medium: {distance: 10, height: 2.05, lookHeight: 1.4},
		close: {distance: 7.2, height: 1.8, lookHeight: 1.3},
	},
	default: {position: [0, 2.05, 10], target: [0, 1.4, 0]} as const,
} as const;

export type ShotSize = keyof typeof CAMERA.shots;

// ---------------------------------------------------------------- Layout (px, 1080x1920)
export const LAYOUT = {
	width: 1080,
	height: 1920,
	fps: 30,
	safeX: 56,
	chapterTag: {left: 60, top: 112},
	brandBar: {top: 26},
	progress: {right: 44, top: 300, gap: 22},
	dialog: {left: 52, right: 52, bottom: 130, minHeight: 140},
} as const;

export const TYPE = {
	dialogSize: 44,
	speakerSize: 26,
	chapterSize: 28,
	chapterLetterSpacing: 3,
} as const;
