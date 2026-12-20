import {useLoader, useThree} from '@react-three/fiber';
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Camera} from './Scenery';
import type {ThemeName, WorldName} from './Worlds';

/**
 * Dunia 3D semi-realistis, meniru fondasi video referensi (kebun pepaya):
 * kamera rendah di permukaan tanah, langit biru dengan awan kumulus,
 * cakrawala datar dengan pohon kelapa, tanah pasir berkerikil, hamparan rumput
 * padat dan rumput depan yang blur (depth of field).
 *
 * Fondasi ini SAMA untuk semua dunia 3D; tema cerita hanya mengganti
 * "set dressing" di atasnya (rumah/pepaya, mobil/barikade, pinus/jamur).
 * Model benda dibuat dengan Sculta (public/omni3d/*.glb).
 *
 * Satuan: 100 px layar = 1 meter pada bidang panggung (z = 0) tempat tokoh 2D
 * berdiri. Kamera 3D memakai rumus yang sama dengan transform 2D (zoom s di
 * sekitar titik fokus fx,fy), jadi tokoh selalu sejajar dengan dunia,
 * sementara benda di belakang/depan panggung bergeser dengan paralaks asli.
 *
 * Tiga lapis dirender terpisah supaya depth of field bisa dibuat dengan blur
 * CSS: far (blur ringan), mid (tajam, tempat tokoh), near (blur kuat, depan).
 */

export const WORLDS_3D: WorldName[] = ['sawah', 'kota', 'hutan', 'pantai', 'rumah', 'angkasa'];

const FOV = 35;
const PPU = 100;
const D0 = 960 / PPU / Math.tan((FOV / 2) * (Math.PI / 180));
const GROUND_Y = -(1340 - 960) / PPU;
const FAR_Z = -34;

const MODELS = [
	'bld',
	'b_wide',
	'tower',
	'lamp',
	'car',
	'trcone',
	'barr',
	'dump',
	'pine',
	'rock',
	'mush',
	'gmush',
	'logb',
	'bush',
	'palm',
	'house',
	'papaya',
	'boat',
	'umb',
	'crate',
	'fence',
	'rocket',
	'crystal',
	'antenna',
] as const;
type ModelName = (typeof MODELS)[number];
type LayerName = 'far' | 'mid' | 'near';

const rand = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

type Palette = {
	zenith: string;
	horizon: string;
	fog: string;
	hemiSky: string;
	hemiGround: string;
	hemi: number;
	sun: number;
	sunC: string;
	cloud: string;
	tip: string;
	base: string;
};

const palettes: Record<ThemeName, Palette> = {
	day: {
		zenith: '#4f93d8',
		horizon: '#dcecf6',
		fog: '#d3e5f1',
		hemiSky: '#d6e8ff',
		hemiGround: '#8a7650',
		hemi: 1.7,
		sun: 2.8,
		sunC: '#fff1d0',
		cloud: '#ffffff',
		tip: '#c4dc62',
		base: '#35641a',
	},
	sunset: {
		zenith: '#5f6fb0',
		horizon: '#ffb27a',
		fog: '#f2b48e',
		hemiSky: '#ffd2b0',
		hemiGround: '#6f5038',
		hemi: 1.3,
		sun: 2.4,
		sunC: '#ff9a55',
		cloud: '#ffd6bd',
		tip: '#d2b653',
		base: '#3a4f1a',
	},
	night: {
		zenith: '#050918',
		horizon: '#1c2a52',
		fog: '#101a3a',
		hemiSky: '#5568a8',
		hemiGround: '#1c2030',
		hemi: 1.0,
		sun: 1.5,
		sunC: '#9db4ff',
		cloud: '#3a4672',
		tip: '#4d7a4a',
		base: '#10241a',
	},
};

type Place = {m: ModelName; x: number; z: number; s?: number; ry?: number};

const layerOf = (z: number): LayerName => (z < FAR_Z ? 'far' : z > 2.5 ? 'near' : 'mid');

