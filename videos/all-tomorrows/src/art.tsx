// Original illustrations for every scene. Stage is 1920x1080; keep the bottom 180px calm for captions.
import React from 'react';
import {random} from 'remotion';

type N = number;
export const S = Math.sin;
export const R = (k: string) => random(k);
export const many = (n: N, f: (i: N) => React.ReactNode) => new Array(n).fill(0).map((_, i) => <React.Fragment key={i}>{f(i)}</React.Fragment>);
export const at = (x: N, y: N, s: N, c: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{c}</g>;

const Glow = ({x, y, r, c}: {x: N; y: N; r: N; c: string}) => {
  const id = `g${Math.round(x)}-${Math.round(y)}-${c.slice(1)}`;
  return (<>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity="0.38" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>);
};
export const Ground = ({c, y = 860, c2}: {c: string; y?: N; c2?: string}) => (<>
  <path d={`M-100 ${y} Q 400 ${y - 70} 900 ${y} T 2020 ${y - 20} V1180 H-100Z`} fill={c} />
  <path d={`M-100 ${y + 90} Q 600 ${y + 30} 1200 ${y + 100} T 2020 ${y + 70} V1180 H-100Z`} fill={c2 ?? 'rgba(0,0,0,0.3)'} />
</>);
const Eye = ({x, y, r = 14, t, p = '#14101c'}: {x: N; y: N; r?: N; t: N; p?: string}) => {
  const blink = (t + x * 0.013) % 4.2 < 0.14 ? 0.12 : 1;
  return (<g transform={`translate(${x} ${y}) scale(1 ${blink})`}><circle r={r} fill="#fff6e0" /><circle cx={S(t * 0.7) * r * 0.25} r={r * 0.55} fill={p} /></g>);
};
export const Limb = ({d, c, w}: {d: string; c: string; w: N}) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Person = ({c = '#e8c39e', t = 0, walk = 0}: {c?: string; t?: N; walk?: N}) => {
  const a = S(t * 4) * 28 * walk;
  return (<g>
    <Limb c={c} w={26} d={`M0 -90 L${-30 + a} 0`} /><Limb c={c} w={26} d={`M0 -90 L${30 - a} 0`} />
    <Limb c={c} w={40} d="M0 -90 L0 -195" />
    <Limb c={c} w={20} d={`M0 -185 L${-55 - a / 2} -105`} /><Limb c={c} w={20} d={`M0 -185 L${55 + a / 2} -105`} />
    <circle cy={-250} r={40} fill={c} />
  </g>);
};
export const Hand = ({c}: {c: string}) => (<g>
  <path d="M-130 380 L-120 40 Q0 -10 130 40 L120 380Z" fill={c} />
  {[[-100, -250, -130], [-35, -320, -45], [35, -335, 45], [100, -270, 135]].map(([x, y, x2], i) => <Limb key={i} c={c} w={62} d={`M${x} 70 L${x2} ${y}`} />)}
  <Limb c={c} w={70} d="M-100 200 Q-230 130 -265 -20" />
</g>);
export const Planet = ({x, y, r, c, land, t, seed}: {x: N; y: N; r: N; c: string; land?: string; t: N; seed: string}) => {
  const id = 'clip' + seed;
  return (<g>
    <Glow x={x} y={y} r={r * 1.45} c={c} />
    <defs><clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath></defs>
    <circle cx={x} cy={y} r={r} fill={c} />
    <g clipPath={`url(#${id})`}>
      {land ? many(14, (i) => <ellipse cx={x - r * 1.5 + ((R(seed + 'a' + i) * 3 * r + t * 14) % (3 * r))} cy={y - r + R(seed + 'b' + i) * 2 * r} rx={r * (0.1 + R(seed + 'c' + i) * 0.28)} ry={r * (0.06 + R(seed + 'd' + i) * 0.15)} fill={land} />) : null}
      <circle cx={x + r * 0.55} cy={y + r * 0.3} r={r * 1.15} fill="rgba(0,0,10,0.38)" />
    </g>
  </g>);
};
export const Ship = ({c = '#cfd8ea', t, i = 0}: {c?: string; t: N; i?: N}) => { const f = S(t * 14 + i) * 9; return (<g>
  {/* twin engine flames */}
  {[-17, 17].map((y) => <g key={y}>
    <path d={`M-84 ${y - 9} Q${-132 - f} ${y} -84 ${y + 9}Z`} fill="#5cc8ff" opacity={0.85} />
    <path d={`M-84 ${y - 5} Q${-108 - f * 0.6} ${y} -84 ${y + 5}Z`} fill="#eefaff" />
  </g>)}
  {/* swept wings */}
  <path d="M-8 -18 L-58 -62 L-78 -62 L-52 -14Z" fill="#8f9bb5" stroke="#2b3248" strokeWidth={3} strokeLinejoin="round" />
  <path d="M-8 18 L-58 62 L-78 62 L-52 14Z" fill="#6f7a96" stroke="#2b3248" strokeWidth={3} strokeLinejoin="round" />
  {[-62, 62].map((y) => <rect key={y} x={-84} y={y - 5} width={38} height={10} rx={5} fill="#c8553d" />)}
  {/* engines */}
  {[-28, 6].map((y) => <rect key={y} x={-88} y={y} width={30} height={22} rx={5} fill="#5b647c" stroke="#2b3248" strokeWidth={3} />)}
  {/* hull */}
  <path d="M116 0 C92 -22 52 -31 6 -30 L-56 -24 Q-68 -12 -68 0 Q-68 12 -56 24 L6 30 C52 31 92 22 116 0Z" fill={c} stroke="#2b3248" strokeWidth={4} strokeLinejoin="round" />
  <path d="M112 3 C86 20 52 27 6 26 L-54 20 Q-62 12 -64 6 Z" fill="#000" opacity={0.18} />
  <path d="M40 -28 C66 -26 84 -18 94 -8 C76 -4 54 -5 36 -9 Z" fill="#173a63" stroke="#2b3248" strokeWidth={3} />
  <path d="M50 -22 C64 -21 74 -17 80 -12" stroke="#bfe6ff" strokeWidth={4} fill="none" strokeLinecap="round" />
  <path d="M-46 -4 H30" stroke="#c8553d" strokeWidth={7} strokeLinecap="round" />
  {[-34, -14, 6, 26].map((x) => <circle key={x} cx={x} cy={11} r={4.5} fill="#ffe28a" stroke="#2b3248" strokeWidth={1.5} />)}
</g>); };
// the Qu vessel: a faceted seed-shaped hull with blade fins, a ring and a lit core
const QuShip = ({t}: {t: N}) => (<g>
  <ellipse cy={10} rx={190} ry={38} fill="none" stroke="#8b4fd0" strokeWidth={9} strokeDasharray="34 14" strokeDashoffset={-t * 60} />
  {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}>
    <path d="M44 -30 C120 -46 168 -96 186 -150 C190 -82 166 -14 58 26Z" fill="#3a1a56" stroke="#c77dff" strokeWidth={4} strokeLinejoin="round" />
    <path d="M40 40 C104 60 134 96 140 150 C104 108 70 92 24 82Z" fill="#2b1140" stroke="#c77dff" strokeWidth={4} strokeLinejoin="round" />
  </g>)}
  <path d="M0 -175 C62 -92 74 -20 62 40 C50 92 22 126 0 160 C-22 126 -50 92 -62 40 C-74 -20 -62 -92 0 -175Z" fill="#2b1140" stroke="#c77dff" strokeWidth={5} />
  <path d="M0 -175 L26 -40 L0 -6 L-26 -40Z M26 -40 L62 40 M-26 -40 L-62 40 M0 70 L0 160" fill="#43206a" stroke="#c77dff" strokeWidth={2.5} />
  <circle cy={30} r={34} fill="#140822" stroke="#c77dff" strokeWidth={4} />
  <circle cy={30} r={18 + 5 * S(t * 2)} fill="#f0b3ff" />
  {[-56, -82, -108].map((y, i) => <circle key={y} cy={y} r={6} fill="#f0b3ff" opacity={0.4 + 0.6 * Math.max(0, S(t * 3 - i))} />)}
