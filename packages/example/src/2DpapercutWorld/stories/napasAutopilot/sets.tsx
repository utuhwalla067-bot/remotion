import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Toon} from '../../engine/Toon';
import {LightGlow} from '../../environment/atmosphere';
import {
	blobOutline,
	circleOutline,
	PaperCutout,
	petalOutline,
	type Outline,
} from '../../environment/paperCutout';
import type {SetProps} from '../../environment/sets';
import {PALETTE} from '../../style/tokens';

/**
 * STORY-OWN SETS of "Napas Autopilot". Everything is built from Toon meshes
 * and PaperCutout sheets in 3–5 depth planes (STYLE_GUIDE §0.4).
 * The bedroom is loop-safe: every motion repeats every 120 frames, the
 * same period as Raka's sleep breathing.
 */

const TAU = Math.PI * 2;

const rect = (w: number, h: number): Outline => [
	[-w / 2, 0],
	[w / 2, 0],
	[w / 2, h],
	[-w / 2, h],
];

const roundRect = (w: number, h: number, r: number): Outline => {
	const pts: [number, number][] = [];
	const corners: [number, number, number][] = [
		[w / 2 - r, h - r, 0],
		[-w / 2 + r, h - r, Math.PI / 2],
		[-w / 2 + r, r, Math.PI],
		[w / 2 - r, r, Math.PI * 1.5],
	];
	for (const [cx, cy, a0] of corners) {
		for (let i = 0; i <= 6; i++) {
			const a = a0 + (i / 6) * (Math.PI / 2);
			pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
		}
	}
	return pts;
};

const ellipseOutline = (rx: number, ry: number, segments = 36): Outline =>
	new Array(segments).fill(true).map((_, i) => {
		const a = (i / segments) * TAU;
		return [Math.cos(a) * rx, Math.sin(a) * ry] as const;
	});

/** Curved band (rib, diaphragm dome): arc of radius r, thickness t. */
const arcBand = (r: number, t: number, from: number, to: number): Outline => {
	const outer: [number, number][] = [];
	const inner: [number, number][] = [];
	for (let i = 0; i <= 18; i++) {
		const a = from + ((to - from) * i) / 18;
		outer.push([Math.cos(a) * r, Math.sin(a) * r]);
		inner.push([Math.cos(a) * (r - t), Math.sin(a) * (r - t)]);
	}
	return [...outer, ...inner.reverse()];
};

const Sheet: React.FC<{
	readonly outline: Outline;
	readonly color: string;
	readonly position: readonly [number, number, number];
	readonly thickness?: number;
	readonly rotation?: readonly [number, number, number];
	readonly scale?: number;
}> = ({outline, color, position, thickness = 0.06, rotation, scale}) => (
	<PaperCutout
		outline={outline}
		color={color}
		position={position}
		rotation={rotation ?? null}
		scale={scale ?? null}
		thickness={thickness}
	/>
);

// ---------------------------------------------------------------- Bedroom

const Star: React.FC<{
	readonly position: readonly [number, number, number];
	readonly size: number;
	readonly phase: number;
}> = ({position, size, phase}) => {
	const frame = useCurrentFrame();
	// Twinkle once per 120 frames (loop-safe)
	const tw = 1 + Math.sin((frame / 120) * TAU + phase) * 0.12;
	return (
		<Sheet
			outline={petalOutline(5, size * 0.45, size)}
			color={PALETTE.butter}
			position={position}
			scale={tw}
			thickness={0.04}
		/>
	);
};

const Zzz: React.FC = () => {
	const frame = useCurrentFrame();
	const z: Outline = [
		[-0.5, 0.5],
		[0.5, 0.5],
		[0.5, 0.3],
		[-0.15, -0.3],
		[0.5, -0.3],
		[0.5, -0.5],
		[-0.5, -0.5],
		[-0.5, -0.3],
		[0.15, 0.3],
		[-0.5, 0.3],
	];
	return (
		<group>
			{[0, 40, 80].map((offset, i) => {
				// Each Z rises and fades over 120 frames, staggered by 40
				const t = ((frame + offset) % 120) / 120;
				const s = 0.1 + i * 0.03 + t * 0.08;
				return (
					<group key={offset} visible={t > 0.05 && t < 0.92}>
						<Sheet
							outline={z}
							color={PALETTE.paper}
							position={[-1.05 + t * 0.5, 1.35 + t * 0.9, 0.2]}
							rotation={[0, 0, 0.25 - t * 0.3]}
							scale={s}
							thickness={0.3}
						/>
					</group>
				);
			})}
		</group>
	);
};

