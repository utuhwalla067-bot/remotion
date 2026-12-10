import React from 'react';
import {FONT_FAMILY} from '../style/fonts';
import {INK, LAYOUT, PALETTE, PAPER} from '../style/tokens';

/**
 * Story title shown for the whole video (story.titleCard = true), in the
 * slot of the chapter tag. Completely still, so a looping video has no jump.
 * The first word is set in coral, like the chapter number of a chapter tag.
 */
export const TitleCard: React.FC<{readonly title: string}> = ({title}) => {
	const [first, ...rest] = title.split(' ');
	return (
		<div
			style={{
				position: 'absolute',
				top: LAYOUT.chapterTag.top - 8,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
			}}
		>
			<div
				style={{
					transform: 'rotate(-1.2deg)',
					backgroundColor: PAPER,
					border: `5px solid ${INK}`,
					borderRadius: 18,
					boxShadow: '6px 8px 0 rgba(59,58,82,0.25)',
					padding: '10px 30px 12px',
					fontFamily: FONT_FAMILY,
					fontWeight: 900,
					fontSize: 54,
					letterSpacing: 3,
					color: INK,
					textTransform: 'uppercase',
					whiteSpace: 'nowrap',
				}}
			>
				<span style={{color: PALETTE.coral}}>{first}</span>
				{rest.length > 0 ? ` ${rest.join(' ')}` : null}
			</div>
		</div>
	);
};
