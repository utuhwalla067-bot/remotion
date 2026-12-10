import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import type {Vec3} from '../engine/camera';
import {Toon} from '../engine/Toon';
import {PALETTE} from '../style/tokens';

/**
 * LAYERED PAPER PRIMITIVE. Any flat silhouette becomes a sheet of card
 * with real thickness, ink outline and a soft shadow on the layer behind.
 * Use it to build ANY new object a story needs (signs, flowers, leaves,
 * rocks, vehicles, buildings...) without leaving the papercut identity.
 *
 * outline: 2D points in local units (x right, y up), counter-clockwise.
 */
export type Outline = readonly (readonly [number, number])[];

export const PaperCutout: React.FC<{
	readonly outline: Outline;
	readonly color: string;
	readonly position: Vec3;
	readonly rotation: Vec3 | null;
	readonly scale: number | null;
	/** Card thickness, 0.04–0.08 for foreground, up to 0.15 for big flats */
	readonly thickness: number | null;
}> = ({outline, color, position, rotation, scale, thickness}) => {
	const depth = thickness ?? 0.05;
	// Outlines are often rebuilt inline on every render: key the geometry by
	// value so it is only rebuilt when the shape really changes.
	const key = JSON.stringify(outline);
	const geometry = useMemo(() => {
		const shape = new THREE.Shape(
			(JSON.parse(key) as [number, number][]).map(
				([x, y]) => new THREE.Vector2(x, y),
			),
		);
		const geo = new THREE.ExtrudeGeometry(shape, {
			depth,
			bevelEnabled: true,
			bevelThickness: depth * 0.15,
			bevelSize: depth * 0.15,
			bevelSegments: 1,
			curveSegments: 6,
		});
		geo.translate(0, 0, -depth / 2);
		return geo;
	}, [key, depth]);
	useEffect(() => () => geometry.dispose(), [geometry]);

	return (
		<group
			position={position}
			rotation={rotation ?? [0, 0, 0]}
			scale={scale ?? 1}
		>
			<Toon color={color} outline={0.018}>
				<primitive object={geometry} attach="geometry" />
			</Toon>
		</group>
	);
};

/** Helpers to make paper outlines from simple shapes. */
export const circleOutline = (r: number, segments = 28): Outline =>
	new Array(segments).fill(true).map((_, i) => {
		const a = (i / segments) * Math.PI * 2;
		return [Math.cos(a) * r, Math.sin(a) * r] as const;
	});

/** Wobbly hand-cut edge: radius varies slightly, deterministic. */
export const blobOutline = (
	r: number,
	wobble: number,
	seed: number,
	segments = 24,
): Outline =>
	new Array(segments).fill(true).map((_, i) => {
		const a = (i / segments) * Math.PI * 2;
		const k =
			1 + wobble * Math.sin(a * 3 + seed) * Math.cos(a * 2 + seed * 1.7);
		return [Math.cos(a) * r * k, Math.sin(a) * r * k] as const;
	});

/** n rounded petals around the centre (flat paper flower / star / sun). */
export const petalOutline = (
	n: number,
	inner: number,
	outer: number,
	segments = 64,
): Outline =>
	new Array(segments).fill(true).map((_, i) => {
		const a = (i / segments) * Math.PI * 2;
		const r = inner + (outer - inner) * Math.abs(Math.cos((a * n) / 2));
		return [Math.cos(a) * r, Math.sin(a) * r] as const;
	});

/**
 * Example of the layered technique ("02 / CAHAYA KECIL"): a flat paper
 * flower made of 3 stacked sheets, each slightly offset so the card edge
 * and the shadow between layers are visible.
 */
export const PaperFlowerFlat: React.FC<{
	readonly position: Vec3;
	readonly color: string | null;
	readonly scale: number | null;
}> = ({position, color, scale}) => (
	<group position={position} scale={scale ?? 1}>
		<PaperCutout
			outline={[
				[-0.02, 0],
				[0.02, 0],
				[0.02, 0.7],
				[-0.02, 0.7],
			]}
			color={PALETTE.sage}
			position={[0, 0, -0.04]}
			rotation={null}
			scale={null}
			thickness={0.03}
		/>
		<PaperCutout
			outline={petalOutline(5, 0.12, 0.3)}
			color={color ?? PALETTE.blush}
			position={[0, 0.78, 0]}
			rotation={[-0.2, 0, 0]}
			scale={null}
			thickness={0.05}
		/>
		<PaperCutout
			outline={circleOutline(0.09)}
			color={PALETTE.butter}
			position={[0.01, 0.79, 0.07]}
			rotation={[-0.2, 0, 0]}
			scale={null}
			thickness={0.04}
		/>
	</group>
);