export const KamarMalam: React.FC<SetProps> = () => (
	<group>
		{/* Back wall, two paper layers */}
		<Sheet
			outline={rect(12, 8)}
			color="#5f6d98"
			position={[0, -0.2, -3.6]}
			thickness={0.1}
		/>
		<Sheet
			outline={rect(12, 0.5)}
			color="#4f5b85"
			position={[0, 0.0, -3.45]}
			thickness={0.08}
		/>
		{/* Window with paper moon and stars */}
		<group position={[0.75, 2.0, -3.4]}>
			<Sheet
				outline={roundRect(1.9, 2.1, 0.2)}
				color={PALETTE.cream}
				position={[0, 0, 0]}
				thickness={0.08}
			/>
			<Sheet
				outline={roundRect(1.6, 1.8, 0.12)}
				color="#3c4672"
				position={[0, 0.15, 0.06]}
				thickness={0.05}
			/>
			<Sheet
				outline={rect(0.08, 1.8)}
				color={PALETTE.cream}
				position={[0, 0.15, 0.1]}
				thickness={0.04}
			/>
			<Sheet
				outline={rect(1.6, 0.08)}
				color={PALETTE.cream}
				position={[0, 1.0, 0.1]}
				thickness={0.04}
			/>
			<Sheet
				outline={circleOutline(0.32, 36)}
				color={PALETTE.butter}
				position={[0.4, 1.4, 0.12]}
				thickness={0.05}
			/>
			<Sheet
				outline={circleOutline(0.28, 36)}
				color="#3c4672"
				position={[0.52, 1.48, 0.16]}
				thickness={0.04}
			/>
			<Star position={[-0.5, 1.55, 0.13]} size={0.09} phase={0} />
			<Star position={[-0.3, 0.6, 0.13]} size={0.07} phase={2} />
			<Star position={[0.45, 0.45, 0.13]} size={0.06} phase={4} />
		</group>
		{/* Hanging paper stars */}
		{(
			[
				[-1.9, 3.4, -2.6, 0.16, 1],
				[-1.2, 3.9, -2.9, 0.12, 3],
				[2.0, 3.6, -2.7, 0.14, 5],
			] as const
		).map(([x, y, z, size, phase]) => (
			<group key={x}>
				<Sheet
					outline={rect(0.015, 1.4)}
					color={PALETTE.cream}
					position={[x, y, z - 0.02]}
					thickness={0.01}
				/>
				<Star position={[x, y, z]} size={size} phase={phase} />
			</group>
		))}
		{/* Rug */}
		<Sheet
			outline={ellipseOutline(1.9, 0.8)}
			color={PALETTE.blush}
			position={[0.1, 0.02, 0.6]}
			rotation={[-Math.PI / 2, 0, 0]}
			thickness={0.03}
		/>
		{/* Bed */}
		<group position={[-0.25, 0, -0.5]}>
			<Toon color={PALETTE.wood} position={[0, 0.28, 0]}>
				<boxGeometry args={[2.7, 0.4, 1.5]} />
			</Toon>
			<Toon color={PALETTE.woodLight} position={[-1.38, 0.75, 0]}>
				<boxGeometry args={[0.14, 1.5, 1.5]} />
			</Toon>
			<Toon color={PALETTE.woodLight} position={[1.38, 0.55, 0]}>
				<boxGeometry args={[0.14, 1.1, 1.5]} />
			</Toon>
			<Toon color={PALETTE.cream} position={[0, 0.58, 0]}>
				<boxGeometry args={[2.62, 0.22, 1.42]} />
			</Toon>
		</group>
		{/* Bedside lamp */}
		<group position={[1.75, 0, -0.9]}>
			<Toon color={PALETTE.woodLight} position={[0, 0.3, 0]}>
				<boxGeometry args={[0.6, 0.6, 0.5]} />
			</Toon>
			<Toon color={PALETTE.cream} position={[0, 0.78, 0]} outline={0.015}>
				<cylinderGeometry args={[0.04, 0.06, 0.36, 8]} />
			</Toon>
			<Toon
				color={PALETTE.butter}
				position={[0, 1.05, 0]}
				flat
				emissive={PALETTE.butter}
				emissiveIntensity={0.5}
			>
				<cylinderGeometry args={[0.16, 0.3, 0.3, 7]} />
			</Toon>
			<LightGlow position={[0, 1.0, 0.2]} size={2.6} strength={0.55} />
		</group>
		<Zzz />
	</group>
);

