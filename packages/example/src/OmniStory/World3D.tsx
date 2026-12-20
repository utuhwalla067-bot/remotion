import {useLoader, useThree} from '@react-three/fiber';
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Camera} from './Scenery';
import {presets3d} from './Worlds3dPresets';
import type {WorldSpec3d} from './schema';
import type {ThemeName} from './Worlds';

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

/** Cari spesifikasi dunia 3D: khusus cerita dulu, lalu preset. `null` = pakai dunia 2D. */
export const resolveSpec3d = (key: string, custom: Record<string, WorldSpec3d>): WorldSpec3d | null => custom[key] ?? presets3d[key] ?? null;

const FOV = 35;
const PPU = 100;
const D0 = 960 / PPU / Math.tan((FOV / 2) * (Math.PI / 180));
const GROUND_Y = -(1340 - 960) / PPU;
const FAR_Z = -34;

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

type Place = {m: string; x: number; z: number; s: number; ry: number};

const layerOf = (z: number): LayerName => (z < FAR_Z ? 'far' : z > 2.5 ? 'near' : 'mid');

const overcastPalette: Palette = {
	zenith: '#6f7e8d',
	horizon: '#c5ccd1',
	fog: '#b4bdc3',
	hemiSky: '#cfd8e0',
	hemiGround: '#6d6658',
	hemi: 1.8,
	sun: 1.3,
	sunC: '#ebe6dc',
	cloud: '#cfd5da',
	tip: '#a8b060',
	base: '#3a4a22',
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

const groundColors: Record<WorldSpec3d['ground'], [string, string, string]> = {
	dirt: ['#b48a58', '#6e4e2c', '#e6c896'],
	asphalt: ['#3f4148', '#1c1d22', '#70727c'],
	sand: ['#e3cf9c', '#b89c66', '#f6ebc8'],
	grass: ['#5c8a2e', '#355a1a', '#9cc24c'],
	regolith: ['#5d5f6b', '#2c2d36', '#9a9cab'],
};

const fieldColors: Record<WorldSpec3d['ground'], Record<ThemeName, string>> = {
	dirt: {day: '#86b13c', sunset: '#7a8a3a', night: '#16301c'},
	asphalt: {day: '#4a4c54', sunset: '#4a4048', night: '#14151c'},
	sand: {day: '#e3cf9c', sunset: '#d9b98a', night: '#2a2a35'},
	grass: {day: '#5c8a2e', sunset: '#6a7c30', night: '#10261a'},
	regolith: {day: '#4a4c58', sunset: '#4a4c58', night: '#4a4c58'},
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

const Pebbles: React.FC<{color: string}> = ({color}) => {
	const mesh = useMemo(() => {
		const n = 260;
		const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color, roughness: 1}), n);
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
	}, [color]);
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

const Clouds: React.FC<{pal: Palette; t: number; total: number; dense: boolean}> = ({pal, t, total, dense}) => {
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
		for (let i = 0; i < (dense ? 18 : 9); i++) {
			const w = (dense ? 70 : 40) + rand(i + 3) * 50;
			out.push({
				x: -110 + rand(i) * 220,
				y: 18 + rand(i + 5) * 55,
				w,
				puffs: new Array(9).fill(0).map((_, k) => ({dx: (rand(i * 20 + k) - 0.5) * w, dy: rand(i * 20 + k + 40) * w * 0.28, s: w * (0.3 + rand(i * 20 + k + 80) * 0.3)})),
			});
		}
		return out;
	}, [dense]);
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

const Smoke: React.FC<{xs: number[]; t: number; total: number}> = ({xs, t, total}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = c.height = 128;
		const g = c.getContext('2d')!;
		const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
		grad.addColorStop(0, 'rgba(255,255,255,0.9)');
		grad.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = grad;
		g.fillRect(0, 0, 128, 128);
		return new THREE.CanvasTexture(c);
	}, []);
	return (
		<group position={[0, GROUND_Y, -150]}>
			{xs.map((x, i) =>
				new Array(14).fill(0).map((_, k) => {
					// Periodik: tiap gumpalan naik, lalu mengulang
					const ph = (k / 14 + (t / total) * 3) % 1;
					return (
						<sprite key={`${i}-${k}`} position={[x + Math.sin(ph * 5 + k) * 3 + ph * 8, ph * 46, 0]} scale={[7 + ph * 14, 7 + ph * 14, 1]}>
							<spriteMaterial map={tex} color="#2a2a2e" transparent depthWrite={false} fog={false} opacity={0.62 * (1 - ph * 0.6)} />
						</sprite>
					);
				}),
			)}
		</group>
	);
};

