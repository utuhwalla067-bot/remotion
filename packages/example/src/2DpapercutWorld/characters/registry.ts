import {BURUNG} from './designs/burung';
import {KUNANG} from './designs/kunang';
import {LOLA} from './designs/lola';
import {MIU} from './designs/miu';
import {PAK_KODOK} from './designs/pakKodok';
import type {CharacterDesign} from './types';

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

/**
 * A story may use a registered character by id, or bring its own design
 * (e.g. stories/<story>/characters.ts) without touching this registry.
 */
export type CharacterRef = CharacterId | CharacterDesign;

export const resolveCharacter = (ref: CharacterRef): CharacterDesign =>
	typeof ref === 'string' ? CHARACTERS[ref] : ref;
