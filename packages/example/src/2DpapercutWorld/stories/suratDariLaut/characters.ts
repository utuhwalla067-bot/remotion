import {detail, MOUTH_INSIDE, stroke} from '../../characters/designs/svg';
import type {CharacterDesign} from '../../characters/types';
import {INK, PALETTE} from '../../style/tokens';

/**
 * STORY-OWN CHARACTER (not in the global registry): BOLPI, a small paper
 * post robot. Shows how a story creates a brand-new character that still
 * follows the papercut identity: chunky rounded shapes, flat fills from
 * the palette, ink stroke, big dot eyes, a few readable parts.
 */
const teal = '#6fb3b0';
const tealDark = '#4f8f8c';

export const BOLPI: CharacterDesign = {
	id: 'bolpi',
	name: 'Bolpi',
	tagColor: tealDark,
	origin: [200, 456],
	designHeight: 410,
	worldHeight: 1.15,
	flying: false,
	glow: null,
	parts: [
		{
			id: 'legL',
			role: 'legL',
			parent: null,
			box: [128, 392, 56, 72],
			pivot: [156, 404],
			z: -1,
			svg: `<rect x="138" y="398" width="36" height="58" rx="12" fill="${tealDark}" ${stroke(5)}/>`,
		},
		{
			id: 'legR',
			role: 'legR',
			parent: null,
			box: [216, 392, 56, 72],
			pivot: [244, 404],
			z: -1,
			svg: `<rect x="226" y="398" width="36" height="58" rx="12" fill="${tealDark}" ${stroke(5)}/>`,
		},
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [100, 244, 200, 176],
			pivot: [200, 440],
			z: 0,
			svg: `<rect x="108" y="252" width="184" height="160" rx="34" fill="${teal}" ${stroke(6)}/>`,
		},
		{
			id: 'letter',
			role: 'static',
			parent: 'body',
			box: [150, 296, 100, 76],
			pivot: [200, 334],
			z: 1,
			svg: `<rect x="156" y="302" width="88" height="62" rx="6" fill="${PALETTE.cream}" ${stroke(4)}/><path d="M158 306 L200 338 L242 306" fill="none" ${detail()}/><circle cx="228" cy="322" r="7" fill="${PALETTE.coral}"/>`,
		},
		{
			id: 'armL',
			role: 'armL',
			parent: 'body',
			box: [70, 262, 60, 120],
			pivot: [112, 276],
			z: -0.5,
			svg: `<rect x="78" y="270" width="40" height="104" rx="18" fill="${teal}" ${stroke(5)}/>`,
		},
		{
			id: 'armR',
			role: 'armR',
			parent: 'body',
			box: [270, 262, 60, 120],
			pivot: [288, 276],
			z: -0.5,
			svg: `<rect x="282" y="270" width="40" height="104" rx="18" fill="${teal}" ${stroke(5)}/>`,
		},
		{
			id: 'head',
			role: 'head',
			parent: 'body',
			box: [104, 100, 192, 162],
			pivot: [200, 256],
			z: 1,
			svg: `<rect x="112" y="108" width="176" height="146" rx="44" fill="${PALETTE.paper}" ${stroke(6)}/><ellipse cx="146" cy="206" rx="14" ry="9" fill="${PALETTE.blush}" opacity="0.8"/><ellipse cx="254" cy="206" rx="14" ry="9" fill="${PALETTE.blush}" opacity="0.8"/>`,
		},
		{
			id: 'antenna',
			role: 'antenna',
			parent: 'head',
			box: [180, 40, 46, 76],
			pivot: [200, 110],
			z: -0.5,
			svg: `<path d="M200 110 L204 66" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="205" cy="58" r="14" fill="${PALETTE.coral}" ${stroke(4)}/>`,
		},
		{
			id: 'eyeL',
			role: 'eyeL',
			parent: 'head',
			box: [148, 160, 30, 34],
			pivot: [163, 177],
			z: 1,
			svg: `<ellipse cx="163" cy="177" rx="11" ry="13" fill="${INK}"/><circle cx="167" cy="172" r="3.5" fill="#fff"/>`,
		},
		{
			id: 'eyeR',
			role: 'eyeR',
			parent: 'head',
			box: [222, 160, 30, 34],
			pivot: [237, 177],
			z: 1,
			svg: `<ellipse cx="237" cy="177" rx="11" ry="13" fill="${INK}"/><circle cx="241" cy="172" r="3.5" fill="#fff"/>`,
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