// ---------------------------------------------------------------- Brainstem

const BrainWalls: React.FC = () => (
	<group>
		<Sheet
			outline={rect(14, 9)}
			color="#d98f88"
			position={[0, -0.5, -4.6]}
			thickness={0.1}
		/>
		{/* Brain folds: big wobbly paper lobes */}
		{(
			[
				[-2.6, 4.2, -4.2, 2.2, 1, '#e8a59c'],
				[0.2, 4.8, -4.3, 2.6, 2, '#eeb3a8'],
				[3.0, 4.1, -4.2, 2.1, 3, '#e8a59c'],
				[-3.4, 1.6, -3.8, 1.5, 4, '#f2c2b6'],
				[3.5, 1.5, -3.8, 1.5, 5, '#f2c2b6'],
			] as const
		).map(([x, y, z, r, seed, color]) => (
			<Sheet
				key={seed}
				outline={blobOutline(r, 0.12, seed)}
				color={color}
				position={[x, y, z]}
				thickness={0.12}
			/>
		))}
	</group>
);

const Console: React.FC = () => {
	const frame = useCurrentFrame();
	// The autopilot "beats" once per breath: 120 frames
	const beat = Math.max(0, Math.sin((frame / 120) * TAU));
	return (
		<group position={[0.55, 0, -0.9]} scale={0.78}>
			<Toon color={PALETTE.denim} position={[0, 0.45, 0]}>
				<boxGeometry args={[1.7, 0.9, 0.8]} />
			</Toon>
			<Toon color="#4d6a98" position={[0, 0.98, -0.1]} rotation={[-0.35, 0, 0]}>
				<boxGeometry args={[1.6, 0.16, 0.7]} />
			</Toon>
			{/* Breath lamp */}
			<Toon
				color={PALETTE.butter}
				position={[-0.45, 1.12, -0.05]}
				emissive={PALETTE.butter}
				emissiveIntensity={0.2 + beat * 1.2}
			>
				<sphereGeometry args={[0.13, 16, 12]} />
			</Toon>
			<LightGlow
				position={[-0.45, 1.15, 0.1]}
				size={0.6 + beat * 0.8}
				strength={0.5}
			/>
			{/* Buttons */}
			{[0, 0.22, 0.44].map((x, i) => (
				<Toon
					key={x}
					color={[PALETTE.coral, PALETTE.sage, PALETTE.blush][i]}
					position={[0.05 + x, 1.1, 0.02]}
					outline={0.015}
				>
					<cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
				</Toon>
			))}
			{/* Lever, pulled with every breath */}
			<group position={[0.75, 0.95, 0.15]} rotation={[0, 0, -0.5 + beat * 0.7]}>
				<Toon color={PALETTE.cream} position={[0, 0.3, 0]} outline={0.015}>
					<cylinderGeometry args={[0.035, 0.035, 0.6, 8]} />
				</Toon>
				<Toon color={PALETTE.coral} position={[0, 0.62, 0]}>
					<sphereGeometry args={[0.1, 16, 12]} />
				</Toon>
			</group>
		</group>
	);
};

export const RuangKendali: React.FC<SetProps> = () => (
	<group>
		<BrainWalls />
		{/* The stem: a column going down into the spine */}
		<Sheet
			outline={roundRect(1.5, 5, 0.6)}
			color="#c9786f"
			position={[-1.6, -0.6, -3.4]}
			thickness={0.12}
		/>
		<Sheet
			outline={roundRect(1.1, 4.6, 0.45)}
			color="#dc948a"
			position={[-1.6, -0.4, -3.25]}
			thickness={0.08}
		/>
		<Console />
		{/* Floor plate */}
		<Sheet
			outline={ellipseOutline(2.6, 1.2)}
			color="#e7b0a4"
			position={[0, 0.02, 0]}
			rotation={[-Math.PI / 2, 0, 0]}
			thickness={0.03}
		/>
	</group>
);

// ---------------------------------------------------------------- Bloodstream

const waveStrip = (w: number, h: number, bumps: number): Outline => {
	const pts: [number, number][] = [
		[-w / 2, 0],
		[w / 2, 0],
	];
	for (let i = 0; i <= 24; i++) {
		const x = w / 2 - (i / 24) * w;
		pts.push([x, h + Math.sin((i / 24) * Math.PI * bumps) * h * 0.25]);
	}
	return pts;
};

