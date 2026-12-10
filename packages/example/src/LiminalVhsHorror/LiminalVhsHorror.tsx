import {loadFont} from '@remotion/google-fonts/VT323';
import {noise2D} from '@remotion/noise';
import React from 'react';
import {
	AbsoluteFill,
	interpolate,
	random,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {z} from 'zod';

const {fontFamily} = loadFont('normal', {subsets: ['latin']});

// Shown on every Liminal VHS Horror video
const SOCIAL_HANDLE = 'OmniSpotClips';
const SOCIAL_ICON_SIZE = 40;
const SOCIAL_COLOR = '#f4f0e6';

const socialIcons: React.ReactNode[] = [
	// Instagram
	<svg
		key="ig"
		width={SOCIAL_ICON_SIZE}
		height={SOCIAL_ICON_SIZE}
		viewBox="0 0 24 24"
	>
		<rect
			x={2}
			y={2}
			width={20}
			height={20}
			rx={6}
			fill="none"
			stroke={SOCIAL_COLOR}
			strokeWidth={2.2}
		/>
		<circle
			cx={12}
			cy={12}
			r={4.6}
			fill="none"
			stroke={SOCIAL_COLOR}
			strokeWidth={2.2}
		/>
		<circle cx={17.6} cy={6.4} r={1.4} fill={SOCIAL_COLOR} />
	</svg>,
	// TikTok
	<svg
		key="tt"
		width={SOCIAL_ICON_SIZE}
		height={SOCIAL_ICON_SIZE}
		viewBox="0 0 448 512"
	>
		<path
			fill={SOCIAL_COLOR}
			d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z"
		/>
	</svg>,
	// Facebook
	<svg
		key="fb"
		width={SOCIAL_ICON_SIZE}
		height={SOCIAL_ICON_SIZE}
		viewBox="0 0 24 24"
	>
		<circle cx={12} cy={12} r={11} fill={SOCIAL_COLOR} />
		<path
			d="M13.4 22.9V15h2.6l.4-3.1h-3V10c0-.9.3-1.5 1.6-1.5h1.6V5.7c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V12H7.8v3.1h2.6v7.8z"
			fill="#000"
		/>
	</svg>,
	// YouTube
	<svg
		key="yt"
		width={SOCIAL_ICON_SIZE * 1.3}
		height={SOCIAL_ICON_SIZE}
		viewBox="0 0 31 22"
	>
		<rect x={0.5} y={1} width={30} height={20} rx={6} fill={SOCIAL_COLOR} />
		<path d="M12.5 6.5v9l8-4.5z" fill="#000" />
	</svg>,
];

export const liminalVhsHorrorSchema = z.object({
	time: z.string(),
	date: z.string(),
	location: z.string(),
	// Tape counter value (in seconds) shown on the first frame
	counterStart: z.number(),
	// Frame ranges with heavy VHS distortion, e.g. for a scare
	glitches: z.array(z.object({from: z.number(), to: z.number()})),
});

export type LiminalVhsHorrorProps = z.infer<typeof liminalVhsHorrorSchema>;

/**
 * Wraps any scene in a 90s camcorder look: handheld shake, push-in,
 * flicker, grain, scanlines, tracking band, vignette and the REC OSD.
 * The tape starts and stops with a short glitch automatically.
 */
export const LiminalVhsHorror: React.FC<
	LiminalVhsHorrorProps & {children: React.ReactNode}
> = ({time, date, location, counterStart, glitches, children}) => {
	const frame = useCurrentFrame();
	const {width, height, durationInFrames, fps} = useVideoConfig();

	const glitch =
		frame < 14 ||
		frame >= durationInFrames - 30 ||
		glitches.some((g) => frame >= g.from && frame < g.to);

	// Handheld camcorder shake + slow push-in
	const shakeX =
		noise2D('sx', frame / 70, 0) * 14 + noise2D('sx2', frame / 9, 0) * 2;
	const shakeY =
		noise2D('sy', frame / 80, 0) * 12 + noise2D('sy2', frame / 11, 0) * 2;
	const shakeR = noise2D('sr', frame / 90, 0) * 0.6;
	const zoom = interpolate(frame, [0, durationInFrames], [1.04, 1.16]);
	const glitchShift = glitch ? (random(`gx${frame}`) - 0.5) * 60 : 0;

	const flicker =
		0.92 +
		noise2D('fl', frame / 6, 0) * 0.05 +
		(glitch ? (random(`fl${frame}`) - 0.5) * 0.5 : 0);

	const intro = interpolate(frame, [0, 14], [0, 1], {
		extrapolateRight: 'clamp',
	});
	const outro = interpolate(
		frame,
		[durationInFrames - 30, durationInFrames - 4],
		[1, 0],
		{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
	);

	const recVisible = Math.floor(frame / 15) % 2 === 0;
	const tapeSeconds = counterStart + Math.floor(frame / fps);
	const batteryLow = frame > durationInFrames * 0.66;

	// Tracking noise band rolling down the frame
	const bandY = ((frame * 23) % (height + 400)) - 200;

	const osdShadow =
		'3px 0 0 rgba(255,40,40,0.45), -3px 0 0 rgba(40,200,255,0.45), 0 0 8px rgba(255,255,255,0.35)';

	return (
		<AbsoluteFill style={{backgroundColor: '#050302', overflow: 'hidden'}}>
			{/* Scene */}
			<AbsoluteFill
				style={{
					transform: `translate(${shakeX + glitchShift}px, ${shakeY}px) rotate(${shakeR}deg) scale(${zoom})`,
					opacity: intro * outro,
					filter: `brightness(${flicker}) contrast(1.15) saturate(0.85) blur(${glitch ? 2 : 1.2}px)`,
				}}
			>
				{children}
			</AbsoluteFill>

			{/* Warm VHS colour grade */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(60,40,10,0.35), rgba(120,80,20,0.25))',
					mixBlendMode: 'overlay',
				}}
			/>

			{/* Grain */}
			<AbsoluteFill
				style={{opacity: glitch ? 0.6 : 0.36, mixBlendMode: 'screen'}}
			>
				<svg width={width} height={height}>
					<filter id="lvh-grain">
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.9"
							numOctaves={2}
							seed={frame}
							stitchTiles="stitch"
						/>
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={width} height={height} filter="url(#lvh-grain)" />
				</svg>
			</AbsoluteFill>

			{/* Tracking noise band */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: bandY,
					width,
					height: glitch ? 160 : 60,
					background:
						'linear-gradient(180deg, transparent, rgba(255,255,255,0.12) 40%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.12) 60%, transparent)',
					mixBlendMode: 'screen',
				}}
			/>

			{/* Scanlines */}
			<AbsoluteFill
				style={{
					backgroundImage:
						'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent 5px)',
				}}
			/>

			{/* Vignette */}
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.75) 100%)',
				}}
			/>

			{/* Camcorder OSD */}
			<AbsoluteFill
				style={{
					fontFamily,
					color: '#f4f0e6',
					textShadow: osdShadow,
					letterSpacing: 4,
					transform: `translateX(${glitchShift * 0.3}px)`,
				}}
			>
				<div
					style={{
						position: 'absolute',
						left: 90,
						top: 150,
						fontSize: 76,
						lineHeight: 1,
					}}
				>
					{tapeSeconds}
				</div>
				<div
					style={{
						position: 'absolute',
						left: 90,
						top: 230,
						fontSize: 64,
						display: 'flex',
						alignItems: 'center',
						gap: 10,
					}}
				>
					<span
						style={{
							width: 22,
							height: 22,
							borderRadius: 11,
							backgroundColor: '#ff3b2f',
							opacity: recVisible ? 1 : 0,
							boxShadow: '0 0 10px #ff3b2f',
						}}
					/>
					REC
				</div>
				{/* Battery */}
				<div
					style={{
						position: 'absolute',
						right: 110,
						top: 240,
						width: 80,
						height: 36,
						border: '5px solid #f4f0e6',
						display: 'flex',
						gap: 5,
						padding: 4,
						boxShadow: osdShadow,
					}}
				>
					{[0, 1, 2].map((i) => (
						<div
							key={i}
							style={{
								flex: 1,
								backgroundColor: '#f4f0e6',
								opacity:
									i === 2 && batteryLow && Math.floor(frame / 10) % 2 ? 0 : 1,
							}}
						/>
					))}
					<div
						style={{
							position: 'absolute',
							right: -14,
							top: 8,
							width: 8,
							height: 12,
							backgroundColor: '#f4f0e6',
						}}
					/>
				</div>

				<div
					style={{
						position: 'absolute',
						right: 150,
						top: 1290,
						fontSize: 68,
						textAlign: 'right',
						lineHeight: 1.05,
					}}
				>
					<div>{time}</div>
					<div>{date}</div>
				</div>
				<div style={{position: 'absolute', left: 110, top: 1440, fontSize: 64}}>
					{location}
				</div>
			</AbsoluteFill>

			{/* Social bar: sits above the effects so it stays crisp and still */}
			<div
				style={{
					position: 'absolute',
					top: 40,
					left: 0,
					width,
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					gap: 22,
					opacity: 0.85,
					fontFamily,
					fontSize: 52,
					color: SOCIAL_COLOR,
					letterSpacing: 3,
					textShadow: '0 0 6px rgba(0,0,0,0.8)',
				}}
			>
				{socialIcons}
				<span style={{marginLeft: 6}}>{SOCIAL_HANDLE}</span>
			</div>
		</AbsoluteFill>
	);
};
