import {CHARACTER_COLORS, INK} from '../../style/tokens';
import type {CharacterDesign} from '../types';
import {stroke} from './svg';

const c = CHARACTER_COLORS.kunang;

/**
 * KUNANG — the glowing firefly companion that floats near Miu. Round pale
 * face with a double ring, two dot eyes, cream wings, antenna with a bulb.
 * Name is a working title; rename only in this file.
 * LOCKED DESIGN: do not change without an explicit instruction.
 */
export const KUNANG: CharacterDesign = {
	id: 'kunang',
	name: 'Kunang',
	tagColor: c.tagBg,
	origin: [150, 290],
	designHeight: 240,
	worldHeight: 0.5,
	flying: true,
	glow: c.glow,
	parts: [
		{
			id: 'wingL',
			role: 'wingL',
			parent: 'body',
			box: [12, 120, 150, 110],
			pivot: [135, 178],
			z: -1,
			svg: `<ellipse cx="92" cy="176" rx="70" ry="30" transform="rotate(-22 92 176)" fill="${c.wing}" ${stroke(4)}/>`,
		},
		{
			id: 'wingR',
			role: 'wingR',
			parent: 'body',
			box: [138, 120, 150, 110],
			pivot: [165, 178],
			z: -1,
			svg: `<ellipse cx="208" cy="176" rx="70" ry="30" transform="rotate(22 208 176)" fill="${c.wing}" ${stroke(4)}/>`,
		},
		{
			id: 'antenna',
			role: 'antenna',
			parent: 'body',
			box: [134, 46, 42, 80],
			pivot: [150, 120],
			z: -0.5,
			svg: `<path d="M150 120 L156 74" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="157" cy="66" r="13" fill="${c.bulb}" ${stroke(3)}/>`,
		},
		{
			id: 'body',
			role: 'body',
			parent: null,
			box: [82, 112, 136, 136],
			pivot: [150, 240],
			z: 0,
			svg: `<circle cx="150" cy="180" r="62" fill="${c.face}" ${stroke(5)}/><circle cx="150" cy="180" r="51" fill="none" ${stroke(3)}/>`,
		},
		{
			id: 'eyeL',
			role: 'eyeL',
			parent: 'body',
			box: [120, 166, 24, 26],
			pivot: [132, 179],
			z: 1,
			svg: `<ellipse cx="132" cy="179" rx="9" ry="10" fill="${INK}"/>`,
		},
		{
			id: 'eyeR',
			role: 'eyeR',
			parent: 'body',
			box: [156, 166, 24, 26],
			pivot: [168, 179],
			z: 1,
			svg: `<ellipse cx="168" cy="179" rx="9" ry="10" fill="${INK}"/>`,
		},
	],
};
