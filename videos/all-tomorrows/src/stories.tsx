// One little paper-theatre story per creature. p runs 0..1 over the narration of that creature, t is seconds.
import React from 'react';
import {Img, staticFile, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {S, R, many, at, Ground, Ship, Planet, Towers, Skull, Limb, Galaxy, Net} from './art';
import sprites from './sprites.json';

export const K = (p: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
const L = (a: number, b: number, k: number) => a + (b - a) * k;

// a cut-out standing with its feet at (x, y)
type CutProps = {n: string | number; x: number; y: number; h: number; r?: number; flip?: boolean; sx?: number; sy?: number; o?: number; gray?: number; dark?: number; origin?: string};
const Cut: React.FC<CutProps> = ({n, x, y, h, r = 0, flip, sx = 1, sy = 1, o = 1, gray = 0, dark = 1, origin = '50% 92%'}) => {
  const [W, H] = (sprites as unknown as Record<string, number[]>)[String(n)];
  const w = (h * W) / H;
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  if (o <= 0.01 || h < 4) return null;
  // every figure breathes, and lands with a small overshoot when the shot opens
  const phase = (x % 97) / 15;
  const breath = Math.sin((Math.floor((frame / fps) * 12) / 12) * 2.1 + phase);
  const enter = spring({frame: frame - 6 - (Math.round(x) % 5) * 2, fps, config: {damping: 11, stiffness: 130, mass: 0.7}});
  return <Img src={staticFile(`cut/${n}.webp`)} style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, maxWidth: 'none', opacity: o, transformOrigin: origin, transform: `translateY(${(1 - enter) * 60}px) rotate(${r + breath * 0.5}deg) scale(${(flip ? -1 : 1) * sx * (0.82 + 0.18 * enter) * (1 - breath * 0.006)}, ${sy * (0.82 + 0.18 * enter) * (1 + breath * 0.011)})`, filter: gray || dark !== 1 ? `grayscale(${gray}) brightness(${dark})` : undefined}} />;
};
// drawn paper props, with a soft paper shadow
const Svg: React.FC<{children: React.ReactNode; o?: number; flat?: boolean}> = ({children, o = 1, flat}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, opacity: o, filter: flat ? undefined : 'drop-shadow(5px 8px 7px rgba(0,0,0,0.45))'}}>{children}</svg>
);
const Txt = ({x, y, s, c = '#fff1c8', size = 90, o = 1}: {x: number; y: number; s: string; c?: string; size?: number; o?: number}) => <text x={x} y={y} fontSize={size} fill={c} opacity={o} fontFamily="DejaVu Sans" fontWeight={700} textAnchor="middle">{s}</text>;
const Heart = ({x, y, k = 1, o = 1}: {x: number; y: number; k?: number; o?: number}) => <path transform={`translate(${x} ${y}) scale(${k})`} opacity={o} d="M0 30 C-60 -10 -40 -55 0 -25 C40 -55 60 -10 0 30Z" fill="#ff5a6a" stroke="#fff0d8" strokeWidth={5} />;
const Orb = ({x, y, r, c = '#ffd24a', o = 1}: {x: number; y: number; r: number; c?: string; o?: number}) => <circle cx={x} cy={y} r={r} fill={c} stroke="#fff4d8" strokeWidth={5} opacity={o} />;
const Rock = ({x, y, r}: {x: number; y: number; r: number}) => <path d={`M${x - r} ${y} l${r * 0.6} ${-r * 0.8} l${r} ${r * 0.1} l${r * 0.5} ${r * 0.8} l${-r * 0.8} ${r * 0.5} l${-r} ${-r * 0.1}Z`} fill="#6a5a50" />;
const Grow = ({k, y = 890, children}: {k: number; y?: number; children: React.ReactNode}) => <g transform={`translate(0 ${y}) scale(1 ${Math.max(0.001, k)}) translate(0 ${-y})`}>{children}</g>;
const Hut = ({x, k, c = '#8a5a3a'}: {x: number; k: number; c?: string}) => at(x, 880, k, <><path d="M-80 0 V-110 H80 V0Z" fill={c} /><path d="M-115 -100 L0 -210 L115 -100Z" fill="#c8904a" /><path d="M-22 0 V-62 H22 V0Z" fill="#2a1a10" /></>);
const bob = (t: number, i = 0, a = 8, v = 2.2) => S(t * v + i) * a;

type Story = (p: number, t: number) => React.ReactNode;

