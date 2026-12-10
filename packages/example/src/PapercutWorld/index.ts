// MASTER VISUAL STYLE SYSTEM — public entry point. See STYLE_GUIDE.md.
export {CHARACTERS, type CharacterId} from './characters/registry';
export {PaperCharacter3D} from './characters/PaperCharacter3D';
export type {Action, CharacterDesign, PartDesign} from './characters/types';
export {ENVIRONMENTS, type EnvironmentId} from './environment/sets';
export * from './environment/kit';
export * from './environment/atmosphere';
export {PROPS, type PropId} from './props/registry';
export {PaperStage} from './stage/PaperStage';
export type {CastMember, CastAction} from './stage/cast';
export {StoryPlayer} from './story/StoryPlayer';
export {
	storyDuration,
	type Story,
	type Chapter,
	type DialogueLine,
} from './story/types';
export * from './style/tokens';
export {FONT_FAMILY} from './style/fonts';
export {BrandHeader} from './ui/BrandHeader';
export {ChapterTag} from './ui/ChapterTag';
export {DialogBox} from './ui/DialogBox';
export {ProgressDots} from './ui/ProgressDots';
export {FilmFinish} from './effects/FilmFinish';
export {SpeedLines} from './effects/SpeedLines';