const Particles: React.FC<{kind: 'leaves' | 'ash' | 'dust' | 'snow'; t: number; total: number}> = ({kind, t, total}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = c.height = 64;
		const g = c.getContext('2d')!;
		const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
		grad.addColorStop(0, 'rgba(255,255,255,1)');
		grad.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = grad;
		g.fillRect(0, 0, 64, 64);
		return new THREE.CanvasTexture(c);
	}, []);
	const cfg = {leaves: {c: '#d8a24a', s: 0.34, fall: 1}, ash: {c: '#8a8a90', s: 0.26, fall: 1}, dust: {c: '#e8d9b0', s: 0.2, fall: -0.35}, snow: {c: '#ffffff', s: 0.28, fall: 1}}[kind];
	const n = 120;
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
		return g;
	}, []);
	const pos = geo.getAttribute('position') as THREE.BufferAttribute;
	for (let i = 0; i < n; i++) {
		const ph = (rand(i + 5) + (t / total) * (cfg.fall >= 0 ? 6 : 3) * (1 + rand(i) * 0.5 > 1.2 ? 1 : 1)) % 1;
		const y = cfg.fall >= 0 ? 12 - ph * 18 : -3 + ph * 9;
		pos.setXYZ(i, -14 + rand(i + 1) * 28 + Math.sin(ph * 6.28 * 2 + i) * 1.2, GROUND_Y + y + 3, -8 + rand(i + 2) * 22);
	}
	pos.needsUpdate = true;
	return (
		<points geometry={geo} frustumCulled={false}>
			<pointsMaterial map={tex} color={cfg.c} size={cfg.s} sizeAttenuation transparent depthWrite={false} opacity={0.85} />
		</points>
	);
};

const Birds: React.FC<{t: number; total: number}> = ({t, total}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1.2, 0.5, 0, -0.5, 0, 0, 0, 0, 0, 1.2, 0.5, 0, 0.5, 0, 0], 3));
		return g;
	}, []);
	return (
		<group position={[0, 0, -190]}>
			{new Array(7).fill(0).map((_, i) => {
				const x = ((rand(i) * 240 + (t / total) * 240 * (1 + (i % 3) * 0.0)) % 240) - 120;
				const y = 28 + rand(i + 9) * 26 + Math.sin((t / total) * Math.PI * 2 * 2 + i) * 2;
				const flap = 0.6 + 0.4 * Math.sin((t / total) * Math.PI * 2 * 90 + i * 2);
				return (
					<mesh key={i} geometry={geo} position={[x, y, 0]} scale={[2.2, 2.2 * flap, 1]}>
						<meshBasicMaterial color="#2a2c33" side={THREE.DoubleSide} fog={false} />
					</mesh>
				);
			})}
		</group>
	);
};

const Wires: React.FC<{places: Place[]}> = ({places}) => {
	const poles = places.filter((p) => p.m.endsWith('powerpole')).sort((a, b) => a.x - b.x);
	const meshes = [];
	for (let i = 0; i < poles.length - 1; i++) {
		for (const dx of [-1, 0, 1]) {
			const a = poles[i];
			const b = poles[i + 1];
			const ya = GROUND_Y + 7.3 * a.s;
			const yb = GROUND_Y + 7.3 * b.s;
			const mid = new THREE.Vector3((a.x + b.x) / 2 + dx, (ya + yb) / 2 - 1.1, (a.z + b.z) / 2);
			const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a.x + dx * a.s, ya, a.z), mid, new THREE.Vector3(b.x + dx * b.s, yb, b.z));
			meshes.push(
				<mesh key={`${i}${dx}`}>
					<tubeGeometry args={[curve, 20, 0.03, 4, false]} />
					<meshStandardMaterial color="#15161a" roughness={0.6} />
				</mesh>,
			);
		}
	}
	return <>{meshes}</>;
};

