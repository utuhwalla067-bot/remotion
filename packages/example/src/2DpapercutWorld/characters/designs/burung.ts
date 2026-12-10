import {CHARACTER_COLORS, INK} from '../../style/tokens';
import type {CharacterDesign} from '../types';
import {stroke} from './svg';

const c = CHARACTER_COLORS.burung;

/**
 * BURUNG BIRU — small blue bird, the mischievous one. Always drawn in
 * profile, facing right by default (use facing: -1 to turn).
 * LOCKED DESIGN: do not change without an explicit instruction.
 */
export const BURUNG: CharacterDesign = {
	id: 'burung',
	name: 'Burung Biru',
	tagColor: c.tagBg,
	origin: [200, 290],
	designHeight: 200,
	worldHeight: 0.6,
	flying: true,
	glow: null,
	parts: [
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [48, 120, 262, 164],
			pivot: [200, 240],
			z: 0,
			svg: `<path d="M112 196 L58 160 L68 222 Z" fill="${c.wing}" ${stroke(5)}/><ellipse cx="200" cy="204" rx="96" ry="72" fill="${c.body}" ${stroke()}/>`,
		},
		{
			id: 'wing',
			role: 'wingL',
			parent: 'body',
			box: [136, 112, 136, 106],
			pivot: [205, 185],
			z: 2,
			svg: `<path d="M148 188 C 166 122 250 120 262 176 C 232 204 180 208 148 188 Z" fill="${c.wing}" ${stroke(5)}/>`,
		},
		{
			id: 'head',
			role: 'head',
			parent: 'body',
			box: [208, 98, 124, 124],
			pivot: [250, 205],
			z: 1,
			svg: `<circle cx="270" cy="160" r="54" fill="${c.body}" ${stroke()}/>`,
		},
		{
			id: 'eye',
			role: 'eyeR',
			parent: 'head',
			box: [270, 134, 32, 32],
			pivot: [286, 150],
			z: 1,
			svg: `<circle cx="286" cy="150" r="10" fill="${INK}"/>`,
		},
		{
			id: 'beak',
			role: 'mouth',
			parent: 'head',
			box: [310, 140, 48, 46],
			pivot: [318, 164],
			z: 0.5,
			svg: `<path d="M318 150 L352 165 L318 178 Z" fill="${c.beak}" ${stroke(4)}/>`,
		},
		{
			id: 'beakOpen',
			role: 'mouthOpen',
			parent: 'head',
			box: [310, 134, 50, 58],
			pivot: [318, 164],
			z: 0.5,
			svg: `<path d="M318 150 L354 146 L320 162 Z" fill="${c.beak}" ${stroke(4)}/><path d="M320 168 L352 182 L318 180 Z" fill="${c.beak}" ${stroke(4)}/>`,
		},
	],
};
