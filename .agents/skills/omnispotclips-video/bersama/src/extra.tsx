/** Five special tools for the big moments. Everything takes drawings from lib.tsx as they are.
 *  Paper3D/Cut (three.js), Morph (flubber), usePhysics (matter-js), HandDrawn (rough.js), WorldMap (d3-geo). Examples: Demo.tsx */
import React, {useMemo} from 'react';
import {useVideoConfig} from 'remotion';
import {renderToStaticMarkup} from 'react-dom/server';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {interpolate as blend} from 'flubber';
import Matter from 'matter-js';
import rough from 'roughjs';
import {geoGraticule10, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

/* ---- 3D: paper cutouts standing in real space, with real shadows ---- */
export const Paper3D: React.FC<{camera: [number, number, number]; look: [number, number, number]; sky: string; fog: [number, number] | null; sun: [number, number, number]; children: React.ReactNode}> = ({camera, look, sky, fog, sun, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFShadowMap}} camera={{fov: 40, near: 1, far: 12000, position: camera}}>
      <color attach="background" args={[sky]} />{fog ? <fog attach="fog" args={[sky, ...fog]} /> : null}
      <Aim camera={camera} look={look} />
      <ambientLight intensity={1.5} /><directionalLight position={sun} intensity={2.6} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2200} shadow-camera-right={2200} shadow-camera-top={2200} shadow-camera-bottom={-2200} shadow-camera-far={9000} shadow-bias={-0.0008} shadow-normalBias={2} />
      {children}
    </ThreeCanvas>
  );
};
const Aim: React.FC<{camera: [number, number, number]; look: [number, number, number]}> = ({camera, look}) => {
  const c = useThree((s) => s.camera); c.position.set(...camera); c.lookAt(...look); c.updateMatrixWorld();
  return null;
};

/** Any SVG drawing as stacked paper. The drawing's (0, 0) lands on (x, y, z); y points up in space. */
export const Cut: React.FC<{x: number; y: number; z: number; s: number; ry: number; thick: number; children: React.ReactNode}> = ({x, y, z, s, ry, thick, children}) => {
  const svg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg">{children}</svg>);
  const parts = useMemo(() => {
    const out: {g: THREE.BufferGeometry; c: string; o: number; z: number}[] = [];
    new SVGLoader().parse(svg).paths.forEach((p, i) => {
      const st = (p.userData as {style: Record<string, string | number>}).style, o = Number(st.opacity ?? 1);
      if (st.fill && st.fill !== 'none') out.push({g: new THREE.ExtrudeGeometry(p.toShapes(), {depth: thick, bevelEnabled: false, curveSegments: 10}), c: String(st.fill), o: o * Number(st.fillOpacity ?? 1), z: i * thick * 0.35});
      if (st.stroke && st.stroke !== 'none') p.subPaths.forEach((q) => { const g = SVGLoader.pointsToStroke(q.getPoints(), st as never); if (g) out.push({g, c: String(st.stroke), o: o * Number(st.strokeOpacity ?? 1), z: (i + 3) * thick * 0.35 + thick}); });
    });
    return out;
  }, [svg, thick]);
  return <group position={[x, y, z]} rotation={[0, ry, 0]} scale={[s, -s, s]}>{parts.map((p, i) => <mesh key={i} geometry={p.g} position={[0, 0, p.z]} castShadow={p.o > 0.5} receiveShadow><meshStandardMaterial color={p.c} transparent={p.o < 1} opacity={p.o} side={THREE.DoubleSide} roughness={0.95} /></mesh>)}</group>;
};

/* ---- one outline turning into another: p 0..1 across the whole list ---- */
export const Morph: React.FC<{shapes: string[]; colors: string[]; p: number}> = ({shapes, colors, p}) => {
  const steps = useMemo(() => shapes.slice(1).map((s, i) => blend(shapes[i], s, {maxSegmentLength: 8})), [shapes]);
  const q = Math.min(0.99999, Math.max(0, p)) * steps.length, i = Math.floor(q), k = q - i, e = k * k * (3 - 2 * k);
  return <path d={p <= 0 ? shapes[0] : p >= 1 ? shapes[shapes.length - 1] : steps[i](e)} fill={`#${new THREE.Color(colors[i]).lerp(new THREE.Color(colors[i + 1]), e).getHexString()}`} />;
};

/* ---- weight: simulated once from the start, so every frame agrees whichever process renders it ---- */
export type Pose = {x: number; y: number; r: number};
const runs = new Map<string, Pose[][]>();
export const usePhysics = (key: string, frames: number, build: (m: typeof Matter, world: Matter.World) => Matter.Body[], each: ((frame: number, bodies: Matter.Body[]) => void) | null): Pose[][] => {
  const {fps} = useVideoConfig();
  const done = runs.get(key); if (done) return done;
  (Matter.Common as unknown as {_seed: number})._seed = 0;
  const engine = Matter.Engine.create({positionIterations: 10, velocityIterations: 8}), bodies = build(Matter, engine.world), out: Pose[][] = [];
  for (let f = 0; f <= frames; f++) { each?.(f, bodies); out.push(bodies.map((b) => ({x: b.position.x, y: b.position.y, r: (b.angle * 180) / Math.PI}))); for (let i = 0; i < 5; i++) Matter.Engine.update(engine, 1000 / fps / 5); }
  runs.set(key, out); return out;
};

