import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHARACTERS, type CharacterId} from '../characters/registry';
import {FilmFinish} from '../effects/FilmFinish';
import {PaperStage} from '../stage/PaperStage';
import {FONT_FAMILY} from '../style/fonts';
import {INK, PAPER, SKY} from '../style/tokens';

const LINEUP: {id: CharacterId; x: number; y: number}[] = [
	{id: 'lola', x: -1.35, y: 0},
	{id: 'miu', x: 0, y: 0},
	{id: 'pakKodok', x: 1.3, y: 0},
	{id: 'burung', x: 1.1, y: 2.5},
	{id: 'kunang', x: -0.9, y: 2.6},
];

/** MODEL SHEET — the reference for every character's locked design. */
export const CharacterSheet: React.FC = () => (
	<AbsoluteFill>
		<PaperStage
			sky="pagi"
			environment="kosong"
			camera={[{frame: 0, position: [0, 2.3, 12.5], target: [0, 1.5, 0]}]}
			cast={LINEUP.map((c) => ({character: c.id, start: [c.x, c.y, 0.2]}))}
			talking={[]}
			drift
		/>
		<FilmFinish sky={SKY.pagi} />
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				bottom: 120,
				padding: 30,
				backgroundColor: PAPER,
				border: `4px solid ${INK}`,
				borderRadius: 28,
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				color: INK,
				fontSize: 34,
				display: 'flex',
				flexWrap: 'wrap',
				gap: 16,
				justifyContent: 'center',
			}}
		>
			{LINEUP.map((c) => (
				<span
					key={c.id}
					style={{
						backgroundColor: CHARACTERS[c.id].tagColor,
						border: `4px solid ${INK}`,
						borderRadius: 30,
						padding: '4px 20px',
						fontSize: 26,
						textTransform: 'uppercase',
						letterSpacing: 2,
					}}
				>
					{CHARACTERS[c.id].name}
				</span>
			))}
		</div>
	</AbsoluteFill>
);
