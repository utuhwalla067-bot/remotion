/**
 * 3D ENVIRONMENT KIT — solid, stylised geometric meshes with ink outlines.
 * Every piece takes a position (and usually a scale) so scenes are built by
 * arranging kit pieces, never by drawing new shapes inside a story.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Vec3} from '../engine/camera';
import {Toon} from '../engine/Toon';
import {PALETTE} from '../style/tokens';

type Placed = {
	readonly position: Vec3;
	readonly scale?: number;
	readonly rotationY?: number;
};

const accents = [
	PALETTE.coral,
	PALETTE.butter,
	PALETTE.sage,
	PALETTE.denim,
	PALETTE.blush,
];

// ------------------------------------------------------------------ Ground
export const Ground: React.FC<{readonly color: string}> = ({color}) => (
	<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
		<planeGeometry args={[160, 160]} />
		<meshStandardMaterial color={color} roughness={1} />
	</mesh>
);

/** Low rolling hills far behind the set; no outlines (atmospheric depth). */
export const Hills: React.FC<{readonly near: string; readonly far: string}> = ({
	near,
	far,
}) => (
	<group>
		<mesh position={[-8, -2.2, -26]} scale={[26, 4.2, 6]}>
			<sphereGeometry args={[1, 32, 16]} />
			<meshStandardMaterial color={far} roughness={1} />
		</mesh>
		<mesh position={[16, -2.6, -30]} scale={[24, 5, 6]}>
			<sphereGeometry args={[1, 32, 16]} />
			<meshStandardMaterial color={far} roughness={1} />
		</mesh>
		<mesh position={[4, -2.4, -18]} scale={[22, 3.1, 4]}>
			<sphereGeometry args={[1, 32, 16]} />
			<meshStandardMaterial color={near} roughness={1} />
		</mesh>
	</group>
);

// ------------------------------------------------------------------ Trees
export const RoundTree: React.FC<Placed & {readonly fruit?: boolean}> = ({
	position,
	scale = 1,
	rotationY = 0,
	fruit = false,
}) => (
	<group position={position} scale={scale} rotation={[0, rotationY, 0]}>
		<Toon color={PALETTE.wood} position={[0, 1.1, 0]}>
			<cylinderGeometry args={[0.16, 0.22, 2.2, 10]} />
		</Toon>
		<Toon color={PALETTE.leaf} position={[0, 2.8, 0]}>
			<sphereGeometry args={[1.25, 28, 20]} />
		</Toon>
		<Toon color={PALETTE.leafLight} position={[-0.75, 3.3, 0.45]}>
			<sphereGeometry args={[0.8, 24, 16]} />
		</Toon>
		<Toon color={PALETTE.leaf} position={[0.8, 2.35, 0.35]}>
			<sphereGeometry args={[0.75, 24, 16]} />
		</Toon>
		{fruit
			? [
					[-0.5, 2.6, 1.15],
					[0.35, 3.1, 1.12],
					[-0.95, 2.2, 0.9],
				].map((p, i) => (
					<Toon
						key={i}
						color={PALETTE.coral}
						position={p as [number, number, number]}
						outline={0.02}
					>
						<sphereGeometry args={[0.16, 16, 12]} />
					</Toon>
				))
			: null}
	</group>
);

export const PineTree: React.FC<Placed> = ({
	position,
	scale = 1,
	rotationY = 0,
}) => (
	<group position={position} scale={scale} rotation={[0, rotationY, 0]}>
		<Toon color={PALETTE.wood} position={[0, 0.8, 0]}>
			<cylinderGeometry args={[0.14, 0.18, 1.6, 8]} />
		</Toon>
		{[
			[1.35, 1.6, 1.6],
			[1.1, 1.4, 2.6],
			[0.8, 1.2, 3.5],
		].map(([r, h, y], i) => (
			<Toon
				key={i}
				color={i === 1 ? PALETTE.leafDark : PALETTE.pine}
				position={[0, y, 0]}
				flat
			>
				<coneGeometry args={[r, h, 7]} />
			</Toon>
		))}
	</group>
);

