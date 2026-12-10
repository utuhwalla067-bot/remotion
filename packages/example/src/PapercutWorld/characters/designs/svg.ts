import {INK, LINE} from '../../style/tokens';

/** Standard ink stroke attributes for character paper parts. */
export const stroke = (width: number = LINE.character) =>
	`stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

export const detail = () => stroke(LINE.characterDetail);
export const MOUTH_INSIDE = '#8a3b3b';
