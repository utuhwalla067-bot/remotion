import React from 'react';
import {
	AbsoluteFill,
	interpolate,
	Sequence,
	Series,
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
import type {Chapter, Story} from './types';

const ChapterView: React.FC<{
	readonly chapter: Chapter;
	readonly totalChapters: number;
}> = ({chapter, totalChapters}) => {
	const frame = useCurrentFrame();
	const talking = chapter.lines
		.filter((l) => l.speaker !== null && frame >= l.from && frame < l.to)
		.map((l) => l.speaker as NonNullable<typeof l.speaker>);
	// Page-turn transition: each chapter opens from a sheet of paper
	const reveal = interpolate(frame, [0, 9], [1, 0], {
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill>
			<PaperStage
				sky={chapter.sky}
				environment={chapter.environment}
				camera={chapter.camera}
				cast={chapter.cast}
				talking={talking}
			/>
			{chapter.effects.includes('speedLines') ? <SpeedLines /> : null}
			<FilmFinish sky={SKY[chapter.sky]} />
			<ChapterTag index={chapter.number} title={chapter.title} />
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
			{story.chapters.map((chapter) => (
				<Series.Sequence
					key={chapter.number}
					durationInFrames={chapter.durationInFrames}
				>
					<ChapterView chapter={chapter} totalChapters={story.totalChapters} />
				</Series.Sequence>
			))}
		</Series>
		{story.showBrand ? <BrandHeader /> : null}
	</AbsoluteFill>
);
