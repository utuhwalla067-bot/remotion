import {loadFont} from '@remotion/google-fonts/Nunito';

// The only typeface of the style: Nunito, ExtraBold (800) and Black (900).
const {fontFamily} = loadFont('normal', {
	weights: ['800', '900'],
	subsets: ['latin'],
});

export const FONT_FAMILY = fontFamily;