const common = (): Place[] => {
	const out: Place[] = [];
	// Deretan kelapa di cakrawala (seperti video referensi)
	for (let i = 0; i < 22; i++) {
		out.push({m: 'palm', x: -70 + i * 6.5 + (rand(i) - 0.5) * 5, z: -40 - rand(i + 3) * 70, s: 0.8 + rand(i + 9) * 0.7, ry: rand(i) * 6});
	}
	for (let i = 0; i < 6; i++) {
		out.push({m: 'palm', x: -26 + i * 10 + rand(i + 50) * 4, z: -22 - rand(i + 60) * 6, s: 0.8 + rand(i + 70) * 0.4});
	}
	return out;
};

const placeSawah = (): Place[] => {
	const out = common();
	out.push({m: 'house', x: -15, z: -12, s: 1.4, ry: 0.5});
	out.push({m: 'house', x: 30, z: -46, s: 1.4, ry: -0.4});
	[
		[-7, -4, 1.3],
		[7.5, -5.5, 1.5],
		[14, -3, 1.2],
		[-20, -4, 1.4],
		[1, -14, 1.5],
		[-11, -18, 1.4],
		[18, -17, 1.6],
		[26, -9, 1.5],
	].forEach(([x, z, s], i) => out.push({m: 'papaya', x, z, s, ry: i}));
	out.push({m: 'logb', x: -3, z: -3.5, s: 1.0, ry: 0.1});
	out.push({m: 'rock', x: 5, z: -1.5, s: 0.35});
	out.push({m: 'papaya', x: 9, z: 5, s: 1.5});
	return out;
};

const placeKota = (): Place[] => {
	const out = common();
	// Kota di kejauhan, tertutup kabut, di belakang kelapa
	for (let i = 0; i < 12; i++) {
		out.push({m: i % 3 === 0 ? 'tower' : i % 2 ? 'bld' : 'b_wide', x: -60 + i * 11 + rand(i) * 4, z: -140 - rand(i + 4) * 30, s: 1.8 + rand(i + 9) * 1.2});
	}
	out.push({m: 'house', x: -17, z: -13, s: 1.4, ry: 0.5});
	[-12, 3.5, 15, -24].forEach((x, i) => out.push({m: 'car', x, z: -9 - (i % 2) * 3, s: 1.15, ry: i % 2 ? 2.9 : 0.15}));
	for (let i = 0; i < 6; i++) out.push({m: 'lamp', x: -20 + i * 8, z: -5.5, s: 1});
	out.push({m: 'barr', x: 5.5, z: -5, s: 1.3, ry: 0.25});
	out.push({m: 'barr', x: -6.5, z: -4.6, s: 1.3, ry: -0.2});
	out.push({m: 'barr', x: 11, z: -6.5, s: 1.3, ry: 0.4});
	out.push({m: 'dump', x: 9.5, z: -8, s: 1.2});
	out.push({m: 'dump', x: -14, z: -7, s: 1.2});
	[-3, 0.5, 7, -11, 13].forEach((x, i) => out.push({m: 'trcone', x, z: -3.5 - (i % 2) * 1.2, s: 1.2}));
	out.push({m: 'papaya', x: -22, z: -6, s: 1.4});
	out.push({m: 'papaya', x: 24, z: -10, s: 1.5});
	out.push({m: 'trcone', x: -8, z: 6.5, s: 1.5});
	out.push({m: 'barr', x: 9, z: 8, s: 1.6, ry: 0.5});
	return out;
};

