import {BURUNG} from './designs/burung';
import {KUNANG} from './designs/kunang';
import {LOLA} from './designs/lola';
import {MIU} from './designs/miu';
import {PAK_KODOK} from './designs/pakKodok';

/**
 * Every character of the style. Stories refer to characters by these ids.
 * To add a character: create designs/<id>.ts and register it here.
 */
export const CHARACTERS = {
	miu: MIU,
	lola: LOLA,
	pakKodok: PAK_KODOK,
	burung: BURUNG,
	kunang: KUNANG,
} as const;

export type CharacterId = keyof typeof CHARACTERS;
