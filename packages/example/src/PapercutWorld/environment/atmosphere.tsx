/**
 * Atmosphere layers that live inside the 3D world: bokeh orbs, paper
 * confetti and warm light glows. All motion is derived from the frame.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Vec3} from '../engine/camera';
import {radialTexture} from '../engine/paperTexture';
import {seededRandom} from '../engine/random';
import {PALETTE} from '../style/tokens';

/** Translucent floating discs with a bright core (signature of the style). */
export const FloatingOrbs: React.FC<{
	readonly count?: number;
	readonly seed?: number;
}> = ({count = 14, seed = 1}) => {
	const frame = useCurrentFrame();
	const orbs = useMemo(() => {
		const r = seededRandom(seed);
		return new Array(count).fill(true).map(() => ({
			x: (r() - 0.5) * 7,
			y: 1.5 + r() * 4,
			z: -4 + r() * 6,
			size: 0.16 + r() * 0.2,
			speed: 0.4 + r(),
			phase: r() * 100,
		}));
	}, [count, seed]);
	const map = radialTexture(
		'rgba(190,170,130,0.38)',
		'rgba(255,255,255,0.95)',
		'orb',
	);
	return (
		<group>
			{orbs.map((o, i) => (
				<sprite
					key={i}
					position={[
						o.x + Math.sin((frame + o.phase) / (60 / o.speed)) * 0.3,
						o.y + Math.sin((frame + o.phase) / (45 / o.speed)) * 0.2,
						o.z,
					]}
					scale={[o.size, o.size, 1]}
				>
					<spriteMaterial
						map={map}
						transparent
						depthWrite={false}
						toneMapped={false}
					/>
				</sprite>
			))}
		</group>
	);
};

/** Small paper triangles drifting down. */
export const Confetti: React.FC<{
	readonly count?: number;
	readonly seed?: number;
}> = ({count = 10, seed = 7}) => {
	const frame = useCurrentFrame();
	const colors = [PALETTE.coral, PALETTE.butter, PALETTE.sage];
	const pieces = useMemo(() => {
		const r = seededRandom(seed);
		return new Array(count).fill(true).map(() => ({
			x: (r() - 0.5) * 6,
			z: -3 + r() * 5,
			start: r() * 6,
			speed: 0.006 + r() * 0.006,
			spin: r() * 0.08,
			color: colors[Math.floor(r() * colors.length)],
		}));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [count, seed]);
	const tri = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute(
			'position',
			new THREE.Float32BufferAttribute([-0.08, 0, 0, 0.08, 0, 0, 0, 0.2, 0], 3),
		);
		return g;
	}, []);
	return (
		<group>
			{pieces.map((p, i) => {
				const y = 6.5 - ((p.start + frame * p.speed * 4) % 6.5);
				return (
					<mesh
						key={i}
						geometry={tri}
						position={[p.x + Math.sin(frame / 20 + i) * 0.3, y, p.z]}
						rotation={[frame * p.spin, frame * p.spin * 0.7, i]}
					>
						<meshBasicMaterial
							color={p.color}
							side={THREE.DoubleSide}
							toneMapped={false}
						/>
					</mesh>
				);
			})}
		</group>
	);
};

/** Soft additive light (door glow, lamp, firefly halo). */
export const LightGlow: React.FC<{
	readonly position: Vec3;
	readonly size: number;
	readonly color?: string;
	readonly strength?: number;
}> = ({position, size, color = PALETTE.glow, strength = 0.7}) => {
	const frame = useCurrentFrame();
	return (
		<sprite position={position} scale={[size, size, 1]}>
			<spriteMaterial
				map={radialTexture(color, 'rgba(255,241,184,0)')}
				blending={THREE.AdditiveBlending}
				transparent
				depthWrite={false}
				opacity={strength * (0.92 + Math.sin(frame / 25) * 0.08)}
				toneMapped={false}
			/>
		</sprite>
	);
};