const placeHutan = (): Place[] => {
	const out: Place[] = [];
	for (let i = 0; i < 30; i++) {
		out.push({m: 'pine', x: -50 + rand(i + 11) * 100, z: -10 - rand(i + 2) * 70, s: 1.3 + rand(i + 5) * 1.4, ry: rand(i) * 6});
	}
	for (let i = 0; i < 10; i++) {
		out.push({m: 'pine', x: -24 + i * 5.2 + rand(i) * 2, z: -9 - (i % 2) * 3, s: 1.3 + rand(i + 6) * 0.7});
	}
	for (let i = 0; i < 10; i++) out.push({m: 'palm', x: -40 + i * 9, z: -60 - rand(i) * 30, s: 1.6});
	for (let i = 0; i < 10; i++) out.push({m: 'rock', x: -14 + rand(i + 21) * 28, z: -2 - rand(i + 4) * 14, s: 0.35 + rand(i) * 0.6, ry: rand(i + 8) * 6});
	for (let i = 0; i < 9; i++) out.push({m: 'bush', x: -15 + rand(i + 31) * 30, z: -4 - rand(i + 14) * 10, s: 0.7 + rand(i + 3) * 0.6});
	for (let i = 0; i < 12; i++) out.push({m: i % 3 === 0 ? 'gmush' : 'mush', x: -9 + rand(i + 41) * 18, z: -1.5 - rand(i + 24) * 6, s: 0.5 + rand(i + 13) * 0.8});
	out.push({m: 'logb', x: 1.5, z: -3, s: 1.4, ry: 0.15});
	out.push({m: 'logb', x: -8, z: -4.5, s: 1.2, ry: -0.3});
	out.push({m: 'bush', x: -7.5, z: 6, s: 1.8});
	out.push({m: 'gmush', x: 7, z: 5.5, s: 2});
	return out;
};

const spacePalette: Palette = {
	zenith: '#01020a',
	horizon: '#0a0e2a',
	fog: '#06081c',
	hemiSky: '#8fa0ff',
	hemiGround: '#2a2630',
	hemi: 1.1,
	sun: 3.2,
	sunC: '#fff6e0',
	cloud: '#000000',
	tip: '#ffffff',
	base: '#ffffff',
};

const placePantai = (): Place[] => {
	const out: Place[] = [];
	for (let i = 0; i < 12; i++) out.push({m: 'palm', x: -30 + i * 6 + rand(i) * 3, z: -6 - rand(i + 3) * 18, s: 1.0 + rand(i + 9) * 0.6, ry: rand(i) * 6});
	out.push({m: 'boat', x: 11, z: -9, s: 1.2, ry: 0.35});
	out.push({m: 'boat', x: -20, z: -14, s: 1.0, ry: -0.2});
	out.push({m: 'umb', x: -9, z: -4, s: 1.3, ry: 0.3});
	out.push({m: 'umb', x: 6, z: -6, s: 1.2});
	[-3, 3.5, 12.5].forEach((x, i) => out.push({m: 'crate', x, z: -4.5 - i, s: 0.9, ry: i}));
	for (let i = 0; i < 8; i++) out.push({m: 'rock', x: -22 + rand(i + 21) * 44, z: -3 - rand(i + 4) * 10, s: 0.3 + rand(i) * 0.5, ry: rand(i + 8) * 6});
	out.push({m: 'palm', x: -10, z: 6, s: 1.1});
	out.push({m: 'crate', x: 8, z: 7, s: 1.2});
	return out;
};

const placeRumah = (): Place[] => {
	const out = common();
	out.push({m: 'house', x: -10, z: -9, s: 2.0, ry: 0.35});
	out.push({m: 'house', x: 22, z: -20, s: 1.6, ry: -0.5});
	for (let i = 0; i < 9; i++) out.push({m: 'fence', x: -26 + i * 5.2, z: -4.6, s: 1.2});
	[[5, -7, 1.4], [14, -10, 1.5], [-22, -8, 1.3]].forEach(([x, z, s], i) => out.push({m: 'papaya', x, z, s, ry: i}));
	out.push({m: 'crate', x: 3, z: -5.5, s: 1.0});
	out.push({m: 'crate', x: 4.1, z: -5.6, s: 0.8, ry: 0.4});
	out.push({m: 'lamp', x: 9, z: -6, s: 1});
	out.push({m: 'bush', x: -4, z: -5.2, s: 1.0});
	out.push({m: 'bush', x: 13, z: -5.8, s: 1.1});
	out.push({m: 'bush', x: -7.5, z: 6.5, s: 1.8});
	return out;
};

