import {detail, MOUTH_INSIDE, stroke} from '../../characters/designs/svg';
import type {CharacterDesign} from '../../characters/types';
import {INK, PALETTE} from '../../style/tokens';

/**
 * STORY-OWN CHARACTERS of "Napas Autopilot". They are original to this
 * story and follow the recipe in STYLE_GUIDE §0.4: chunky rounded paper
 * shapes, palette colours, INK stroke, dot eyes.
 */
const skin = '#eebc94';
const skinShade = '#d99f7a';
const hair = '#5a4a5e';
const blanket = '#6f86b8';
const neuron = '#f2b2a6';

/** RAKA — a boy asleep under a starry blanket, drawn lying down. */
export const RAKA: CharacterDesign = {
	id: 'raka',
	name: 'Raka',
	tagColor: PALETTE.denim,
	origin: [270, 236],
	designHeight: 200,
	worldHeight: 0.62,
	flying: false,
	glow: null,
	parts: [
		{
			id: 'pillow',
			role: 'static',
			parent: null,
			box: [14, 104, 190, 110],
			pivot: [110, 210],
			z: -2,
			svg: `<rect x="22" y="112" width="174" height="94" rx="40" fill="${PALETTE.cream}" ${stroke(6)}/><path d="M48 150 Q60 146 70 152" fill="none" ${detail()} opacity="0.5"/>`,
		},
		{
			id: 'blanket',
			role: 'body',
			parent: null,
			box: [140, 96, 392, 144],
			pivot: [330, 232],
			z: 0,
			svg: `<path d="M150 230 Q146 150 196 132 Q290 98 410 112 Q500 122 522 176 Q530 210 520 230 Z" fill="${blanket}" ${stroke(6)}/>
<path d="M160 214 Q300 196 516 214" fill="none" stroke="${PALETTE.cream}" stroke-width="10" stroke-linecap="round"/>
<path d="M250 140 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" fill="${PALETTE.butter}"/>
<path d="M370 128 l4 9 10 1 -7 6 2 10 -9 -5 -9 5 2 -10 -7 -6 10 -1 z" fill="${PALETTE.butter}"/>
<path d="M460 160 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="${PALETTE.butter}"/>
<circle cx="310" cy="176" r="5" fill="${PALETTE.cream}"/><circle cx="420" cy="186" r="4" fill="${PALETTE.cream}"/>`,
		},
		{
			id: 'hand',
			role: 'static',
			parent: 'blanket',
			box: [204, 126, 64, 48],
			pivot: [236, 150],
			z: 1,
			svg: `<ellipse cx="236" cy="150" rx="24" ry="17" fill="${skin}" ${stroke(5)}/>`,
		},
		{
			id: 'head',
			role: 'head',
			parent: null,
			box: [40, 54, 146, 146],
			pivot: [130, 190],
			z: 1,
			svg: `<circle cx="113" cy="128" r="64" fill="${skin}" ${stroke(6)}/>
<path d="M52 118 Q58 66 112 62 Q160 60 176 104 Q150 88 120 96 Q96 80 80 100 Q66 104 52 118 Z" fill="${hair}" ${stroke(5)}/>
<path d="M78 138 Q88 146 98 138" fill="none" ${detail()}/>
<path d="M124 138 Q134 146 144 138" fill="none" ${detail()}/>
<ellipse cx="76" cy="158" rx="11" ry="7" fill="${PALETTE.blush}" opacity="0.85"/>
<ellipse cx="152" cy="158" rx="11" ry="7" fill="${PALETTE.blush}" opacity="0.85"/>`,
		},
		{
			id: 'mouth',
			role: 'mouth',
			parent: 'head',
			box: [100, 154, 30, 30],
			pivot: [113, 166],
			z: 1,
			svg: `<ellipse cx="113" cy="167" rx="6" ry="7" fill="${MOUTH_INSIDE}" ${stroke(3)}/>`,
		},
		{
			id: 'mouthOpen',
			role: 'mouthOpen',
			parent: 'head',
			box: [100, 154, 30, 30],
			pivot: [113, 166],
			z: 1,
			svg: `<ellipse cx="113" cy="167" rx="7" ry="9" fill="${MOUTH_INSIDE}" ${stroke(3)}/>`,
		},
	],
};

/**
 * KAPTEN NAPAS — the little pilot who lives in the brainstem. A round pink
 * "brain cell" with neuron squiggles, a denim pilot cap and a coral suit.
 */
