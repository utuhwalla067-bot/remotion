import {CHARACTER_COLORS, INK} from '../../style/tokens';
import type {CharacterDesign} from '../types';
import {detail, MOUTH_INSIDE, stroke} from './svg';

const c = CHARACTER_COLORS.pakKodok;

/**
 * PAK KODOK — green frog, the wise elder. Pear-shaped body, light belly,
 * two big white eyes on top and a coral tuft "cap".
 * LOCKED DESIGN: do not change without an explicit instruction.
 */
export const PAK_KODOK: CharacterDesign = {
	id: 'pakKodok',
	name: 'Pak Kodok',
	tagColor: c.tagBg,
	origin: [210, 455],
	designHeight: 400,
	worldHeight: 1.2,
	flying: false,
	glow: null,
	parts: [
		{
			id: 'legL',
			role: 'legL',
			parent: null,
			box: [100, 430, 100, 36],
			pivot: [150, 440],
			z: -1,
			svg: `<ellipse cx="150" cy="450" rx="44" ry="14" fill="${c.skin}" ${stroke(5)}/>`,
		},
		{
			id: 'legR',
			role: 'legR',
			parent: null,
			box: [220, 430, 100, 36],
			pivot: [270, 440],
			z: -1,
			svg: `<ellipse cx="270" cy="450" rx="44" ry="14" fill="${c.skin}" ${stroke(5)}/>`,
		},
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [60, 188, 300, 266],
			pivot: [210, 440],
			z: 0,
			svg: `<path d="M88 444 C 66 300 118 196 210 196 C 302 196 354 300 332 444 Z" fill="${c.skin}" ${stroke()}/><ellipse cx="210" cy="362" rx="82" ry="84" fill="${c.belly}" ${detail()}/>`,
		},
		{
			id: 'armL',
			role: 'armL',
			parent: 'body',
			box: [62, 360, 70, 52],
			pivot: [112, 366],
			z: 2,
			svg: `<ellipse cx="96" cy="386" rx="27" ry="20" fill="${c.skin}" ${stroke(5)}/>`,
		},
		{
			id: 'armR',
			role: 'armR',
			parent: 'body',
			box: [288, 360, 70, 52],
			pivot: [308, 366],
			z: 2,
			svg: `<ellipse cx="324" cy="386" rx="27" ry="20" fill="${c.skin}" ${stroke(5)}/>`,
		},
		{
			id: 'head',
			role: 'head',
			parent: 'body',
			box: [96, 58, 228, 166],
			pivot: [210, 240],
			z: 1,
			svg: `<path d="M104 222 C 112 150 308 150 316 222 Z" fill="${c.skin}"/><ellipse cx="210" cy="122" rx="40" ry="24" fill="${c.tuft}"/><ellipse cx="210" cy="92" rx="25" ry="19" fill="${c.tuft}"/>`,
		},
		{
			id: 'eyeL',
			role: 'eyeL',
			parent: 'head',
			box: [94, 108, 114, 114],
			pivot: [150, 166],
			z: 1,
			svg: `<circle cx="150" cy="166" r="50" fill="${c.eyeWhite}" ${stroke()}/><circle cx="158" cy="170" r="25" fill="${INK}"/>`,
		},
		{
			id: 'eyeR',
			role: 'eyeR',
			parent: 'head',
			box: [212, 108, 114, 114],
			pivot: [270, 166],
			z: 1,
			svg: `<circle cx="270" cy="166" r="50" fill="${c.eyeWhite}" ${stroke()}/><circle cx="262" cy="170" r="25" fill="${INK}"/>`,
		},
		{
			id: 'mouth',
			role: 'mouth',
			parent: 'body',
			box: [166, 232, 88, 36],
			pivot: [210, 246],
			z: 1,
			svg: `<path d="M176 244 q34 20 68 0" fill="none" ${detail()}/>`,
		},
		{
			id: 'mouthOpen',
			role: 'mouthOpen',
			parent: 'body',
			box: [180, 230, 60, 44],
			pivot: [210, 246],
			z: 1,
			svg: `<ellipse cx="210" cy="252" rx="22" ry="14" fill="${MOUTH_INSIDE}" ${detail()}/>`,
		},
	],
};
