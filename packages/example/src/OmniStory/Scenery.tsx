import React from 'react';
import {themeTint, worlds} from './Worlds';
import type {ThemeName, WorldName} from './Worlds';

export type Camera = {s: number; fx: number; fy: number};

export const layerTransform = (cam: Camera, depth: number) => {
	const sd = 1 + (cam.s - 1) * depth;
	const px = 540 + (cam.fx - 540) * depth;
	const py = 960 + (cam.fy - 960) * depth;
	return `translate(540 960) scale(${sd}) translate(${-px} ${-py})`;
};

type Props = {
	world: WorldName;
	theme: ThemeName;
	camera: Camera;
	/** Waktu dunia (frame). Boleh negatif. */
	t: number;
	total: number;
};

const svgStyle: React.CSSProperties = {position: 'absolute', inset: 0};

export const Scenery: React.FC<Props> = ({world, theme, camera, t, total}) => {
	const ctx = {t, total, progress: t / total, theme};
	const layers = worlds[world].layers(ctx);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={svgStyle}>
			{layers.map((layer, i) => (
				<g
					key={i}
					transform={layerTransform(camera, layer.depth)}
					style={layer.blur ? {filter: `blur(${layer.blur}px)`} : undefined}
				>
					{layer.node}
				</g>
			))}
		</svg>
	);
};

/** Rumput / daun depan yang blur. Digambar setelah karakter supaya terasa ada kedalaman. */
export const Foreground: React.FC<Props> = ({world, theme, camera, t, total}) => {
	const ctx = {t, total, progress: t / total, theme};
	return (
		<svg
			width={1080}
			height={1920}
			viewBox="0 0 1080 1920"
			style={{...svgStyle, pointerEvents: 'none'}}
		>
			<g
				transform={layerTransform(camera, 1.45)}
				style={{filter: 'blur(8px)'}}
			>
				{worlds[world].foreground(ctx)}
			</g>
			<rect width={1080} height={1920} fill={themeTint[theme]} />
		</svg>
	);
};