/* ---- any drawing redone by an unsteady hand. seed: change it every few frames for a living line ---- */
export const HandDrawn: React.FC<{seed: number; ink: string; fill: 'hachure' | 'solid' | 'cross-hatch' | 'zigzag'; wobble: number; gap: number; children: React.ReactNode}> = ({seed, ink, fill, wobble, gap, children}) => {
  const svg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg">{children}</svg>);
  const html = useMemo(() => {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), gen = rough.generator();
    let n = 0;
    doc.querySelectorAll('path,circle,ellipse,rect').forEach((el) => {
      if (el.closest('defs')) return;
      const a = (k: string) => Number(el.getAttribute(k) ?? 0), c = el.getAttribute('fill') ?? '#000', st = el.getAttribute('stroke');
      const opt = {seed: seed * 97 + ++n, roughness: wobble, bowing: 1.2, stroke: st ?? ink, strokeWidth: st ? Number(el.getAttribute('stroke-width') ?? 2) * 0.6 : 3.2, fill: c === 'none' ? undefined : c, fillStyle: fill, hachureGap: gap, fillWeight: gap * 0.42, hachureAngle: -50 + (n % 4) * 14};
      const d = el.tagName === 'path' ? gen.path(el.getAttribute('d') ?? '', opt) : el.tagName === 'rect' ? gen.rectangle(a('x'), a('y'), a('width'), a('height'), opt) : gen.ellipse(a('cx'), a('cy'), 2 * (a('rx') || a('r')), 2 * (a('ry') || a('r')), opt);
      const g = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
      ['transform', 'opacity', 'clip-path'].forEach((k) => { const v = el.getAttribute(k); if (v) g.setAttribute(k, v); });
      gen.toPaths(d).forEach((q) => { const e = doc.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', q.d); e.setAttribute('stroke', q.stroke); e.setAttribute('stroke-width', String(q.strokeWidth)); e.setAttribute('fill', q.fill ?? 'none'); e.setAttribute('stroke-linecap', 'round'); g.appendChild(e); });
      el.replaceWith(g);
    });
    return doc.documentElement.innerHTML;
  }, [svg, seed, ink, fill, wobble, gap]);
  return <g dangerouslySetInnerHTML={{__html: html}} />;
};

/* ---- a real globe. lon/lat at the centre, zoom 1 = whole Earth ---- */
type Topo = {objects: {countries: unknown}};
const LAND = (feature(world as never, (world as unknown as Topo).objects.countries as never) as unknown as {features: {id: string; properties: {name: string}}[]}).features;
export const WorldMap: React.FC<{lon: number; lat: number; zoom: number; sea: string; land: string; hot: Record<string, string>; pins: {lon: number; lat: number; label: string; k: number}[]}> = ({lon, lat, zoom, sea, land, hot, pins}) => {
  const r = 430 * zoom, proj = geoOrthographic().scale(r).translate([960, 540]).rotate([-lon, -lat]).clipAngle(90).clipExtent([[-40, -40], [1960, 1120]]).precision(0.4), path = geoPath(proj);
  return (<g>
    <circle cx={960} cy={540} r={r * 1.05} fill="#9fd4ff" opacity={0.16} /><circle cx={960} cy={540} r={r} fill={sea} />
    <path d={path(geoGraticule10()) ?? ''} stroke="#fff" strokeOpacity={0.12} strokeWidth={2} fill="none" />
    <g style={{filter: 'drop-shadow(0 7px 5px rgba(0,0,0,0.45))'}}>{LAND.map((c, i) => { const d = path(c as never); return d ? <path key={i} d={d} fill={hot[c.properties.name] ?? land} stroke={sea} strokeWidth={1.5} strokeLinejoin="round" /> : null; })}</g>
    {pins.map((p) => { const at = proj([p.lon, p.lat]); return at && p.k > 0 ? <g key={p.label} transform={`translate(${at[0]} ${at[1]})`}>
      {[0, 1].map((i) => <circle key={i} r={30 + ((p.k * 1.6 + i * 0.5) % 1) * 110} fill="none" stroke="#ffd35e" strokeWidth={5} opacity={0.8 * (1 - ((p.k * 1.6 + i * 0.5) % 1))} />)}
      <g transform={`translate(0 ${-Math.max(0, 1 - p.k * 4) * 300})`}><path d="M0 0 Q-34 -44 -34 -74 A34 34 0 1 1 34 -74 Q34 -44 0 0Z" fill="#ff5a3c" /><circle cy={-74} r={13} fill="#fff" /></g>
      <text x={60} y={-56} fontFamily="'DejaVu Serif', serif" fontWeight={700} fontSize={60} fill="#fff" stroke="#0b1220" strokeWidth={10} paintOrder="stroke" opacity={Math.min(1, Math.max(0, p.k * 4 - 1))}>{p.label}</text></g> : null; })}
  </g>);
};
