/** Turns a drawn scene into a three.js world: people, machines and planets become solid models (models.ts), every other drawing becomes a
 *  thick cut-out, grounds and seas become real horizontal planes. At rest each thing sits exactly where it was drawn; the camera then moves
 *  through real depth with real shadows. The pen-and-ink look is one shader pass (about 7x faster than the SVG filter). */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, random, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {Cracks, Layer, P, Rain, Sky} from '../lib';
import {MODELS} from './tokoh';

THREE.ColorManagement.enabled = false;
export const D = 1500, H = 365; // camera distance (1 unit = 1 pixel at z = 0) and how far the floor lies below eye level
type M6 = [number, number, number, number, number, number]; // SVG affine
export const mul = (m: M6, n: M6): M6 => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const place = (x: number, y: number, sx = 1, sy = sx, r = 0): M6 => { const a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c * sx, s * sx, -s * sy, c * sy, x, y]; };
const num = (s: string) => (s.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
const parseT = (s?: string): M6 => { let m: M6 = [1, 0, 0, 1, 0, 0]; for (const [, f, a] of (s ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) { const n = num(a);
  m = mul(m, f === 'translate' ? place(n[0], n[1] ?? 0) : f === 'skewX' ? [1, 0, Math.tan((n[0] * Math.PI) / 180), 1, 0, 0] as M6 : f === 'scale' ? place(0, 0, n[0], n[1] ?? n[0]) : mul(mul(place(n[1] ?? 0, n[2] ?? 0), place(0, 0, 1, 1, n[0])), place(-(n[1] ?? 0), -(n[2] ?? 0)))); } return m; };
type Box = [number, number, number, number];
const bound = (m: M6, b: Box): Box => { const xs: number[] = [], ys: number[] = []; for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) { xs.push(m[0] * x + m[2] * y + m[4]); ys.push(m[1] * x + m[3] * y + m[5]); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
export const groundZ = (y: number, h = H) => D * (1 - h / Math.max(26, y - 540));

/* ---------- geometry, kept between frames ---------- */
type G = {g: THREE.BufferGeometry | null; b: Box; used: number; pts?: THREE.Vector2[][]};
const cache = new Map<string, G>(); let frameNo = 0;
const keep = (k: string, f: () => Omit<G, 'used'>): G => { let e = cache.get(k); if (!e) { e = {...f(), used: 0}; cache.set(k, e); } e.used = frameNo; return e; };
export const keepGeo = (k: string, f: () => THREE.BufferGeometry) => keep('u' + k, () => ({g: f(), b: [0, 0, 0, 0]})).g!;
const sweep = () => { if (frameNo % 40 === 0) for (const [k, e] of cache) if (frameNo - e.used > 60) { e.g?.dispose(); cache.delete(k); } };
const loader = new SVGLoader();
const parse = (d: string) => loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths;
const boxOf = (pts: THREE.Vector2[][]): Box => { const b: Box = [1e9, 1e9, -1e9, -1e9]; for (const l of pts) for (const p of l) { b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y); b[2] = Math.max(b[2], p.x); b[3] = Math.max(b[3], p.y); } return b; };
const outline = (d: string) => keep('o' + d, () => { const pts = parse(d).flatMap((p) => p.subPaths.map((s) => s.getPoints(8))); return {g: null, b: boxOf(pts), pts}; });
const up = (l: THREE.Vector2[]) => l.map((p) => new THREE.Vector2(p.x, -p.y));
const solid = (d: string, depth: number) => keep(`f${depth}|${d}`, () => {
  const shapes = parse(d).flatMap((p) => p.toShapes(true)).map((s) => { const n = new THREE.Shape(up(s.getPoints(8))); n.holes = s.holes.map((h) => new THREE.Path(up(h.getPoints(8)))); return n; }).filter((s) => Math.abs(THREE.ShapeUtils.area(s.getPoints())) > 2);
  if (!shapes.length) return {g: null, b: [0, 0, 0, 0]}; const g = depth ? new THREE.ExtrudeGeometry(shapes, {depth, bevelEnabled: false}) : new THREE.ShapeGeometry(shapes); if (depth) g.translate(0, 0, -depth); return {g, b: outline(d).b}; });
/** only the first part of a line, for things being drawn */
const cut = (ls: THREE.Vector2[][], k: number) => { if (k >= 1) return ls; let left = k * ls.reduce((a, l) => a + l.reduce((b, p, i) => b + (i ? p.distanceTo(l[i - 1]) : 0), 0), 0); const out: THREE.Vector2[][] = []; for (const l of ls) { const o = [l[0]]; for (let i = 1; i < l.length && left > 0; i++) { const n = l[i].distanceTo(l[i - 1]); o.push(n <= left ? l[i] : l[i - 1].clone().lerp(l[i], left / n)); left -= n; } if (o.length > 1) out.push(o); if (left <= 0) break; } return out; };
const line = (d: string, w: number, cap: string, k = 1) => keep(`s${w}${cap}${k.toFixed(3)}|${d}`, () => {
  const gs = parse(d).flatMap((p) => cut(p.subPaths.map((s) => up(s.getPoints(8))), k).map((q) => { return q.length > 1 ? SVGLoader.pointsToStroke(q, SVGLoader.getStrokeStyle(w, '#000', cap === 'round' ? 'round' : 'miter', cap, 4)) : null; })).filter((g): g is THREE.BufferGeometry => Boolean(g));
  if (!gs.length) return {g: null, b: [0, 0, 0, 0]}; const pos = gs.flatMap((g) => Array.from(g.attributes.position.array)), g = new THREE.BufferGeometry(); gs.forEach((x) => x.dispose());
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); const b = outline(d).b; return {g, b: [b[0] - w / 2, b[1] - w / 2, b[2] + w / 2, b[3] + w / 2]}; });
const floorMesh = (key: string, polys: THREE.Vector2[][], h: number) => keep(key, () => { // screen outline -> horizontal surface that looks the same from the camera
  const g = new THREE.ShapeGeometry(polys.filter((p) => p.length > 2).map((l) => new THREE.Shape(l.map((p) => { const z = groundZ(p.y, h); return new THREE.Vector2(((p.x - 960) * (D - z)) / D, -z); })))); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return {g, b: [0, 0, 0, 0]}; });
const unit: Record<string, THREE.BufferGeometry> = {box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.SphereGeometry(1, 26, 18), low: new THREE.SphereGeometry(1, 10, 7), disc: new THREE.CircleGeometry(1, 36), puck: new THREE.CylinderGeometry(1, 1, 1, 36).rotateX(Math.PI / 2).translate(0, 0, -0.5), tube: new THREE.CylinderGeometry(1, 1, 1, 16), cone: new THREE.ConeGeometry(1, 1, 18), blob: new THREE.IcosahedronGeometry(1, 2)};
{ const p = unit.blob.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.11 * Math.sin(v.x * 7 + 1) * Math.sin(v.y * 6) + 0.08 * Math.sin(v.z * 8 + v.x * 3); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } unit.blob.computeVertexNormals(); }
export const latheGeo = (k: string, pts: [number, number][]) => keep('l' + k, () => ({g: new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 30), b: [0, 0, 0, 0]})).g!;
export const torusGeo = (r: number, w: number, arc = Math.PI * 2) => keep(`t${r}|${w}|${arc}`, () => ({g: new THREE.TorusGeometry(r, w, 12, 60, arc), b: [0, 0, 0, 0]})).g!;
/** a tapered roof or boat shape can be given as an ordinary path */
export const pathGeo = (d: string, depth: number) => solid(d, depth).g;

