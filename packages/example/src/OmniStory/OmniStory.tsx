import React from 'react';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {
	AbsoluteFill,
	Audio,
	CalculateMetadataFunction,
	Easing,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {Character, ZombieCharacter} from './Character';
import {ZombieAntInset} from './Insets';
import {Foreground, Scenery} from './Scenery';
import {resolveSpec3d, World3D, World3DNear} from './World3D';
import type {Camera} from './Scenery';
import {SocialBar} from './SocialBar';
import {
	OMNI_FPS,
	OMNI_HEIGHT,
	OMNI_WIDTH,
	VOICE_LEAD_FRAMES,
	computeSceneDurations,
	computeTotalFrames,
} from './schema';
import type {OmniScene, OmniStoryProps} from './schema';

const FEET_Y = 1340;
const A_X = 290;
const B_X = 790;

type Cam = Camera & {r: number};

const cameras: Record<OmniScene['camera'], [Cam, Cam]> = {
	wide: [
		{s: 1, fx: 540, fy: 960, r: 0},
		{s: 1.1, fx: 540, fy: 1010, r: 0},
	],
	medium: [
		{s: 1.55, fx: 540, fy: 1040, r: 0},
		{s: 1.7, fx: 540, fy: 1030, r: 0},
	],
	closeA: [
		{s: 2.4, fx: A_X + 30, fy: 980, r: 0},
		{s: 2.7, fx: A_X + 20, fy: 960, r: 0},
	],
	closeB: [
		{s: 2.4, fx: B_X - 30, fy: 980, r: 0},
		{s: 2.7, fx: B_X - 20, fy: 960, r: 0},
	],
	low: [
		{s: 1.25, fx: 540, fy: 1260, r: 0},
		{s: 1.38, fx: 540, fy: 1190, r: 0},
	],
	high: [
		{s: 1.2, fx: 540, fy: 1180, r: 0},
		{s: 1.32, fx: 540, fy: 1230, r: 0},
	],
	dutch: [
		{s: 1.6, fx: 540, fy: 1040, r: -5},
		{s: 1.75, fx: 540, fy: 1030, r: -9},
	],
	pushIn: [
		{s: 1, fx: 540, fy: 1000, r: 0},
		{s: 2.1, fx: 540, fy: 1000, r: 0},
	],
	pullOut: [
		{s: 2.3, fx: 540, fy: 1000, r: 0},
		{s: 1, fx: 540, fy: 1000, r: 0},
	],
	over: [
		{s: 1.95, fx: 470, fy: 1010, r: 0},
		{s: 2.1, fx: 500, fy: 1000, r: 0},
	],
};

const resolveSrc = (src: string) =>
	src.startsWith('http') ? src : staticFile(src);

const FONT =
	'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const Caption: React.FC<{
	scene: OmniScene;
	props: OmniStoryProps;
	frame: number;
	duration: number;
	isLast: boolean;
}> = ({scene, props, frame, duration, isLast}) => {
	const words = scene.text.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) {
		return null;
	}

	const revealSpan = Math.max(12, duration * 0.55);
	const fadeOut = isLast
		? interpolate(
				frame,
				[duration - props.loopFrames, duration - props.loopFrames * 0.4],
				[1, 0],
				{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
			)
		: 1;

	const speakerLook =
		scene.speaker === 'A'
			? props.characterA
			: scene.speaker === 'B'
				? props.characterB
				: null;

	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				bottom: props.bottomSafe,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 14,
				opacity: fadeOut,
			}}
		>
			{speakerLook ? (
				<div
					style={{
						opacity: interpolate(frame, [2, 8], [0, 1], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						}),
						background: speakerLook.shirt,
						color: '#fff',
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: 34,
						padding: '4px 22px',
						borderRadius: 999,
						border: '3px solid #0d0d12',
					}}
				>
					{speakerLook.name}
				</div>
			) : null}
			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap: '4px 16px',
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 62,
					lineHeight: 1.12,
					textAlign: 'center',
					color: '#fff',
					WebkitTextStroke: '12px #0d0d12',
					paintOrder: 'stroke fill',
				}}
			>
				{words.map((word, i) => {
					// Sinkron dengan suara bila ada timestamp per kata; kalau tidak, rata.
					const start =
						scene.wordStartSeconds !== null &&
						scene.wordStartSeconds.length === words.length
							? VOICE_LEAD_FRAMES +
								Math.round(scene.wordStartSeconds[i] * OMNI_FPS) -
								2
							: 4 + (i / words.length) * revealSpan;
					const pop = interpolate(frame - start, [0, 7], [0, 1], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
						easing: Easing.out(Easing.back(2)),
					});
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								opacity: Math.min(1, pop * 2),
								transform: `translateY(${(1 - pop) * 18}px) scale(${0.8 + 0.2 * pop})`,
								color:
									scene.highlight !== null &&
									scene.highlight.includes(
										word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''),
									)
										? '#ffd400'
										: '#fff',
							}}
						>
							{word}
						</span>
					);
				})}
			</div>
		</div>
	);
};