export const KAPTEN: CharacterDesign = {
	id: 'kapten',
	name: 'Kapten Napas',
	tagColor: PALETTE.coral,
	origin: [200, 456],
	designHeight: 420,
	worldHeight: 1.05,
	flying: false,
	glow: null,
	parts: [
		{
			id: 'legL',
			role: 'legL',
			parent: null,
			box: [134, 396, 60, 68],
			pivot: [162, 404],
			z: -1,
			svg: `<rect x="144" y="400" width="34" height="50" rx="12" fill="${INK}"/><ellipse cx="160" cy="452" rx="24" ry="10" fill="${INK}"/>`,
		},
		{
			id: 'legR',
			role: 'legR',
			parent: null,
			box: [206, 396, 60, 68],
			pivot: [238, 404],
			z: -1,
			svg: `<rect x="222" y="400" width="34" height="50" rx="12" fill="${INK}"/><ellipse cx="240" cy="452" rx="24" ry="10" fill="${INK}"/>`,
		},
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [104, 250, 192, 170],
			pivot: [200, 440],
			z: 0,
			svg: `<path d="M114 410 Q104 290 160 262 Q200 248 240 262 Q296 290 286 410 Z" fill="${PALETTE.coral}" ${stroke(6)}/>
<path d="M200 262 L200 410" ${detail()}/>
<circle cx="236" cy="318" r="16" fill="${PALETTE.butter}" ${stroke(4)}/>
<path d="M226 318 l7 7 13 -14" fill="none" ${detail()}/>`,
		},
		{
			id: 'armL',
			role: 'armL',
			parent: 'body',
			box: [76, 270, 60, 110],
			pivot: [120, 284],
			z: -0.5,
			svg: `<rect x="86" y="276" width="38" height="92" rx="18" fill="${PALETTE.coral}" ${stroke(5)}/><circle cx="104" cy="368" r="16" fill="${neuron}" ${stroke(4)}/>`,
		},
		{
			id: 'armR',
			role: 'armR',
			parent: 'body',
			box: [264, 270, 60, 110],
			pivot: [280, 284],
			z: -0.5,
			svg: `<rect x="276" y="276" width="38" height="92" rx="18" fill="${PALETTE.coral}" ${stroke(5)}/><circle cx="296" cy="368" r="16" fill="${neuron}" ${stroke(4)}/>`,
		},
		{
			id: 'head',
			role: 'head',
			parent: 'body',
			box: [92, 74, 216, 200],
			pivot: [200, 262],
			z: 1,
			svg: `<path d="M98 150 Q70 140 74 118" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="112" r="9" fill="${neuron}" ${stroke(4)}/>
<path d="M302 150 Q330 136 324 112" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="322" cy="106" r="9" fill="${neuron}" ${stroke(4)}/>
<circle cx="200" cy="176" r="90" fill="${neuron}" ${stroke(6)}/>
<path d="M150 214 Q160 222 170 214" fill="none" stroke="${skinShade}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
<ellipse cx="146" cy="206" rx="14" ry="9" fill="${PALETTE.coral}" opacity="0.55"/><ellipse cx="254" cy="206" rx="14" ry="9" fill="${PALETTE.coral}" opacity="0.55"/>
<path d="M112 140 Q118 78 200 76 Q282 78 288 140 Q200 120 112 140 Z" fill="${PALETTE.denim}" ${stroke(6)}/>
<path d="M104 142 Q200 118 296 142" fill="none" ${stroke(6)}/>
<path d="M176 100 L200 92 L224 100 L200 108 Z" fill="${PALETTE.butter}" ${stroke(3)}/>`,
		},
		{
			id: 'eyeL',
			role: 'eyeL',
			parent: 'head',
			box: [154, 160, 30, 34],
			pivot: [169, 177],
			z: 1,
			svg: `<ellipse cx="169" cy="177" rx="11" ry="13" fill="${INK}"/><circle cx="173" cy="172" r="3.5" fill="#fff"/>`,
		},
		{
			id: 'eyeR',
			role: 'eyeR',
			parent: 'head',
			box: [216, 160, 30, 34],
			pivot: [231, 177],
			z: 1,
			svg: `<ellipse cx="231" cy="177" rx="11" ry="13" fill="${INK}"/><circle cx="235" cy="172" r="3.5" fill="#fff"/>`,
		},
		{
			id: 'mouth',
			role: 'mouth',
			parent: 'head',
			box: [180, 206, 40, 26],
			pivot: [200, 216],
			z: 1,
			svg: `<path d="M186 212 Q200 226 214 212" fill="none" ${detail()}/>`,
		},
		{
			id: 'mouthOpen',
			role: 'mouthOpen',
			parent: 'head',
			box: [182, 204, 36, 32],
			pivot: [200, 216],
			z: 1,
			svg: `<path d="M188 210 Q200 234 212 210 Z" fill="${MOUTH_INSIDE}" ${detail()}/>`,
		},
	],
};

