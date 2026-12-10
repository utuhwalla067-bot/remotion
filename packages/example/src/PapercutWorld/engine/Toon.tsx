import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {INK, LINE} from '../style/tokens';

type Vec3 = readonly [number, number, number];

/**
 * A solid stylised 3D mesh with the signature ink outline (inverted hull).
 * Pass the geometry as the only child, e.g. <Toon color=...><sphereGeometry args={[1, 24, 16]} /></Toon>
 * The outline keeps a constant world thickness even on stretched shapes.
 */
export const Toon: React.FC<{
	readonly color: string;
	readonly children: React.ReactElement;
	readonly position?: Vec3;
	readonly rotation?: Vec3;
	readonly scale?: number | Vec3;
	readonly outline?: number | false;
	readonly emissive?: string;
	readonly emissiveIntensity?: number;
	readonly flat?: boolean;
	readonly castShadow?: boolean;
	readonly receiveShadow?: boolean;
	readonly opacity?: number;
}> = ({
	color,
	children,
	position,
	rotation,
	scale = 1,
	outline = LINE.world,
	emissive,
	emissiveIntensity = 0,
	flat = false,
	castShadow = true,
	receiveShadow = true,
	opacity = 1,
}) => {
	const outlineRef = useRef<THREE.Mesh>(null);
	const sx0 = typeof scale === 'number' ? scale : scale[0];
	const sy0 = typeof scale === 'number' ? scale : scale[1];
	const sz0 = typeof scale === 'number' ? scale : scale[2];
	const s: Vec3 = [sx0, sy0, sz0];

	useLayoutEffect(() => {
		const m = outlineRef.current;
		if (!m || outline === false) {
			return;
		}
		m.geometry.computeBoundingBox();
		const box = m.geometry.boundingBox as THREE.Box3;
		const size = box.getSize(new THREE.Vector3());
		const center = box.getCenter(new THREE.Vector3());
		const axis = (len: number, k: number) =>
			len > 1e-4 ? (len + (2 * outline) / k) / len : 1;
		const sx = axis(size.x, sx0);
		const sy = axis(size.y, sy0);
		const sz = axis(size.z, sz0);
		m.scale.set(sx, sy, sz);
		m.position.set(
			center.x * (1 - sx),
			center.y * (1 - sy),
			center.z * (1 - sz),
		);
	}, [outline, sx0, sy0, sz0]);

	return (
		<group position={position} rotation={rotation} scale={s}>
			<mesh castShadow={castShadow} receiveShadow={receiveShadow}>
				{children}
				<meshStandardMaterial
					color={color}
					roughness={0.95}
					metalness={0}
					flatShading={flat}
					emissive={emissive ?? '#000000'}
					emissiveIntensity={emissiveIntensity}
					transparent={opacity < 1}
					opacity={opacity}
				/>
			</mesh>
			{outline === false ? null : (
				<mesh ref={outlineRef}>
					{children}
					<meshBasicMaterial color={INK} side={THREE.BackSide} />
				</mesh>
			)}
		</group>
	);
};
