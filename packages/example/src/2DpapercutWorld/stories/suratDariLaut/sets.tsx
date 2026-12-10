import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Toon} from '../../engine/Toon';
import {FloatingOrbs, LightGlow} from '../../environment/atmosphere';
import {Cloud, Hills} from '../../environment/kit';
import {
	blobOutline,
	circleOutline,
	PaperCutout,
	type Outline,
} from '../../environment/paperCutout';
import type {SetProps} from '../../environment/sets';
import {PALETTE} from '../../style/tokens';

/**
 * STORY-OWN ENVIRONMENT (not in the global registry): a small harbour.
 * Built only from the shared kit + PaperCutout, so it is a new location
 * with the same layered-paper identity.
 */
const wave = (w: number, h: number): Outline => {
	const pts: (readonly [number, number])[] = [
		[-w / 2, -h],
		[w / 2, -h],
	];
	for (let i = 0; i <= 12; i++) {
		const x = w / 2 - (i / 12) * w;
		pts.push([x, Math.abs(Math.sin((i / 12) * Math.PI * 4)) * h * 0.6]);
	}
	return pts;
};

const houseFront = (w: number, h: number, roof: number): Outline => [
	[-w / 2, 0],
	[w / 2, 0],
	[w / 2, h],
	[0, h + roof],
	[-w / 2, h],
];

const SeaLayer: React.FC<{
	readonly z: number;
	readonly color: string;
	readonly phase: number;
}> = ({z, color, phase}) => {
	const frame = useCurrentFrame();
	const sway = Math.sin(frame / 28 + phase) * 0.25;
	return (
		<PaperCutout
			outline={wave(22, 1.1)}
			color={color}
			position={[sway, 1.0, z]}
			rotation={null}
			scale={null}
			thickness={0.08}
		/>
	);
};

export const Pelabuhan: React.FC<SetProps> = () => (
	<group>
		<Hills near={PALETTE.sand} far="#e6c49c" />
		<Cloud position={[-2.5, 6.4, -12]} scale={1.2} />
		{/* Paper sun, two stacked discs */}
		<PaperCutout
			outline={circleOutline(1.1, 40)}
			color={PALETTE.butter}
			position={[1.4, 5.6, -14]}
			rotation={null}
			scale={null}
			thickness={0.1}
		/>
		<PaperCutout
			outline={circleOutline(0.75, 40)}
			color={PALETTE.glow}
			position={[1.4, 5.6, -13.85]}
			rotation={null}
			scale={null}
			thickness={0.08}
		/>
		<LightGlow position={[1.4, 5.6, -13.7]} size={4} strength={0.5} />
		{/* Sea: three wave sheets, back to front, each a shade lighter */}
		<SeaLayer z={-9.4} color={PALETTE.waterDeep} phase={0} />
		<SeaLayer z={-8.6} color={PALETTE.denim} phase={1.4} />
		<SeaLayer z={-7.8} color={PALETTE.water} phase={2.8} />
		{/* Harbour houses as flat paper fronts with lit windows */}
		{(
			[
				[-2.3, -5.4, 1.1, 1.1, PALETTE.coral],
				[-1.1, -5.9, 0.9, 1.5, PALETTE.cream],
				[2.4, -5.6, 1.2, 1.0, PALETTE.denim],
			] as const
		).map(([x, z, w, h, color]) => (
			<group key={x}>
				<PaperCutout
					outline={houseFront(w, h, 0.45)}
					color={color}
					position={[x, 0, z]}
					rotation={null}
					scale={null}
					thickness={0.1}
				/>
				<PaperCutout
					outline={blobOutline(0.16, 0.05, x)}
					color={PALETTE.windowLight}
					position={[x, h * 0.6, z + 0.08]}
					rotation={null}
					scale={null}
					thickness={0.04}
				/>
			</group>
		))}
		{/* Post box: the story's key prop */}
		<group position={[1.05, 0, -0.3]}>
			<Toon color={PALETTE.wood} position={[0, 0.35, 0]}>
				<cylinderGeometry args={[0.05, 0.06, 0.7, 8]} />
			</Toon>
			<Toon color={PALETTE.coral} position={[0, 0.85, 0]}>
				<boxGeometry args={[0.5, 0.42, 0.36]} />
			</Toon>
			<Toon color={PALETTE.paper} position={[0, 0.9, 0.19]} outline={0.012}>
				<boxGeometry args={[0.26, 0.04, 0.02]} />
			</Toon>
		</group>
		{/* Pier planks */}
		{new Array(5).fill(true).map((_, i) => (
			<Toon
				key={i}
				color={i % 2 ? PALETTE.woodLight : PALETTE.wood}
				position={[-1.6 + i * 0.8, 0.03, -3.2]}
				outline={0.015}
			>
				<boxGeometry args={[0.74, 0.06, 1.2]} />
			</Toon>
		))}
		<FloatingOrbs count={10} seed={7} />
	</group>
);