export const Bush: React.FC<Placed> = ({position, scale = 1}) => (
	<group position={position} scale={scale}>
		<Toon color={PALETTE.leaf} position={[0, 0.45, 0]} scale={[1, 0.85, 0.9]}>
			<sphereGeometry args={[0.6, 24, 16]} />
		</Toon>
		<Toon
			color={PALETTE.leafLight}
			position={[0.6, 0.35, 0.15]}
			scale={[1, 0.85, 0.9]}
		>
			<sphereGeometry args={[0.45, 24, 16]} />
		</Toon>
		<Toon
			color={PALETTE.leaf}
			position={[-0.55, 0.3, 0.1]}
			scale={[1, 0.85, 0.9]}
		>
			<sphereGeometry args={[0.4, 24, 16]} />
		</Toon>
	</group>
);

export const Flower: React.FC<Placed & {readonly color?: string}> = ({
	position,
	scale = 1,
	color = PALETTE.blush,
}) => (
	<group position={position} scale={scale}>
		<Toon color={PALETTE.sage} position={[0, 0.35, 0]} outline={0.015}>
			<cylinderGeometry args={[0.025, 0.03, 0.7, 6]} />
		</Toon>
		<group position={[0, 0.75, 0]} rotation={[-0.25, 0, 0]}>
			{new Array(5).fill(true).map((_, i) => {
				const a = (i / 5) * Math.PI * 2;
				return (
					<Toon
						key={i}
						color={color}
						position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0]}
						scale={[1, 1, 0.35]}
						outline={0.02}
					>
						<sphereGeometry args={[0.13, 16, 12]} />
					</Toon>
				);
			})}
			<Toon
				color={PALETTE.butter}
				position={[0, 0, 0.04]}
				scale={[1, 1, 0.5]}
				outline={0.02}
			>
				<sphereGeometry args={[0.09, 16, 12]} />
			</Toon>
		</group>
		<Toon
			color={PALETTE.sage}
			position={[0.12, 0.3, 0]}
			rotation={[0, 0, -0.6]}
			scale={[1, 1, 0.3]}
			outline={0.015}
		>
			<sphereGeometry args={[0.12, 12, 8]} />
		</Toon>
	</group>
);

export const GrassTuft: React.FC<Placed> = ({position, scale = 1}) => (
	<group position={position} scale={scale}>
		{[-0.35, 0, 0.3].map((tilt, i) => (
			<Toon
				key={i}
				color={PALETTE.sage}
				position={[i * 0.08 - 0.08, 0.28, 0]}
				rotation={[0, 0, tilt]}
				outline={0.015}
			>
				<boxGeometry args={[0.05, 0.6, 0.05]} />
			</Toon>
		))}
	</group>
);

export const Stump: React.FC<Placed> = ({position, scale = 1}) => (
	<group position={position} scale={scale}>
		<Toon color={PALETTE.wood} position={[0, 0.3, 0]}>
			<cylinderGeometry args={[0.5, 0.6, 0.6, 14]} />
		</Toon>
		<Toon color={PALETTE.woodLight} position={[0, 0.61, 0]} outline={false}>
			<cylinderGeometry args={[0.44, 0.44, 0.02, 14]} />
		</Toon>
	</group>
);

export const SteppingStones: React.FC<{readonly points: readonly Vec3[]}> = ({
	points,
}) => (
	<group>
		{points.map((p, i) => (
			<Toon
				key={i}
				color={PALETTE.stone}
				position={[p[0], 0.04, p[2]]}
				scale={[1, 1, 0.55]}
			>
				<cylinderGeometry args={[0.42, 0.46, 0.08, 20]} />
			</Toon>
		))}
	</group>
);