const placeAngkasa = (): Place[] => {
	const out: Place[] = [];
	out.push({m: 'rocket', x: 14, z: -12, s: 2.2});
	out.push({m: 'rocket', x: -24, z: -30, s: 3.0, ry: 0.4});
	for (let i = 0; i < 5; i++) out.push({m: 'antenna', x: -22 + i * 11, z: -9 - (i % 2) * 5, s: 1.6, ry: i});
	for (let i = 0; i < 14; i++) out.push({m: 'crystal', x: -20 + rand(i + 5) * 40, z: -3 - rand(i + 9) * 25, s: 0.7 + rand(i) * 1.2, ry: rand(i + 2) * 6});
	for (let i = 0; i < 12; i++) out.push({m: 'rock', x: -26 + rand(i + 21) * 52, z: -2 - rand(i + 4) * 30, s: 0.4 + rand(i) * 1.0, ry: rand(i + 8) * 6});
	out.push({m: 'crate', x: 3, z: -4.5, s: 1.1});
	out.push({m: 'crystal', x: -8, z: 7, s: 1.8});
	out.push({m: 'crystal', x: 9, z: 8, s: 2.2});
	return out;
};

type Style = {dirt: [string, string, string]; field: Record<ThemeName, string>; mid: number; midNear: number; far: number; near: number; tip: string | null; base: string | null; sea: boolean; space: boolean};

const styles: Record<string, Style> = {
	default: {dirt: ['#b48a58', '#6e4e2c', '#e6c896'], field: {day: '#86b13c', sunset: '#7a8a3a', night: '#16301c'}, mid: 9000, midNear: 900, far: 5000, near: 2600, tip: null, base: null, sea: false, space: false},
	pantai: {dirt: ['#e3cf9c', '#b89c66', '#f6ebc8'], field: {day: '#e3cf9c', sunset: '#d9b98a', night: '#2a2a35'}, mid: 700, midNear: 150, far: 0, near: 500, tip: '#d9d083', base: '#7a8a3a', sea: true, space: false},
	angkasa: {dirt: ['#5d5f6b', '#2c2d36', '#9a9cab'], field: {day: '#4a4c58', sunset: '#4a4c58', night: '#4a4c58'}, mid: 0, midNear: 0, far: 0, near: 0, tip: null, base: null, sea: false, space: true},
};

const Prop: React.FC<{scene: THREE.Object3D; p: Place; shadows: boolean}> = ({scene, p, shadows}) => {
	const obj = useMemo(() => {
		const c = scene.clone(true);
		c.traverse((o) => {
			const mesh = o as THREE.Mesh;
			if (mesh.isMesh) {
				mesh.castShadow = shadows;
				mesh.receiveShadow = shadows;
			}
		});
		return c;
	}, [scene, shadows]);
	const s = p.s ?? 1;
	return <primitive object={obj} position={[p.x, GROUND_Y, p.z]} rotation={[0, p.ry ?? 0, 0]} scale={[s, s, s]} />;
};

