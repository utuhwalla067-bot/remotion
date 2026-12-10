/**
 * ENVIRONMENT SETS — ready-made locations assembled from the kit.
 * Stories pick a set by id. Characters act in the lane x ∈ [-1.6, 1.6],
 * z ∈ [-1, 1.5]; sets keep that lane free and frame it like a portrait
 * corridor (trees at x ≈ ±3 peek in from the edges).
 *
 * To add a location: create a component here and register it in ENVIRONMENTS.
 */
import React from 'react';
import {PALETTE, type SkyPreset} from '../style/tokens';
import {Confetti, FloatingOrbs, LightGlow} from './atmosphere';
import {
	Bunting,
	Bush,
	Cloud,
	Fence,
	Flower,
	GrassTuft,
	Hills,
	House,
	PaperBridge,
	PineTree,
	Pond,
	RoundTree,
	SteppingStones,
	Stump,
} from './kit';

export type SetProps = {readonly sky: SkyPreset};

const Backdrop: React.FC<SetProps & {readonly green?: boolean}> = ({
	green = false,
}) => (
	<>
		<Hills
			near={green ? '#c7d3b8' : PALETTE.sand}
			far={green ? '#b7c8b0' : '#e6c49c'}
		/>
		<Cloud position={[-2, 6.2, -10]} scale={1.1} />
		<Cloud position={[3.5, 7.4, -14]} scale={1.4} />
		<FloatingOrbs />
	</>
);

/** Village home: cottage with glowing door, bunting, fence, garden. */
export const DesaRumah: React.FC<SetProps> = ({sky}) => (
	<group>
		<Backdrop sky={sky} />
		<House position={[0, 0, -3.6]} scale={0.9} />
		<LightGlow position={[0, 1.3, -2.4]} size={3.6} strength={0.5} />
		<Bunting
			from={[-3.2, 3.2, -2.2]}
			to={[3.2, 3.4, -2.2]}
			sag={0.18}
			flags={9}
		/>
		<RoundTree position={[-2.9, 0, -2.6]} scale={1.05} fruit />
		<PineTree position={[2.9, 0, -2.8]} scale={1.2} />
		<Fence fromX={-4.4} toX={-1.4} z={-1.6} />
		<Fence fromX={1.4} toX={4.4} z={-1.6} />
		<Bush position={[-2.2, 0, 0.4]} scale={0.8} />
		<Flower position={[2.1, 0, 0.5]} color={PALETTE.butter} />
		<Flower position={[2.5, 0, 0.1]} color={PALETTE.blush} scale={0.9} />
		<GrassTuft position={[-1.6, 0, 1.3]} />
		<SteppingStones
			points={[
				[-1.1, 0, 1.7],
				[-0.2, 0, 1.55],
				[0.7, 0, 1.65],
				[1.6, 0, 1.5],
			]}
		/>
		<Confetti />
	</group>
);

/** Pond in a clearing, home of Pak Kodok. */
export const Kolam: React.FC<SetProps> = ({sky}) => (
	<group>
		<Backdrop sky={sky} green />
		<Pond position={[1.0, 0, -2.4]} radius={2.6} />
		<PineTree position={[-2.6, 0, -3.2]} scale={1.2} />
		<RoundTree position={[3.2, 0, -2.0]} scale={1.1} />
		<Bush position={[-2.0, 0, 0.9]} scale={0.7} />
		<Bush position={[2.6, 0, 0.8]} scale={0.6} />
		<Flower position={[-1.4, 0, 1.5]} color={PALETTE.blush} scale={0.8} />
	</group>
);

/** Stream with the zig-zag paper bridge. */
export const Jembatan: React.FC<SetProps> = ({sky}) => (
	<group>
		<Backdrop sky={sky} green />
		<PaperBridge position={[0.5, 0, -1.8]} length={6} />
		<RoundTree position={[2.0, 0, -4.2]} scale={1.05} />
		<PineTree position={[3.2, 0, -3.2]} scale={1.3} />
		<Bush position={[-2.2, 0, 0.8]} scale={0.9} />
		<GrassTuft position={[2.4, 0, 0.6]} />
		<Flower position={[2.7, 0, 0.4]} color={PALETTE.blush} scale={0.8} />
	</group>
);

/** Forest path: trees, bushes and a stump to sit on. */
export const Hutan: React.FC<SetProps> = ({sky}) => (
	<group>
		<Backdrop sky={sky} green />
		<RoundTree position={[-2.8, 0, -2.2]} scale={1.15} fruit />
		<RoundTree position={[2.2, 0, -4.6]} scale={1.05} />
		<PineTree position={[3.0, 0, -2.6]} scale={1.3} />
		<Stump position={[1.0, 0, -0.9]} scale={1.1} />
		<Bush position={[-2.1, 0, 1.0]} scale={0.9} />
		<Bush position={[2.6, 0, 1.1]} scale={0.7} />
		<SteppingStones
			points={[
				[-1.0, 0, 1.7],
				[0.0, 0, 1.85],
				[1.0, 0, 1.7],
				[2.0, 0, 1.5],
			]}
		/>
	</group>
);

/** Empty clearing for model sheets and title cards. */
export const Kosong: React.FC<SetProps> = ({sky}) => (
	<group>
		<Backdrop sky={sky} green />
	</group>
);

export const ENVIRONMENTS = {
	kosong: Kosong,
	desaRumah: DesaRumah,
	kolam: Kolam,
	jembatan: Jembatan,
	hutan: Hutan,
} as const;

export type EnvironmentId = keyof typeof ENVIRONMENTS;

/**
 * A story may use a registered set by id, or bring its own set component
 * built from the kit (e.g. stories/<story>/sets.tsx).
 */
export type EnvironmentRef = EnvironmentId | React.FC<SetProps>;