const BloodCell: React.FC<{
	readonly y: number;
	readonly z: number;
	readonly speed: number;
	readonly offset: number;
}> = ({y, z, speed, offset}) => {
	const frame = useCurrentFrame();
	const range = 9;
	const x = ((((frame * speed + offset) % range) + range) % range) - range / 2;
	return (
		<group
			position={[x, y + Math.sin(frame / 20 + offset) * 0.05, z]}
			rotation={[0, 0, frame / 60 + offset]}
		>
			<Sheet
				outline={circleOutline(0.28, 28)}
				color="#d8665c"
				position={[0, 0, 0]}
				thickness={0.08}
			/>
			<Sheet
				outline={circleOutline(0.14, 20)}
				color="#c2554d"
				position={[0, 0, 0.05]}
				thickness={0.04}
			/>
		</group>
	);
};

export const AliranDarah: React.FC<SetProps> = () => {
	const frame = useCurrentFrame();
	// "tit, tit!" alarm lamp from frame 192 on
	const alarm =
		frame >= 192 ? (Math.floor((frame - 192) / 8) % 2 === 0 ? 1 : 0) : 0;
	return (
		<group>
			<Sheet
				outline={rect(14, 9)}
				color="#e3a196"
				position={[0, -0.5, -4.6]}
				thickness={0.1}
			/>
			{/* Vessel walls: layered wavy paper strips top and bottom */}
			<Sheet
				outline={waveStrip(14, 1.2, 6)}
				color="#c9655c"
				position={[0, -0.3, -3.6]}
				thickness={0.1}
			/>
			<Sheet
				outline={waveStrip(14, 0.8, 8)}
				color="#dc7d71"
				position={[0, -0.2, -3.0]}
				thickness={0.08}
			/>
			<group position={[0, 4.6, -3.4]} rotation={[0, 0, Math.PI]}>
				<Sheet
					outline={waveStrip(14, 1.2, 7)}
					color="#c9655c"
					position={[0, 0, 0]}
					thickness={0.1}
				/>
			</group>
			<group position={[0, 4.3, -2.9]} rotation={[0, 0, Math.PI]}>
				<Sheet
					outline={waveStrip(14, 0.8, 5)}
					color="#dc7d71"
					position={[0, 0, 0]}
					thickness={0.08}
				/>
			</group>
			{(
				[
					[1.2, -2.4, 0.018, 0],
					[2.3, -2.2, 0.022, 3],
					[0.6, -1.8, 0.02, 6],
					[3.0, -2.6, 0.016, 1.5],
					[1.8, -1.5, 0.024, 4.5],
				] as const
			).map(([y, z, speed, offset]) => (
				<BloodCell
					key={offset}
					y={y}
					z={z}
					speed={speed * 30}
					offset={offset}
				/>
			))}
			{/* Alarm lamp */}
			<group position={[1.6, 2.9, -2.0]}>
				<Toon
					color={alarm ? PALETTE.coral : '#c98a80'}
					emissive={PALETTE.coral}
					emissiveIntensity={alarm * 1.4}
				>
					<sphereGeometry args={[0.22, 18, 12]} />
				</Toon>
				{alarm ? (
					<LightGlow
						position={[0, 0, 0.2]}
						size={1.6}
						color="#ffb59c"
						strength={0.8}
					/>
				) : null}
			</group>
			<Sheet
				outline={ellipseOutline(2.6, 1.2)}
				color="#eab4a8"
				position={[0, 0.02, 0]}
				rotation={[-Math.PI / 2, 0, 0]}
				thickness={0.03}
			/>
		</group>
	);
};

// ---------------------------------------------------------------- Chest