/** SENSI — a small floating CO₂ sensor with a radar antenna. */
export const SENSI: CharacterDesign = {
	id: 'sensi',
	name: 'Sensor',
	tagColor: PALETTE.sage,
	origin: [150, 290],
	designHeight: 250,
	worldHeight: 0.6,
	flying: true,
	glow: null,
	parts: [
		{
			id: 'antenna',
			role: 'antenna',
			parent: 'body',
			box: [126, 30, 60, 100],
			pivot: [150, 120],
			z: -0.5,
			svg: `<path d="M150 120 L152 70" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M130 60 Q152 36 174 60" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="152" cy="62" r="10" fill="${PALETTE.butter}" ${stroke(4)}/>`,
		},
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [70, 104, 160, 160],
			pivot: [150, 256],
			z: 0,
			svg: `<circle cx="150" cy="184" r="72" fill="${PALETTE.leafLight}" ${stroke(6)}/><path d="M96 214 Q150 250 204 214" fill="none" stroke="${PALETTE.sage}" stroke-width="10" stroke-linecap="round"/>`,
		},
		{
			id: 'eyeL',
			role: 'eyeL',
			parent: 'body',
			box: [112, 156, 34, 38],
			pivot: [129, 175],
			z: 1,
			svg: `<ellipse cx="129" cy="175" rx="12" ry="14" fill="${INK}"/><circle cx="133" cy="170" r="4" fill="#fff"/>`,
		},
		{
			id: 'eyeR',
			role: 'eyeR',
			parent: 'body',
			box: [154, 156, 34, 38],
			pivot: [171, 175],
			z: 1,
			svg: `<ellipse cx="171" cy="175" rx="12" ry="14" fill="${INK}"/><circle cx="175" cy="170" r="4" fill="#fff"/>`,
		},
		{
			id: 'mouth',
			role: 'mouth',
			parent: 'body',
			box: [134, 196, 32, 22],
			pivot: [150, 204],
			z: 1,
			svg: `<path d="M140 202 Q150 212 160 202" fill="none" ${detail()}/>`,
		},
		{
			id: 'mouthOpen',
			role: 'mouthOpen',
			parent: 'body',
			box: [136, 194, 28, 30],
			pivot: [150, 204],
			z: 1,
			svg: `<ellipse cx="150" cy="208" rx="9" ry="11" fill="${MOUTH_INSIDE}" ${detail()}/>`,
		},
	],
};

/** A floating carbon-dioxide bubble with its formula printed on it. */
export const CO2: CharacterDesign = {
	id: 'co2',
	name: 'CO₂',
	tagColor: '#8e8aac',
	origin: [100, 200],
	designHeight: 170,
	worldHeight: 0.42,
	flying: true,
	glow: null,
	parts: [
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [16, 20, 168, 168],
			pivot: [100, 180],
			z: 0,
			svg: `<circle cx="100" cy="104" r="76" fill="#a6a2c4" ${stroke(6)}/><circle cx="72" cy="74" r="12" fill="#ffffff" opacity="0.7"/>
<text x="100" y="122" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="52" fill="${PALETTE.paper}">CO₂</text>`,
		},
	],
};

/** SINYAL — the nerve message: a glowing paper spark. */
export const SINYAL: CharacterDesign = {
	id: 'sinyal',
	name: 'Sinyal',
	tagColor: PALETTE.butter,
	origin: [100, 200],
	designHeight: 180,
	worldHeight: 0.42,
	flying: true,
	glow: PALETTE.glow,
	parts: [
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [20, 14, 160, 176],
			pivot: [100, 180],
			z: 0,
			svg: `<path d="M112 22 L46 112 L92 112 L80 182 L156 82 L108 82 Z" fill="${PALETTE.butter}" ${stroke(6)}/>`,
		},
	],
};

/** Paper label card (anatomy name tags). Text is set in the design. */
export const label = (
	id: string,
	text: string,
	color: string,
	width: number,
): CharacterDesign => ({
	id,
	name: text,
	tagColor: color,
	origin: [width / 2 + 10, 120],
	designHeight: 110,
	worldHeight: 0.3,
	flying: true,
	glow: null,
	parts: [
		{
			id: 'card',
			role: 'static',
			parent: null,
			box: [0, 0, width + 20, 110],
			pivot: [width / 2 + 10, 100],
			z: 0,
			svg: `<rect x="8" y="14" width="${width}" height="80" rx="18" fill="${PALETTE.paper}" ${stroke(6)}/><circle cx="34" cy="54" r="9" fill="${color}" ${stroke(3)}/>
<text x="${width / 2 + 24}" y="70" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="44" letter-spacing="2" fill="${INK}">${text}</text>`,
		},
	],
});

export const LABEL_BATANG = label(
	'label-batang',
	'BATANG OTAK',
	PALETTE.coral,
	380,
);
export const LABEL_PARU = label('label-paru', 'PARU-PARU', PALETTE.blush, 330);
export const LABEL_DIAFRAGMA = label(
	'label-diafragma',
	'DIAFRAGMA',
	PALETTE.coral,
	340,
);
export const LABEL_RITME = label(
	'label-ritme',
	'12–20× / MENIT',
	PALETTE.sage,
	440,
);