/* ---------- the list of things to draw in one frame ---------- */
const GLOW = new Set(['#ff6a48', '#ff3b28', '#7dff9a', '#ffe08a', '#ffd98a', '#ffd45e', '#ff9d45', '#fff0b5', '#fff3b8', '#ffe9b0', '#ffe9a6', '#fff4d0', '#fff1c9', '#fff4cf', '#ffe9a8', '#fff']);
type Item = {g: THREE.BufferGeometry; m: THREE.Matrix4; c: string; o: number; id: number; glow: boolean; cast: boolean; clip: number; map?: THREE.Texture; side?: boolean; gid?: number; go?: number};
type Ctx = {m: M6; o: number; fill: string; stroke: string; sw: number; cap: string; base: number; depth: number; clip: number; room: boolean; z: number | null; ground?: boolean; gid?: number; go?: number};
export class Build {
  items: Item[] = []; overlay: React.ReactNode[] = []; sky: [string, string] | null = null; clips: THREE.Plane[][] = [[]]; stars: number[] = [];
  private put: {b: Box; z: number; mid: number; flat: boolean; layer: number}[] = []; private floor = 0; private lift = 0; private layer = 0; private idn = 0; private defs = new Map<string, {x: number; y: number; r: number}>();
  get grounded() { return this.floor > 0; }
  L = new THREE.Matrix4(); W = new THREE.Matrix4(); cur!: Ctx; same = 0;
  /** a real place in space for whatever is drawn next, and a free camera: see ruang.tsx */
  fix: THREE.Matrix4 | null = null; lens: {p: number[]; l: number[]; fov: number; roll: number; kabut: [string, number, number] | null} | null = null;
  nextId(big = false) { if (big) return 0.03 + (54 + (this.bigs++ % 6)) / 63; this.idn = (this.idn + 1) % 54; return 0.03 + ((this.idn * 23) % 54) / 63; }
  private nextGroup = 1;
  private bigs = 0; // walls, skies and floors keep ids of their own, so nothing in front of them loses its outline
  /** world matrix for things drawn with SVG matrix m, standing at depth z */
  world(m: M6, z: number, zs = 1) { const k = (D - z) / D, sz = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * k * zs; return new THREE.Matrix4().set(m[0] * k, -m[2] * k, 0, (m[4] - 960) * k, -m[1] * k, m[3] * k, 0, (540 - m[5]) * k, 0, 0, sz, z, 0, 0, 0, 1); }
  private depthFor(b: Box, half: number, foot: number | null, flat: boolean, c: Ctx) {
    if (c.z !== null) return c.z + (flat ? (this.same += 1.2) : 0);
    let z = foot ?? c.base + half, seen = foot !== null;
    for (const p of this.put) if (p.layer === this.layer && b[0] < p.b[2] && b[2] > p.b[0] && b[1] < p.b[3] && b[3] > p.b[1]) { if (flat || p.flat) z = Math.max(z, p.z + (flat ? 1.6 : half)); else if (!seen) z = Math.max(z, p.mid); }
    return Math.min(z, D * 0.62);
  }
  private note(b: Box, z: number, mid: number, flat: boolean) { this.put.push({b, z, mid, flat, layer: this.layer}); }
  private item(g: THREE.BufferGeometry | null, m: THREE.Matrix4, c: string, o: number, x: Partial<Item> = {}) { if (g && o > 0.004) this.items.push({g, m, c, o, id: this.nextId(), glow: GLOW.has(c), cast: o > 0.6, clip: this.cur.clip, gid: this.cur.gid, go: this.cur.go, ...x}); }
  /** part of a model, in its own upright coordinates (y up, z towards the viewer) */
  part(g: THREE.BufferGeometry | null, c: string, m: THREE.Matrix4 | null, x: Partial<Item> = {}) { const w = new THREE.Matrix4().multiplyMatrices(this.W, this.L); if (m) w.multiply(m); this.item(g, w, c, this.cur.o * (x.o ?? 1), {...x, o: this.cur.o * (x.o ?? 1)}); }
  group(m: THREE.Matrix4, f: () => void) { const l = this.L; this.L = l.clone().multiply(m); f(); this.L = l; }
  private t = new THREE.Matrix4();
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: string, rz = 0, p: Partial<Item> = {}) { this.part(unit.box, c, new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z).scale(new THREE.Vector3(w, h, d)), p); }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, c: string, p: Partial<Item> = {}, kind = 'ball') { this.part(unit[kind], c, new THREE.Matrix4().makeTranslation(x, y, z).scale(new THREE.Vector3(rx, ry, rz)), p); }
  /** round bar between two points */
  bar(a: number[], b: number[], r: number, c: string, p: Partial<Item> = {}, r2 = r, ends = true) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(); if (len < 0.01) return; const id = p.id ?? this.nextId();
    this.part(unit.tube, c, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(r, len, r)), {...p, id}); if (ends) { this.ball(A.x, A.y, A.z, r, r, r, c, {...p, id}, 'low'); this.ball(B.x, B.y, B.z, r2, r2, r2, c, {...p, id}, 'low'); } }
  /** stand a model: b = its drawn box, half = half its thickness, foot = y of its feet when it stands on the ground */
  model(m: M6, b: Box, half: number, f: (z: number) => void, opt: {foot?: boolean; z?: number; front?: boolean} = {}) {
    if (this.fix) { const W0 = this.W, L0 = this.L; const k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); this.W = this.fix.clone().scale(new THREE.Vector3(k, k, k)); this.L = new THREE.Matrix4(); f(0); this.W = W0; this.L = L0; return; }
    const c = this.cur, s = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])), sb = bound(m, b), y = m[5], onFloor = opt.foot !== false && this.floor > 0 && y >= this.floor - 14 && c.depth >= 0.6 && c.z === null;
    const z = opt.z ?? this.depthFor(sb, half * s, onFloor ? groundZ(Math.max(y, this.floor + 6)) : null, Boolean(opt.front), c) + (opt.front ? half * s * 0.8 : 0), W0 = this.W, L0 = this.L; this.W = this.world(m, z, c.clip ? 0.2 : 1); this.L = new THREE.Matrix4(); f(z); this.W = W0; this.L = L0; this.note(sb, z + half * s * 0.8, z, false);
  }
  /** draw ordinary children inside a model at a fixed depth */
  inside(node: React.ReactNode, m: M6, z: number) { const c = this.cur; this.cur = {...c, m, z}; this.walk(node); this.cur = c; }

  private flat(d: string, g: (depth: number) => G, m: M6, c: string, o: number, stroke = 0) {
    const b0 = outline(d).b, b = bound(m, [b0[0] - stroke / 2, b0[1] - stroke / 2, b0[2] + stroke / 2, b0[3] + stroke / 2]), w = b[2] - b[0], h = b[3] - b[1], x = this.cur;
    if (o < 0.004) return;
    if (this.fix) { const e = g(stroke ? 0 : 12); this.same += 1.5; this.item(e.g, this.fix.clone().multiply(new THREE.Matrix4().set(m[0], -m[2], 0, m[4], -m[1], m[3], 0, -m[5], 0, 0, 1, this.same, 0, 0, 0, 1)), c, o, {side: true}); return; }
    if (x.depth >= 0.6 && x.z === null && !stroke && w >= 1880 && b[3] >= 1150 && b[1] > 590 && b[1] < 1040 && b[0] < 0) { // ground or sea
      if (!this.floor || b[1] < this.floor) this.floor = b[1]; this.lift += 3; const polys = outline(d).pts!.map((l) => l.map((p) => new THREE.Vector2(m[0] * p.x + m[2] * p.y + m[4], m[1] * p.x + m[3] * p.y + m[5])));
      const e = floorMesh(`w${this.lift}|${m.map((n) => n.toFixed(1))}|${d}`, polys, H - this.lift); this.item(e.g, new THREE.Matrix4().makeTranslation(0, -H + this.lift, 0), c, o, {cast: false, side: true, id: this.nextId(true)}); return; }
    if (x.depth >= 0.6 && x.z === null && this.floor && b[1] >= this.floor - 3 && (x.ground || ((w > 1800 || b[3] > 1100) && stroke))) { // marks on the ground
      const e = g(0), z = -H + this.lift + 1.5; if (!e.g) return; const p = e.g.attributes.position, key = `d${this.lift}|${m.map((n) => n.toFixed(1))}|${stroke}|${e.g.uuid}`;
      const q = keep(key, () => { const out: number[] = []; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = -p.getY(i), sx = m[0] * X + m[2] * Y + m[4], sy = m[1] * X + m[3] * Y + m[5], zz = groundZ(sy, H - this.lift - 1.5); out.push(((sx - 960) * (D - zz)) / D, 0, zz); } const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); n.setAttribute('normal', new THREE.Float32BufferAttribute(out.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return {g: n, b: [0, 0, 0, 0]}; });
      this.item(q.g, new THREE.Matrix4().makeTranslation(0, z, 0), c, o, {cast: false, side: true, id: -1}); return; }
    const s = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1, thick = stroke || o < 0.9 ? 0 : Math.min(w, h) < 26 ? 0 : Math.round(Math.min(x.depth < 0.8 && !x.room ? 90 : 26, Math.min(w, h) * 0.3) / s), e = g(x.clip || x.z !== null ? 0 : thick); if (!e.g) return;
    const z = this.depthFor(b, 0, null, true, x); if (x.room && o > 0.99 && !stroke && w >= 1900 && b[1] <= 0 && b[3] > 840) this.items = this.items.filter((i) => i.c === 'vertex' || i.m.elements[14] > z || i.m.elements[14] === 0); // a sheet over the whole room hides what is behind it
    this.item(e.g, this.world(m, z), c, o, {...(w >= 1880 && !stroke ? {id: this.nextId(true)} : {}), side: Boolean(stroke), cast: o > 0.6 && !x.clip && w < 1900}); this.note(b, z, z, true);
  }
  private shape(d: string, p: Record<string, unknown>, c: Ctx) {
    const m = p.transform ? mul(c.m, parseT(p.transform as string)) : c.m, o = c.o * ((p.opacity as number) ?? 1), fill = (p.fill as string) ?? c.fill, stroke = (p.stroke as string) ?? c.stroke, sw = Number(p.strokeWidth ?? c.sw), cap = (p.strokeLinecap as string) ?? c.cap;
    if (fill !== 'none') this.flat(d, (k) => solid(d, k), m, fill, o); if (stroke !== 'none' && sw > 0) { const k = p.strokeDashoffset === undefined ? 1 : Math.max(0, 1 - Number(p.strokeDashoffset) / parseFloat(String(p.strokeDasharray))); if (k > 0.004) this.flat(d, () => line(d, sw, cap, k), m, stroke, o, sw); }
  }
  walk(n: React.ReactNode): void {
    if (n === null || n === undefined || typeof n === 'boolean' || typeof n === 'string' || typeof n === 'number') return;
    if (Array.isArray(n)) { n.forEach((x) => this.walk(x)); return; }
    const e = n as React.ReactElement<Record<string, any>>, p = e.props ?? {}, c = this.cur, T = e.type as unknown;
    if (T === React.Fragment) { this.walk(p.children); return; }
    if (typeof T === 'string') { this.tag(T, p, c); return; }
    if (T === Sky) { if (c.room) { const g = keep(`wall${p.a}${p.b}`, () => { const q = new THREE.PlaneGeometry(3200, 1700, 1, 8), y = q.attributes.position, a = new THREE.Color(p.a), b = new THREE.Color(p.b), col: number[] = []; for (let i = 0; i < y.count; i++) { const k = a.clone().lerp(b, Math.min(1, Math.max(0, 0.5 - y.getY(i) / 1080))); col.push(k.r, k.g, k.b); } q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return {g: q, b: [0, 0, 0, 0]}; }).g; this.item(g, new THREE.Matrix4().makeTranslation(0, 0, -262).scale(new THREE.Vector3(1.18, 1.18, 1)), 'vertex', 1, {cast: false, id: this.nextId(true)}); } else this.sky = [p.a, p.b];
      if (p.stars) for (let i = 0; i < 150; i++) this.star(rnd('sx' + i) * 1920, rnd('sy' + i) * 1080, 0.8 + rnd('sr' + i) * 2.4, -2600); this.walk(p.children); return; }
    if (T === Layer) { this.layer++; this.cur = {...c, depth: p.depth, base: c.z ?? (p.depth <= 0.45 ? -1600 : p.depth < 0.6 ? -1200 : p.depth < 0.8 ? -240 : p.depth < 1.2 ? (c.room ? -225 : -200) : 220)}; this.walk(p.children); this.cur = c; return; }
    if (T === Rain || T === AbsoluteFill) { this.overlay.push(<React.Fragment key={this.overlay.length}>{e}</React.Fragment>); return; }
    if (T === Cracks) { this.walk((Cracks as (q: unknown) => React.ReactNode)(p)); return; }
    const f = MODELS.get(T); if (f) { f(this, p, c.m); return; }
    if (typeof T !== 'function') throw new Error('unknown element ' + String(T));
    this.walk((T as (q: unknown) => React.ReactNode)(p));
  }
  /** small drifting wave marks on a sea */
  waves(y: number, c: string, t: number, k: number, o: number) { if (this.cur.depth < 0.6) return; const lift = this.lift + 2, col = '#' + new THREE.Color(c).lerp(new THREE.Color('#e8e4d4'), 0.3).getHexString(); for (let i = 0; i < 26; i++) { const sy = y + 14 + rnd('wy' + k + i) ** 1.7 * (1040 - y), z = groundZ(sy, H - lift), q = (D - z) / D, x = (((rnd('wx' + k + i) * 2300 + t * (10 + rnd('wv' + i) * 14)) % 2300) - 190 - 960) * q, w = (30 + rnd('ww' + i) * 60) * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 2)); this.item(unit.box, new THREE.Matrix4().makeTranslation(x, -H + lift, z).scale(new THREE.Vector3(w * q, 1.5, 5 * q)), col, o, {id: -1, cast: false}); } }
  star(x: number, y: number, r: number, z: number, m: M6 = [1, 0, 0, 1, 0, 0]) { const k = (D - z) / D; this.stars.push((m[0] * x + m[2] * y + m[4] - 960) * k, (540 - m[1] * x - m[3] * y - m[5]) * k, z, r * 2); }
  private tag(T: string, p: Record<string, any>, c: Ctx) {
    if (T === 'defs' || T === 'clipPath') { const q = T === 'clipPath' ? p.children : null; if (q?.type === 'circle') { const m = c.m; this.defs.set(`url(#${p.id})`, {x: m[0] * (q.props.cx ?? 0) + m[4], y: m[3] * (q.props.cy ?? 0) + m[5], r: q.props.r * Math.abs(m[0])}); } return; }
    if (T === 'g' || T === 'svg') { let clip = c.clip; const cp = p.clipPath && this.defs.get(p.clipPath); if (cp) { const eye = new THREE.Vector3(0, 0, D); clip = this.clips.push(Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2, b = ((i + 1) / 16) * Math.PI * 2, q = (v: number) => new THREE.Vector3(cp.x - 960 + Math.cos(v) * cp.r, 540 - cp.y + Math.sin(v) * cp.r, 0), pl = new THREE.Plane().setFromCoplanarPoints(eye, q(a), q(b)); return pl.distanceToPoint(new THREE.Vector3(cp.x - 960, 540 - cp.y, 0)) < 0 ? pl.negate() : pl; })) - 1; }
      this.cur = {...c, clip, ground: c.ground || p.id === 'lantai', m: p.transform ? mul(c.m, parseT(p.transform)) : c.m, o: c.o * (p.opacity ?? 1), ...((p.opacity ?? 1) < 0.995 ? {gid: this.nextGroup++, go: c.o * p.opacity} : {}), fill: p.fill ?? c.fill, stroke: p.stroke ?? c.stroke, sw: Number(p.strokeWidth ?? c.sw), cap: p.strokeLinecap ?? c.cap}; if (this.cur.o > 0.004) this.walk(p.children); this.cur = c; return; }
    if (T === 'path') { this.shape(p.d, p, c); return; }
    if (T === 'rect') { const x = Number(p.x ?? 0), y = Number(p.y ?? 0), w = Number(p.width), h = Number(p.height), r = Math.min(Number(p.rx ?? 0), w / 2, h / 2); if (w > 0.2 && h > 0.2) this.shape(r ? `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z` : `M${x} ${y} H${x + w} V${y + h} H${x}Z`, p, c); return; }
    if (T === 'circle' || T === 'ellipse') { const x = Number(p.cx ?? 0), y = Number(p.cy ?? 0), rx = Number(p.rx ?? p.r), ry = Number(p.ry ?? p.r); if (rx < 0.3 || ry < 0.3) return; const m = mul(p.transform ? mul(c.m, parseT(p.transform)) : c.m, place(x, y)), fill = p.fill ?? c.fill, stroke = p.stroke ?? c.stroke, sw = Number(p.strokeWidth ?? c.sw), o = c.o * (p.opacity ?? 1), b = bound(m, [-rx - sw / 2, -ry - sw / 2, rx + sw / 2, ry + sw / 2]), ground = T === 'ellipse' && this.floor > 0 && b[1] > this.floor - 4 && c.depth >= 0.6 && c.z === null && rx > ry * 1.5;
      if (fill !== 'none' && o > 0.004) { if (ground && o > 0.9) { const z = groundZ(b[3]); this.item(unit.ball, this.world(m, z).scale(new THREE.Vector3(rx, ry, rx * 0.8)), fill, o); } else { const z = this.depthFor(b, 0, null, true, c), thick = o > 0.9 && rx > 14 && !c.clip; this.item(thick ? unit.puck : unit.disc, this.world(m, z).scale(new THREE.Vector3(rx, ry, Math.min(26, rx * 0.5))), fill, o); this.note(b, z, z, true); } }
      if (stroke !== 'none' && sw > 0) this.shape(`M${-rx} 0 A${rx} ${ry} 0 1 1 ${rx} 0 A${rx} ${ry} 0 1 1 ${-rx} 0Z`, {...p, fill: 'none', transform: `${p.transform ?? ''} translate(${x} ${y})`}, c); return; }
    if (T === 'text') { const s = [p.children].flat(9).join(''), size = Number(p.fontSize), tx = textTexture(s, size, p.fill ?? '#000'), m = mul(c.m, place(Number(p.x ?? 0), Number(p.y ?? 0))), w = tx.w, b = bound(m, [-w / 2, -size, w / 2, size * 0.3]), z = this.depthFor(b, 0, null, true, c); this.item(tx.g, this.world(m, z), '#ffffff', c.o * (p.opacity ?? 1), {map: tx.t, id: -1, glow: true, cast: false}); this.note(b, z, z, true); return; }
    throw new Error('unknown tag ' + T);
  }
}
const rnd = (k: string) => random(k);
const texts = new Map<string, {t: THREE.Texture; g: THREE.BufferGeometry; w: number}>();
const textTexture = (s: string, size: number, fill: string) => { const k = s + size + fill; let e = texts.get(k); if (!e) { const q = 1.6, cv = document.createElement('canvas'), x = cv.getContext('2d')!, font = `700 ${size * q}px 'DejaVu Serif', serif`; x.font = font; const w = x.measureText(s).width / q + size * 0.5; cv.width = Math.ceil(w * q); cv.height = Math.ceil(size * 1.5 * q); x.font = font; x.fillStyle = fill; x.textAlign = 'center'; x.fillText(s, cv.width / 2, size * 1.1 * q); const t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; e = {t, w, g: new THREE.PlaneGeometry(w, size * 1.5).translate(0, size * (1.1 - 0.75), 0)}; texts.set(k, e); } return e; };