const makeBladeGeometry = () => {
	// Bilah rumput 4 segmen, melengkung, tinggi 1.
	const segs = 4;
	const pos: number[] = [];
	const idx: number[] = [];
	const hw = 0.5;
	for (let i = 0; i <= segs; i++) {
		const v = i / segs;
		const w = hw * (1 - v * v * 0.92);
		const bend = v * v * 0.35;
		pos.push(-w, v, bend, w, v, bend);
	}
	for (let i = 0; i < segs; i++) {
		const a = i * 2;
		idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
};

const Grass: React.FC<{
	count: number;
	x: [number, number];
	z: [number, number];
	h: [number, number];
	w: number;
	seed: number;
	t: number;
	total: number;
	tip: string;
	base: string;
	phase: number;
}> = ({count, x, z, h, w, seed, t, total, tip, base, phase}) => {
	const mesh = useMemo(() => {
		const geo = makeBladeGeometry();
		const colors: number[] = [];
		const c0 = new THREE.Color(base);
		const c1 = new THREE.Color(tip);
		const p = geo.getAttribute('position');
		for (let i = 0; i < p.count; i++) {
			const c = c0.clone().lerp(c1, Math.min(1, p.getY(i) * 1.1));
			colors.push(c.r, c.g, c.b);
		}
		geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
		const uniforms = {uTime: {value: 0}};
		const mat = new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: 0.85});
		mat.onBeforeCompile = (shader) => {
			shader.uniforms.uTime = uniforms.uTime;
			shader.vertexShader = shader.vertexShader
				.replace('#include <common>', '#include <common>\nuniform float uTime;')
				.replace(
					'#include <begin_vertex>',
					`#include <begin_vertex>
					float sway = sin(uTime + instanceMatrix[3].x * 0.55 + instanceMatrix[3].z * 0.35) * 0.22;
					transformed.x += sway * position.y * position.y;`,
				);
		};
		const m = new THREE.InstancedMesh(geo, mat, count);
		const mtx = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const e = new THREE.Euler();
		for (let i = 0; i < count; i++) {
			const hh = h[0] + rand(i + seed) * (h[1] - h[0]);
			e.set((rand(i + seed + 1) - 0.5) * 0.35, rand(i + seed + 2) * Math.PI * 2, (rand(i + seed + 3) - 0.5) * 0.35);
			q.setFromEuler(e);
			mtx.compose(
				new THREE.Vector3(x[0] + rand(i + seed + 4) * (x[1] - x[0]), GROUND_Y, z[0] + rand(i + seed + 5) * (z[1] - z[0])),
				q,
				new THREE.Vector3(w * (0.7 + rand(i + seed + 6) * 0.8), hh, w),
			);
			m.setMatrixAt(i, mtx);
		}
		m.instanceMatrix.needsUpdate = true;
		m.frustumCulled = false;
		m.userData.uniforms = uniforms;
		return m;
	}, [count, x[0], x[1], z[0], z[1], h[0], h[1], w, seed, tip, base]);
	mesh.userData.uniforms.uTime.value = (t / total) * Math.PI * 2 * 20 + phase;
	return <primitive object={mesh} />;
};

const Pebbles: React.FC = () => {
	const mesh = useMemo(() => {
		const n = 260;
		const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color: '#8c7a62', roughness: 1}), n);
		const mtx = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const e = new THREE.Euler();
		for (let i = 0; i < n; i++) {
			const s = 0.04 + rand(i + 700) * 0.11;
			e.set(rand(i) * 6, rand(i + 1) * 6, rand(i + 2) * 6);
			q.setFromEuler(e);
			mtx.compose(new THREE.Vector3(-16 + rand(i + 703) * 32, GROUND_Y + s * 0.2, -4 + rand(i + 704) * 12), q, new THREE.Vector3(s * 1.3, s * 0.7, s));
			m.setMatrixAt(i, mtx);
		}
		m.frustumCulled = false;
		return m;
	}, []);
	return <primitive object={mesh} />;
};

const Sky: React.FC<{pal: Palette}> = ({pal}) => {
	const mat = useMemo(
		() =>
			new THREE.ShaderMaterial({
				side: THREE.BackSide,
				depthWrite: false,
				uniforms: {uH: {value: new THREE.Color(pal.horizon)}, uZ: {value: new THREE.Color(pal.zenith)}},
				vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
				fragmentShader: 'varying vec3 vD; uniform vec3 uH; uniform vec3 uZ; void main(){ float h = clamp(vD.y, 0.0, 1.0); gl_FragColor = vec4(mix(uH, uZ, pow(h, 0.5)), 1.0); }',
			}),
		[pal.horizon, pal.zenith],
	);
	return (
		<mesh material={mat} renderOrder={-10}>
			<sphereGeometry args={[320, 32, 16]} />
		</mesh>
	);
};

