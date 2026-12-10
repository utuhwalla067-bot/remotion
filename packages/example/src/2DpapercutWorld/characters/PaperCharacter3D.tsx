import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {useCameraPose, type Vec3} from '../engine/camera';
import {
	PAPER_PAD,
	radialTexture,
	type PaperTexture,
} from '../engine/paperTexture';
import type {PropDesign} from '../props/types';
import {computePose} from './pose';
import type {Action, CharacterDesign, PartDesign, Pose} from './types';

const deg = (d: number) => (d * Math.PI) / 180;

export type Holding = {
	readonly prop: PropDesign;
	/** Where the prop's centre sits, in the character's design px */
	readonly at: readonly [number, number];
	/** Layer order relative to the character's parts */
	readonly z: number;
	/** Part the prop is attached to (moves with it) */
	readonly attachTo: string;
	readonly rotate: number;
};

/** All paper parts of a character, including a held prop as an extra part. */
export const characterParts = (
	design: CharacterDesign,
	holding: Holding | null,
): PartDesign[] => {
	if (!holding) {
		return [...design.parts];
	}
	const [px, py, pw, ph] = holding.prop.box;
	const dx = holding.at[0] - (px + pw / 2);
	const dy = holding.at[1] - (py + ph / 2);
	return [
		...design.parts,
		{
			id: `held-${holding.prop.id}`,
			role: 'static',
			parent: holding.attachTo,
			box: [px + dx, py + dy, pw, ph],
			pivot: holding.at,
			z: holding.z,
			svg: `<g transform="translate(${dx} ${dy}) rotate(${holding.rotate} ${px + pw / 2} ${py + ph / 2})">${holding.prop.svg}</g>`,
		},
	];
};

const PaperPart: React.FC<{
	readonly part: PartDesign;
	readonly all: readonly PartDesign[];
	readonly parentPivot: readonly [number, number];
	readonly zUnit: number;
	readonly pose: Pose;
	readonly textures: Record<string, PaperTexture>;
	readonly tint: string;
}> = ({part, all, parentPivot, zUnit, pose, textures, tint}) => {
	const p = pose.parts[part.id] ?? {
		x: 0,
		y: 0,
		rot: 0,
		sx: 1,
		sy: 1,
		visible: true,
	};
	const tex = textures[part.id];
	const [bx, by, bw, bh] = part.box;
	const cx = bx + bw / 2 - part.pivot[0];
	const cy = by + bh / 2 - part.pivot[1];
	const w = bw + PAPER_PAD * 2;
	const h = bh + PAPER_PAD * 2;
	const children = all.filter((c) => c.parent === part.id);

	return (
		<group
			position={[
				part.pivot[0] - parentPivot[0] + p.x,
				part.pivot[1] - parentPivot[1] + p.y,
				part.z * zUnit,
			]}
			rotation={[0, 0, deg(p.rot)]}
			scale={[p.sx, p.sy, 1]}
			visible={p.visible}
		>
			{/* Cut-paper drop shadow, sits just behind the part */}
			<mesh position={[cx + 5, cy + 8, -0.45 * zUnit]} renderOrder={1}>
				<planeGeometry args={[w, h]} />
				<meshBasicMaterial
					map={tex.shadow}
					transparent
					opacity={0.28}
					depthWrite={false}
					side={THREE.DoubleSide}
					toneMapped={false}
				/>
			</mesh>
			<mesh position={[cx, cy, 0]}>
				<planeGeometry args={[w, h]} />
				<meshBasicMaterial
					map={tex.color}
					color={tint}
					alphaTest={0.5}
					side={THREE.DoubleSide}
					toneMapped={false}
				/>
			</mesh>
			{children.map((c) => (
				<PaperPart
					key={c.id}
					part={c}
					all={all}
					parentPivot={part.pivot}
					zUnit={zUnit}
					pose={pose}
					textures={textures}
					tint={tint}
				/>
			))}
		</group>
	);
};

/**
 * Places a flat 2D papercut character in the 3D world.
 * Feet stand on the ground plane, the cut-out turns to face the camera,
 * and a soft contact shadow anchors it to the floor.
 */
export const PaperCharacter3D: React.FC<{
	readonly design: CharacterDesign;
	readonly position: Vec3;
	readonly facing: 1 | -1;
	readonly action: Action;
	readonly actionFrame: number;
	readonly talking: boolean;
	readonly scale: number;
	/** The character's paper parts (see characterParts) */
	readonly parts: readonly PartDesign[];
	/** Pre-loaded textures keyed by part id; load them outside the canvas */
	readonly textures: Record<string, PaperTexture> | null;
	readonly tint: string;
}> = ({
	design,
	position,
	facing,
	action,
	actionFrame,
	talking,
	scale,
	parts,
	textures,
	tint,
}) => {
	const frame = useCurrentFrame();
	const cam = useCameraPose();

	if (!textures) {
		return null;
	}

	const pose = computePose({design, action, actionFrame, frame, talking});
	const s = (design.worldHeight / design.designHeight) * scale;
	const zUnit = 0.012 / s;
	const yaw = Math.atan2(
		cam.position[0] - position[0],
		cam.position[2] - position[2],
	);
	const hover = position[1];
	const width = design.designHeight * s * 0.75;
	const shadowStrength = design.flying ? 0.14 : 0.42;

	return (
		<group position={[position[0], 0, position[2]]}>
			<mesh
				rotation={[-Math.PI / 2, 0, 0]}
				position={[0, 0.012, 0]}
				renderOrder={1}
			>
				<planeGeometry args={[width, width * 0.32]} />
				<meshBasicMaterial
					map={radialTexture(
						`rgba(59,58,82,${shadowStrength})`,
						'rgba(59,58,82,0)',
					)}
					transparent
					depthWrite={false}
					toneMapped={false}
				/>
			</mesh>
			<group rotation={[0, yaw, 0]}>
				<group
					position={[0, hover, 0]}
					scale={[facing * s * pose.root.sx, -s * pose.root.sy, s]}
				>
					<group rotation={[0, 0, deg(pose.root.rot)]}>
						<group
							position={[-design.origin[0], -design.origin[1] - pose.root.y, 0]}
						>
							{design.glow ? (
								<sprite
									position={[
										design.origin[0],
										design.origin[1] - design.designHeight * 0.45,
										-2 * zUnit,
									]}
									scale={[
										design.designHeight * 2.4,
										design.designHeight * 2.4,
										1,
									]}
								>
									<spriteMaterial
										map={radialTexture(design.glow, 'rgba(255,243,168,0)')}
										blending={THREE.AdditiveBlending}
										depthWrite={false}
										opacity={0.55 + Math.sin(frame / 9) * 0.12}
										toneMapped={false}
									/>
								</sprite>
							) : null}
							{parts
								.filter((pt) => pt.parent === null)
								.map((pt) => (
									<PaperPart
										key={pt.id}
										part={pt}
										all={parts}
										parentPivot={[0, 0]}
										zUnit={zUnit}
										pose={pose}
										textures={textures}
										tint={tint}
									/>
								))}
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};