</g>);
const Qu = ({t}: {t: N}) => (<g>
  {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1) rotate(${S(t * 2.2) * 9})`}>
    <path d="M20 -40 Q220 -260 420 -150 Q250 -100 40 0Z" fill="#8e4fd1" opacity={0.65} />
    <path d="M20 0 Q260 10 370 130 Q190 110 30 40Z" fill="#6c3bb0" opacity={0.65} />
  </g>)}
  <path d="M0 -190 Q75 -80 35 40 Q20 160 0 260 Q-20 160 -35 40 Q-75 -80 0 -190Z" fill="#1d0b2e" stroke="#c77dff" strokeWidth={4} />
  {[[-22, -100], [22, -100], [0, -135], [0, -68]].map(([x, y], i) => <Eye key={i} x={x} y={y} r={13} t={t} p="#b0005f" />)}
  {many(5, (i) => <Limb c="#c77dff" w={6} d={`M${(i - 2) * 14} 90 Q${(i - 2) * 60 + S(t * 2 + i) * 30} 220 ${(i - 2) * 75 + S(t * 2 + i + 1) * 40} 330`} />)}
</g>);
const Dna = ({t, x}: {t: N; x: N}) => (<g>{many(26, (i) => {
  const y = 90 + i * 30, a = i * 0.45 + t * 1.4, dx = S(a) * 130;
  return (<g><line x1={x - dx} x2={x + dx} y1={y} y2={y} stroke="#7a8cc8" strokeWidth={5} /><circle cx={x + dx} cy={y} r={13 + Math.cos(a) * 4} fill="#5ee6c5" /><circle cx={x - dx} cy={y} r={13 - Math.cos(a) * 4} fill="#ff7aa2" /></g>);
})}</g>);
export const Towers = ({t, base = 860, c = '#141a33', lit = '#ffd97a', ruin = false}: {t: N; base?: N; c?: string; lit?: string | null; ruin?: boolean}) => (<g>{many(22, (i) => {
  const w = 60 + R('tw' + i) * 70, h = 120 + R('th' + i) * 420, x = i * 90 - 30;
  return (<g>
    <path d={ruin ? `M${x} ${base} V${base - h * 0.6} l${w * 0.3} ${-h * 0.15} l${w * 0.2} ${h * 0.12} l${w * 0.5} ${-h * 0.05} V${base}Z` : `M${x} ${base} V${base - h} H${x + w} V${base}Z`} fill={c} />
    {lit ? many(5, (k) => <rect x={x + 12 + (k % 2) * 28} y={base - h + 30 + k * 42} width={14} height={18} fill={lit} opacity={S(t * 0.8 + i * 3 + k) > -0.4 ? 0.9 : 0.15} />) : null}
  </g>);
})}</g>);
const Boom = ({x, y, t, i}: {x: N; y: N; t: N; i: N}) => {
  const p = (t * 0.7 + R('bm' + i)) % 1;
  return (<g opacity={1 - p}><Glow x={x} y={y} r={30 + p * 150} c="#ffb04a" /><circle cx={x} cy={y} r={p * 90} fill="none" stroke="#fff0c0" strokeWidth={5} /></g>);
};
const Titan = ({t}: {t: N}) => (<g>
  {[-190, -60, 80, 200].map((x, i) => <Limb key={i} c="#8d6f63" w={74} d={`M${x} -170 L${x + S(t * 1.3 + i * 1.7) * 22} 0`} />)}
  <ellipse cy={-270} rx={290} ry={170} fill="#a5857a" />
  <circle cx={290} cy={-360} r={130} fill="#a5857a" />
  <Limb c="#a5857a" w={55} d={`M330 -290 Q420 -150 ${360 + S(t * 1.6) * 40} -60`} />
  <Eye x={330} y={-390} r={18} t={t} />
</g>);
const Worm = ({t}: {t: N}) => (<g>
  {many(13, (i) => <circle cx={-330 + i * 52} cy={S(t * 2.2 - i * 0.55) * 45} r={46 + (i > 10 ? 14 : i * 2)} fill={i % 2 ? '#e9c9c3' : '#dbb4ae'} />)}
  <Eye x={325} y={S(t * 2.2 - 12 * 0.55) * 45 - 14} r={8} t={t} />
  {[180, 300].map((x, i) => <Limb key={i} c="#c79d97" w={20} d={`M${x} 40 l${30 + S(t * 5 + i) * 20} 60 l25 8`} />)}
</g>);
const Predator = ({t}: {t: N}) => (<g>
  <Limb c="#8f3f3f" w={42} d={`M-50 -150 L${-90 + S(t * 6) * 50} 0`} /><Limb c="#8f3f3f" w={42} d={`M40 -150 L${70 - S(t * 6) * 50} 0`} />
  <ellipse cy={-200} rx={150} ry={80} fill="#a84d48" />
  <path d="M90 -300 Q250 -360 320 -260 L170 -235Z" fill="#a84d48" /><path d={`M170 -225 L315 ${-235 + Math.abs(S(t * 3)) * 40} Q220 -150 110 -200Z`} fill="#8f3f3f" />
  {many(6, (i) => <path d={`M${180 + i * 22} -236 l10 26 l10 -26Z`} fill="#fff" />)}
  <Eye x={215} y={-290} r={15} t={t} />
  <Limb c="#8f3f3f" w={20} d="M80 -190 l70 70 l40 -10" />
</g>);
const Prey = ({t}: {t: N}) => (<g>
  <Limb c="#c9a46d" w={22} d={`M-20 -200 L${-60 - S(t * 7) * 60} -90 L${-40 - S(t * 7) * 70} 0`} /><Limb c="#c9a46d" w={22} d={`M20 -200 L${60 + S(t * 7) * 60} -90 L${50 + S(t * 7) * 70} 0`} />
  <ellipse cy={-230} rx={90} ry={55} fill="#e0bd85" /><Limb c="#e0bd85" w={30} d="M60 -250 L110 -350" />
  <circle cx={120} cy={-375} r={46} fill="#e0bd85" /><Eye x={135} y={-385} r={17} t={t} />
</g>);
const Mantelope = ({t}: {t: N}) => (<g>
  {[-130, -60, 60, 130].map((x, i) => <Limb key={i} c="#9a7b52" w={28} d={`M${x} -190 L${x + S(t * 1.2 + i) * 8} 0`} />)}
  <ellipse cy={-230} rx={185} ry={90} fill="#c2a06c" />
  <Limb c="#c2a06c" w={60} d="M130 -250 Q200 -330 215 -430" />
  <ellipse cx={225} cy={-460} rx={62} ry={72} fill="#e3c6a0" />
  <Eye x={205} y={-475} r={14} t={t} /><Eye x={250} y={-475} r={14} t={t} />
  <ellipse cx={230} cy={-425} rx={15} ry={6 + Math.abs(S(t * 2)) * 16} fill="#4a2a2a" />
  {many(4, (i) => { const p = (t * 0.25 + i / 4) % 1; return <text x={280 + p * 220 + S(p * 9) * 30} y={-460 - p * 260} fontSize={70} fill="#fff1b8" opacity={1 - p}>♪</text>; })}
</g>);
const Swimmer = ({t, c = '#6fc3c9'}: {t: N; c?: string}) => (<g transform={`translate(0 ${S(t * 1.6) * 20}) rotate(${S(t * 1.6 + 1) * 5})`}>
  <path d={`M180 0 Q60 -110 -150 -30 L${-260} ${-90 + S(t * 4) * 35} L-220 0 L-260 ${90 + S(t * 4) * 35} L-150 30 Q60 110 180 0Z`} fill={c} />
  <path d={`M10 30 Q-30 ${140 + S(t * 3) * 30} -100 150 Q-50 70 -40 30Z`} fill="#4f9ea8" />
  <Eye x={105} y={-20} r={18} t={t} />
</g>);
const Lizard = ({t}: {t: N}) => (<g>
  <Limb c="#4f8a4a" w={45} d={`M-40 -140 Q-220 -60 ${-330 + S(t * 2) * 30} -120`} />
  <Limb c="#4f8a4a" w={40} d="M-30 -150 L-60 0" /><Limb c="#4f8a4a" w={40} d="M50 -150 L80 0" />
  <path d="M-80 -130 Q-40 -420 90 -420 L120 -150Z" fill="#62a35a" />
  <path d="M50 -470 Q190 -500 260 -420 L120 -380 Q50 -390 50 -470Z" fill="#62a35a" />
  <Eye x={135} y={-445} r={16} t={t} />
  <Limb c="#4f8a4a" w={24} d="M90 -300 L180 -250 L230 -300" />
  <Limb c="#d9b36b" w={12} d="M235 -500 L235 0" /><circle cx={235} cy={-520} r={24} fill="#ffd97a" />
</g>);
const Colonial = ({t}: {t: N}) => (<g>
  <path d={`M-620 0 Q-500 ${-160 - S(t) * 20} -300 -90 Q-150 ${-230 + S(t * 1.3) * 25} 60 -120 Q250 ${-250 - S(t * 0.9) * 25} 400 -100 Q540 -160 640 0Z`} fill="#c9787e" />
  {many(9, (i) => <Eye x={-470 + i * 115} y={-60 - R('ce' + i) * 80 + S(t * 1.2 + i) * 6} r={17} t={t + i} />)}
  {many(7, (i) => <ellipse cx={-400 + i * 130} cy={-15} rx={26} ry={5 + Math.abs(S(t + i * 2)) * 9} fill="#6e2f3a" />)}
</g>);
const Flyer = ({t, c = '#d98f5c'}: {t: N; c?: string}) => {
  const f = S(t * 4) * 110;
  return (<g transform={`translate(0 ${-S(t * 4) * 18})`}>
    {[-1, 1].map((s) => <path key={s} d={`M0 0 Q${s * 150} ${-120 - f} ${s * 370} ${-f} Q${s * 260} ${20 - f / 2} ${s * 230} ${70 - f / 3} Q${s * 160} 20 ${s * 110} 90 Q${s * 70} 50 0 60Z`} fill={c} />)}
    <ellipse cy={35} rx={45} ry={80} fill="#b5703f" /><circle cy={-60} r={45} fill="#e8b98f" />
    <Eye x={-17} y={-65} r={11} t={t} /><Eye x={17} y={-65} r={11} t={t} />
  </g>);
};
const Lopsided = ({t}: {t: N}) => (<g transform={`scale(1 ${1 + S(t * 1.5) * 0.03})`}>
  <path d="M-320 0 Q-280 -90 -90 -100 Q50 -190 190 -140 Q330 -110 340 0Z" fill="#b08d9f" />
  <Eye x={110} y={-150} r={42} t={t} />
  <path d="M170 -70 q70 30 130 -5" stroke="#5a3a4c" strokeWidth={10} fill="none" />
  <Limb c="#8f6d80" w={38} d={`M-200 -40 Q-300 -170 ${-380 + S(t * 1.5) * 40} -10`} />
</g>);
const Strider = ({t}: {t: N}) => (<g>
  <Limb c="#b9d3a8" w={14} d={`M0 -380 L${-60 + S(t * 1.6) * 50} -190 L${-50 + S(t * 1.6) * 80} 0`} /><Limb c="#b9d3a8" w={14} d={`M0 -380 L${60 - S(t * 1.6) * 50} -190 L${50 - S(t * 1.6) * 80} 0`} />
  <Limb c="#cde2bd" w={30} d="M0 -380 L20 -540" /><Limb c="#cde2bd" w={14} d="M20 -520 Q90 -640 150 -690" />
  <Limb c="#b9d3a8" w={9} d="M15 -500 L-80 -330 L-60 -210" />
  <circle cx={160} cy={-710} r={38} fill="#dcedd0" /><Eye x={172} y={-718} r={13} t={t} />
</g>);
const Tick = ({t}: {t: N}) => (<g transform={`scale(${1 + S(t * 5) * 0.06})`}>
  {[-1, 1].map((s) => many(3, (i) => <Limb c="#7c2f45" w={12} d={`M${s * 30} ${i * 25 - 20} q${s * 70} -30 ${s * 75} 45`} />))}
  <ellipse rx={65} ry={75} fill="#b3465f" /><Eye x={-20} y={-30} r={13} t={t} /><Eye x={20} y={-30} r={13} t={t} />
</g>);
const Snake = ({t}: {t: N}) => (<g>
  <path d={`M-420 -30 C-300 ${60 + S(t * 2) * 20} -220 -140 -90 -40 S 120 40 130 -180 S 170 -370 250 -390`} stroke="#d8a7a0" strokeWidth={85} fill="none" strokeLinecap="round" />
  <circle cx={270} cy={-400} r={70} fill="#e9c1b8" /><Eye x={292} y={-418} r={18} t={t} />
  <Limb c="#c58e88" w={16} d="M-420 -30 l-60 -60 m60 60 l-75 20" />
</g>);
const Critter = ({t, c}: {t: N; c: string}) => (<g>
  <Limb c={c} w={30} d={`M-30 -100 L${-50 + S(t * 4) * 15} 0`} /><Limb c={c} w={30} d={`M30 -100 L${50 - S(t * 4) * 15} 0`} />
  <ellipse cy={-170} rx={80} ry={100} fill={c} />
  <circle cy={-300} r={65} fill={c} /><Eye x={-24} y={-310} r={15} t={t} /><Eye x={24} y={-310} r={15} t={t} />
</g>);
const Gravital = ({t, r = 90, i = 0}: {t: N; r?: N; i?: N}) => (<g transform={`translate(0 ${S(t * 1.5 + i) * 20})`}>
  <circle r={r * 1.6} fill="none" stroke="#7fe3ff" strokeWidth={2} opacity={0.35 + 0.25 * S(t * 3 + i)} />
  <circle r={r} fill="#59636f" stroke="#c7d2de" strokeWidth={4} />
  <ellipse cx={-r * 0.3} cy={-r * 0.4} rx={r * 0.35} ry={r * 0.22} fill="#a9b6c4" />
  <circle r={r * 0.24} fill="#ff4d5e" opacity={0.75 + 0.25 * S(t * 4 + i)} />
</g>);
const Astero = ({t}: {t: N}) => (<g transform={`translate(0 ${S(t * 0.8) * 18})`}>
  <Glow x={0} y={-60} r={520} c="#4fd8ff" />
  {many(14, (i) => { const a = (i / 14) * Math.PI * 2; return <Limb c="#9fd8e8" w={5} d={`M0 40 Q${Math.cos(a) * 250 + S(t + i) * 40} ${S(a) * 250} ${Math.cos(a) * 470} ${S(a) * 400 + S(t * 1.2 + i) * 30}`} />; })}
  <ellipse cy={-90} rx={210} ry={160} fill="#c9a9e0" />
  {many(7, (i) => <path d={`M${-180 + i * 55} -130 q30 -70 55 0 t10 60`} stroke="#9a78bc" strokeWidth={9} fill="none" />)}
  <Eye x={-45} y={30} r={20} t={t} /><Eye x={45} y={30} r={20} t={t} />
  <ellipse cy={120} rx={30} ry={70} fill="#b693d2" />
</g>);
export const Skull = () => (<g>
  <path d="M-170 -40 Q-190 -250 0 -255 Q190 -250 170 -40 Q165 40 110 60 L100 140 L-100 140 L-110 60 Q-165 40 -170 -40Z" fill="#e6dcc3" />
  <ellipse cx={-70} cy={-40} rx={52} ry={46} fill="#1a1420" /><ellipse cx={70} cy={-40} rx={52} ry={46} fill="#1a1420" />
  <path d="M0 0 L-24 55 L24 55Z" fill="#1a1420" />
  {many(6, (i) => <line x1={-70 + i * 28} x2={-70 + i * 28} y1={95} y2={140} stroke="#8d836d" strokeWidth={5} />)}
</g>);
export const Rocks = ({t}: {t: N}) => (<g>{many(16, (i) => {
  const x = (R('rx' + i) * 2100 + t * (6 + R('rs' + i) * 14)) % 2100 - 90, y = 80 + R('ry' + i) * 800, r = 20 + R('rr' + i) * 70;
  return <path d={`M${x - r} ${y} l${r * 0.6} ${-r * 0.7} l${r} ${r * 0.1} l${r * 0.5} ${r * 0.8} l${-r * 0.8} ${r * 0.6} l${-r} ${-r * 0.1}Z`} fill="#4a4358" />;
})}</g>);
export const Sun = ({x, y, r, c, t}: {x: N; y: N; r: N; c: string; t: N}) => (<g><Glow x={x} y={y} r={r * (2.6 + S(t * 1.5) * 0.15)} c={c} /><circle cx={x} cy={y} r={r} fill={c} /></g>);
export const Net = ({t, c}: {t: N; c: string}) => {
  const p = [[300, 330], [720, 180], [960, 560], [1350, 250], [1620, 620], [520, 700], [1230, 760]];
  const e = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [0, 5], [2, 6], [4, 6], [1, 3]];
  return (<g>
    {e.map(([a, b], i) => { const q = (t * 0.3 + i * 0.17) % 1; return (<g key={i}><line x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={c} strokeWidth={3} opacity={0.45} /><circle cx={p[a][0] + (p[b][0] - p[a][0]) * q} cy={p[a][1] + (p[b][1] - p[a][1]) * q} r={10} fill="#fff" /></g>); })}
    {p.map(([x, y], i) => <Planet key={i} x={x} y={y} r={58} c={['#6fc3c9', '#d98f5c', '#62a35a', '#b05fc0', '#c9787e', '#5d8bd9', '#d8b04f'][i]} t={t} seed={'n' + i} />)}
  </g>);
};
export const Galaxy = ({t}: {t: N}) => (<g transform="translate(960 480) scale(1 0.55)">
  <Glow x={0} y={0} r={360} c="#ffe3b0" />
  {many(700, (i) => { const r = 30 + R('gr' + i) * 800, a = (i % 4) * 1.571 + r * 0.008 + R('ga' + i) * 0.6 + t * 0.04; return <circle cx={Math.cos(a) * r} cy={S(a) * r} r={1.5 + R('gs' + i) * 3} fill={i % 5 ? '#cfd9ff' : '#ffd9a0'} opacity={0.8} />; })}
</g>);
export const Fleet = ({t, dir = 1, y = 250, c, n = 6}: {t: N; dir?: N; y?: N; c?: string; n?: N}) => (<g>{many(n, (i) => {
  const x = ((R('fl' + y + i) * 2200 + t * 90) % 2200) - 140;
  return at(dir > 0 ? x : 1920 - x, y + R('fy' + y + i) * 260, 0.7 + R('fs' + i) * 0.6, <Ship t={t} i={i} c={c} />, dir < 0);
})}</g>);
export const Pyramids = () => (<g>{[[350, 340], [1050, 520], [1600, 280]].map(([x, h], i) => <g key={i}><path d={`M${x - h * 0.75} 860 L${x} ${860 - h} L${x + h * 0.75} 860Z`} fill="#2d1a45" /><path d={`M${x} ${860 - h} L${x + h * 0.75} 860 L${x} 860Z`} fill="#1d0f30" /><circle cx={x} cy={860 - h * 0.62} r={16} fill="#c77dff" /></g>)}</g>);

type Sc = {bg: [string, string]; art: (t: N) => React.ReactNode};
const space: [string, string] = ['#05071a', '#141a3d'];
const dark: [string, string] = ['#10041c', '#33104a'];
const sc = (bg: [string, string], art: (t: N) => React.ReactNode): Sc => ({bg, art});
const land = (bg: [string, string], g: string, c: (t: N) => React.ReactNode) => sc(bg, (t) => <>{<Ground c={g} />}{c(t)}</>);

export const SCENES: Record<string, Sc> = {
  hand: sc(['#120a14', '#3a1d2b'], (t) => <><Glow x={960} y={470} r={620} c="#ff9e5e" />{at(960, 520 + S(t) * 10, 1, <Hand c="#e8b48f" />)}</>),
  handfade: sc(['#08060f', '#1f1030'], (t) => <>{at(960, 520, 1, <g opacity={Math.max(0.08, 1 - t / 8)}><Hand c="#e8b48f" /></g>)}{many(90, (i) => { const p = (t * 0.12 + R('p' + i)) % 1; return <rect x={780 + R('px' + i) * 380 + p * 300} y={250 + R('py' + i) * 500 - p * 260} width={10} height={10} fill="#e8b48f" opacity={(1 - p) * Math.min(1, t / 3)} />; })}</>),
  generations: land(['#171233', '#4a2b52'], '#1c1630', (t) => <>{many(6, (i) => at(280 + i * 270, 850, 1.25 - i * 0.13, i < 2 ? <Person t={t} /> : <Critter t={t + i} c={['#c9a0a8', '#b58ab5', '#9a7ac0', '#7f6ac4'][i - 2]} />))}</>),
  mutants: land(['#140b26', '#40204a'], '#1a1028', (t) => <>{at(330, 850, 0.6, <Titan t={t} />)}{at(850, 860, 0.8, <Critter t={t} c="#a9c48a" />)}{at(1220, 870, 0.75, <Mantelope t={t} />)}{at(1620, 850, 0.7, <Strider t={t} />)}{at(1050, 300, 0.55, <Flyer t={t} />)}{at(560, 900, 0.45, <Worm t={t} />)}</>),
  galaxy: sc(space, (t) => <Galaxy t={t} />),
  title: sc(space, (t) => <><Galaxy t={t} /><text x={960} y={470} textAnchor="middle" fontSize={150} fontWeight={700} fill="#fff" stroke="#000" strokeWidth={3} fontFamily="DejaVu Serif">SEMUA HARI ESOK</text><text x={960} y={570} textAnchor="middle" fontSize={44} fill="#ffd9a0" fontFamily="DejaVu Sans">kisah dari “All Tomorrows” karya C.M. Kosemen</text></>),
  earth: sc(space, (t) => <><Planet x={960} y={500} r={340} c="#2f74d0" land="#4fa862" t={t} seed="earth" />{at(960 + Math.cos(t * 0.4) * 560, 500 + S(t * 0.4) * 190, 0.8, <Ship t={t} />)}</>),
  terraform: sc(['#1a0906', '#4a1d10'], (t) => <><Planet x={960} y={500} r={340} c="#c4552f" land={t < 8 ? '#8f3a22' : '#5d9b55'} t={t} seed="terra" />{many(5, (i) => at(330 + i * 320, 880, 1, <><rect x={-25} y={-120} width={50} height={120} fill="#8a8fa8" /><circle cy={-150 - ((t * 50 + i * 40) % 160)} r={28} fill="#cfe6ff" opacity={0.4} /></>))}</>),
  mars: land(['#3a1a26', '#c4713f'], '#8a3b22', (t) => <><Sun x={1500} y={230} r={70} c="#ffd9a0" t={t} />{[460, 960, 1420].map((x, i) => <g key={i}><path d={`M${x - 190} 850 A190 190 0 0 1 ${x + 190} 850Z`} fill="rgba(160,220,255,0.3)" stroke="#cfeaff" strokeWidth={5} />{many(4, (k) => <rect x={x - 130 + k * 70} y={850 - 70 - R('m' + i + k) * 80} width={44} height={70 + R('m' + i + k) * 80} fill="#3c2540" />)}</g>)}{at(((t * 60) % 2100) - 90, 930, 0.55, <Person t={t} walk={1} />)}</>),
  twoworlds: sc(space, (t) => <><Planet x={470} y={500} r={250} c="#2f74d0" land="#4fa862" t={t} seed="tw1" /><Planet x={1450} y={500} r={200} c="#c4552f" land="#8f3a22" t={t} seed="tw2" />{many(12, (i) => { const p = (t * 0.15 + i / 12) % 1; return <circle cx={730 + p * 500} cy={500 + S(p * Math.PI) * (i % 2 ? -110 : 110)} r={9} fill={i % 2 ? '#7fd4ff' : '#ff9a6a'} />; })}</>),
  war: sc(['#1a0508', '#3d0f12'], (t) => <><Planet x={260} y={820} r={300} c="#2f74d0" land="#4fa862" t={t} seed="w1" /><Planet x={1700} y={180} r={230} c="#c4552f" land="#8f3a22" t={t} seed="w2" /><Fleet t={t} y={200} c="#9fc4ff" /><Fleet t={t} y={480} dir={-1} c="#ffab8a" />{many(9, (i) => <Boom x={300 + R('wx' + i) * 1300} y={180 + R('wy' + i) * 600} t={t} i={i} />)}</>),
  ruinedworlds: sc(['#0c0806', '#2a1c14'], (t) => <><Planet x={560} y={470} r={270} c="#6b5a4e" land="#3a2c24" t={t * 0.3} seed="r1" /><Planet x={1420} y={540} r={200} c="#7a4a3a" land="#2f1a14" t={t * 0.3} seed="r2" />{many(60, (i) => <circle cx={(R('ax' + i) * 1920 + t * 12) % 1920} cy={(R('ay' + i) * 1080 + t * 20) % 1080} r={3} fill="#c9b8a8" opacity={0.6} />)}</>),
  dna: sc(['#06121f', '#10324a'], (t) => <><Dna t={t} x={620} />{at(1320, 850, 1.9, <><Glow x={0} y={-160} r={250} c="#5ee6c5" /><Person c="#9ff0dc" t={t} /></>)}</>),
  starman: land(['#0c1b3d', '#3a6a9a'], '#173052', (t) => <><Sun x={960} y={470} r={190} c="#fff0c0" t={t} />{at(960, 860, 2.1, <Person c="#14233f" t={t} />)}{at(610, 870, 1.5, <Person c="#1b2e50" t={t} />)}{at(1310, 870, 1.5, <Person c="#1b2e50" t={t} />)}</>),
  colonies: sc(space, (t) => <><Net t={t} c="#8fb6ff" /><Fleet t={t} y={120} n={4} /></>),
  city: land(['#101a45', '#d9815f'], '#121228', (t) => <><Sun x={360} y={300} r={90} c="#ffe0a0" t={t} /><Towers t={t} /><Fleet t={t} y={90} n={4} /></>),
  lonely: sc(space, (t) => <><Glow x={960} y={500} r={300} c="#6a8cff" />{at(960, 500 + S(t * 0.6) * 25, 1.4, <Ship t={t} />)}<circle cx={960} cy={500} r={(t * 130) % 900} fill="none" stroke="#9fb4ff" strokeWidth={3} opacity={1 - ((t * 130) % 900) / 900} /><text x={1100} y={420} fontSize={90} fill="#dfe6ff">?</text></>),
  ominous: sc(dark, (t) => <><Glow x={960} y={430} r={560} c="#9b4dca" />{at(960, 440, Math.min(2.6, 0.5 + t * 0.12), <g opacity={0.9}><QuShip t={t} /></g>)}{many(5, (i) => at(200 + i * 390, 700 + S(t + i) * 30, 0.45, <QuShip t={t + i} />))}</>),
  quship: sc(dark, (t) => <><Galaxy t={t} />{many(9, (i) => at(((R('qx' + i) * 2200 + t * 45) % 2200) - 140, 150 + R('qy' + i) * 650, 0.4 + R('qs' + i) * 0.8, <QuShip t={t + i} />))}</>),
  qu: sc(dark, (t) => <><Glow x={960} y={440} r={650} c="#7b2cbf" />{at(960, 430 + S(t * 0.9) * 22, 1.35, <Qu t={t} />)}</>),
  mutation: sc(['#0d0418', '#2b0a3a'], (t) => <><Dna t={t * 2.5} x={960} />{at(380, 470, 1, <Qu t={t} />)}{at(1520, 850, 1.6, t % 8 < 4 ? <Person c="#e8c39e" t={t} /> : <Critter t={t} c="#c98a9a" />)}</>),
  pyramids: land(['#160a2b', '#7a3b6a'], '#1a0d28', (t) => <><Sun x={960} y={380} r={120} c="#ff9ecb" t={t} /><Pyramids />{many(3, (i) => at(400 + i * 550 + t * 25, 150 + i * 70 - t * 3, 0.5, <QuShip t={t + i} />))}</>),
  worm: sc(['#2a150f', '#160a07'], (t) => <><Sun x={1600} y={-40} r={180} c="#ffb04a" t={t} /><rect x={-100} y={250} width={2120} height={930} fill="#3b2418" />{many(90, (i) => <circle cx={R('sx' + i) * 1920} cy={280 + R('sy' + i) * 780} r={5 + R('sr' + i) * 18} fill="#5a3a28" />)}<path d="M-50 640 Q500 500 960 620 T1980 560" stroke="#1d100a" strokeWidth={250} fill="none" />{at(900 + S(t * 0.3) * 120, 610, 1.3, <Worm t={t} />)}</>),
  titan: land(['#4a6a9a', '#e8b878'], '#8a7a3a', (t) => <><Sun x={300} y={250} r={90} c="#fff0c0" t={t} />{at(1520, 800, 0.45, <Titan t={t + 2} />)}{at(820, 900, 1.15, <Titan t={t} />)}{many(60, (i) => <path d={`M${i * 33} 960 q${S(t * 2 + i) * 14} -40 ${S(t * 2 + i) * 24} -80`} stroke="#c2a94a" strokeWidth={6} fill="none" />)}</>),
  predator: land(['#3a0f1a', '#c4673f'], '#4a2a1a', (t) => <>{at(560 + S(t * 0.8) * 90, 880, 1.25, <Predator t={t} />)}{at(1420 + S(t * 0.8 + 0.7) * 120, 860, 1.05, <Prey t={t} />)}</>),
  mantelope: land(['#0f1440', '#6a4a7a'], '#26402a', (t) => <><Sun x={1550} y={240} r={90} c="#f4f0d8" t={t} />{at(1500, 850, 0.5, <Mantelope t={t + 1} />)}{at(760, 910, 1.25, <Mantelope t={t} />)}</>),
  swimmer: sc(['#0e6a8a', '#032033'], (t) => <>{many(7, (i) => <path d={`M${i * 320 - 100} -20 L${i * 320 + 40} -20 L${i * 320 - 180 + S(t * 0.5 + i) * 80} 1100 L${i * 320 - 420} 1100Z`} fill="#8fe0ff" opacity={0.08} />)}{at(900 + S(t * 0.4) * 160, 480, 1.4, <Swimmer t={t} />)}{at(1500, 250, 0.6, <Swimmer t={t + 2} c="#8fd0b0" />)}{at(350, 760, 0.5, <Swimmer t={t + 4} c="#8fb0e0" />, true)}{many(30, (i) => <circle cx={R('bx' + i) * 1920 + S(t + i) * 12} cy={1100 - ((R('by' + i) * 1100 + t * 60) % 1100)} r={4 + R('br' + i) * 10} fill="none" stroke="#bfefff" strokeWidth={3} />)}</>),
  lizard: land(['#20406a', '#e0a060'], '#4a4a2a', (t) => <><Towers t={t} c="#2f4a38" lit="#d8ff9a" />{at(720, 920, 1.3, <Lizard t={t} />)}<g>{at(1420, 920, 1, <Critter t={t} c="#e8c39e" />)}{many(8, (i) => <line x1={1270 + i * 45} x2={1270 + i * 45} y1={460} y2={930} stroke="#2a2018" strokeWidth={12} />)}<line x1={1260} x2={1600} y1={465} y2={465} stroke="#2a2018" strokeWidth={18} /></g></>),
  colonial: land(['#241018', '#6a3a3a'], '#2a1418', (t) => <><Pyramids />{at(960, 900, 1.3, <Colonial t={t} />)}</>),
  flyer: land(['#2a5a9a', '#f0b878'], '#3a4a5a', (t) => <><Sun x={1600} y={260} r={100} c="#fff0c0" t={t} />{at(860 + S(t * 0.5) * 120, 470, 1.25, <Flyer t={t} />)}{at(380, 250, 0.5, <Flyer t={t + 1} />)}{at(1500, 620, 0.6, <Flyer t={t + 2} c="#c9785c" />)}</>),
  lopsided: land(['#1a1030', '#6a4a6a'], '#3a2a3a', (t) => <><Planet x={1550} y={260} r={190} c="#8a6a9a" land="#5a3a6a" t={t} seed="lo" />{at(900, 890, 1.6, <Lopsided t={t} />)}</>),
  strider: land(['#1a3a4a', '#a8d0a0'], '#3a5a3a', (t) => <><Planet x={350} y={250} r={110} c="#d8d0b0" land="#a89f80" t={t} seed="st" />{at(800, 900, 1.1, <Strider t={t} />)}{at(1300, 870, 0.8, <Strider t={t + 1.5} />)}{at(1620, 900, 0.7, <Predator t={t} />, true)}</>),
  parasite: land(['#2a0a14', '#6a2a3a'], '#241018', (t) => <>{at(900, 920, 2.1, <Critter t={t * 0.5} c="#c9a58f" />)}{at(1020, 560, 0.9, <Tick t={t} />)}{at(1500, 820, 0.8, <Tick t={t + 1} />)}{at(400, 780, 0.6, <Tick t={t + 2} />)}</>),
  hedonist: land(['#2a80c0', '#ffd9a0'], '#d8c07a', (t) => <><Sun x={1550} y={230} r={110} c="#fff6c0" t={t} />{[300, 1600].map((x, i) => <g key={i}><Limb c="#8a5a3a" w={40} d={`M${x} 860 Q${x + 60} 640 ${x + 20} 440`} />{many(6, (k) => <Limb c="#3f9a5a" w={30} d={`M${x + 20} 440 q${Math.cos(k) * 130} ${S(k) * 60 - 80} ${Math.cos(k) * 240 + S(t + k) * 14} ${S(k) * 110}`} />)}</g>)}{at(760, 900, 1.1, <Critter t={t * 0.3} c="#e8a878" />)}{at(1160, 910, 0.95, <Critter t={t * 0.3 + 2} c="#d8907a" />)}</>),
  temptor: land(['#3a2050', '#d8807a'], '#4a2a3a', (t) => <><path d={`M660 880 Q760 ${620 - S(t) * 15} 900 380 Q960 280 1020 380 Q1160 ${620 - S(t) * 15} 1260 880Z`} fill="#b86a80" /><Eye x={920} y={470} r={28} t={t} /><Eye x={1000} y={470} r={28} t={t} />{many(5, (i) => at(960 + Math.cos(t * 0.8 + i * 1.26) * 560, 900 + S(t * 0.8 + i * 1.26) * 60, 0.45, <Person c="#e8b48f" t={t + i} walk={1} />))}</>),
  bonecrusher: land(['#2a1a10', '#a8703a'], '#3a2a1a', (t) => <>{[560, 1360].map((x, i) => <g key={i}>{at(x, 900, 1.3, <><Critter t={t + i * 2} c="#7a5a4a" /><path d={`M20 -315 L170 ${-285 - Math.abs(S(t * 2 + i)) * 14} L20 -255Z`} fill="#e0b050" /></>, i === 1)}</g>)}{at(960, 910, 0.5, <Skull />)}</>),
  bugfacer: land(['#14281a', '#8a9a4a'], '#24341c', (t) => <>{at(960, 920, 1.8, <><Critter t={t * 0.6} c="#8a7ab0" />{many(4, (i) => <Limb c="#e0c0ff" w={9} d={`M${-30 + i * 20} -275 q${(i - 1.5) * 40 + S(t * 4 + i) * 20} 50 ${(i - 1.5) * 90} 40`} />)}</>)}{many(26, (i) => <circle cx={960 + Math.cos(t * (0.5 + R('b' + i)) + i) * (200 + R('c' + i) * 600)} cy={450 + S(t * (0.8 + R('d' + i)) + i * 2) * 300} r={9} fill="#d8ff6a" />)}</>),
  dawn: land(['#1a1f50', '#ff9e5e'], '#1a1428', (t) => <><Sun x={960} y={880 - Math.min(330, t * 30)} r={170} c="#ffd27a" t={t} />{at(760, 880, 1, <Critter t={t * 0.4} c="#140e22" />)}{at(1180, 880, 0.8, <Critter t={t * 0.4 + 1} c="#140e22" />)}</>),
  spacer: sc(space, (t) => <><Rocks t={t} />{at(960, 540, 0.75, <Astero t={t} />)}<ellipse cx={960} cy={520} rx={560} ry={380} fill="none" stroke="#6a5a80" strokeWidth={26} strokeDasharray="90 40" /></>),
  ruins: land(['#14202a', '#7a6a4a'], '#1c1c18', (t) => <><Towers t={t} ruin c="#2a2e2c" lit={null} />{at(760, 930, 1.1, <Person c="#d8c8a0" t={t} />)}<circle cx={880} cy={690} r={26 + S(t * 3) * 6} fill="#7fe3ff" /><Glow x={880} y={690} r={150} c="#7fe3ff" />{at(1400, 880, 0.9, <Skull />)}</>),
  snake: land(['#2a1a3a', '#d8906a'], '#2a1c2a', (t) => <><Towers t={t} c="#3a2448" lit="#ffc0d0" />{at(920, 920, 1.4, <Snake t={t} />)}</>),
  killer: land(['#1a0a1a', '#8a3a4a'], '#20101a', (t) => <><Towers t={t} c="#2a0f1c" lit="#ffb060" />{at(720, 920, 1.25, <Predator t={t * 0.15} />)}{at(1300, 920, 1.25, <Predator t={t * 0.15 + 1} />, true)}<Glow x={1010} y={840} r={130} c="#ffb04a" /></>),
  toolbreeder: sc(['#0a4a5a', '#02141f'], (t) => <>{[420, 960, 1500].map((x, i) => <g key={i} transform={`translate(${x} ${640 + S(t + i) * 24}) scale(${1 + S(t * 3 + i) * 0.04})`}><ellipse rx={200} ry={150} fill="#a85a7a" opacity={0.85} />{many(6, (k) => <Limb c="#c97a95" w={16} d={`M${(k - 2.5) * 55} 120 q${S(t * 2 + k) * 40} 90 ${S(t * 2 + k + 1) * 60} 200`} />)}<Eye x={0} y={-20} r={48} t={t + i} p="#0a6a6a" /></g>)}{at(960, 260, 0.9, <Swimmer t={t} />)}</>),
  modular: land(['#10283a', '#5a8a9a'], '#14242c', (t) => <>{many(20, (i) => { const k = 0.5 - 0.5 * Math.cos(t * 0.8); const col = i % 5, row = Math.floor(i / 5); const x = (180 + R('mx' + i) * 1560) * (1 - k) + (760 + col * 100) * k; const y = (300 + R('my' + i) * 550) * (1 - k) + (330 + row * 130) * k; return <g transform={`translate(${x} ${y})`}><circle r={55} fill="#e09098" /><Eye x={0} y={0} r={17} t={t + i} /></g>; })}</>),
  radio: sc(space, (t) => <><Planet x={430} y={640} r={280} c="#62a35a" land="#3f7a44" t={t} seed="ra" />{many(5, (i) => { const r = ((t * 150 + i * 260) % 1300); return <circle cx={1650} cy={250} r={r} fill="none" stroke="#7fe3ff" strokeWidth={6} opacity={1 - r / 1300} />; })}<Sun x={1650} y={250} r={28} c="#bff4ff" t={t} /><path d="M520 390 l70 -90 m-110 40 q50 -110 150 -60Z" stroke="#e8f0ff" strokeWidth={14} fill="none" /></>),
  network: sc(space, (t) => <><Net t={t} c="#7fffd0" />{at(300, 470, 0.35, <Snake t={t} />)}{at(1620, 790, 0.35, <Flyer t={t} />)}{at(1360, 130, 0.35, <Swimmer t={t} />)}</>),
  empire: land(['#0c2050', '#4a8aa0'], '#10223a', (t) => <><Galaxy t={t} />{at(230, 930, 0.8, <Snake t={t} />)}{at(640, 930, 0.75, <Predator t={t * 0.2} />)}{at(1010, 930, 0.95, <Critter t={t} c="#e09098" />)}{at(1330, 930, 0.7, <Lizard t={t} />)}{at(1690, 700, 0.55, <Flyer t={t} />)}</>),
  dyingsun: land(['#3a0a00', '#ff6a2a'], '#2a0c04', (t) => <><Sun x={960} y={430} r={Math.min(430, 230 + t * 10)} c="#ff8a3a" t={t * 2} /><Towers t={t} ruin c="#1a0602" lit={null} /></>),
  gravital: sc(['#06090f', '#1a2838'], (t) => <>{at(960, 480, 1, <Gravital t={t} r={200} />)}{at(360, 300, 1, <Gravital t={t} i={1} />)}{at(1580, 330, 1, <Gravital t={t} i={2} />)}{at(420, 750, 0.7, <Gravital t={t} i={3} />)}{at(1500, 760, 0.8, <Gravital t={t} i={4} />)}</>),
  invasion: land(['#1a0206', '#5a1a1a'], '#140608', (t) => <><Towers t={t} c="#22080c" lit="#ff8a50" />{many(7, (i) => <g key={i}>{at(160 + i * 270, 190 + (i % 3) * 80, 0.7, <Gravital t={t} i={i} />)}<line x1={160 + i * 270} y1={250 + (i % 3) * 80} x2={200 + i * 270 + S(t + i) * 120} y2={880} stroke="#ff4d5e" strokeWidth={7} opacity={S(t * 3 + i * 2) > 0 ? 0.85 : 0} /></g>)}{many(7, (i) => <Boom x={R('ix' + i) * 1920} y={700 + R('iy' + i) * 180} t={t} i={i} />)}</>),
  subjects: land(['#0c1018', '#3a4050'], '#14181f', (t) => <>{at(960, 260, 1.2, <Gravital t={t} />)}{many(6, (i) => <g key={i}><line x1={960} y1={330} x2={300 + i * 265} y2={660} stroke="#7fe3ff" strokeWidth={4} opacity={0.5} />{at(300 + i * 265, 900, 0.8, <Critter t={t * 0.3 + i} c="#8a7a72" />)}</g>)}</>),
  astero: sc(space, (t) => <><Galaxy t={t} />{at(960, 500, 1.05, <Astero t={t} />)}</>),
  spacewar: sc(['#08041a', '#2a0f3a'], (t) => <><Fleet t={t} y={150} c="#d8b8ff" n={8} />{many(6, (i) => at(1200 + (i % 3) * 260, 220 + i * 110, 0.6, <Gravital t={t} i={i} />))}{at(420, 500, 0.65, <Astero t={t} />)}{many(12, (i) => <Boom x={500 + R('sx' + i) * 1300} y={120 + R('sy' + i) * 700} t={t} i={i} />)}</>),
  skull: sc(['#050308', '#1c1424'], (t) => <><Glow x={960} y={480} r={600} c="#c9a86a" />{at(960, 460 + S(t * 0.7) * 10, 1.35, <Skull />)}<Limb c="#4a5a7a" w={60} d="M420 1100 Q600 700 860 690" /><Limb c="#4a5a7a" w={60} d="M1500 1100 Q1320 700 1060 690" /></>),
};