export const STORY: Record<string, Story> = {
  crowd: (p, t) => <>{[[22, 260, 470], [24, 700, 560], [29, 1100, 430], [49, 1500, 470], [47, 1780, 620]].map(([n, x, h], i) => { const k = K(p, i * 0.14, i * 0.14 + 0.16); return <Cut key={i} n={n} x={x} y={900 + (1 - k) * 500 + bob(t, i, 6)} h={h} r={bob(t, i * 2, 2, 1.4)} />; })}</>,
  starman: (p, t) => <><Svg>{many(16, (i) => <Txt x={120 + R('st' + i) * 1700} y={100 + R('su' + i) * 380} s="✦" size={30 + R('sv' + i) * 40} o={K(p, i / 30, i / 30 + 0.1) * (0.7 + 0.3 * S(t * 3 + i))} />)}</Svg>
    <Cut n={9} x={960} y={910} h={L(420, 780, K(p, 0, 0.4)) + bob(t, 0, 5)} />
    <Cut n={9} x={430} y={900} h={430 * K(p, 0.4, 0.55)} /><Cut n={9} x={1500} y={900} h={430 * K(p, 0.55, 0.7)} flip />
    <Svg>{many(3, (i) => at(L(960, 2100, K(p, 0.6 + i * 0.08, 0.9 + i * 0.05)), L(520, 90 + i * 110, K(p, 0.6 + i * 0.08, 0.9 + i * 0.05)), 0.9, <Ship t={t} />))}</Svg></>,
  qu: (p, t) => <><Cut n={16} x={960} y={L(-60, 880, K(p, 0, 0.35)) + bob(t, 0, 14, 1.3)} h={720} r={bob(t, 1, 2, 0.8)} />
    <Svg>{many(10, (i) => <line x1={960} y1={420} x2={960 + Math.cos(i * 0.63 + t * 0.4) * 900} y2={460 + S(i * 0.63 + t * 0.4) * 560} stroke="#d8a0ff" strokeWidth={5} strokeDasharray="30 40" strokeDashoffset={-t * 90} opacity={K(p, 0.35, 0.55)} />)}{many(6, (i) => <Txt x={200 + i * 310} y={830 + bob(t, i, 16)} s="🧬" size={70} o={K(p, 0.5 + i * 0.05, 0.6 + i * 0.05)} />)}</Svg></>,
  worm: (p, t) => { const dive = K(p, 0.22, 0.5); return <><Svg flat><Orb x={1650} y={70} r={70} c="#ff9a3a" />{many(6, (i) => { const q = (t * 0.7 + i / 6) % 1; return <line x1={1650 - q * 900 - i * 70} y1={70 + q * 170} x2={1610 - q * 900 - i * 70} y2={90 + q * 170} stroke="#ffd060" strokeWidth={12} strokeLinecap="round" opacity={1 - q * 0.5} />; })}</Svg>
    <Cut n={20} x={960 + bob(t, 0, 70, 0.7)} y={L(330, 930, dive)} h={L(300, 560, dive)} r={bob(t, 0, 7, 1.8)} sx={1 + bob(t, 0, 0.05, 3.6)} sy={1 - bob(t, 0, 0.04, 3.6)} />
    <Svg>{many(14, (i) => { const q = (t * 0.9 + R('dg' + i)) % 1; return <Rock x={720 + R('dh' + i) * 480 + (i % 2 ? 1 : -1) * q * 180} y={880 - S(q * Math.PI) * 140} r={10 + R('di' + i) * 14} />; })}
</Svg>
      {p > 0.7 ? many(2, (i) => <Cut key={i} n={20} x={i ? 1560 : 360} y={820} h={220 * K(p, 0.7, 0.85)} r={(i ? -1 : 1) * 70} />) : null}</>; },
  titan: (p, t) => { const ice = K(p, 0.72, 0.92); const x = L(300, 820, K(p, 0, 0.4));
    return <><Cut n={22} x={1560} y={860} h={330} gray={ice} o={1 - 0.8 * ice} r={bob(t, 2, 2)} /><Cut n={22} x={x} y={920 + Math.abs(bob(t, 0, 14, 3)) * -K(1 - p, 0.6, 1)} h={720} r={bob(t, 0, 2.5, 1.5)} gray={ice} o={1 - 0.75 * ice} />
    <Svg>{many(5, (i) => { const k = K(p, 0.35 + i * 0.06, 0.4 + i * 0.06); return <path d={`M${1180 - 0} ${880 - i * 78} h${i === 4 ? 90 : 130} v-74 h${i === 4 ? -90 : -130}Z`} transform={`translate(${i % 2 * 14} ${(1 - k) * -500})`} fill={['#c4673f', '#d8a050', '#8a6a4a'][i % 3]} opacity={k} />; })}
      {ice > 0 ? <><rect x={-20} y={920 - ice * 120} width={1960} height={300} fill="#e8f4ff" opacity={0.92} />{many(120, (i) => <circle cx={(R('sn' + i) * 1980 + bob(t, i, 30)) % 1920} cy={(R('so' + i) * 1080 + t * 190) % 1080} r={4 + R('sp' + i) * 7} fill="#fff" opacity={ice} />)}</> : null}</Svg></>; },
  predator: (p, t) => { const stalk = K(p, 0.15, 0.5), chase = K(p, 0.55, 0.95); const run = chase > 0 && chase < 1 ? Math.abs(S(t * 9)) * 45 : 0;
    return <><Cut n={25} x={L(1150, 2150, chase)} y={910 - run} h={560} r={chase > 0 ? 9 : p < 0.45 ? bob(t, 0, 5, 3) : 0} flip={p > 0.45} />
    <Cut n={24} x={L(-300, 430, stalk) + chase * 1250} y={920 - run * 1.2} h={660} r={chase > 0 ? 8 : bob(t, 1, 1.5)} sy={1 - 0.14 * stalk * (1 - K(p, 0.52, 0.58))} />
    <Svg>{p > 0.45 && p < 0.62 ? <Txt x={1150} y={300} s="!" size={220} c="#ffd24a" /> : null}</Svg></>; },
  mantelope: (p, t) => { const sing = K(p, 0.2, 0.35) * (1 - K(p, 0.68, 0.8)), fade = K(p, 0.7, 0.95);
    return <><Cut n={27} x={1540} y={830} h={300} flip o={1 - fade} r={bob(t, 3, 2)} /><Cut n={27} x={L(500, 760, K(p, 0, 0.25))} y={930} h={700} r={-6 * sing + bob(t, 0, 1.5, 1.2)} gray={fade} o={1 - 0.7 * fade} dark={1 - 0.3 * fade} />
    <Svg>{many(9, (i) => { const q = (t * 0.28 + i / 9) % 1; return <Txt x={790 + q * 620 + S(q * 9 + i) * 40} y={360 - q * 300} s={i % 2 ? '♪' : '♫'} size={70 + (i % 3) * 24} o={sing * (1 - q)} />; })}</Svg></>; },
  swimmer: (p, t) => { const q = (t * 0.085) % 1; const x = L(-200, 2100, q);
    return <><Svg>{many(8, (i) => at(((2200 - (t * (150 + i * 14) + i * 290) % 2400)), 220 + i * 80 + bob(t, i, 26), 0.8, <><path d="M-46 0 Q0 -34 46 0 Q0 34 -46 0Z" fill="#ffb04a" /><path d="M42 0 l40 -26 v52Z" fill="#ff8a3a" /></>))}</Svg>
    <Cut n={29} x={x} y={820 + S(t * 1.5) * 190} h={600} r={62 + Math.cos(t * 1.5) * 20} origin="50% 50%" /><Cut n={29} x={2150 - x} y={420 + bob(t, 2, 60)} h={270} r={-62 + bob(t, 1, 14)} flip origin="50% 50%" />
    <Svg>{p > 0.75 ? <Txt x={960} y={220} s="?" size={160} o={K(p, 0.75, 0.82)} /> : null}</Svg></>; },
  herder: (p, t) => { const g = K(p, 0.25, 0.6), city = K(p, 0.5, 0.75), cage = K(p, 0.76, 0.9);
    return <><Svg><Grow k={city}><Towers t={t} c="#2f4a38" lit="#d8ff9a" base={890} /></Grow></Svg>
    <Cut n="man" x={L(620, 1450, K(p, 0.6, 0.76))} y={915} h={L(440, 330, g)} r={bob(t, 0, 2, 1.6) * (1 - cage)} />
    <Cut n="lizard" x={L(1180, 640, K(p, 0.6, 0.76))} y={915} h={L(230, 640, g)} flip={p > 0.68} r={g > 0.9 ? -10 * K(p, 0.55, 0.65) : bob(t, 1, 2)} />
    <Svg>{many(8, (i) => <rect x={1225 + i * 62} y={L(-700, 500, cage)} width={20} height={420} fill="#2a1c12" />)}<rect x={1205} y={L(-720, 480, cage)} width={490} height={34} fill="#4a321e" />
      {p < 0.3 ? <Txt x={880} y={480 + bob(t, 0, 10)} s="♥" c="#ff6a7a" size={90} o={1 - K(p, 0.22, 0.3)} /> : null}</Svg></>; },
  saurian: (p, t) => <><Svg>{at(L(-200, 2100, (t * 0.07) % 1), 190 + bob(t, 0, 20), 1.1, <Ship t={t} c="#d8ff9a" />)}</Svg><Cut n={71} x={L(300, 960, K(p, 0, 0.3))} y={915 - Math.abs(bob(t, 0, 10, 4)) * (p < 0.3 ? 1 : 0)} h={720} r={bob(t, 0, 1.5)} />
    <Svg>{many(3, (i) => <g transform={`translate(${1380 + i * 140} ${760 - i * 120})`} opacity={K(p, 0.45 + i * 0.14, 0.52 + i * 0.14)}><Orb x={0} y={0} r={62} c="#3a6a4a" /><Txt x={0} y={24} s={['⚙', '📖', '🚀'][i]} size={66} /></g>)}</Svg></>,
  colonial: (p, t) => { const sheet = K(p, 0.02, 0.3); const beat = 1 + S(t * 2.4) * 0.025;
    return <><Svg><defs><pattern id="flesh" patternUnits="userSpaceOnUse" width={620} height={877} x={0} y={bob(t, 0, 6)}><image href={staticFile('cut/flesh.webp')} width={620} height={877} /></pattern></defs>
      <g transform={`translate(960 920) scale(${L(0.25, 1, sheet)} ${L(0.15, 1, sheet) * beat}) translate(-960 -920)`}><path d="M-80 920 Q120 560 420 640 Q640 470 960 580 Q1220 450 1500 610 Q1820 540 2000 920 V1100 H-80Z" fill="url(#flesh)" stroke="#f6ecd4" strokeWidth={16} /></g>
      {many(3, (i) => <g key={i} opacity={K(p, 0.35, 0.45)}><path d={`M${330 + i * 620} -20 h90 v230 h-90Z`} fill="#4a3458" />{many(3, (k) => { const q = (t * 0.6 + k / 3 + i * 0.2) % 1; return <ellipse cx={375 + i * 620} cy={220 + q * 420} rx={20} ry={30} fill="#9ac84a" opacity={1 - K(q, 0.85, 1)} />; })}</g>)}</Svg></>; },
  flyer: (p, t) => { const flap = S(t * 6); return <><Cut n={39} x={L(200, 1500, p) + bob(t, 0, 40, 0.9)} y={780 + bob(t, 0, 90, 1.1)} h={620} r={38 + flap * 7} sx={1 - Math.abs(flap) * 0.1} origin="50% 70%" />
    <Cut n={39} x={L(1900, 300, p)} y={430 + bob(t, 2, 50)} h={240} r={-38 - flap * 8} flip origin="50% 70%" /><Cut n={39} x={(t * 90) % 2200 - 100} y={620 + bob(t, 4, 40)} h={170} r={38 + S(t * 7) * 9} origin="50% 70%" />
    <Svg>{p > 0.5 ? <Heart x={L(200, 1500, p) + 170} y={300 + bob(t, 0, 90, 1.1)} k={1.3 + S(t * 9) * 0.25} o={K(p, 0.5, 0.6)} /> : null}</Svg></>; },
  lopsider: (p, t) => { const drag = L(520, 1300, K(p, 0.15, 0.95)); return <><Svg>{many(7, (i) => { const q = (t * 1.3 + i / 7) % 1; return <Rock x={150 + i * 270} y={-60 + Math.min(1, q * q * 1.5) * 940} r={30 + (i % 3) * 12} />; })}</Svg>
    <Cut n={45} x={drag} y={920} h={620} sy={1 - 0.2 * K(p, 0, 0.2) - Math.abs(S(t * 1.8)) * 0.05} sx={1 + 0.14 * K(p, 0, 0.2) + Math.abs(S(t * 1.8)) * 0.04} />
    <Svg>{many(4, (i) => <Txt x={460 + i * 330} y={170 + ((t * 80 + i * 30) % 90)} s="⬇" size={90} c="#ffd9a0" o={1 - K(p, 0.3, 0.4)} />)}</Svg></>; },
  strider: (p, t) => { const hunt = K(p, 0.5, 0.75), fall = K(p, 0.7, 0.85);
    return <><Cut n={47} x={L(1750, 1150, p)} y={880} h={430} r={bob(t, 1, 3, 2) + 88 * K(p, 0.82, 0.95)} flip gray={fall} />
    <Cut n={47} x={L(250, 850, K(p, 0, 0.7))} y={920} h={780} r={bob(t, 0, 3, 1.8) * (1 - fall) + 82 * fall} gray={fall} o={1 - 0.5 * K(p, 0.9, 1)} />
    <Cut n={24} x={L(-350, 470, hunt)} y={930 - Math.abs(S(t * 8)) * 30 * (hunt < 1 ? hunt : 0)} h={480} r={bob(t, 2, 2)} /></>; },
  parasite: (p, t) => { const jump = K(p, 0.2, 0.34), friends = K(p, 0.66, 0.8); const suck = jump * (1 - friends);
    return <><Cut n={25} x={1080} y={920} h={700} r={suck * bob(t, 0, 4, 9)} gray={suck * 0.6} dark={1 - suck * 0.2} />
    <Cut n={49} x={L(420, 990, jump)} y={L(900, 560, jump) - S(jump * Math.PI) * 260} h={330} r={30 * jump * (1 - friends) + bob(t, 1, 3, 4)} sx={1 + suck * bob(t, 0, 0.08, 7)} sy={1 + suck * bob(t, 0, 0.08, 7)} />
    <Svg>{many(6, (i) => { const q = (t * 0.8 + i / 6) % 1; return <circle cx={L(1120, 1000, q)} cy={L(520, 400, q) - S(q * 3) * 40} r={16} fill="#d8202a" opacity={suck * (1 - q)} />; })}{many(5, (i) => <Heart x={780 + i * 130} y={240 - bob(t, i, 26)} k={1.2} o={friends} />)}</Svg></>; },
  hedonist: (p, t) => <>
    <Svg>{many(3, (i) => { const q = (t * 0.33 + i / 3) % 1; return <circle cx={[420, 1500, 1640][i]} cy={440 + Math.min(1, q * q * 2.2) * 500} r={38} fill={i % 2 ? '#e8702a' : '#d8402a'} stroke="#fff0d8" strokeWidth={5} />; })}</Svg>
    <Cut n={53} x={960 + bob(t, 0, 140, 0.45)} y={940 - Math.abs(bob(t, 0, 18, 1.8))} h={660} r={bob(t, 0, 4, 1.8)} flip={Math.cos(t * 0.45) < 0} />
    <Svg>{p > 0.1 && p < 0.6 ? <Txt x={1280} y={330 + bob(t, 0, 16)} s="♪ ♫" size={100} /> : null}
      {many(3, (i) => { const q = (t * 0.3 + i / 3) % 1; return <Txt x={1150 + q * 160 + i * 20} y={420 - q * 240} s="z" size={60 + q * 80} o={K(p, 0.68, 0.75) * (1 - q)} />; })}</Svg></>,
  temptor: (p, t) => { const root = K(p, 0.1, 0.45); return <><Cut n="mound" x={960} y={L(1010, 960, root)} h={L(380, 800, root)} sy={1 + bob(t, 0, 0.018, 1.6)} />
    <Svg flat><path d="M520 930 Q960 850 1400 930 V1100 H520Z" fill="#4a2a3a" /></Svg>
    {many(3, (i) => { const a = t * 0.8 + i * 2.1; const x = 960 + Math.cos(a) * 620; return <Cut key={i} n="male" x={x} y={930 + S(a) * 50 - Math.abs(S(t * 8 + i)) * 26} h={230} flip={S(a) < 0} o={K(p, 0.3 + i * 0.08, 0.38 + i * 0.08)} />; })}
    <Svg>{many(3, (i) => { const a = t * 0.8 + i * 2.1; return <circle cx={960 + Math.cos(a) * 560} cy={840 + S(a) * 50} r={26} fill="#d8402a" stroke="#fff0d8" strokeWidth={5} opacity={K(p, 0.5, 0.6)} />; })}{p > 0.65 ? many(4, (i) => <Heart x={720 + i * 160} y={220 + bob(t, i, 24)} o={K(p, 0.65, 0.75)} />) : null}</Svg></>; },
  bonecrusher: (p, t) => { const chomp = p < 0.4 ? Math.abs(S(t * 5)) : 0;
    return <><Svg>{[300, 620, 1300, 1620].map((x, i) => <Hut key={i} x={x} k={K(p, 0.5 + i * 0.06, 0.58 + i * 0.06)} />)}<Grow k={K(p, 0.76, 0.9)} y={880}><path d="M820 880 V520 h50 v-40 h40 v40 h100 v-40 h40 v40 h50 V880Z" fill="#7a6050" /></Grow></Svg>
    <Cut n={35} x={960} y={930} h={640} r={chomp * 9} />
    <Svg>{p < 0.4 ? many(8, (i) => { const q = (t * 1.2 + i / 8) % 1; return <path d={`M${760 - q * 220 * (i % 2 ? 1 : -0.4)} ${520 + q * 300} l44 ${i % 2 ? 18 : -18}`} stroke="#f0e6cc" strokeWidth={16} strokeLinecap="round" />; }) : null}
      {p > 0.45 ? <Txt x={1270} y={330 + bob(t, 0, 12)} s="💬" size={150} o={K(p, 0.45, 0.52) * (1 - K(p, 0.72, 0.8))} /> : null}{p > 0.85 ? <Txt x={960} y={300} s="👑" size={140} o={K(p, 0.85, 0.92)} /> : null}</Svg></>; },
  insect: (p, t) => { const peck = Math.abs(S(t * 2.6)); return <><Svg><path d="M1230 900 Q1330 560 1400 430 Q1480 570 1580 900Z" fill="#8a6a30" transform={`translate(${p > 0.3 ? bob(t, 0, 5, 24) : 0} 0)`} /></Svg>
    <Cut n={55} x={L(420, 930, K(p, 0, 0.3))} y={930} h={680} r={p > 0.3 ? peck * 11 : bob(t, 0, 2)} />
    <Svg>{many(30, (i) => { const q = (t * (0.3 + R('iq' + i) * 0.3) + R('ir' + i)) % 1; return <ellipse cx={L(1400, 1140, q) + S(q * 14 + i) * 60} cy={L(480, 420, q) + Math.cos(q * 11 + i) * 70} rx={12} ry={8} fill="#2a1a08" stroke="#d8ff6a" strokeWidth={3} opacity={K(p, 0.3, 0.4) * (1 - K(q, 0.9, 1))} />; })}</Svg></>; },
  flappers: (p, t) => { const dance = S(t * 5), fade = K(p, 0.75, 0.97);
    return <><Cut n={41} x={960 + bob(t, 0, 260, 0.8)} y={930 - Math.abs(dance) * 60} h={650} r={dance * 9} sx={1 + Math.abs(S(t * 10)) * 0.07} o={1 - fade} gray={fade} />
    <Cut n={41} x={360 - bob(t, 0, 60, 1.3)} y={900 - Math.abs(S(t * 5 + 1)) * 40} h={380} r={-dance * 10} flip o={K(p, 0.3, 0.4) * (1 - fade)} /><Cut n={41} x={1580 + bob(t, 0, 60, 1.1)} y={900 - Math.abs(S(t * 5 + 2)) * 40} h={360} r={S(t * 5 + 2) * 10} o={K(p, 0.4, 0.5) * (1 - fade)} />
    <Svg>{p > 0.45 && fade < 1 ? many(6, (i) => { const q = (t * 0.4 + i / 6) % 1; return <Heart x={300 + i * 270} y={500 - q * 340} o={(1 - q) * (1 - fade)} />; }) : null}{p > 0.2 && p < 0.45 ? <Txt x={1400} y={330} s="✋✖" size={120} /> : null}</Svg></>; },
  blindfolk: (p, t) => { const quake = K(p, 0.78, 0.86); const sh = quake * bob(t, 0, 16, 40);
    return <><Svg flat>{many(4, (i) => { const q = (t * 0.55 + i / 4) % 1; return <circle cx={1000} cy={430} r={60 + q * 700} fill="none" stroke="#9ff0ff" strokeWidth={8} opacity={(1 - q) * K(p, 0.3, 0.4) * (1 - quake)} />; })}</Svg>
    <Cut n={43} x={L(560, 1000, K(p, 0.02, 0.35)) + sh} y={930} h={720} r={bob(t, 0, 2.5, 1.2)} dark={1 - 0.6 * K(p, 0.88, 1)} />
    <Svg>{quake > 0 ? many(26, (i) => <Rock x={R('rk' + i) * 1920} y={-100 + K(p, 0.8 + R('rl' + i) * 0.1, 0.95 + R('rl' + i) * 0.05) * (1000 + R('rm' + i) * 120)} r={40 + R('rn' + i) * 90} />) : null}</Svg></>; },
  fisher: (p, t) => { const dip = Math.max(0, S(t * 1.7)); return <><Cut n={51} x={L(600, 900, K(p, 0, 0.3))} y={960} h={700} r={dip * 14} />
    <Svg>{many(3, (i) => { const q = (t * 0.55 + i / 3) % 1; return at(1180 + i * 130 + q * 60, 850 - S(q * Math.PI) * (300 + i * 40), 0.9, <g transform={`rotate(${q * 180 - 90})`}><path d="M-46 0 Q0 -34 46 0 Q0 34 -46 0Z" fill="#c8d8e8" /><path d="M42 0 l40 -26 v52Z" fill="#8aa8c8" /></g>); })}
      <path d={`M-100 870 ${many(1, () => null) && new Array(14).fill(0).map((_, i) => `q80 ${-34 - 8 * S(t * 2 + i)} 160 0`).join(' ')} V1200 H-100Z`} fill="#1f6a90" /></Svg></>; },
  sail: (p, t) => { const war = K(p, 0.4, 0.5) * (1 - K(p, 0.72, 0.8)); return <><Cut n={81} x={L(250, 1150, p)} y={880 + bob(t, 0, 24, 1.6)} h={560} r={bob(t, 0, 4, 1.6)} />
    <Cut n={81} x={L(2200, 1500, K(p, 0.35, 0.55)) + war * bob(t, 0, 40, 7)} y={780 + bob(t, 2, 20)} h={290} flip r={bob(t, 2, 5)} /><Cut n={81} x={L(-300, 320, K(p, 0.4, 0.6)) - war * bob(t, 0, 40, 7)} y={760 + bob(t, 3, 18)} h={240} r={bob(t, 3, 5)} />
    <Svg>{war > 0 ? many(3, (i) => <Txt x={620 + i * 330} y={300 + bob(t, i, 30, 6)} s="⚔" size={120} o={war} />) : null}{p > 0.8 ? many(3, (i) => <Txt x={L(400, 700, K(p, 0.8, 1)) + i * 300} y={220 + bob(t, i, 26)} s="🕊" size={110} o={K(p, 0.8, 0.87)} />) : null}</Svg></>; },
  fossil: (p, t) => <><Cut n={62} x={960} y={930} h={760} gray={K(p, 0.55, 0.9)} dark={1 - 0.25 * K(p, 0.55, 0.9)} />
    <Svg>{many(6, (i) => { const k = K(p, i * 0.05, 0.2 + i * 0.07); return <rect x={480 + (i % 2 ? 1 : -1) * k * 1100} y={140 + i * 135} width={960} height={140} fill={['#7a5a3c', '#8a6a48', '#6a4e36'][i % 3]} />; })}
      {many(40, (i) => <circle cx={520 + R('du' + i) * 880} cy={150 + ((R('dv' + i) * 800 + t * 60) % 800)} r={3 + R('dw' + i) * 5} fill="#d8c0a0" opacity={0.7} />)}{p > 0.6 ? <Txt x={1450} y={300} s="✝" size={130} o={K(p, 0.6, 0.7)} /> : null}</Svg></>,
  spacer: (p, t) => <><Cut n={57} x={960 + bob(t, 0, 90, 0.5)} y={890 + bob(t, 1, 34, 0.8)} h={L(380, 720, K(p, 0, 0.5))} r={bob(t, 0, 7, 0.6)} origin="50% 50%" />
    <Cut n={57} x={360} y={520 + bob(t, 3, 40)} h={250 * K(p, 0.4, 0.55)} r={-18 + bob(t, 3, 6)} origin="50% 50%" /><Cut n={57} x={1560} y={580 + bob(t, 5, 40)} h={280 * K(p, 0.5, 0.65)} r={18 + bob(t, 5, 6)} flip origin="50% 50%" />
    <Svg>{p > 0.7 ? <Txt x={960} y={170} s="👁" size={120} o={K(p, 0.7, 0.8) * (0.6 + 0.4 * Math.abs(S(t * 2)))} /> : null}</Svg></>,
  ruins: (p, t) => { const dig = p < 0.4 ? Math.max(0, S(t * 4)) : 0, found = K(p, 0.4, 0.55);
    return <><Cut n={9} x={1400} y={890} h={600 * K(p, 0.55, 0.68)} o={0.55 + 0.1 * S(t * 7)} dark={1.3} />
    <Cut n={59} x={L(420, 760, K(p, 0, 0.3))} y={930} h={640} r={dig * 10} />
    <Svg>{p < 0.42 ? many(10, (i) => { const q = (t * 1.2 + i / 10) % 1; return <Rock x={470 + q * 260 * R('rv' + i)} y={880 - S(q * Math.PI) * 180} r={14} />; }) : null}<Orb x={1080} y={L(940, 620, found) + bob(t, 0, 14)} r={52 * found} c="#7fe3ff" />{p > 0.72 ? <Txt x={720} y={240} s="👑" size={150} o={K(p, 0.72, 0.82)} /> : null}</Svg></>; },
  snake: (p, t) => <><Svg>{[240, 480, 1440, 1700].map((x, i) => <Grow key={i} k={K(p, 0.3 + i * 0.1, 0.5 + i * 0.1)}><path d={`M${x} 890 C${x - 110} 700 ${x + 110} 560 ${x} 420 S${x - 80} 260 ${x + 20} ${200 + i * 30}`} stroke="#c8788a" strokeWidth={64} fill="none" strokeLinecap="round" />{many(5, (k) => <circle cx={x + S(k * 2) * 40} cy={820 - k * 130} r={13} fill="#ffd9a0" />)}</Grow>)}</Svg>
    <Cut n={65} x={960 + bob(t, 0, 16, 1.1)} y={930} h={L(360, 700, K(p, 0, 0.3))} r={bob(t, 0, 4, 1.4)} sx={1 + bob(t, 1, 0.03)} /></>,
  killer: (p, t) => { const tame = K(p, 0.25, 0.5); return <><Cut n={24} x={520} y={910} h={600} o={1 - tame} r={bob(t, 0, 5, 6)} />
    <Cut n={67} x={960} y={950} h={700} o={tame} r={bob(t, 0, 2, 1.3)} />
    <Svg>{many(3, (i) => <Txt x={360 + i * 90 + (i === 2 ? 1100 : 0)} y={360 + bob(t, i, 26)} s={['🎭', '🎻', '🍷'][i]} size={130} o={K(p, 0.55 + i * 0.1, 0.63 + i * 0.1)} />)}</Svg></>; },
  breeder: (p, t) => { const launch = K(p, 0.7, 0.97); return <><Cut n={69} x={960} y={L(900, 80, launch) + bob(t, 0, 26)} h={L(700, 330, launch)} r={bob(t, 0, 4) * (1 - launch) + 14 * launch} />
    <Svg>{[['❤', 340, 420, '#ff5a6a'], ['👁', 1560, 380, '#fff'], ['🧠', 420, 760, '#ffb0c8'], ['🫁', 1520, 740, '#ff9a8a']].map(([s, x, y, c], i) => <g key={i} opacity={K(p, 0.2 + i * 0.1, 0.28 + i * 0.1)}><Orb x={x as number} y={(y as number) + bob(t, i, 20)} r={(96 + S(t * 4 + i) * 9) * K(p, 0.2 + i * 0.1, 0.3 + i * 0.1)} c="#8a3a5a" /><Txt x={x as number} y={(y as number) + 34 + bob(t, i, 20)} s={s as string} c={c as string} size={100} /></g>)}</Svg></>; },
  modular: (p, t) => { const k = 0.5 - 0.5 * Math.cos(K(p, 0.15, 0.9) * Math.PI * 3);
    return <>{many(6, (i) => { const sx = 200 + i * 300, sy = 560 + (i % 2) * 340, cx = 960 + (i % 3 - 1) * 190, cy = 720 + Math.floor(i / 3) * 210; return <Cut key={i} n={73} x={L(sx, cx, k) + bob(t, i, 10, 3)} y={L(sy, cy, k)} h={L(330, 380, k)} flip={i % 2 === 1} r={bob(t, i, 6) * (1 - k)} />; })}</>; },
  satyriac: (p, t) => <><Cut n={83} x={960 + bob(t, 0, 260, 0.7)} y={900 - Math.abs(S(t * 4)) * 90} h={560} r={S(t * 4) * 8} flip={Math.cos(t * 0.7) > 0} />
    <Cut n={83} x={340} y={920 - Math.abs(S(t * 4 + 1.5)) * 60} h={320} r={S(t * 4 + 1.5) * 10} flip o={K(p, 0.2, 0.3)} /><Cut n={83} x={1600} y={920 - Math.abs(S(t * 4 + 3)) * 60} h={320} r={S(t * 4 + 3) * 10} o={K(p, 0.3, 0.4)} />
    <Svg>{many(30, (i) => <rect x={R('cf' + i) * 1920} y={(R('cg' + i) * 1000 + t * 150) % 1000} width={18} height={30} fill={['#ffd24a', '#ff6a5a', '#7ae0c0', '#ff9ad0'][i % 4]} transform={`rotate(${t * 90 + i * 40} ${R('cf' + i) * 1920 + 9} ${(R('cg' + i) * 1000 + t * 150) % 1000 + 15})`} />)}
      {p > 0.75 ? at(1500, L(1000, -100, K(p, 0.78, 1)), 1.6, <g transform="rotate(-90)"><Ship t={t} /></g>) : null}</Svg></>,
  bugface: (p, t) => { const wall = K(p, 0.35, 0.65); return <><Cut n={85} x={960} y={950} h={720} r={bob(t, 0, 5, 0.9)} flip={S(t * 0.5) < 0} />
    <Svg><Grow k={wall} y={1000}>{[-1, 1].map((s) => many(4, (i) => <rect x={960 + s * (350 + i * 150) - 70} y={560 - (i % 2) * 40} width={140} height={440} fill={i % 2 ? '#6a5040' : '#7a5c48'} />))}</Grow>
      {p > 0.7 ? many(2, (i) => at(L(i ? 2100 : -200, i ? 1650 : 270, K(p, 0.7, 0.9)), 180 + bob(t, i, 20), 1, <Ship t={t} c="#ff8a6a" />, i === 1)) : null}{p > 0.8 ? <Txt x={960} y={180} s="!" size={180} c="#ffd24a" /> : null}</Svg></>; },
  winged: (p, t) => <><Cut n={75} x={420 + bob(t, 0, 40, 0.9)} y={L(1500, 820, K(p, 0, 0.15)) + bob(t, 0, 40, 2)} h={640} r={bob(t, 0, 4, 2)} sx={1 + bob(t, 0, 0.06, 7)} />
    <Cut n={77} x={L(2300, 1000, K(p, 0.3, 0.45))} y={930 - Math.abs(bob(t, 1, 12, 4))} h={640} r={bob(t, 1, 2.5)} /><Cut n={79} x={1560} y={L(1700, 880, K(p, 0.62, 0.78)) + bob(t, 2, 8)} h={520} r={bob(t, 2, 2, 1)} />
    <Svg>{p > 0.75 ? <Heart x={1280} y={260 + bob(t, 0, 20)} k={1.6} o={K(p, 0.75, 0.85)} /> : null}</Svg></>,
  network: (p, t) => <>{[[65, 280, 620], [73, 720, 900], [75, 1210, 560], [85, 1660, 880]].map(([n, x, y], i) => <Cut key={i} n={n} x={x} y={y + bob(t, i, 12)} h={420 * K(p, i * 0.12, i * 0.12 + 0.1)} />)}
    <Svg>{many(10, (i) => { const a = [[280, 420], [720, 690], [1210, 340], [1660, 640]]; const s = a[i % 4], e = a[(i + 1 + (i % 3 === 0 ? 1 : 0)) % 4]; const q = (t * 0.3 + i * 0.13) % 1; return <Txt x={L(s[0], e[0], q)} y={L(s[1], e[1], q) - S(q * Math.PI) * 180} s={i % 3 === 0 ? '♫' : i % 3 === 1 ? '✉' : '✦'} size={80} c="#9fffe0" o={K(p, 0.3, 0.4) * S(q * Math.PI)} />; })}</Svg></>,
  empire2: (p, t) => <>{[[67, 2], [69, 1], [65, 0], [71, 3]].map(([n], i) => { const k = K(p, 0.05 + i * 0.08, 0.35 + i * 0.08); return <Cut key={i} n={n} x={L(i < 2 ? -300 : 2250, 290 + i * 450, k)} y={930 - Math.abs(bob(t, i, 16, 5)) * (k < 1 ? 1 : 0)} h={560} r={bob(t, i, 1.5)} />; })}
    <Svg>{p > 0.6 ? many(5, (i) => <Txt x={300 + i * 330} y={240 + bob(t, i, 20)} s="✦" size={130} c="#ffd24a" o={K(p, 0.6 + i * 0.04, 0.68 + i * 0.04)} />) : null}</Svg></>,
  gravital: (p, t) => { const m = K(p, 0.12, 0.4); return <><Cut n={59} x={960} y={930} h={640} o={1 - m} gray={m} />
    <Svg>{many(24, (i) => { const q = (t * 0.6 + i / 24) % 1; return <circle cx={960 + S(i * 9) * 180 * (1 - q)} cy={L(800, 420, q)} r={8} fill="#9ff0ff" opacity={S(q * Math.PI) * m * (1 - K(p, 0.45, 0.55))} />; })}</Svg>
    <Cut n={90} x={960} y={720 + bob(t, 0, 26, 1.3)} h={520 * m} />{[[330, 500, 260], [1590, 520, 280], [500, 900, 200], [1420, 920, 210]].map(([x, y, h], i) => <Cut key={i} n={90} x={x} y={y + bob(t, i + 1, 30, 1.4)} h={h * K(p, 0.45 + i * 0.09, 0.55 + i * 0.09)} />)}</>; },
  invasion: (p, t) => { const hit = K(p, 0.35, 0.7); return <>{[[65, 320], [67, 760], [73, 1190], [75, 1620]].map(([n, x], i) => <Cut key={i} n={n} x={x + hit * bob(t, i, 8, 30) * (1 - hit)} y={930} h={380} gray={hit} dark={1 - 0.6 * hit} o={1 - K(p, 0.55 + i * 0.08, 0.75 + i * 0.08)} />)}
    <Svg flat>{many(4, (i) => <line x1={420 + i * 370} y1={260 + (i % 2) * 70} x2={320 + i * 440 + bob(t, i, 60)} y2={790} stroke="#ff4d5e" strokeWidth={14} opacity={p > 0.3 && S(t * 5 + i * 2) > 0 ? 0.9 : 0} />)}{p > 0.4 ? many(9, (i) => { const q = (t * 0.8 + R('ex' + i)) % 1; return <circle cx={200 + R('ey' + i) * 1500} cy={700 + R('ez' + i) * 200} r={q * 110} fill="#ffb04a" opacity={1 - q} />; }) : null}</Svg>
    {many(4, (i) => <Cut key={i} n={90} x={420 + i * 370} y={L(-40, 340 + (i % 2) * 70, K(p, 0.03 + i * 0.05, 0.25 + i * 0.05)) + bob(t, i, 14)} h={240} />)}</>; },
  subjects: (p, t) => { const k = K(p, 0.15, 0.4); return <><Cut n={95} x={960 + bob(t, 0, 10, 7) * k * (1 - K(p, 0.6, 0.7))} y={930} h={600} r={bob(t, 0, 3, 3)} />
    <Svg flat>{many(5, (i) => <line x1={960} y1={220} x2={560 + i * 200 + bob(t, i, 30)} y2={520 + (i % 2) * 140} stroke="#7fe3ff" strokeWidth={5} opacity={k} />)}</Svg>
    <Cut n={90} x={960} y={300 + bob(t, 1, 14)} h={280 * K(p, 0, 0.15)} /><Svg>{p > 0.72 ? <Txt x={1500} y={430} s="?" size={220} o={K(p, 0.72, 0.8)} /> : null}</Svg></>; },
  astero: (p, t) => <><Svg flat>{many(14, (i) => { const a = (i / 14) * Math.PI * 2; return <path d={`M960 470 Q${960 + Math.cos(a) * 420 + bob(t, i, 40)} ${470 + S(a) * 300} ${960 + Math.cos(a) * 880 * K(p, 0.1, 0.5)} ${470 + S(a) * 560 * K(p, 0.1, 0.5)}`} stroke="#9fe8ff" strokeWidth={4} fill="none" opacity={0.6} />; })}</Svg>
    <Cut n={87} x={960} y={L(860, 920, K(p, 0, 0.5)) + bob(t, 0, 22, 0.9)} h={L(420, 760, K(p, 0, 0.6))} r={bob(t, 0, 2, 0.7)} /></>,
  terrestrial: (p, t) => <><Cut n={102} x={960} y={L(120, 930, K(p, 0, 0.3)) + bob(t, 0, 8)} h={720} r={bob(t, 0, 1.5, 1)} />
    {many(4, (i) => { const k = K(p, 0.3 + i * 0.05, 0.4 + i * 0.05); return <Cut key={i} n={[25, 55, 35, 25][i]} x={[260, 520, 1420, 1670][i]} y={940} h={230 * k} flip={i > 1} r={(i > 1 ? -1 : 1) * (14 * K(p, 0.5, 0.65) + bob(t, i, 3))} />; })}
    <Svg>{p > 0.72 ? <Txt x={960} y={190} s="👑" size={150} o={K(p, 0.72, 0.8)} /> : null}</Svg></>,
  newmachine: (p, t) => { const i = Math.floor(t / 1.8) % 4; const q = (t / 1.8) % 1; const pop = K(q, 0, 0.18);
    return <><Cut n={104} x={960 + bob(t, 0, 80, 0.6)} y={930 + bob(t, 1, 20)} h={[700, 520, 640, 460][i] * (0.8 + 0.2 * pop)} sx={[1, 1.6, 0.7, 1.25][i]} r={[0, -20, 8, 34][i] + bob(t, 0, 4)} />
    <Svg>{many(12, (k) => <Txt x={960 + Math.cos(k * 0.52) * (260 + q * 260)} y={560 + S(k * 0.52) * (200 + q * 200)} s="✦" size={50} c="#9ff0ff" o={(1 - q) * K(p, 0.15, 0.25)} />)}</Svg></>; },
  contact: (p, t) => { const k = K(p, 0.15, 0.55); return <><Cut n={106} x={L(2500, 1320, k)} y={900 + bob(t, 0, 26)} h={560} />
    <Cut n={87} x={L(-200, 460, K(p, 0.4, 0.6))} y={920 + bob(t, 2, 18)} h={520} />
    <Svg>{p > 0.25 && p < 0.55 ? <Txt x={960} y={200} s="?" size={170} c="#ffd24a" /> : null}{p > 0.65 ? many(3, (i) => <Heart x={780 + i * 160} y={220 + bob(t, i, 20)} k={1.3} o={K(p, 0.65, 0.75)} />) : null}</Svg></>; },
  researcher: (p, t) => <><Cut n={108} x={L(1500, 800, K(p, 0, 0.2))} y={960} h={660} r={bob(t, 0, 3, 1.4) + 5 * Math.max(0, S(t * 0.9))} />
    <Svg>{many(5, (i) => { const q = (t * 0.45 + i / 5) % 1; return <rect x={1050 + q * 500} y={720 - S(q * Math.PI) * 360} width={90} height={120} fill="#f0e0b8" transform={`rotate(${q * 200} ${1095 + q * 500} ${780 - S(q * Math.PI) * 360})`} opacity={(1 - K(q, 0.8, 1)) * (1 - K(p, 0.6, 0.7))} />; })}
      <g opacity={K(p, 0.65, 0.75)}><Planet x={1420} y={420} r={230 * K(p, 0.65, 0.82)} c="#2f74d0" land="#4fa862" t={t} seed="found" />{p > 0.8 ? <Txt x={1420} y={130} s="!" size={160} c="#ffd24a" /> : null}</g></Svg></>,
  earthback: (p, t) => { const d = K(p, 0.05, 0.45); return <><Svg>{at(L(2100, 1180, d), L(120, 600, d) + (d < 1 ? bob(t, 0, 12) : 0), 3, <Ship t={t} />)}</Svg>
    {many(3, (i) => <Cut key={i} n={[9, 87, 25][i]} x={L(1100, [720, 450, 230][i], K(p, 0.5 + i * 0.1, 0.72 + i * 0.1))} y={940 - Math.abs(bob(t, i, 14, 5)) * (p < 0.95 ? 1 : 0)} h={[420, 380, 340][i]} o={K(p, 0.48 + i * 0.1, 0.52 + i * 0.1)} />)}
    <Svg>{p > 0.82 ? many(3, (i) => <Txt x={420 + i * 220} y={270 + bob(t, i, 16)} s="✦" size={110} c="#ffd24a" o={K(p, 0.82, 0.9)} />) : null}</Svg></>; },
  author: (p, t) => <><Cut n={112} x={960} y={1010} h={L(700, 860, p)} r={bob(t, 0, 1.6, 0.7)} />
    <Svg flat>{many(40, (i) => <Txt x={R('au' + i) * 1920} y={(R('av' + i) * 900 - t * 16 + 9000) % 900} s="·" size={60} c="#ffe0a0" o={0.6} />)}</Svg></>,
};