const Clouds: React.FC<{pal: Palette; t: number; total: number}> = ({pal, t, total}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = c.height = 128;
		const g = c.getContext('2d')!;
		const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
		grad.addColorStop(0, 'rgba(255,255,255,1)');
		grad.addColorStop(0.55, 'rgba(255,255,255,0.85)');
		grad.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = grad;
		g.fillRect(0, 0, 128, 128);
		return new THREE.CanvasTexture(c);
	}, []);
	const drift = Math.sin((t / total) * Math.PI * 2) * 6;
	const clusters = useMemo(() => {
		const out: {x: number; y: number; w: number; puffs: {dx: number; dy: number; s: number}[]}[] = [];
		for (let i = 0; i < 9; i++) {
			const w = 40 + rand(i + 3) * 50;
			out.push({
				x: -110 + rand(i) * 220,
				y: 18 + rand(i + 5) * 55,
				w,
				puffs: new Array(9).fill(0).map((_, k) => ({dx: (rand(i * 20 + k) - 0.5) * w, dy: rand(i * 20 + k + 40) * w * 0.28, s: w * (0.3 + rand(i * 20 + k + 80) * 0.3)})),
			});
		}
		return out;
	}, []);
	return (
		<group position={[drift, 0, -230]}>
			{clusters.map((c, i) => (
				<group key={i} position={[c.x, c.y, 0]}>
					{c.puffs.map((p, k) => (
						<sprite key={`s${k}`} position={[p.dx, p.dy - p.s * 0.18, -0.1]} scale={[p.s, p.s * 0.7, 1]}>
							<spriteMaterial map={tex} color="#9db3cf" transparent depthWrite={false} fog={false} opacity={0.9} />
						</sprite>
					))}
					{c.puffs.map((p, k) => (
						<sprite key={`t${k}`} position={[p.dx, p.dy + p.s * 0.05, 0]} scale={[p.s, p.s * 0.7, 1]}>
							<spriteMaterial map={tex} color={pal.cloud} transparent depthWrite={false} fog={false} opacity={0.95} />
						</sprite>
					))}
				</group>
			))}
		</group>
	);
};

const Stars: React.FC<{t: number; total: number}> = ({t, total}) => {
	const geo = useMemo(() => {
		const pos: number[] = [];
		for (let i = 0; i < 260; i++) pos.push((rand(i) - 0.5) * 260, 6 + rand(i + 99) * 90, -240);
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		return g;
	}, []);
	const tw = 0.75 + 0.25 * Math.sin((t / total) * Math.PI * 2 * 6);
	return (
		<points geometry={geo}>
			<pointsMaterial color="#ffffff" size={1.2} sizeAttenuation transparent opacity={tw} fog={false} />
		</points>
	);
};

const dirtTexture = (colors: [string, string, string]) => {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d')!;
	g.fillStyle = colors[0];
	g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 2600; i++) {
		const hex = (rand(i) < 0.5 ? colors[1] : colors[2]).replace('#', '');
		const a = rand(i) < 0.5 ? 0.15 + rand(i + 1) * 0.3 : 0.1 + rand(i + 2) * 0.25;
		g.fillStyle = `rgba(${parseInt(hex.slice(0, 2), 16)},${parseInt(hex.slice(2, 4), 16)},${parseInt(hex.slice(4, 6), 16)},${a})`;
		const s = 1 + rand(i + 3) * 3;
		g.fillRect(rand(i + 4) * 256, rand(i + 5) * 256, s, s);
	}
	const t = new THREE.CanvasTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.colorSpace = THREE.SRGBColorSpace;
	t.repeat.set(30, 16);
	t.anisotropy = 8;
	return t;
};

const Rig: React.FC<{x: number; y: number; z: number}> = ({x, y, z}) => {
	const {camera} = useThree();
	camera.position.set(x, y, z);
	camera.lookAt(x, y, 0);
	camera.updateMatrixWorld();
	return null;
};

