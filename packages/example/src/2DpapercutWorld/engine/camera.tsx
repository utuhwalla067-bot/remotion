import {useThree} from '@react-three/fiber';
import React, {createContext, useContext, useLayoutEffect} from 'react';
import {Easing, interpolate} from 'remotion';
import type * as THREE from 'three';
import {CAMERA, type ShotSize} from '../style/tokens';

export type Vec3 = readonly [number, number, number];

export type CameraKey = {
	/** Frame (relative to the chapter start) at which this pose is reached */
	readonly frame: number;
	readonly position: Vec3;
	readonly target: Vec3;
	readonly fov?: number;
};

export type CameraPose = {position: Vec3; target: Vec3; fov: number};

/**
 * Standard framing from the style guide. Use it for every camera key:
 * shot(0, 'medium', -0.4) → medium shot centred on x = -0.4 at frame 0.
 */
export const shot = (
	frame: number,
	size: ShotSize,
	x = 0,
	options: {readonly targetX?: number; readonly side?: number} = {},
): CameraKey => {
	const s = CAMERA.shots[size];
	return {
		frame,
		position: [x + (options.side ?? 0), s.height, s.distance],
		target: [options.targetX ?? x, s.lookHeight, 0],
	};
};

/**
 * Camera pose for a frame. Moves between keys with ease-in-out; a tiny
 * "breathing" drift keeps still shots alive (camera language, STYLE_GUIDE §6).
 */
export const cameraAt = (
	keys: readonly CameraKey[],
	frame: number,
	drift: boolean,
): CameraPose => {
	const list = keys.length > 0 ? keys : [{frame: 0, ...CAMERA.default}];
	let pose: CameraPose = {
		position: list[0].position,
		target: list[0].target,
		fov: list[0].fov ?? CAMERA.fov,
	};
	for (let i = 0; i < list.length - 1; i++) {
		const a = list[i];
		const b = list[i + 1];
		if (frame >= a.frame && frame <= b.frame) {
			const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
				easing: Easing.inOut(Easing.cubic),
			});
			const mix = (p: Vec3, q: Vec3): Vec3 => [
				p[0] + (q[0] - p[0]) * t,
				p[1] + (q[1] - p[1]) * t,
				p[2] + (q[2] - p[2]) * t,
			];
			pose = {
				position: mix(a.position, b.position),
				target: mix(a.target, b.target),
				fov:
					(a.fov ?? CAMERA.fov) +
					((b.fov ?? CAMERA.fov) - (a.fov ?? CAMERA.fov)) * t,
			};
		}
	}
	const last = list[list.length - 1];
	if (frame > last.frame) {
		pose = {
			position: last.position,
			target: last.target,
			fov: last.fov ?? CAMERA.fov,
		};
	}
	// Handheld "breathing" drift. Off for shots that must match exactly
	// (e.g. the first and last shot of a looping video).
	const amount = drift ? 0.03 : 0;
	return {
		...pose,
		position: [
			pose.position[0] + Math.sin(frame / 47) * amount,
			pose.position[1] + Math.sin(frame / 61 + 1) * amount * 0.6,
			pose.position[2],
		],
	};
};

export const CameraPoseContext = createContext<CameraPose>({
	position: CAMERA.default.position,
	target: CAMERA.default.target,
	fov: CAMERA.fov,
});

export const useCameraPose = () => useContext(CameraPoseContext);

/** Applies the current pose to the three.js camera. */
export const CameraRig: React.FC = () => {
	const pose = useCameraPose();
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	useLayoutEffect(() => {
		camera.position.set(...pose.position);
		camera.fov = pose.fov;
		camera.near = 0.1;
		camera.far = 200;
		camera.lookAt(...pose.target);
		camera.updateProjectionMatrix();
	}, [camera, pose]);
	return null;
};
