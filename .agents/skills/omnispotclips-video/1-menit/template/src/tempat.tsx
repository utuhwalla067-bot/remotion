/** Upright places and helpers. Ground at y = GY; big words between y 300 and 900; captions near 1440; nothing important below 1560. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Clouds, Conifer, Cracks, DryBush, Fern, Hills, ip, Layer, many, Mesa, P, R, Rain, S, Sky, Splashes, Sun} from './lib';
import tl from './timeline.json';

export const FONT = "'Inter Display','DejaVu Sans',sans-serif", GY = 1270;
const DUST = '245,205,150', GREY = ['#24344c', '#31445e', '#1b2940'];
/** wide 1920x1080 art, enlarged to cover the upright screen */
export const Tall: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(1.78)', transformOrigin: '0 0', left: -300}}>{children}</div>;
export const Txt: React.FC<{x: number; y: number; size: number; c: string; k: number; children: React.ReactNode}> = ({x, y, size, c, k, children}) => k <= 0 ? null : <text x={0} y={0} transform={`translate(${x} ${y}) scale(${k})`} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} stroke="#0b1220" strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
export const Top: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute'}}>{children}</svg>;
type Set = P & {children?: React.ReactNode; back?: React.ReactNode};
type Bite = {w: string; a: number; b: number}[];
/** seconds into the scene at which a word of the narration starts; the first letters are enough */
export const said = (scene: string, word: string) => {
  const i = tl.scenes.findIndex((s) => s.name === scene), a = tl.scenes[i].start, b = tl.scenes[i + 1]?.start ?? tl.duration;
  const hit = (tl.bites as Bite[]).flat().find((w) => w.a >= a && w.a < b && w.w.toLowerCase().startsWith(word));
  if (!hit) throw new Error(`${scene}: "${word}" is not spoken`);
  return hit.a - a;
};
export const Dry = ({cam, t, children, back, sun = 420}: Set & {sun?: number}) => (<>
  <Sky a="#6b3a5c" b="#f3ab62" />
  <Layer cam={cam} depth={0.25} fog={DUST}><Sun x={760} y={sun} r={150} t={t} /><Mesa x={170} y={1130} s={1.7} c="#d18a5c" /><Mesa x={980} y={1140} s={2.1} c="#cd8455" /><Hills y={1130} c="#cf8858" k="de1" h={140} /></Layer>
  <Layer cam={cam} depth={0.6} fog={DUST}><Mesa x={600} y={1200} s={1.1} c="#b4633c" /><Hills y={1190} c="#b4633c" k="de2" h={80} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={GY - 20} c="#98492d" k="de3" h={34} w={400} /><g transform="translate(-300 0)"><Cracks y={GY + 60} c="#6f2f1c" n={26} /></g><DryBush x={70} y={GY + 10} s={1.3} t={t} /><DryBush x={1010} y={GY} s={1} t={t} />{children}</Layer></>);
export const Storm = ({cam, t, children, back, dark = true, n = 260}: Set & {dark?: boolean; n?: number}) => { const f = Math.max(0, S(t * 2.3) * S(t * 3.7)) ** 8; return (<>
  <Sky a={dark ? '#0a1220' : '#22384a'} b={dark ? '#3a5b76' : '#86a89f'} />
  <Layer cam={cam} depth={0.3}><Clouds t={t} cs={GREY} y={150} /><Clouds t={t + 9} cs={GREY} y={330} n={11} /><Hills y={1130} c="#35565c" k="we1" h={190} /></Layer>
  <Layer cam={cam} depth={0.6}><Conifer x={110} y={1210} s={1.2} t={t * 2} /><Conifer x={985} y={1210} s={1.45} t={t * 2} /><Hills y={1200} c="#33594a" k="we2" h={60} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={GY - 20} c="#2f4a37" k="we3" h={30} w={400} />{children}<g transform="translate(-300 0)"><Splashes t={t} y={GY + 40} /></g></Layer>
  <Tall><Rain t={t} n={n} o={0.5} /></Tall><AbsoluteFill style={{background: '#dceaff', opacity: dark ? f * 0.4 : 0}} /></>); };
export const Lush = ({cam, t, children, back}: Set) => (<>
  <Sky a="#3c4f86" b="#ffc786" />
  <Layer cam={cam} depth={0.25}><Sun x={540} y={ip(t, [0, 5], [820, 560])} r={230} t={t} /><Hills y={1110} c="#8a9f8a" k="gr1" h={220} /></Layer>
  <Layer cam={cam} depth={0.6}>{many(6, (i) => <Conifer x={10 + i * 212} y={1210} s={0.95 + R('gc' + i) * 0.5} t={t} />)}<Hills y={1200} c="#5f8a4d" k="gr2" h={50} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={GY - 20} c="#3f6b3b" k="gr3" h={30} w={400} />{children}{many(6, (i) => <Fern x={-20 + i * 220} y={1680 + (i % 2) * 60} s={1.1} t={t + i} c="#2c5a36" />)}</Layer></>);
export const Pool = ({t, x, y, w}: {t: number; x: number; y: number; w: number}) => <g transform={`translate(${x} ${y})`}><ellipse rx={w} ry={w * 0.13} fill="#6f2f1c" /><ellipse cy={5} rx={w * 0.95} ry={w * 0.112} fill="#3d8fa3" />{[0, 1, 2].map((i) => { const q = (t * 0.25 + i / 3) % 1; return <ellipse key={i} cy={6} rx={w * 0.85 * q} ry={w * 0.1 * q} fill="none" stroke="#d6f3ff" strokeWidth={3} opacity={0.6 * (1 - q)} />; })}</g>;