/* ---------- the renderer: one for the whole video ---------- */
type Engine = {canvas: HTMLCanvasElement; draw: (b: Build, cam: {x: number; y: number; zoom: number; yaw: number}) => void};
let engine: Engine | null = null;
const makeEngine = (W: number, HH: number): Engine => {
  const r = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, alpha: false}); r.setPixelRatio(1); r.setSize(W, HH, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.localClippingEnabled = true; r.autoClear = false;
  const rt = new THREE.WebGLRenderTarget(W, HH, {samples: 4}), scene = new THREE.Scene(), fog = new THREE.Fog('#888', 1, 2), cam = new THREE.PerspectiveCamera((2 * Math.atan(540 / D) * 180) / Math.PI, W / HH, 60, 9000);
  scene.add(new THREE.AmbientLight('#ffffff', 2.15)); const sun = new THREE.DirectionalLight('#ffffff', 1.5); sun.position.set(-620, 1150, 1050); sun.target.position.set(0, -200, -60); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, {left: -1250, right: 1250, top: 950, bottom: -750, near: 100, far: 3600}); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 3; sun.shadow.intensity = 0.62; scene.add(sun, sun.target); const fov0 = cam.fov, sun0 = sun.position.clone(), aim0 = sun.target.position.clone();
  const full = new THREE.PlaneGeometry(2, 2), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = (m: THREE.Material) => { const s = new THREE.Scene(); const q = new THREE.Mesh(full, m); q.frustumCulled = false; s.add(q); return s; };
  const skyM = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: {a: {value: new THREE.Color()}, b: {value: new THREE.Color()}, n: {value: null as THREE.Texture | null}, w: {value: new THREE.Vector4()}}, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 a,b; uniform sampler2D n; uniform vec4 w; varying vec2 u; void main(){ vec3 c=mix(b,a,u.y); vec2 d=(u-.5)*w.w*vec2(1.7,1.)+w.xy; float k=.6*texture2D(n,d*vec2(.55,1.5)).r+.4*texture2D(n,d*vec2(1.3,3.4)+.3).g; c+=w.z*(smoothstep(.47,.66,k)*.13-smoothstep(.5,.3,k)*.05); gl_FragColor=vec4(c,0.);}'}), skyS = quad(skyM);
  const N = 256, nd = new Uint8Array(N * N * 4); { const g = (s: number, n: number) => Array.from({length: n * n}, (_, i) => random(`n${s}${i}`)); const a = g(1, 8), b = g(2, 8), a2 = g(3, 16), b2 = g(4, 16), sm = (f: number[], n: number, x: number, y: number) => { const X = (x / N) * n, Y = (y / N) * n, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, e = (t: number) => t * t * (3 - 2 * t), q = (p: number, o: number) => f[(o % n) * n + (p % n)]; return (q(i, j) * (1 - e(u)) + q(i + 1, j) * e(u)) * (1 - e(v)) + (q(i, j + 1) * (1 - e(u)) + q(i + 1, j + 1) * e(u)) * e(v); }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; nd[i] = 255 * (sm(a, 8, x, y) * 0.65 + sm(a2, 16, x, y) * 0.35); nd[i + 1] = 255 * (sm(b, 8, x, y) * 0.65 + sm(b2, 16, x, y) * 0.35); nd[i + 2] = 255 * random('z' + i); nd[i + 3] = 255; } }
  const noise = new THREE.DataTexture(nd, N, N); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = noise.minFilter = THREE.LinearFilter; noise.needsUpdate = true; skyM.uniforms.n.value = noise;
  const gl = [0, 1].map(() => new THREE.WebGLRenderTarget(320, 180)), blur = (from: THREE.Texture, first: number, dx: number, dy: number) => new THREE.ShaderMaterial({depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: {t: {value: from}}, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D t; varying vec2 u; void main(){ float s=0.,w=0.; for(int i=-14;i<=14;i++){ float x=float(i)/14.,k=exp(-x*x*3.5); vec3 c=texture2D(t,u+vec2(${dx.toFixed(4)},${dy.toFixed(4)})*x).rgb; s+=k*(${first ? 'clamp(4.*(c.r-max(c.g,c.b))-1.3,0.,1.)*c.r' : 'c.r'}); w+=k; } gl_FragColor=vec4(vec3(s/w*1.7),1.); }`});
  const blurS = [quad(blur(rt.texture, 1, 0.085, 0)), quad(blur(gl[0].texture, 0, 0, 0.15))];
  const inkM = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {t: {value: rt.texture}, n: {value: noise}, g: {value: gl[1].texture}, kb: {value: new THREE.Vector4()}}, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D t,n,g; uniform vec4 kb; varying vec2 u; const vec2 px=vec2(1./1920.,1./1080.);
    float d(vec2 p,float a){return smoothstep(.004,.012,abs(texture2D(t,p).a-a));}
    void main(){ vec2 s=u*vec2(${W}.,${HH}.); vec3 q=texture2D(n,s/420.).rgb; vec2 p=u+(q.rg-.5)*7.*px; vec4 c=texture2D(t,p); float w=1.15+q.r*1.1; vec2 a=px*w,b=px*w*.72;
      float e=d(p+vec2(a.x,0.),c.a)+d(p-vec2(a.x,0.),c.a)+d(p+vec2(0.,a.y),c.a)+d(p-vec2(0.,a.y),c.a)+d(p+b,c.a)+d(p-b,c.a)+d(p+vec2(b.x,-b.y),c.a)+d(p-vec2(b.x,-b.y),c.a);
      e*=1.-kb.w*.85*(1.-smoothstep(.05,.3,distance(c.rgb,kb.rgb))); vec3 k=c.rgb; float l=dot(k,vec3(.32,.5,.18)); vec3 v=mix(vec3(l),k,.42); v=v*vec3(.84,.79,.68)+vec3(.115,.1,.075); 
      float h=smoothstep(.46,.2,l)*smoothstep(.25,.75,.5+.5*sin((s.x+s.y)*.62+q.g*3.)); v*=1.-.11*h; v*=.965+.07*texture2D(n,s/97.).b;
      float live=clamp(6.*(k.g-k.b)-1.15,0.,1.)*clamp(4.*(max(k.r,k.g)-.28),0.,1.); v=mix(v,k*1.03,live); float red=clamp(4.*(k.r-max(k.g,k.b))-1.3,0.,1.); v=mix(v,k,red);
      v=mix(v,vec3(.105,.09,.085),clamp(e/2.6,0.,1.)*mix(.94,.55,red)); vec3 r=texture2D(g,u).rgb; v=v*(1.-.35*clamp(r.r,0.,1.)*(1.-red))+vec3(r.r*.62,r.r*.07,r.r*.035); gl_FragColor=vec4(v,1.); }`}), ink = quad(inkM), kbU = inkM.uniforms.kb;
  const pools: Record<string, THREE.Material[]> = {}, count: Record<string, number> = {}, meshes: THREE.Mesh[] = [], shells: THREE.Mesh[] = [], shellM = new THREE.MeshBasicMaterial({colorWrite: false, transparent: true, side: THREE.DoubleSide});
  const mat = (i: Item, clips: THREE.Plane[][]) => { const kind = (i.map ? 'T' : i.c === 'vertex' ? 'V' : i.glow ? 'B' : 'L') + (i.clip ? 'c' : '') + (i.o < 0.995 ? 't' : ''), list = (pools[kind] ??= []), n = (count[kind] = (count[kind] ?? 0) + 1) - 1; let m = list[n] as THREE.MeshLambertMaterial;
    if (!m) { m = (i.glow || i.map ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial({vertexColors: i.c === 'vertex'})) as THREE.MeshLambertMaterial; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; if (i.map) m.map = i.map; list[n] = m; }
    if (i.map) { m.map = i.map; m.transparent = true; m.depthWrite = false; m.opacity = i.o; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.color.set('#fff'); }
    else { const clear = i.o < 0.995; m.transparent = clear; m.depthWrite = i.o > 0.5; m.opacity = Math.max(0.004, i.id); m.blendSrc = clear ? THREE.ConstantAlphaFactor : THREE.OneFactor; m.blendDst = clear ? THREE.OneMinusConstantAlphaFactor : THREE.ZeroFactor; m.blendAlpha = i.o; const own = i.id >= 0 && i.o > 0.35; m.blendSrcAlpha = own ? THREE.OneFactor : THREE.ZeroFactor; m.blendDstAlpha = own ? THREE.ZeroFactor : THREE.OneFactor; if (i.c !== 'vertex') m.color.set(i.c); m.side = i.side ? THREE.DoubleSide : THREE.FrontSide; m.polygonOffset = i.id < 0; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }
    m.clippingPlanes = i.clip ? clips[i.clip] : null; return m; };
  const starG = new THREE.BufferGeometry(), starM = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'attribute float w; void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=w*2.2;}', fragmentShader: 'void main(){float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(1.,.97,.86,smoothstep(1.,.15,d));}'}), starP = new THREE.Points(starG, starM); starP.frustumCulled = false; scene.add(starP);
  return {canvas: r.domElement, draw(b, c) {
    for (const k in count) count[k] = 0;
    b.items.forEach((i, n) => { let m = meshes[n]; if (!m) { m = new THREE.Mesh(); m.matrixAutoUpdate = false; meshes[n] = m; scene.add(m); } m.visible = true; m.geometry = i.g; m.material = mat(i, b.clips); m.matrix.copy(i.m); m.matrixWorldNeedsUpdate = true; m.castShadow = i.cast && !i.glow; m.receiveShadow = !i.glow; m.renderOrder = i.o < 0.995 || i.map || i.id < 0 ? n : 0; });
    for (let n = b.items.length; n < meshes.length; n++) meshes[n].visible = false;
    // a see-through group first writes only its depth, so that it shows its outside and not its insides
    let fronts = 0; const first = new Map<number, number>(); b.items.forEach((i, n) => { if (!i.gid || i.map || i.id < 0 || i.clip || i.o < i.go! * 0.95) return; if (!first.has(i.gid)) first.set(i.gid, n); let m = shells[fronts]; if (!m) { m = new THREE.Mesh(undefined, shellM); m.matrixAutoUpdate = false; shells.push(m); scene.add(m); } fronts++; m.visible = true; m.geometry = i.g; m.matrix.copy(i.m); m.matrixWorldNeedsUpdate = true; m.renderOrder = first.get(i.gid)! - 0.5; });
    for (let n = fronts; n < shells.length; n++) shells[n].visible = false;
    const st = b.stars, cnt = st.length / 4, pos = new Float32Array(cnt * 3), w = new Float32Array(cnt); for (let i = 0; i < cnt; i++) { pos.set(st.slice(i * 4, i * 4 + 3), i * 3); w[i] = st[i * 4 + 3]; } starG.setAttribute('position', new THREE.BufferAttribute(pos, 3)); starG.setAttribute('w', new THREE.BufferAttribute(w, 1)); starP.visible = cnt > 0; starP.renderOrder = -1;
    cam.position.set(-c.x * 1.6 + Math.sin(c.yaw) * D, c.y * 0.9 + 26, (D * Math.cos(c.yaw)) / c.zoom); cam.lookAt(-c.x * 0.75, c.y * 0.6 + 4, 0); const v = b.lens; cam.fov = v ? v.fov : fov0; cam.near = v ? 12 : 60; cam.far = v ? 30000 : 9000; if (v) { cam.position.set(v.p[0], v.p[1], v.p[2]); cam.up.set(Math.sin(v.roll), Math.cos(v.roll), Math.abs(v.p[0] - v.l[0]) + Math.abs(v.p[2] - v.l[2]) < 60 ? -1 : 0); cam.lookAt(v.l[0], v.l[1], v.l[2]); } else cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); const kb = v?.kabut ?? null, kv = kbU.value as THREE.Vector4; if (kb) { fog.color.set(kb[0]); fog.near = kb[1]; fog.far = kb[2]; scene.fog = fog; kv.set(fog.color.r, fog.color.g, fog.color.b, 1); } else { scene.fog = null; kv.set(0, 0, 0, 0); } if (v && kb) { const e = new THREE.Vector3(v.l[0] - v.p[0], v.l[1] - v.p[1], v.l[2] - v.p[2]).normalize(); (skyM.uniforms.w.value as THREE.Vector4).set(Math.atan2(e.x, -e.z) * 0.8, Math.asin(e.y) * 0.8, 1, (v.fov * Math.PI) / 180 * 0.8); } else (skyM.uniforms.w.value as THREE.Vector4).set(0, 0, 0, 1); const o = v ? new THREE.Vector3(v.l[0], 0, v.l[2]).lerp(new THREE.Vector3(v.p[0], 0, v.p[2]), 0.35) : null; sun.position.copy(sun0); sun.target.position.copy(aim0); if (o) { sun.position.add(o); sun.target.position.add(o); } const sky = b.sky ?? ['#8b8f93', '#8b8f93']; (skyM.uniforms.a.value as THREE.Color).set(sky[0]); (skyM.uniforms.b.value as THREE.Color).set(sky[1]);
    r.setRenderTarget(rt); r.clear(); r.render(skyS, flatCam); r.render(scene, cam); r.setRenderTarget(gl[0]); r.render(blurS[0], flatCam); r.setRenderTarget(gl[1]); r.render(blurS[1], flatCam); r.setRenderTarget(null); r.render(ink, flatCam); r.getContext().finish();
  }};
};
/** draw = the scene as it was drawn, q = its time and camera, i = its number (cameras swing left and right in turn) */
export const World: React.FC<{draw: (q: P) => React.ReactNode; q: P; i: number}> = ({draw, q, i}) => {
  const host = useRef<HTMLDivElement>(null), {width, height} = useVideoConfig();
  const b = useMemo(() => { frameNo++; sweep(); const x = new Build(); x.cur = {m: [1, 0, 0, 1, 0, 0], o: 1, fill: '#000000', stroke: 'none', sw: 1, cap: 'butt', base: 0, depth: 1, clip: 0, room: false, z: null}; x.walk(draw({...q, cam: {zoom: 1, x: 0, y: 0}})); return x; }, [draw, q]);
  useLayoutEffect(() => { engine ??= makeEngine(width, height); if (engine.canvas.parentNode !== host.current) { engine.canvas.style.cssText = `position:absolute;left:0;top:0;width:${width}px;height:${height}px`; host.current!.appendChild(engine.canvas); } engine.draw(b, {...q.cam, yaw: (i % 2 ? 1 : -1) * (0.075 - 0.15 * q.p)}); }, [b, q, i, width, height]);
  return <><div ref={host} style={{position: 'absolute', inset: 0}} />{b.overlay}</>;
};
