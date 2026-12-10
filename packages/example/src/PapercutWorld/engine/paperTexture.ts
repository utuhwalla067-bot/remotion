import {useEffect, useState} from 'react';
import {useDelayRender} from 'remotion';
import * as THREE from 'three';
import {INK} from '../style/tokens';
import {seededRandom} from './random';

/** Texture pixels per design pixel. */
export const PAPER_RES = 1.6;
/** Padding (design px) around each part so the soft shadow is not clipped. */
export const PAPER_PAD = 14;

export type PaperTexture = {
	color: THREE.Texture;
	shadow: THREE.Texture;
};

const cache = new Map<string, Promise<PaperTexture>>();

const hash = (s: string) => {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
};

/**
 * Rasterises one papercut part (an SVG fragment drawn inside `box`) into
 * - a colour texture with subtle paper grain and fibres, and
 * - a blurred ink silhouette used as the cut-paper drop shadow.
 * Results are cached per SVG so every frame reuses the same pixels.
 */
const buildPaperTexture = (
	svgContent: string,
	box: readonly [number, number, number, number],
): Promise<PaperTexture> => {
	const key = `${box.join(',')}|${svgContent}`;
	const cached = cache.get(key);
	if (cached) {
		return cached;
	}

	const promise = new Promise<PaperTexture>((resolve, reject) => {
		const [bx, by, bw, bh] = box;
		const w = bw + PAPER_PAD * 2;
		const h = bh + PAPER_PAD * 2;
		const pxW = Math.ceil(w * PAPER_RES);
		const pxH = Math.ceil(h * PAPER_RES);
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pxW}" height="${pxH}" viewBox="${bx - PAPER_PAD} ${by - PAPER_PAD} ${w} ${h}">${svgContent}</svg>`;
		const img = new Image();
		img.onload = () => {
			const colorCanvas = document.createElement('canvas');
			colorCanvas.width = pxW;
			colorCanvas.height = pxH;
			const ctx = colorCanvas.getContext('2d', {willReadFrequently: true});
			if (!ctx) {
				reject(new Error('No 2D context'));
				return;
			}
			ctx.drawImage(img, 0, 0);

			// Paper grain + a few fibres, only where the paper exists
			const data = ctx.getImageData(0, 0, pxW, pxH);
			const rand = seededRandom(hash(key));
			for (let i = 0; i < data.data.length; i += 4) {
				if (data.data[i + 3] === 0) {
					continue;
				}
				const n = 1 - rand() * 0.07;
				data.data[i] *= n;
				data.data[i + 1] *= n;
				data.data[i + 2] *= n;
			}
			ctx.putImageData(data, 0, 0);
			ctx.globalCompositeOperation = 'source-atop';
			ctx.strokeStyle = 'rgba(255,255,255,0.10)';
			ctx.lineWidth = 1;
			for (let f = 0; f < (pxW * pxH) / 9000; f++) {
				const x = rand() * pxW;
				const y = rand() * pxH;
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.quadraticCurveTo(
					x + (rand() - 0.5) * 30,
					y + (rand() - 0.5) * 30,
					x + (rand() - 0.5) * 50,
					y + (rand() - 0.5) * 50,
				);
				ctx.stroke();
			}

			const shadowCanvas = document.createElement('canvas');
			shadowCanvas.width = pxW;
			shadowCanvas.height = pxH;
			const sctx = shadowCanvas.getContext('2d');
			if (!sctx) {
				reject(new Error('No 2D context'));
				return;
			}
			sctx.filter = `blur(${Math.round(5 * PAPER_RES)}px)`;
			sctx.drawImage(img, 0, 0);
			sctx.filter = 'none';
			sctx.globalCompositeOperation = 'source-in';
			sctx.fillStyle = INK;
			sctx.fillRect(0, 0, pxW, pxH);

			const color = new THREE.CanvasTexture(colorCanvas);
			color.colorSpace = THREE.SRGBColorSpace;
			color.anisotropy = 4;
			// Paper parts live in a y-down design space (see PaperCharacter3D)
			color.flipY = false;
			const shadow = new THREE.CanvasTexture(shadowCanvas);
			shadow.colorSpace = THREE.SRGBColorSpace;
			shadow.flipY = false;
			resolve({color, shadow});
		};
		img.onerror = () => reject(new Error('Could not rasterise paper part'));
		img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	});
	cache.set(key, promise);
	return promise;
};

/**
 * Loads a list of paper parts, holding the render until all are ready.
 * Call it OUTSIDE <ThreeCanvas> (PaperStage does this): holds created inside
 * the 3D canvas are not awaited reliably while rendering.
 */
export const usePaperTextures = (
	parts: readonly {
		id: string;
		svg: string;
		box: readonly [number, number, number, number];
	}[],
): Record<string, PaperTexture> | null => {
	const [textures, setTextures] = useState<Record<string, PaperTexture> | null>(
		null,
	);
	const {delayRender, continueRender, cancelRender} = useDelayRender();
	const [handle] = useState(() => delayRender('Rasterising papercut parts'));

	useEffect(() => {
		let cancelled = false;
		Promise.all(parts.map((p) => buildPaperTexture(p.svg, p.box)))
			.then((list) => {
				if (cancelled) {
					return;
				}
				const map: Record<string, PaperTexture> = {};
				parts.forEach((p, i) => {
					map[p.id] = list[i];
				});
				setTextures(map);
				continueRender(handle);
			})
			.catch((err) => cancelRender(err));
		return () => {
			cancelled = true;
		};
	}, [parts, handle, continueRender, cancelRender]);

	return textures;
};

/** Soft round texture used for contact shadows, glows and bokeh. */
const radialCache = new Map<string, THREE.Texture>();
export const radialTexture = (
	inner: string,
	outer: string,
	kind: 'soft' | 'orb' = 'soft',
) => {
	const key = `${inner}|${outer}|${kind}`;
	const existing = radialCache.get(key);
	if (existing) {
		return existing;
	}
	const size = 256;
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
	if (kind === 'soft') {
		const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
		g.addColorStop(0, inner);
		g.addColorStop(1, outer);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
	} else {
		// Bokeh orb: translucent disc + bright core, as in the references
		ctx.fillStyle = inner;
		ctx.beginPath();
		ctx.arc(128, 128, 118, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = 'rgba(255,255,255,0.25)';
		ctx.lineWidth = 6;
		ctx.stroke();
		ctx.fillStyle = outer;
		ctx.beginPath();
		ctx.arc(128, 128, 30, 0, Math.PI * 2);
		ctx.fill();
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	radialCache.set(key, tex);
	return tex;
};