// ------------------------------------------------------------------ Sky
export const Cloud: React.FC<Placed> = ({position, scale = 1}) => (
	<group position={position} scale={scale}>
		{[
			[0, 0, 0, 1],
			[-0.9, -0.1, 0, 0.75],
			[0.9, -0.12, 0, 0.7],
		].map(([x, y, z, r], i) => (
			<mesh key={i} position={[x, y, z]} scale={[r * 1.3, r * 0.55, r * 0.6]}>
				<sphereGeometry args={[1, 24, 16]} />
				<meshStandardMaterial
					color="#fbf3dc"
					emissive="#fbf3dc"
					emissiveIntensity={0.5}
					roughness={1}
				/>
			</mesh>
		))}
	</group>
);

// ------------------------------------------------------------------ Buildings
/** Small cottage with a tall orange roof; its door glows from inside. */
export const House: React.FC<Placed & {readonly glow?: number}> = ({
	position,
	scale = 1,
	rotationY = 0,
	glow = 1,
}) => {
	const roof = useMemo(() => {
		const shape = new THREE.Shape();
		shape.moveTo(-1.55, 0);
		shape.lineTo(1.55, 0);
		shape.lineTo(0, 3);
		shape.closePath();
		return shape;
	}, []);
	return (
		<group position={position} scale={scale} rotation={[0, rotationY, 0]}>
			<Toon
				color={PALETTE.windowLight}
				position={[0, 0.95, 0]}
				emissive={PALETTE.glow}
				emissiveIntensity={0.55 * glow}
			>
				<boxGeometry args={[2.7, 1.9, 1.9]} />
			</Toon>
			<Toon
				color="#f59a52"
				position={[0, 1.9, -0.95]}
				emissive="#f7b267"
				emissiveIntensity={0.25 * glow}
				flat
			>
				<extrudeGeometry args={[roof, {depth: 1.9, bevelEnabled: false}]} />
			</Toon>
			<Toon color={PALETTE.coral} position={[0, 1.95, 0.05]}>
				<boxGeometry args={[3.2, 0.16, 2.2]} />
			</Toon>
			{/* Round window frames on the sides */}
			{[-1.0, 1.0].map((x) => (
				<Toon
					key={x}
					color={PALETTE.windowLight}
					position={[x, 1.1, 0.96]}
					rotation={[Math.PI / 2, 0, 0]}
					outline={0.02}
					emissive={PALETTE.glow}
					emissiveIntensity={0.6 * glow}
				>
					<torusGeometry args={[0.3, 0.025, 8, 24]} />
				</Toon>
			))}
		</group>
	);
};

// ------------------------------------------------------------------ Fences, bunting
export const Fence: React.FC<{
	readonly fromX: number;
	readonly toX: number;
	readonly z: number;
}> = ({fromX, toX, z}) => {
	const posts = Math.max(2, Math.round((toX - fromX) / 1.6) + 1);
	return (
		<group>
			{new Array(posts).fill(true).map((_, i) => {
				const x = fromX + ((toX - fromX) * i) / (posts - 1);
				return (
					<Toon key={x} color="#ead6b4" position={[x, 0.42, z]} outline={0.025}>
						<cylinderGeometry args={[0.09, 0.09, 0.84, 10]} />
					</Toon>
				);
			})}
			{[0.55, 0.3].map((y) => (
				<Toon
					key={y}
					color="#ead6b4"
					position={[(fromX + toX) / 2, y, z]}
					outline={0.02}
				>
					<boxGeometry args={[toX - fromX, 0.07, 0.05]} />
				</Toon>
			))}
		</group>
	);
};