const Content: React.FC<{
	layer: LayerName;
	world: WorldName;
	theme: ThemeName;
	camera: Camera;
	t: number;
	total: number;
}> = ({layer, world, theme, camera, t, total}) => {
	const urls = MODELS.map((m) => staticFile(`omni3d/${m}.glb`));
	const gltfs = useLoader(GLTFLoader, urls);
	const models = useMemo(() => {
		const r = {} as Record<ModelName, THREE.Object3D>;
		MODELS.forEach((m, i) => (r[m] = gltfs[i].scene));
		return r;
	}, [gltfs]);
	const st = styles[world] ?? styles.default;
	const dirt = useMemo(() => dirtTexture(st.dirt), [st]);

	const pal = st.space ? spacePalette : palettes[theme];
	const places = useMemo(() => {
		const f: Record<string, () => Place[]> = {kota: placeKota, hutan: placeHutan, pantai: placePantai, rumah: placeRumah, angkasa: placeAngkasa};
		return (f[world] ?? placeSawah)();
	}, [world]);
	const tip = st.tip ?? pal.tip;
	const base = st.base ?? pal.base;
	const mine = places.filter((p) => layerOf(p.z) === layer);

	const cx = (camera.fx - 540) / PPU;
	const cy = -(camera.fy - 960) / PPU;
	const cz = D0 / camera.s;
	const night = theme === 'night';
	const showStars = night || st.space;
	const fieldColor = st.field[theme];
	const water = (
		<meshStandardMaterial color={night ? '#0e2a4a' : '#2aa7cf'} roughness={0.25} metalness={0.1} emissive={night ? '#000000' : '#0b4a66'} emissiveIntensity={0.35} />
	);

	return (
		<>
			<Rig x={cx} y={cy} z={cz} />
			<fog attach="fog" args={[pal.fog, 40, 240]} />
			<hemisphereLight args={[pal.hemiSky, pal.hemiGround, pal.hemi]} />
			<directionalLight
				color={pal.sunC}
				intensity={pal.sun}
				position={[-14, 24, 16]}
				castShadow={layer === 'mid'}
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-32}
				shadow-camera-right={32}
				shadow-camera-top={30}
				shadow-camera-bottom={-30}
				shadow-camera-near={1}
				shadow-camera-far={90}
				shadow-bias={-0.0006}
			/>
			{night && layer === 'mid' ? (
				<>
					<pointLight color={world === 'hutan' ? '#6ff0e0' : '#ffcf86'} intensity={80} distance={26} position={[-6, GROUND_Y + 5, 2]} />
					<pointLight color={world === 'hutan' ? '#7cffd8' : '#ffcf86'} intensity={80} distance={26} position={[8, GROUND_Y + 5, 2]} />
				</>
			) : null}

			{layer === 'far' ? (
				<>
					<Sky pal={pal} />
					{st.space ? null : <Clouds pal={pal} t={t} total={total} />}
					{showStars ? <Stars t={t} total={total} /> : null}
					{st.space ? (
						<>
							<mesh position={[-60, 40, -230]}>
								<sphereGeometry args={[48, 40, 40]} />
								<meshStandardMaterial color="#d98a4a" emissive="#5a2a10" emissiveIntensity={0.6} roughness={1} fog={false} />
							</mesh>
							<mesh position={[-60, 40, -230]} rotation={[1.2, 0, 0.3]}>
								<torusGeometry args={[70, 2.5, 8, 80]} />
								<meshBasicMaterial color="#e8c89a" fog={false} />
							</mesh>
							<mesh position={[78, 70, -240]}>
								<sphereGeometry args={[11, 32, 32]} />
								<meshStandardMaterial color="#3a7fd0" emissive="#123a7a" emissiveIntensity={0.7} roughness={0.8} fog={false} />
							</mesh>
						</>
					) : null}
					{night && !st.space ? (
						<mesh position={[26, 38, -200]}>
							<sphereGeometry args={[7, 24, 24]} />
							<meshBasicMaterial color="#f3f0d8" fog={false} />
						</mesh>
					) : null}
					{/* Dataran jauh sampai cakrawala */}
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y - 0.02, -170]}>
						<planeGeometry args={[900, 270]} />
						{st.sea ? water : <meshStandardMaterial color={fieldColor} roughness={1} />}
					</mesh>
					{st.far > 0 ? <Grass count={st.far} x={[-90, 90]} z={[-120, FAR_Z + 6]} h={[0.8, 1.4]} w={0.18} seed={9000} t={t} total={total} tip={tip} base={base} phase={1} /> : null}
				</>
			) : null}

			{layer === 'mid' ? (
				<>
					{/* Tanah pasir di sekitar panggung */}
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y - 0.01, -6]} receiveShadow>
						<planeGeometry args={[90, 64]} />
						<meshStandardMaterial map={dirt} roughness={1} />
					</mesh>
					{/* Hamparan padi/rumput di belakang tanah */}
					{st.sea ? (
						<>
							<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y + 0.06, -26]}>
								<planeGeometry args={[400, 24]} />
								{water}
							</mesh>
							<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y + 0.08, -14.2]}>
								<planeGeometry args={[400, 0.9]} />
								<meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.8} />
							</mesh>
						</>
					) : (
						<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y - 0.005, -34]} receiveShadow>
							<planeGeometry args={[400, 34]} />
							<meshStandardMaterial color={fieldColor} roughness={1} />
						</mesh>
					)}
					<Pebbles />
					{st.mid > 0 ? <Grass count={st.mid} x={[-34, 34]} z={st.sea ? [-14, -5] : [-31, -5]} h={[0.9, 1.6]} w={0.1} seed={100} t={t} total={total} tip={tip} base={base} phase={0} /> : null}
					{st.midNear > 0 ? <Grass count={st.midNear} x={[-22, 22]} z={[-5, 2.4]} h={[0.25, 0.6]} w={0.07} seed={5000} t={t} total={total} tip={tip} base={base} phase={2} /> : null}
				</>
			) : null}

			{layer === 'near' && st.near > 0 ? (
				<Grass count={st.near} x={[-13, 13]} z={[6, 17]} h={[0.3, 1.0]} w={0.15} seed={20000} t={t} total={total} tip={tip} base={base} phase={3} />
			) : null}

			{mine.map((p, i) => (
				<Prop key={i} scene={models[p.m]} p={p} shadows={layer === 'mid'} />
			))}
		</>
	);
};