const Content: React.FC<{
	layer: LayerName;
	spec: WorldSpec3d;
	theme: ThemeName;
	camera: Camera;
	t: number;
	total: number;
}> = ({layer, spec, theme, camera, t, total}) => {
	const urls = spec.models.map((m) => staticFile(`omni3d/${m}.glb`));
	const gltfs = useLoader(GLTFLoader, urls);
	const models = useMemo(() => {
		const r: Record<string, THREE.Object3D> = {};
		spec.models.forEach((m, i) => (r[m] = gltfs[i].scene));
		return r;
	}, [gltfs, spec]);
	const dirt = useMemo(() => dirtTexture(groundColors[spec.ground]), [spec.ground]);

	const skyKey = spec.sky ?? theme;
	const pal = skyKey === 'space' ? spacePalette : skyKey === 'overcast' ? overcastPalette : palettes[skyKey];
	const night = skyKey === 'night' || skyKey === 'space';
	const fieldTheme: ThemeName = skyKey === 'night' || skyKey === 'space' ? 'night' : skyKey === 'sunset' ? 'sunset' : 'day';
	const fieldColor = fieldColors[spec.ground][fieldTheme];

	const places = useMemo(() => {
		const out: Place[] = spec.props.map((p) => ({...p}));
		spec.scatter.forEach((g, gi) => {
			for (let i = 0; i < g.count; i++) {
				const r = (n: number) => rand(g.seed * 131 + i * 7 + n + gi);
				out.push({m: g.m, x: g.x[0] + r(1) * (g.x[1] - g.x[0]), z: g.z[0] + r(2) * (g.z[1] - g.z[0]), s: g.s[0] + r(3) * (g.s[1] - g.s[0]), ry: r(4) * 6.28});
			}
		});
		return out.filter((p) => spec.models.includes(p.m));
	}, [spec]);
	const mine = places.filter((p) => layerOf(p.z) === layer);

	const cx = (camera.fx - 540) / PPU;
	const cy = -(camera.fy - 960) / PPU;
	const cz = D0 / camera.s;
	const gr = spec.grass;
	const d = gr ? gr.density : 0;
	const tip = gr?.tip ?? pal.tip;
	const base = gr?.base ?? pal.base;
	const water = (
		<meshStandardMaterial color={night ? '#0e2a4a' : '#2aa7cf'} roughness={0.25} metalness={0.1} emissive={night ? '#000000' : '#0b4a66'} emissiveIntensity={0.35} />
	);
	const roadTone = night ? '#101220' : '#2e3037';

	return (
		<>
			<Rig x={cx} y={cy} z={cz} />
			<fog attach="fog" args={[pal.fog, 40, skyKey === 'overcast' ? 190 : 240]} />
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
			{skyKey === 'night' && layer === 'mid' ? (
				<>
					<pointLight color="#ffcf86" intensity={80} distance={26} position={[-6, GROUND_Y + 5, 2]} />
					<pointLight color="#ffcf86" intensity={80} distance={26} position={[8, GROUND_Y + 5, 2]} />
				</>
			) : null}

			{layer === 'far' ? (
				<>
					<Sky pal={pal} />
					{skyKey === 'space' ? null : <Clouds pal={pal} t={t} total={total} dense={skyKey === 'overcast'} />}
					{night ? <Stars t={t} total={total} /> : null}
					{skyKey === 'space' ? (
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
					{skyKey === 'night' ? (
						<mesh position={[26, 38, -200]}>
							<sphereGeometry args={[7, 24, 24]} />
							<meshBasicMaterial color="#f3f0d8" fog={false} />
						</mesh>
					) : null}
					{spec.smoke.length ? <Smoke xs={spec.smoke} t={t} total={total} /> : null}
					{spec.birds ? <Birds t={t} total={total} /> : null}
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y - 0.02, -170]}>
						<planeGeometry args={[900, 270]} />
						{spec.sea ? water : <meshStandardMaterial color={fieldColor} roughness={1} />}
					</mesh>
					{d > 0 ? <Grass count={Math.round(5000 * d)} x={[-90, 90]} z={[-120, FAR_Z + 6]} h={[0.8, 1.4]} w={0.18} seed={9000} t={t} total={total} tip={tip} base={base} phase={1} /> : null}
				</>
			) : null}

			{layer === 'mid' ? (
				<>
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y - 0.01, -6]} receiveShadow>
						<planeGeometry args={[90, 64]} />
						<meshStandardMaterial map={dirt} roughness={1} />
					</mesh>
					{spec.sea ? (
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
					{spec.road ? (
						<>
							{/* Trotoar / tepi jalan di belakang panggung */}
							<mesh position={[0, GROUND_Y + 0.09, -10]} receiveShadow>
								<boxGeometry args={[400, 0.18, 4]} />
								<meshStandardMaterial color={night ? '#2b2f42' : '#8d909c'} roughness={0.9} />
							</mesh>
							{new Array(40).fill(0).map((_, i) => (
								<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-80 + i * 4.2, GROUND_Y + 0.02, -3.6]}>
									<planeGeometry args={[2.2, 0.22]} />
									<meshStandardMaterial color="#e8d36a" roughness={0.8} />
								</mesh>
							))}
							<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y + 0.012, -7.2]}>
								<planeGeometry args={[400, 0.25]} />
								<meshStandardMaterial color={roadTone} roughness={1} />
							</mesh>
						</>
					) : null}
					<Pebbles color={spec.ground === 'asphalt' ? '#6a6a70' : spec.ground === 'regolith' ? '#7d7d88' : spec.ground === 'sand' ? '#c9b283' : '#8c7a62'} />
					{d > 0 ? <Grass count={Math.round(9000 * d)} x={[-34, 34]} z={spec.sea ? [-14, -5] : [-31, -5]} h={[0.9, 1.6]} w={0.1} seed={100} t={t} total={total} tip={tip} base={base} phase={0} /> : null}
					{d > 0 ? <Grass count={Math.round(900 * d)} x={[-22, 22]} z={[-5, 2.4]} h={[0.25, 0.6]} w={0.07} seed={5000} t={t} total={total} tip={tip} base={base} phase={2} /> : null}
				</>
			) : null}

			{layer === 'near' && d > 0 ? (
				<Grass count={Math.round(2600 * d)} x={[-13, 13]} z={[6, 17]} h={[0.3, 1.0]} w={0.15} seed={20000} t={t} total={total} tip={tip} base={base} phase={3} />
			) : null}

			{layer === 'mid' && spec.wires ? <Wires places={mine} /> : null}
			{layer === 'near' && spec.particles ? <Particles kind={spec.particles} t={t} total={total} /> : null}
			{mine.map((p, i) => (
				<Prop key={i} scene={models[p.m]} p={p} shadows={layer === 'mid'} />
			))}
		</>
	);
};

const blurFor: Record<LayerName, number> = {far: 2.5, mid: 0, near: 9};

const Layer: React.FC<{
	layer: LayerName;
	spec: WorldSpec3d;
	theme: ThemeName;
	camera: Camera;
	t: number;
	total: number;
}> = ({layer, spec, theme, camera, t, total}) => {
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
				<Content layer={layer} spec={spec} theme={theme} camera={camera} t={t} total={total} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

type Props = {spec: WorldSpec3d; theme: ThemeName; camera: Camera; t: number; total: number};

/** Lapisan belakang: langit, cakrawala, tanah dan benda di panggung. Digambar di bawah tokoh. */
export const World3D: React.FC<Props> = (p) => (
	<AbsoluteFill>
		<Layer layer="far" {...p} />
		<Layer layer="mid" {...p} />
	</AbsoluteFill>
);

/** Lapisan depan yang blur kuat. Digambar di atas tokoh. */
export const World3DNear: React.FC<Props> = (p) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<Layer layer="near" {...p} />
		{/* Vinyet lembut + sedikit hangat, memberi nuansa sinematik seperti video referensi */}
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,8,20,0.38) 100%)'}} />
	</AbsoluteFill>
);
