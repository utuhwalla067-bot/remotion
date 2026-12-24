/** Ready-made places: each has a far, middle, main and near layer that move apart with the camera. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {S, R, many, ip, P, SERIF, Layer, Sky, Hills, Rain, Splashes, Clouds, Sun, Conifer, Fern, DryBush, Rock, Mesa, Cracks, Fish, at} from './lib';

type Set = P & {children?: React.ReactNode; back?: React.ReactNode; front?: React.ReactNode; gy?: number};
export const DUST = '245,205,150', GREY = ['#24344c', '#31445e', '#1b2940'];
export const Desert = ({cam, t, children, back, front, gy = 880, dusk}: Set & {dusk?: boolean}) => (<>
  <Sky a={dusk ? '#6b3a5c' : '#e39a55'} b={dusk ? '#f0a35e' : '#f8dea6'} />
  <Layer cam={cam} depth={0.25} fog={DUST}><Sun x={1450} y={dusk ? 520 : 250} r={120} t={t} /><Mesa x={260} y={760} s={1.1} c="#d18a5c" /><Mesa x={1700} y={770} s={1.4} c="#cd8455" /><Hills y={760} c="#cf8858" k="de1" h={120} /></Layer>
  <Layer cam={cam} depth={0.6} fog={DUST}><Mesa x={1080} y={830} s={0.9} c="#b4633c" /><Hills y={820} c="#b4633c" k="de2" h={70} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={gy} c="#98492d" k="de3" h={34} w={400} /><Cracks y={gy + 40} c="#6f2f1c" /><DryBush x={130} y={gy + 24} s={1.1} t={t} /><DryBush x={1800} y={gy + 14} s={0.9} t={t} />{children}</Layer>
  <Layer cam={cam} depth={1.35}><Rock x={-10} y={1090} s={1.3} c="#5e2a1b" /><Rock x={1930} y={1100} s={1.5} c="#5e2a1b" />{front}</Layer>
</>);
export const Wet = ({cam, t, children, back, front, gy = 880, rain = 200, o = 0.42, dark}: Set & {rain?: number; o?: number; dark?: boolean}) => { const f = Math.max(0, S(t * 2.3) * S(t * 3.7)) ** 8; return (<>
  <Sky a={dark ? '#0a1220' : '#1d3040'} b={dark ? '#33506a' : '#7fa29a'} />
  <Layer cam={cam} depth={0.3}><Clouds t={t} cs={dark ? GREY : ['#3a5060', '#48606c', '#2f4452']} /><Hills y={770} c="#35565c" k="we1" h={150} /></Layer>
  <Layer cam={cam} depth={0.6}><Conifer x={210} y={840} s={0.8} t={t * 2} /><Conifer x={1690} y={840} s={0.95} t={t * 2} /><Hills y={830} c="#33594a" k="we2" h={50} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={gy} c="#3d4f37" k="we3" h={30} w={400} />{children}<Splashes t={t} y={gy + 30} /></Layer>
  <Layer cam={cam} depth={1.35}><Fern x={60} y={1110} s={1.2} t={t} c="#234b38" /><Fern x={1850} y={1110} s={1.3} t={t} c="#234b38" />{front}</Layer>
  {rain ? <Rain t={t} n={rain} o={o} /> : null}<AbsoluteFill style={{background: '#dceaff', opacity: dark ? f * 0.4 : 0}} />
</>); };
export const Green = ({cam, t, children, back, front, gy = 880, dawn, night}: Set & {dawn?: boolean; night?: boolean}) => (<>
  <Sky a={night ? '#0a1030' : dawn ? '#3c4f86' : '#6fb6cf'} b={night ? '#2d4470' : dawn ? '#ffc786' : '#e9f0c4'} t={t} stars={night} />
  <Layer cam={cam} depth={0.25}>{night ? <Sun x={1500} y={230} r={80} t={t} c="#e8eeff" /> : <Sun x={960} y={dawn ? ip(t, [0, 9], [720, 480]) : 230} r={dawn ? 170 : 110} t={t} />}<Hills y={750} c={night ? '#22355a' : '#8a9f8a'} k="gr1" h={200} /></Layer>
  <Layer cam={cam} depth={0.6}>{many(8, (i) => <Conifer x={40 + i * 265} y={835} s={0.6 + R('gc' + i) * 0.4} t={t} c={night ? ['#1d3f43', '#18363a'] : undefined} />)}<Hills y={830} c={night ? '#1f3d3c' : '#5f8a4d'} k="gr2" h={50} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={gy} c={night ? '#182f30' : '#3f6b3b'} k="gr3" h={30} w={400} />{children}</Layer>
  <Layer cam={cam} depth={1.35}><Fern x={40} y={1110} s={1.3} t={t} c={night ? '#0f2224' : '#24502f'} /><Fern x={1880} y={1110} s={1.4} t={t} c={night ? '#0f2224' : '#24502f'} />{front}</Layer>
</>);
export const Deep = ({cam, t, children, back, front, m = 0}: Set & {m?: number}) => (<>
  <Sky a="#3fa9b8" b="#0d3a5e" /><AbsoluteFill style={{background: 'linear-gradient(#6d6a48, #3b3a2c)', opacity: m}} />
  <Layer cam={cam} depth={0.3}><Hills y={850} c="#1b5e78" k="se1" h={260} />{many(5, (i) => <Fish x={((i * 420 + t * 50) % 2300) - 150} y={260 + i * 60} s={0.5} t={t} c="#2f7f94" />)}</Layer>
  <Layer cam={cam} depth={0.65}><Hills y={890} c="#1a4f66" k="se2" h={120} />{back}</Layer>
  <Layer cam={cam} depth={1}><Hills y={930} c="#c2a26e" k="se3" h={30} w={420} />{children}</Layer>
  <AbsoluteFill style={{background: '#5d5a3c', opacity: m * 0.45}} />
  <Layer cam={cam} depth={1.4}>{many(7, (i) => <path d={`M${i * 320 - 60} 1120 q ${S(t + i) * 26} -90 ${10 + S(t + i) * 40} -${150 + R('kg' + i) * 90}`} stroke="#0c2c3f" strokeWidth={26} fill="none" strokeLinecap="round" />)}{front}</Layer>
</>);
export const Pool = ({t, x, y, w, c = '#3d8fa3'}: {t: number; x: number; y: number; w: number; c?: string}) => <g transform={`translate(${x} ${y})`}><ellipse rx={w} ry={w * 0.13} fill="#6f2f1c" /><ellipse cy={5} rx={w * 0.95} ry={w * 0.112} fill={c} />{[0, 1, 2].map((i) => { const q = (t * 0.25 + i / 3) % 1; return <ellipse key={i} cy={6} rx={w * 0.85 * q} ry={w * 0.1 * q} fill="none" stroke="#d6f3ff" strokeWidth={3} opacity={0.6 * (1 - q)} />; })}</g>;
export const Big: React.FC<{lines: [string, number, number, string?][]; t: number; y?: number}> = ({lines, t, y = 0}) => <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: SERIF, color: '#fff', fontWeight: 700, textShadow: '0 6px 24px #000', translate: `0px ${y}px`}}>{lines.map(([s, a, size, c]) => <div key={s} style={{fontSize: size, color: c, scale: String(ip(t, [a, a + 0.14, a + 0.3], [1.5, 0.96, 1])), opacity: ip(t, [a, a + 0.12], [0, 1])}}>{s}</div>)}</AbsoluteFill>;
export const pop = (t: number, a: number) => ip(t, [a, a + 0.18, a + 0.34, a + 0.5], [0, 1.12, 0.96, 1]);
export const Board = ({cam, children, a = '#33284a', b = '#1c1830'}: Set & {a?: string; b?: string}) => (<><Sky a={a} b={b} /><Layer cam={cam} depth={0.8}>{children}</Layer></>);
export const Sauropod = ({x, y, s, t}: {x: number; y: number; s: number; t: number}) => at(x, y, s, <><path d={`M-200 -200 Q-420 -180 -640 ${-60 + S(t) * 30} Q-420 -130 -180 -110Z`} fill="#1a2436" /><path d={`M-240 -60 Q-260 -260 -20 -280 Q160 -290 240 -420 Q300 -560 ${330 + S(t * 0.8) * 14} -700 Q360 -740 420 -716 L440 -690 Q400 -680 372 -668 Q360 -420 270 -250 Q240 -120 170 -80 L170 0 H110 L100 -80 H-120 L-124 0 H-190 L-200 -60Z`} fill="#1a2436" /></>);