const Chest: React.FC<{
	readonly breath: number;
	readonly nerveGlow: number;
}> = ({breath, nerveGlow}) => {
	const frame = useCurrentFrame();
	const lung = 1 + breath * 0.16;
	return (
		<group>
			<Sheet
				outline={rect(14, 9)}
				color="#e3a196"
				position={[0, -0.5, -4.6]}
				thickness={0.1}
			/>
			{/* Ribs */}
			{[0, 1, 2, 3].map((i) => (
				<group key={i}>
					<Sheet
						outline={arcBand(
							1.9 - i * 0.05,
							0.16,
							Math.PI * 0.55,
							Math.PI * 1.15,
						)}
						color={PALETTE.cream}
						position={[0.15, 3.3 - i * 0.55, -3.4]}
						thickness={0.06}
					/>
					<Sheet
						outline={arcBand(
							1.9 - i * 0.05,
							0.16,
							-Math.PI * 0.15,
							Math.PI * 0.45,
						)}
						color={PALETTE.cream}
						position={[-0.15, 3.3 - i * 0.55, -3.4]}
						thickness={0.06}
					/>
				</group>
			))}
			{/* Spine */}
			<Sheet
				outline={roundRect(0.3, 4.4, 0.14)}
				color="#f3dcc8"
				position={[0, 0.6, -3.5]}
				thickness={0.06}
			/>
			{/* Windpipe */}
			<Sheet
				outline={roundRect(0.34, 1.6, 0.16)}
				color="#f2c2b6"
				position={[0, 3.1, -2.95]}
				thickness={0.08}
			/>
			{/* Air: little paper dots flowing down the windpipe while inhaling */}
			{[0, 1, 2].map((i) => {
				const t = ((frame + i * 13) % 40) / 40;
				return (
					<group key={i} visible={breath > 0.15}>
						<Sheet
							outline={circleOutline(0.06, 12)}
							color={PALETTE.paper}
							position={[0, 4.4 - t * 1.2, -2.85]}
							thickness={0.03}
						/>
					</group>
				);
			})}
			{/* Lungs: two layered paper lobes that inflate */}
			{[-1, 1].map((side) => (
				<group
					key={side}
					position={[side * 0.72, 2.15, -3.0]}
					scale={[lung, lung, 1]}
				>
					<Sheet
						outline={blobOutline(0.78, 0.1, side + 3)}
						color="#e48b85"
						position={[0, 0, 0]}
						thickness={0.1}
					/>
					<Sheet
						outline={blobOutline(0.6, 0.1, side + 7)}
						color="#efaaa2"
						position={[side * -0.04, 0.05, 0.07]}
						thickness={0.06}
					/>
					<Sheet
						outline={blobOutline(0.22, 0.2, side + 9)}
						color="#f7c9c0"
						position={[side * -0.15, 0.25, 0.12]}
						thickness={0.04}
					/>
				</group>
			))}
			{/* Diaphragm: a coral dome that flattens down when we breathe in */}
			<group
				position={[0, 1.05 - breath * 0.32, -2.8]}
				scale={[1, 1 - breath * 0.35, 1]}
			>
				<Sheet
					outline={arcBand(1.75, 0.24, Math.PI * 0.12, Math.PI * 0.88)}
					color={PALETTE.coral}
					position={[0, -1.3, 0]}
					thickness={0.12}
				/>
			</group>
			{/* Nerve: a paper thread from the brain down to the diaphragm */}
			<Sheet
				outline={roundRect(0.07, 3.6, 0.03)}
				color={nerveGlow > 0 ? PALETTE.butter : '#e9c98f'}
				position={[-1.75, 0.6, -2.7]}
				thickness={0.03}
			/>
			{nerveGlow > 0 ? (
				<LightGlow
					position={[-1.75, 2.4, -2.6]}
					size={1.2 + nerveGlow}
					strength={0.35 * nerveGlow}
				/>
			) : null}
			<Sheet
				outline={ellipseOutline(2.6, 1.2)}
				color="#eab4a8"
				position={[0, 0.02, 0]}
				rotation={[-Math.PI / 2, 0, 0]}
				thickness={0.03}
			/>
		</group>
	);
};

/** Chapter 4: the signal arrives (~frame 125), then one deep breath in. */
export const DadaSinyal: React.FC<SetProps> = () => {
	const frame = useCurrentFrame();
	const breath = interpolate(frame, [135, 235, 300, 330], [0, 1, 1, 0.6], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.sin),
	});
	const nerveGlow = interpolate(frame, [20, 40, 120, 150], [0, 1, 1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return <Chest breath={breath} nerveGlow={nerveGlow} />;
};

/** Chapter 5: calm rhythm, one breath every 120 frames (15 per minute). */
export const DadaRitme: React.FC<SetProps> = () => {
	const frame = useCurrentFrame();
	// Starts from where chapter 4 left off, inhale peaks every 120 frames
	const breath = 0.5 + Math.sin(((frame + 0) / 120) * TAU + 0.2) * 0.5;
	return <Chest breath={breath} nerveGlow={0} />;
};
