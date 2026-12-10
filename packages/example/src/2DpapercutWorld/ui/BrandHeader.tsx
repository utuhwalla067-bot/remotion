import {loadFont as loadChalkFont} from '@remotion/google-fonts/GochiHand';
import React from 'react';
import {FONT_FAMILY} from '../style/fonts';
import {LAYOUT} from '../style/tokens';
import {SOCIAL_ICON_PATHS} from './socialIconPaths';

export const BRAND_HANDLE = 'OmniSpotClips';
const ACCENT = '#7cff6b';

const {fontFamily: CHALK_FONT} = loadChalkFont('normal', {
	weights: ['400'],
	subsets: ['latin'],
});

/**
 * Static channel header in screen space (never inside the 3D world):
 * official Instagram / TikTok / Facebook / YouTube marks + handle.
 * Small and still, so it never competes with the story.
 *
 * - paper: white marks on a translucent ink pill (default)
 * - chalk: white chalk marks drawn straight on the frame, no pill; a dusty
 *   SVG filter breaks the edges like chalk on a board
 */
export const BrandHeader: React.FC<{
	readonly variant: 'paper' | 'chalk';
}> = ({variant}) => {
	const chalk = variant === 'chalk';
	return (
		<div
			style={{
				position: 'absolute',
				top: LAYOUT.brandBar.top,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
			}}
		>
			{chalk ? (
				<svg width={0} height={0} style={{position: 'absolute'}}>
					<filter id="brand-chalk" x="-5%" y="-20%" width="110%" height="140%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency="1.4"
							numOctaves={2}
							seed={4}
							result="grain"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="grain"
							scale={2.6}
							result="rough"
						/>
						<feColorMatrix
							in="grain"
							type="matrix"
							values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75"
							result="dust"
						/>
						<feComposite in="rough" in2="dust" operator="in" />
					</filter>
				</svg>
			) : null}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: chalk ? 18 : 16,
					padding: chalk ? '6px 18px' : '10px 24px',
					borderRadius: 40,
					backgroundColor: chalk ? 'transparent' : 'rgba(59,58,82,0.55)',
					fontFamily: chalk ? CHALK_FONT : FONT_FAMILY,
					fontWeight: chalk ? 400 : 900,
					fontSize: chalk ? 36 : 30,
					color: '#ffffff',
					letterSpacing: 1,
					opacity: chalk ? 0.92 : 1,
					filter: chalk
						? 'url(#brand-chalk) drop-shadow(0 2px 3px rgba(40,38,70,0.45))'
						: undefined,
				}}
			>
				{Object.entries(SOCIAL_ICON_PATHS).map(([name, d]) => (
					<svg key={name} width={30} height={30} viewBox="0 0 24 24">
						<path d={d} fill="#ffffff" />
					</svg>
				))}
				<span style={{marginLeft: 4}}>
					<span style={{color: chalk ? '#ffffff' : ACCENT}}>@</span>
					{BRAND_HANDLE}
				</span>
			</div>
		</div>
	);
};