/**
 * Satu scene. `frame` adalah frame lokal scene (boleh negatif, dipakai oleh
 * overlay loop di akhir video), `t` adalah waktu dunia untuk gerakan latar.
 */
const SceneView: React.FC<{
	props: OmniStoryProps;
	index: number;
	frame: number;
	duration: number;
	t: number;
	total: number;
	showCaption: boolean;
}> = ({props, index, frame, duration, t, total, showCaption}) => {
	const {fps} = useVideoConfig();
	const scene = props.scenes[index];
	const [from, to] = cameras[scene.camera];

	const p = interpolate(frame, [0, duration], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});

	// "Punch-in" kecil di awal scene supaya potongan terasa hidup.
	// Scene pertama tidak punya punch-in agar menyambung dengan akhir video.
	const punch =
		index === 0
			? 0
			: 1 -
				spring({
					frame,
					fps,
					config: {damping: 14, stiffness: 160, mass: 0.7},
					durationInFrames: 18,
				});

	const camera: Camera = {
		s: (from.s + (to.s - from.s) * p) * (1 + punch * 0.05),
		fx: from.fx + (to.fx - from.fx) * p,
		fy: from.fy + (to.fy - from.fy) * p,
	};
	const roll = from.r + (to.r - from.r) * p;
	const world = scene.world ?? props.world;
	const spec3d = resolveSpec3d(scene.world3d ?? props.world3d ?? world, props.worlds3d);

	const speakingNow = frame >= 4 && frame < duration * 0.85;
	const lastScene = index === props.scenes.length - 1;

	return (
		<AbsoluteFill>
			{/* Hanya dunia dan tokoh yang miring; caption tetap lurus */}
			<AbsoluteFill
				style={{
					transform: `rotate(${roll}deg) scale(${1 + Math.abs(roll) * 0.04})`,
				}}
			>
			{spec3d ? (
				<World3D
					spec={spec3d}
					theme={props.theme}
					camera={camera}
					t={t}
					total={total}
				/>
			) : (
				<Scenery
					world={world}
					theme={props.theme}
					camera={camera}
					t={t}
					total={total}
				/>
			)}
			<svg
				width={OMNI_WIDTH}
				height={OMNI_HEIGHT}
				viewBox={`0 0 ${OMNI_WIDTH} ${OMNI_HEIGHT}`}
				style={{position: 'absolute', inset: 0}}
			>
				<g
					transform={`translate(540 960) scale(${camera.s}) translate(${-camera.fx} ${-camera.fy})`}
				>
					{scene.zombies === null
						? null
						: (() => {
								// Letakkan zombie di bagian layar yang tidak tertutup tokoh, supaya selalu terlihat.
								// Pakai kamera rata-rata scene (bukan kamera per frame) supaya zombie diam di dunia dan tidak loncat.
								const mid = {
									s: (from.s + to.s) / 2,
									fx: (from.fx + to.fx) / 2,
								};
								const sx = (wx: number) => (wx - mid.fx) * mid.s / OMNI_WIDTH + 0.5;
								const pa = sx(A_X);
								const pb = sx(B_X);
								const slots = [0.08, 0.5, 0.92]
									.map((p) => ({p, gap: Math.min(Math.abs(p - pa), Math.abs(p - pb))}))
									.sort((m, n) => n.gap - m.gap)
									.slice(0, scene.zombies.length)
									.sort((m, n) => m.p - n.p);
								return slots.map((slot, zi) => (
									<ZombieCharacter
										key={zi}
										x={mid.fx + (slot.p - 0.5) * (OMNI_WIDTH / mid.s)}
										feetY={FEET_Y - 26}
										scale={scene.zombies![zi].scale}
										facing={slot.p < 0.5 ? 1 : -1}
										t={t}
										phase={zi * 2.3}
									/>
								));
							})()}
					<Character
						look={props.characterA}
						x={A_X}
						feetY={FEET_Y}
						facing={1}
						expression={scene.expressionA}
						speaking={scene.speaker === 'A' && speakingNow}
						t={t}
						enter={1}
						phase={0}
					/>
					<Character
						look={props.characterB}
						x={B_X}
						feetY={FEET_Y}
						facing={-1}
						expression={scene.expressionB}
						speaking={scene.speaker === 'B' && speakingNow}
						t={t}
						enter={1}
						phase={2}
					/>
				</g>
			</svg>
			{spec3d ? (
				<World3DNear
					spec={spec3d}
					theme={props.theme}
					camera={camera}
					t={t}
					total={total}
				/>
			) : (
				<Foreground
					world={world}
					theme={props.theme}
					camera={camera}
					t={t}
					total={total}
				/>
			)}
			</AbsoluteFill>
			{showCaption && scene.inset === 'zombieAnt' ? (
				<ZombieAntInset frame={frame} top={props.socialTopOffset + 120} />
			) : null}
			{showCaption ? (
				<Caption
					scene={scene}
					props={props}
					frame={frame}
					duration={duration}
					isLast={lastScene}
				/>
			) : null}
		</AbsoluteFill>
	);
};

