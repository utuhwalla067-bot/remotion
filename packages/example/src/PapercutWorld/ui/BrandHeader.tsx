import React from 'react';
import {FONT_FAMILY} from '../style/fonts';
import {LAYOUT} from '../style/tokens';
import {SOCIAL_ICON_PATHS} from './socialIconPaths';

export const BRAND_HANDLE = 'OmniSpotClips';
const ACCENT = '#7cff6b';

/**
 * Static channel header in screen space (never inside the 3D world):
 * official Instagram / TikTok / Facebook / YouTube marks + handle.
 * Small, translucent and still, so it never competes with the story.
 */
export const BrandHeader: React.FC = () => (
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
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				padding: '10px 24px',
				borderRadius: 40,
				backgroundColor: 'rgba(59,58,82,0.55)',
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				fontSize: 30,
				color: '#ffffff',
				letterSpacing: 1,
			}}
		>
			{Object.entries(SOCIAL_ICON_PATHS).map(([name, d]) => (
				<svg key={name} width={30} height={30} viewBox="0 0 24 24">
					<path d={d} fill="#ffffff" />
				</svg>
			))}
			<span style={{marginLeft: 4}}>
				<span style={{color: ACCENT}}>@</span>
				{BRAND_HANDLE}
			</span>
		</div>
	</div>
);
