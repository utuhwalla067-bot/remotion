import {PAPER, PALETTE} from '../style/tokens';
import type {PropDesign} from './types';

/** Papercut props that characters can hold. */
export const PROPS = {
	peta: {
		id: 'peta',
		name: 'Peta',
		box: [0, 0, 300, 220],
		svg: `<rect x="10" y="10" width="280" height="200" rx="4" fill="${PAPER}" stroke="#f7c97e" stroke-width="14"/>`,
	},
	surat: {
		id: 'surat',
		name: 'Surat',
		box: [0, 0, 150, 120],
		svg: `<rect x="6" y="6" width="138" height="108" rx="4" fill="#f7c97e"/>`,
	},
	daun: {
		id: 'daun',
		name: 'Daun',
		box: [0, 0, 120, 70],
		svg: `<path d="M8 35 C 40 0 90 0 112 35 C 90 70 40 70 8 35 Z" fill="${PALETTE.sage}" stroke="#3b3a52" stroke-width="5"/><path d="M20 35 L100 35" stroke="#3b3a52" stroke-width="3"/>`,
	},
} satisfies Record<string, PropDesign>;

export type PropId = keyof typeof PROPS;
