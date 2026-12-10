import {Audio} from '@remotion/media';
import React from 'react';
import {
	AbsoluteFill,
	interpolate,
	Sequence,
	Series,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {resolveCharacter} from '../characters/registry';
import {FilmFinish} from '../effects/FilmFinish';
import {SpeedLines} from '../effects/SpeedLines';
import {PaperStage} from '../stage/PaperStage';
import {PAPER, SKY} from '../style/tokens';
import {BrandHeader} from '../ui/BrandHeader';
import {ChapterTag} from '../ui/ChapterTag';
import {DialogBox} from '../ui/DialogBox';
import {ProgressDots} from '../ui/ProgressDots';
import {TitleCard} from '../ui/TitleCard';
import type {Chapter, Story} from './types';

const ChapterView: React.FC<{
	readonly chapter: Chapter;
	readonly totalChapters: number;
	readonly paperTransition: boolean;
	readonly drift: boolean;
	readonly chapterTag: boolean;
}> = ({chapter, totalChapters, paperTransition, drift, chapterTag}) => {
	const frame = useCurrentFrame();
	const talking = chapter.lines
		.filter((l) => l.speaker !== null && frame >= l.from && frame < l.to)
		.map((l) => l.speaker as NonNullable<typeof l.speaker>);
	// Page-turn transition: each chapter opens from a sheet of paper
	const reveal = paperTransition
		? interpolate(frame, [0, 9], [1, 0], {extrapolateRight: 'clamp'})
		: 0;

	return (
		<AbsoluteFill>
			<PaperStage
				sky={chapter.sky}
				environment={chapter.environment}
				camera={chapter.camera}
				cast={chapter.cast}
				talking={talking}
				drift={drift}
			/>
			{chapter.voiceover ? (
				<Sequence from={chapter.voiceover.from} layout="none">
					<Audio src={staticFile(chapter.voiceover.src)} />
				</Sequence>
			) : null}
			{chapter.effects.includes('speedLines') ? <SpeedLines /> : null}
			<FilmFinish sky={SKY[chapter.sky]} />
			{chapterTag ? (
				<ChapterTag index={chapter.number} title={chapter.title} />
			) : null}
			<ProgressDots total={totalChapters} current={chapter.number - 1} />
			{chapter.lines.map((line) => (
				<Sequence
					key={`${line.from}-${line.text}`}
					from={line.from}
					durationInFrames={line.to - line.from}
					layout="none"
				>
					<DialogBox
						text={line.text}
						durationInFrames={line.to - line.from}
						speaker={
							line.speaker
								? {
										name: resolveCharacter(line.speaker).name,
										color: resolveCharacter(line.speaker).tagColor,
									}
								: null
						}
					/>
				</Sequence>
			))}
			<AbsoluteFill style={{backgroundColor: PAPER, opacity: reveal}} />
		</AbsoluteFill>
	);
};

/** Plays any Story made of chapters. Brand header stays on top, unchanged. */
export const StoryPlayer: React.FC<{readonly story: Story}> = ({story}) => (
	<AbsoluteFill style={{backgroundColor: PAPER}}>
		<Series>
			{story.chapters.map((chapter, i) => (
				<Series.Sequence
					key={chapter.number}
					durationInFrames={chapter.durationInFrames}
				>
					<ChapterView
						chapter={chapter}
						totalChapters={story.totalChapters}
						paperTransition={!(story.loop && i === 0)}
						drift={
							!(story.loop && (i === 0 || i === story.chapters.length - 1))
						}
						chapterTag={!story.titleCard}
					/>
				</Series.Sequence>
			))}
		</Series>
		{story.titleCard ? <TitleCard title={story.title} /> : null}
		{story.showBrand ? <BrandHeader variant={story.brandStyle} /> : null}
	</AbsoluteFill>
);