const SceneSequenceItem: React.FC<{
	props: OmniStoryProps;
	index: number;
	start: number;
	duration: number;
	total: number;
}> = ({props, index, start, duration, total}) => {
	const frame = useCurrentFrame();
	const scene = props.scenes[index];
	return (
		<>
			<SceneView
				props={props}
				index={index}
				frame={frame}
				duration={duration}
				t={start + frame}
				total={total}
				showCaption
			/>
			{scene.voiceSrc ? (
				<Sequence from={VOICE_LEAD_FRAMES} layout="none">
					<Audio
						src={resolveSrc(scene.voiceSrc)}
						volume={props.voiceVolume}
					/>
				</Sequence>
			) : null}
			{scene.sfx.map((fx, i) => (
				<Sequence key={i} from={fx.atFrame} layout="none">
					<Audio src={resolveSrc(fx.src)} volume={fx.volume} />
				</Sequence>
			))}
		</>
	);
};

/**
 * Di `loopFrames` terakhir, scene pertama di-crossfade masuk menggunakan
 * waktu negatif (-loopFrames .. -1). Frame terakhir video jadi tepat satu
 * langkah sebelum frame 0, sehingga loop tidak terlihat patah.
 */
const LoopOverlay: React.FC<{
	props: OmniStoryProps;
	firstDuration: number;
	total: number;
}> = ({props, firstDuration, total}) => {
	const lf = useCurrentFrame();
	const negative = lf - props.loopFrames;
	const opacity = interpolate(lf, [0, props.loopFrames - 1], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});

	return (
		<AbsoluteFill style={{opacity}}>
			<SceneView
				props={props}
				index={0}
				frame={negative}
				duration={firstDuration}
				t={negative}
				total={total}
				showCaption={false}
			/>
		</AbsoluteFill>
	);
};

export const OmniStory: React.FC<OmniStoryProps> = (props) => {
	const durations = computeSceneDurations(props);
	const total = durations.reduce((a, b) => a + b, 0);

	let cursor = 0;
	const starts = durations.map((d) => {
		const s = cursor;
		cursor += d;
		return s;
	});

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{durations.map((d, i) => (
				<Sequence key={i} from={starts[i]} durationInFrames={d} layout="none">
					<SceneSequenceItem
						props={props}
						index={i}
						start={starts[i]}
						duration={d}
						total={total}
					/>
				</Sequence>
			))}
			<Sequence
				from={total - props.loopFrames}
				durationInFrames={props.loopFrames}
				layout="none"
			>
				<LoopOverlay
					props={props}
					firstDuration={durations[0]}
					total={total}
				/>
			</Sequence>
			{props.musicSrc ? (
				<Audio
					src={resolveSrc(props.musicSrc)}
					loop
					volume={(f) => {
						// Musik menunduk saat ada voice over, dan di-fade 3 frame
						// di awal / akhir agar loop tidak berbunyi "klik".
						let duck = 1;
						durations.forEach((d, i) => {
							const sc = props.scenes[i];
							if (sc.voiceSrc && sc.voiceDurationInFrames !== null) {
								const a = starts[i] + VOICE_LEAD_FRAMES;
								const b = a + sc.voiceDurationInFrames;
								duck = Math.min(
									duck,
									interpolate(f, [a - 8, a, b, b + 12], [1, 0.38, 0.38, 1], {
										extrapolateLeft: 'clamp',
										extrapolateRight: 'clamp',
									}),
								);
							}
						});
						const edge = Math.min(
							1,
							interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'}),
							interpolate(f, [total - 3, total - 1], [1, 0], {
								extrapolateLeft: 'clamp',
							}),
						);
						return props.musicVolume * duck * edge;
					}}
				/>
			) : null}
			{/* Di luar semua Sequence: tampil konstan dari awal sampai akhir */}
			<SocialBar channel={props.channel} topOffset={props.socialTopOffset} />
		</AbsoluteFill>
	);
};

export const calculateOmniStoryMetadata: CalculateMetadataFunction<
	OmniStoryProps
> = async ({props}) => {
	// Ukur panjang tiap file voice over supaya durasi scene mengikuti suara.
	const scenes = await Promise.all(
		props.scenes.map(async (scene) => {
			if (!scene.voiceSrc) {
				return {...scene, voiceDurationInFrames: null};
			}

			const seconds = await getAudioDurationInSeconds(
				resolveSrc(scene.voiceSrc),
			);
			return {
				...scene,
				voiceDurationInFrames: Math.ceil(seconds * OMNI_FPS),
			};
		}),
	);
	const nextProps = {...props, scenes};

	return {
		durationInFrames: computeTotalFrames(nextProps),
		fps: OMNI_FPS,
		width: OMNI_WIDTH,
		height: OMNI_HEIGHT,
		props: nextProps,
	};
};