const blurFor: Record<LayerName, number> = {far: 2.5, mid: 0, near: 9};

const Layer: React.FC<{
	layer: LayerName;
	world: WorldName;
	theme: ThemeName;
	camera: Camera;
	t: number;
	total: number;
}> = ({layer, world, theme, camera, t, total}) => {
	return (
		<AbsoluteFill style={blurFor[layer] ? {filter: `blur(${blurFor[layer]}px)`} : undefined}>
			<ThreeCanvas
				width={1080}
				height={1920}
				shadows={layer === 'mid'}
				gl={{alpha: layer !== 'far', antialias: true}}
				camera={{fov: FOV, near: 0.1, far: 500, position: [0, 0, D0]}}
				style={{position: 'absolute', inset: 0}}
			>
				<Content layer={layer} world={world} theme={theme} camera={camera} t={t} total={total} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

type Props = {world: WorldName; theme: ThemeName; camera: Camera; t: number; total: number};

/** Lapisan belakang: langit, cakrawala, tanah dan benda di panggung. Digambar di bawah tokoh. */
export const World3D: React.FC<Props> = (p) => (
	<AbsoluteFill>
		<Layer layer="far" {...p} />
		<Layer layer="mid" {...p} />
	</AbsoluteFill>
);

/** Lapisan depan yang blur kuat (rumput depan). Digambar di atas tokoh. */
export const World3DNear: React.FC<Props> = (p) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<Layer layer="near" {...p} />
	</AbsoluteFill>
);