/** A string of triangle flags that sways gently. */
export const Bunting: React.FC<{
	readonly from: Vec3;
	readonly to: Vec3;
	readonly sag?: number;
	readonly flags?: number;
}> = ({from, to, sag = 0.25, flags = 9}) => {
	const frame = useCurrentFrame();
	const point = (t: number): Vec3 => [
		from[0] + (to[0] - from[0]) * t,
		from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * sag,
		from[2] + (to[2] - from[2]) * t,
	];
	const curve = useMemo(
		() =>
			new THREE.CatmullRomCurve3(
				new Array(12)
					.fill(true)
					.map((_, i) => new THREE.Vector3(...point(i / 11))),
			),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[from, to, sag],
	);
	const tri = useMemo(() => {
		const s = new THREE.Shape();
		s.moveTo(-0.22, 0);
		s.lineTo(0.22, 0);
		s.lineTo(0, -0.42);
		s.closePath();
		return s;
	}, []);
	return (
		<group>
			<mesh>
				<tubeGeometry args={[curve, 40, 0.022, 6, false]} />
				<meshBasicMaterial color="#3b3a52" />
			</mesh>
			{new Array(flags).fill(true).map((_, i) => {
				const t = (i + 0.5) / flags;
				const p = point(t);
				const sway = Math.sin(frame / 14 + i * 1.3) * 0.18;
				return (
					<group key={i} position={p} rotation={[sway, 0, 0]}>
						<Toon color={accents[i % accents.length]} outline={0.02}>
							<extrudeGeometry
								args={[tri, {depth: 0.02, bevelEnabled: false}]}
							/>
						</Toon>
					</group>
				);
			})}
		</group>
	);
};

// ------------------------------------------------------------------ Water
export const Pond: React.FC<Placed & {readonly radius?: number}> = ({
	position,
	radius = 3,
	scale = 1,
}) => {
	const frame = useCurrentFrame();
	return (
		<group position={position} scale={scale}>
			<Toon
				color={PALETTE.leafDark}
				position={[0, 0.06, 0]}
				scale={[1, 1, 0.55]}
			>
				<cylinderGeometry args={[radius + 0.25, radius + 0.3, 0.12, 40]} />
			</Toon>
			<mesh position={[0, 0.13, 0]} scale={[1, 1, 0.55]} receiveShadow>
				<cylinderGeometry args={[radius, radius, 0.02, 40]} />
				<meshStandardMaterial
					color={PALETTE.water}
					roughness={0.35}
					emissive={PALETTE.water}
					emissiveIntensity={0.15 + Math.sin(frame / 30) * 0.03}
				/>
			</mesh>
			{[
				[-radius * 0.45, radius * 0.15, 0.55],
				[radius * 0.5, -radius * 0.1, 0.45],
			].map(([x, z, r], i) => (
				<Toon
					key={i}
					color={PALETTE.leaf}
					position={[x, 0.16, z]}
					scale={[1, 1, 0.6]}
					outline={0.02}
				>
					<cylinderGeometry args={[r, r, 0.03, 20]} />
				</Toon>
			))}
		</group>
	);
};

/** Stream crossed by a zig-zag bridge of paper-thin planks. */
export const PaperBridge: React.FC<Placed & {readonly length?: number}> = ({
	position,
	length = 7,
	rotationY = 0,
}) => {
	const planks = Math.round(length / 0.75);
	return (
		<group position={position} rotation={[0, rotationY, 0]}>
			<mesh
				position={[0, 0.02, 0]}
				rotation={[-Math.PI / 2, 0, 0]}
				receiveShadow
			>
				<planeGeometry args={[length + 6, 1.8]} />
				<meshStandardMaterial color={PALETTE.waterDeep} roughness={0.4} />
			</mesh>
			{new Array(planks).fill(true).map((_, i) => {
				const x = -length / 2 + (i + 0.5) * (length / planks);
				const y =
					0.32 + (i % 2) * 0.12 + Math.sin((i / planks) * Math.PI) * 0.15;
				return (
					<group key={i}>
						<Toon
							color={PALETTE.woodLight}
							position={[x, y, 0]}
							rotation={[0, 0, (i % 2 ? -1 : 1) * 0.12]}
						>
							<boxGeometry args={[0.7, 0.08, 1.2]} />
						</Toon>
						<Toon
							color="#4a4860"
							position={[x, y - 0.18, -0.62]}
							outline={false}
						>
							<boxGeometry args={[0.7, 0.3, 0.04]} />
						</Toon>
					</group>
				);
			})}
		</group>
	);
};
