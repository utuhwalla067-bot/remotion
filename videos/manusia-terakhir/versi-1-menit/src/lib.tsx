/** Paper-cut creatures and sets. Creatures face +x with their feet at y = 0. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, random, Easing} from 'remotion';
import {LookContext} from './style';
import {cameraStyle} from './fx';

export const S = Math.sin;
export const R = (k: string) => random(k);
export const many = (n: number, f: (i: number) => React.ReactNode) => new Array(n).fill(0).map((_, i) => <React.Fragment key={i}>{f(i)}</React.Fragment>);
// times come from the recorded words: a gap that turned out too short becomes a quick change, never an error
const rising = (a: number[]) => { let r = a; for (let i = 1; i < a.length; i++) if (r[i] <= r[i - 1]) { if (r === a) { r = [...a]; if (a[i - 1] - a[i] > 0.05 && a[i] > 0) console.log('IPFIX', a.map((n) => n.toFixed(2)).join(',')); } r[i] = r[i - 1] + 0.001; } return r; };
export const ip = (t: number, a: number[], b: number[], easing?: (n: number) => number) => interpolate(t, rising(a), b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easing ?? Easing.inOut(Easing.quad)});
export const SERIF = "'DejaVu Serif', serif";
type Cam = {zoom: number; x: number; y: number};
export type P = {cam: Cam; t: number; p: number; d: number};

export const Fog: React.FC<{o: number; k: number; c?: string}> = ({o, k, c = '225,230,240'}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <AbsoluteFill style={{opacity: o, background: [0, 1, 2].map((i) => `radial-gradient(ellipse 38% 14% at ${((i * 40 + t * (1.2 + k) + k * 17) % 130) - 10}% ${60 + i * 7 + k * 3}%, rgba(${c},0.6), rgba(${c},0))`).join(', ')}} />;
};
export const Layer: React.FC<{cam: Cam; depth: number; children: React.ReactNode; fog?: string}> = ({cam, depth, children, fog}) => { const look = React.useContext(LookContext); return (
  <>
    <AbsoluteFill style={{...cameraStyle(cam, depth), filter: depth <= 0.45 ? `blur(2px) saturate(0.88) ${look.far ?? ''}` : depth >= 1.2 ? 'blur(3px)' : depth < 0.8 ? look.far : undefined}}>
      <svg width={1920} height={1080} style={{filter: depth >= 0.8 && depth < 1.2 ? (depth < 1 && look.main?.includes('brightness(0)') ? undefined : look.main) : undefined, overflow: 'visible'}}>{children}</svg>
    </AbsoluteFill>
    {depth <= 0.45 ? <Fog o={0.4} k={1} c={fog} /> : depth < 0.8 ? <Fog o={0.25} k={2} c={fog} /> : null}
  </>
); };
export const Sky: React.FC<{a: string; b: string; t?: number; stars?: boolean; children?: React.ReactNode}> = ({a, b, t = 0, stars, children}) => (
  <AbsoluteFill style={{background: `linear-gradient(${a}, ${b})`}}>
    <svg width={1920} height={1080}>{stars ? many(150, (i) => <circle cx={R('sx' + i) * 1920} cy={R('sy' + i) * 1080} r={0.8 + R('sr' + i) * 2} fill="#fff" opacity={0.35 + 0.35 * S(t * 2 + i)} />) : null}{children}</svg>
  </AbsoluteFill>
);
export const at = (x: number, y: number, s: number, c: React.ReactNode, flip = false, sy = 1, r = 0) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s * sy})`}>{c}</g>;
export const Hills: React.FC<{y: number; c: string; k: string; h?: number; w?: number}> = ({y, c, k, h = 150, w = 240}) => {
  let d = `M-300 2600 V${y}`;
  for (let x = -300; x < 2260; x += w) d += ` Q${x + w / 2} ${y - R(k + x) * h} ${x + w} ${y}`;
  return <path d={d + ' V2600Z'} fill={c} />;
};
export const Water: React.FC<{y: number; c: string; t: number; k?: number; o?: number}> = ({y, c, t, k = 0, o = 1}) => {
  let d = `M-300 ${y}`;
  for (let x = -300; x <= 2260; x += 80) d += ` L${x} ${(y + S(x * 0.009 + t * (1 + k * 0.2) + k * 2) * (8 + k * 4)).toFixed(1)}`;
  return <path d={d + ' V2600 H-300Z'} fill={c} opacity={o} />;
};
export const Rain: React.FC<{t: number; n?: number; o?: number}> = ({t, n = 230, o = 0.45}) => (
  <svg width={1920} height={1080} style={{position: 'absolute'}}>{many(n, (i) => {
    const y = ((R('ry' + i) * 1200 + t * (900 + R('rs' + i) * 700)) % 1200) - 80;
    const x = (((R('rx' + i) * 2300 - y * 0.25) % 2100) + 2100) % 2100 - 80;
    return <path d={`M${x.toFixed(0)} ${y.toFixed(0)} l-13 52`} stroke="#d6ecff" strokeWidth={1 + R('rw' + i) * 2.5} opacity={o} />;
  })}</svg>
);
export const Splashes: React.FC<{t: number; y: number; n?: number}> = ({t, y, n = 40}) => <>{many(n, (i) => {
  const q = (t * 1.6 + R('q' + i)) % 1; const k = Math.floor(t * 1.6 + R('q' + i));
  return <ellipse cx={R('spx' + i + k) * 1920} cy={y + R('spy' + i + k) * 130} rx={6 + q * 34} ry={2 + q * 9} fill="none" stroke="#d6ecff" strokeWidth={2.5} opacity={0.6 * (1 - q)} />;
})}</>;
export const Cloud: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => at(x, y, s, <path d="M-250 60 Q-300 -10 -210 -40 Q-190 -130 -80 -105 Q-20 -180 70 -115 Q170 -140 190 -50 Q290 -30 250 60Z" fill={c} />);
export const Clouds: React.FC<{t: number; n?: number; cs: string[]; y?: number}> = ({t, n = 14, cs, y = 90}) => <>{many(n, (i) => <Cloud x={((i * 270 + t * (16 + (i % 3) * 12)) % 2700) - 350} y={y + (i % 4) * 70} s={0.9 + R('cl' + i) * 0.7} c={cs[i % cs.length]} />)}</>;
export const Sun: React.FC<{x: number; y: number; r: number; t: number; c?: string}> = ({x, y, r, t, c = '#fff0c0'}) => <>{[2.1, 1.6, 1.25].map((k, i) => <circle key={k} cx={x} cy={y} r={r * (k + 0.03 * S(t + i))} fill={c} opacity={0.13} />)}<circle cx={x} cy={y} r={r} fill={c} /></>;

/* ---------- plants and props ---------- */
export const Conifer: React.FC<{x: number; y: number; s: number; t: number; c?: [string, string]}> = ({x, y, s, t, c = ['#2f6a48', '#27583d']}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${S(t * 1.3 + x) * 1.2})`}>
    <path d="M-20 6 L-12 -300 L12 -300 L20 6Z" fill="#6a4630" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`rotate(${S(t * 1.3 + x - 0.45 * (i + 1)) * 0.5 * (i + 1)} 0 ${-130 - i * 70})`} d={`M${-150 + i * 24} ${-130 - i * 70} L${-100 + i * 18} ${-145 - i * 70} L${-62 + i * 10} ${-128 - i * 70} L0 ${-150 - i * 70} L${62 - i * 10} ${-128 - i * 70} L${100 - i * 18} ${-145 - i * 70} L${150 - i * 24} ${-130 - i * 70} L0 ${-265 - i * 70}Z`} fill={c[i % 2]} />)}
  </g>
);
export const Fern: React.FC<{x: number; y: number; s: number; t: number; c?: string; g?: number}> = ({x, y, s, t, c = '#4f9a57', g = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * g})`}>{[-62, -38, -14, 12, 36, 60].map((a, i) => (
    <g key={a} transform={`rotate(${a + S(t * 1.2 + i + x) * 3})`}>
      <path d="M0 0 Q14 -110 0 -230" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" />
      {many(7, (j) => <path d={`M${5 + S(j / 2) * 4} ${-46 - j * 26} l${-44 + j * 5} -20 l${44 - j * 5} -2 l${44 - j * 5} -16Z`} fill={c} />)}
    </g>))}</g>
);
export const DryBush: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => at(x, y, s, <g stroke="#6b3b22" strokeWidth={8} strokeLinecap="round" fill="none">{[-50, -25, 0, 28, 52].map((a, i) => <path key={a} transform={`rotate(${a + S(t * 1.5 + i) * 2})`} d="M0 0 L4 -110 M2 -50 L30 -84 M3 -72 L-22 -104" />)}</g>);
export const Rock: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#8d4a30'}) => at(x, y, s, <><path d="M-150 10 L-126 -92 L-52 -152 L60 -136 L132 -62 L160 10Z" fill={c} /><path d="M-52 -152 L-20 -70 L-126 -92Z M60 -136 L-20 -70 L70 -28 L132 -62Z" fill="#000" opacity={0.13} /></>);
export const Mesa: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => at(x, y, s, <><path d="M-170 0 L-120 -300 L-60 -318 L90 -306 L118 -290 L180 0Z" fill={c} /><path d="M-134 -220 L130 -214 L138 -176 L-141 -184Z M-154 -110 L156 -104 L162 -76 L-160 -80Z" fill="#fff" opacity={0.12} /></>);
export const Cracks: React.FC<{y: number; c: string; n?: number}> = ({y, c, n = 16}) => <>{many(n, (i) => { const x = R('kx' + i) * 2000 - 40, yy = y + R('ky' + i) * 170; return <path d={`M${x} ${yy} l${40 + R('a' + i) * 60} ${16 - R('b' + i) * 30} l${20} ${30} m-20 -30 l${50} -14`} stroke={c} strokeWidth={6} fill="none" strokeLinejoin="round" />; })}</>;

/* ---------- animals ---------- */
const Eye: React.FC<{x: number; y: number; r: number; t: number; lid?: number; look?: number}> = ({x, y, r, t, lid = 0, look = 0}) => {
  const b = (t + x * 0.017) % 3.7 < 0.13 ? 0.1 : 1;
  return <g transform={`translate(${x} ${y}) scale(1 ${b})`}><circle r={r} fill="#fff6e0" /><circle cx={r * 0.25 + look * r * 0.2} cy={-look * r * 0.35} r={r * 0.58} fill="#17121f" /><circle cx={r * 0.42} cy={-r * 0.3} r={r * 0.18} fill="#fff" />{lid ? <path d={`M${-r * 1.15} ${-r * 1.1} H${r * 1.15} V${-r + lid * r * 1.7} H${-r * 1.15}Z`} fill="#000" opacity={0.42} /> : null}</g>;
};
// Two-part leg: the lower half folds while it swings forward.
const Leg: React.FC<{x: number; y: number; l: number; w: number; c: string; ph: number; walk: number}> = ({x, y, l, w, c, ph, walk}) => (
  <g transform={`translate(${x} ${y}) rotate(${S(ph) * 24 * walk})`}>
    <path d={`M${-w * 0.62} -14 Q0 -34 ${w * 0.62} -14 L${w * 0.4} ${l * 0.55} H${-w * 0.4}Z`} fill={c} />
    <g transform={`translate(0 ${l * 0.5}) rotate(${Math.max(0, -Math.cos(ph)) * 42 * walk})`}><path d={`M${-w * 0.4} -6 H${w * 0.4} L${w * 0.32} ${l * 0.38} L${w * 0.78} ${l * 0.5} H${-w * 0.36}Z`} fill={c} /></g>
  </g>
);
type A = {x: number; y: number; s: number; t: number; walk?: number; flip?: boolean; ph?: number; c?: string; head?: number; lid?: number; look?: number; o?: number; jaw?: number};
const put = ({x, y, s, flip, o}: A, bob: number, c: React.ReactNode) => <g opacity={o ?? 1} transform={`translate(${x} ${y + bob * s}) scale(${flip ? -s : s} ${s})`}>{c}</g>;

export const Rhyncho: React.FC<A> = (a) => {
  const {t, walk = 0, ph = 0, c = '#c98a4b', head = 0, lid = 0, look = 0, jaw = 0} = a;
  const w = t * 5 + ph, br = 1 + 0.018 * S(t * 2 + ph);
  return put(a, -Math.abs(S(w)) * 6 * walk, <>
    <Leg x={-78} y={-78} l={80} w={46} c="#8a5a30" ph={w + 3.1} walk={walk} /><Leg x={96} y={-78} l={80} w={44} c="#8a5a30" ph={w} walk={walk} />
    <path d={`M-140 -140 Q-230 -128 ${-268} ${-62 + S(t * 2.2 + ph) * 12} Q-200 -84 -130 -84Z`} fill={c} />
    <g transform={`translate(0 -60) scale(1 ${br}) translate(0 60)`}><path d="M-170 -110 Q-160 -218 -20 -226 Q120 -228 160 -150 Q172 -84 96 -60 Q-20 -40 -120 -62 Q-172 -76 -170 -110Z" fill={c} />
      <path d="M-120 -66 Q0 -42 100 -62 Q130 -80 120 -96 Q0 -70 -130 -92Z" fill="#f0cf98" opacity={0.6} />{many(6, (i) => <ellipse cx={-118 + i * 42} cy={-186 - S(i * 0.65) * 20} rx={15} ry={9} fill="#7d4a28" opacity={0.6} />)}</g>
    <g transform={`translate(140 -140) rotate(${head + S(t * 1.7 + ph) * 2})`}>
      <path transform={`rotate(${jaw} 10 20)`} d="M-10 14 Q60 52 128 26 L118 8 Q60 22 0 0Z" fill="#a8683a" />
      <path d="M-46 -58 Q-6 -108 62 -84 Q126 -66 142 -22 Q152 14 136 40 Q124 22 104 10 Q50 20 -10 18 Q-52 0 -46 -58Z" fill={c} />
      <path d="M104 -60 Q142 -40 148 -8 Q152 20 136 40 Q124 22 104 10Z" fill="#f3e3bd" />
      <path d="M-44 -50 Q-76 -30 -52 6 Q-30 14 -14 -10Z" fill="#8a5a30" />
      <Eye x={46} y={-44} r={15} t={t + ph} lid={lid} look={look} />
    </g>
    <Leg x={-108} y={-74} l={80} w={50} c={c} ph={w} walk={walk} /><Leg x={62} y={-74} l={80} w={48} c={c} ph={w + 3.1} walk={walk} />
  </>);
};
export const Dicyno: React.FC<A> = (a) => {
  const {t, walk = 0, ph = 0, c = '#7d8a8f', head = 0, lid = 0.25, look = 0, jaw = 0} = a;
  const w = t * 3.6 + ph;
  return put(a, -Math.abs(S(w)) * 6 * walk, <>
    <Leg x={-120} y={-120} l={122} w={72} c="#525d63" ph={w + 3.1} walk={walk * 0.8} /><Leg x={118} y={-120} l={122} w={68} c="#525d63" ph={w} walk={walk * 0.8} />
    <path d={`M-200 -210 Q-262 -190 ${-276} ${-132 + S(t * 2 + ph) * 10} Q-230 -160 -190 -150Z`} fill={c} />
    <g transform={`translate(0 -90) scale(1 ${1 + 0.014 * S(t * 1.6 + ph)}) translate(0 90)`}><path d="M-226 -180 Q-216 -322 -40 -336 Q150 -342 200 -236 Q214 -130 120 -98 Q-30 -70 -160 -96 Q-228 -114 -226 -180Z" fill={c} /><path d="M-160 -100 Q-20 -72 124 -102 Q160 -120 150 -140 Q0 -104 -186 -134Z" fill="#c9cfc6" opacity={0.5} /></g>
    <g transform={`translate(182 -226) rotate(${head + S(t * 1.4 + ph) * 2})`}>
      <path transform={`rotate(${jaw} 0 40)`} d="M-10 40 Q60 82 126 58 L116 30 Q50 44 0 24Z" fill="#59646a" />
      <path d="M-60 -70 Q0 -126 82 -92 Q150 -66 158 0 Q160 40 134 52 Q100 30 60 40 Q-10 46 -50 20Z" fill={c} />
      <path d="M118 -58 Q158 -30 158 0 Q160 40 134 52 L112 34Z" fill="#cbbd9a" /><path d="M66 32 Q62 82 82 104 Q94 74 92 32Z" fill="#fbf1d8" />
      <Eye x={56} y={-40} r={14} t={t + ph} lid={lid} look={look} />
    </g>
    <Leg x={-156} y={-116} l={122} w={78} c={c} ph={w} walk={walk * 0.8} /><Leg x={84} y={-116} l={122} w={74} c={c} ph={w + 3.1} walk={walk * 0.8} />
  </>);
};
export const Hunter: React.FC<A> = (a) => {
  const {t, walk = 0, ph = 0, c = '#6b3f4a', head = 0, jaw = 6, lid = 0.35} = a;
  const w = t * 4.2 + ph;
  return put(a, -Math.abs(S(w)) * 7 * walk, <>
    <Leg x={-90} y={-170} l={172} w={64} c="#43252f" ph={w + 3.1} walk={walk} /><Leg x={150} y={-160} l={162} w={50} c="#43252f" ph={w + 1.2} walk={walk} />
    <path d={`M-120 -250 Q-300 -236 ${-430} ${-130 + S(t * 2.4 + ph - 1) * 26} Q-540 ${-84 + S(t * 2.4 + ph - 2) * 40} -590 ${-96 + S(t * 2.4 + ph - 2.6) * 50} Q-470 -40 -330 -110 Q-220 -160 -110 -170Z`} fill={c} />
    <path d="M-170 -210 Q-130 -276 20 -274 Q170 -280 236 -322 L262 -236 Q196 -150 90 -146 Q-60 -138 -140 -162Z" fill={c} />
    <path d="M-130 -166 Q0 -140 120 -150 Q200 -176 236 -220 Q120 -176 -140 -186Z" fill="#c79a83" opacity={0.6} />
    {many(12, (i) => <path d={`M${-150 + i * 32} ${-256 - Math.max(0, i - 7) * 13} l14 -24 l16 22Z`} fill="#2f1820" />)}
    <g transform={`translate(236 -286) rotate(${head + S(t * 1.5 + ph) * 2})`}>
      <g transform={`rotate(${jaw + 3 * S(t * 2)} 0 20)`}><path d="M-20 16 Q90 44 196 22 L192 4 Q90 14 0 0Z" fill="#54303a" />{many(8, (i) => <path d={`M${48 + i * 18} 16 l7 -20 l7 18Z`} fill="#fff3da" />)}</g>
      <path d="M-50 -50 Q-10 -96 60 -84 Q150 -66 206 -26 Q214 -4 198 6 Q90 8 -10 26 Q-56 10 -50 -50Z" fill={c} />
      {many(9, (i) => <path d={`M${40 + i * 18} 4 l7 ${24 - (i % 2) * 7} l8 -25Z`} fill="#fff3da" />)}
      <path d="M22 -74 L74 -60" stroke="#2f1820" strokeWidth={9} strokeLinecap="round" /><Eye x={48} y={-50} r={12} t={t + ph} lid={lid} />
    </g>
    <Leg x={-126} y={-166} l={172} w={72} c={c} ph={w} walk={walk} /><Leg x={112} y={-156} l={160} w={54} c={c} ph={w + 4.3} walk={walk} />
  </>);
};
export const Dino: React.FC<A & {hop?: number}> = (a) => {
  const {t, walk = 1, ph = 0, c = '#d9793f', head = 0, look = 0, jaw = 0, hop = -9} = a;
  const w = t * 9 + ph, h = t - hop;
  const lift = h > 0 && h < 0.7 ? -S((h / 0.7) * Math.PI) * 130 : 0;
  const sq = ip(h, [-0.45, -0.1, 0.08, 0.6, 0.76, 1], [1, 0.8, 1.1, 1.05, 0.84, 1]);
  const T = S(t * 9 + ph - 1.6) * 16 * walk + S(t * 2.3 + ph) * 10;
  return put(a, lift - Math.abs(S(w)) * 10 * walk, <g transform={`scale(1 ${sq})`}>
    <Leg x={6} y={-120} l={124} w={34} c="#8f4526" ph={w + 3.1} walk={walk * 1.35} />
    <path d={`M-56 -168 Q-190 -186 -300 ${-196 + T} Q-360 ${-206 + T * 1.7} -410 ${-226 + T * 2.3} Q-330 ${-176 + T} -200 -138 Q-110 -112 -40 -112Z`} fill={c} />
    <path d="M-78 -146 Q-40 -196 40 -186 Q84 -184 104 -236 L148 -222 Q138 -150 74 -118 Q-30 -88 -78 -146Z" fill={c} /><path d="M-50 -120 Q20 -96 76 -120 Q118 -148 134 -196 Q96 -146 -60 -138Z" fill="#ffd9a0" opacity={0.75} />
    {many(5, (i) => <path d={`M${-150 + i * 40} ${-172 - i * 5} l8 18 l12 -16Z`} fill="#7a3326" />)}
    <g transform={`translate(122 -232) rotate(${head + S(t * 9 + ph - 0.9) * 4 * walk + S(t * 1.6 + ph) * 3})`}><path transform={`rotate(${jaw} 0 6)`} d="M-6 10 Q50 26 100 8 L96 -2 Q50 6 0 0Z" fill="#a9562d" /><path d="M-30 -8 Q-24 -52 26 -52 Q76 -48 106 -16 Q112 0 98 4 Q50 6 -6 14 Q-30 14 -30 -8Z" fill={c} /><Eye x={32} y={-26} r={12} t={t + ph} look={look} /></g>
    <path d={`M76 -136 q ${22 + 4 * S(w)} 34 ${52 + 6 * S(w)} 30`} stroke="#8f4526" strokeWidth={13} fill="none" strokeLinecap="round" />
    <Leg x={-14} y={-118} l={122} w={40} c={c} ph={w} walk={walk * 1.35} />
  </g>);
};
export const Mammal: React.FC<A> = (a) => {
  const {t, walk = 0, ph = 0, c = '#9a7258', head = 0, look = 0} = a; const w = t * 11 + ph;
  return put(a, -Math.abs(S(w)) * 5 * walk, <>
    <path d={`M-100 -60 Q-190 -40 ${-250} ${-90 + S(t * 3) * 14}`} stroke="#c99a86" strokeWidth={11} fill="none" strokeLinecap="round" />
    <Leg x={-56} y={-36} l={42} w={26} c="#6d4d3a" ph={w + 3} walk={walk} /><Leg x={62} y={-36} l={42} w={20} c="#6d4d3a" ph={w} walk={walk} />
    <path d="M-118 -60 Q-110 -136 -10 -136 Q80 -134 104 -84 Q90 -30 0 -28 Q-104 -24 -118 -60Z" fill={c} />{many(12, (i) => <path d={`M${-100 + i * 15} ${-104 - S(i / 3.6) * 24} l-14 -12 l18 2Z`} fill={c} />)}
    <g transform={`translate(92 -92) rotate(${head + S(t * 2) * 3})`}><circle cx={-6} cy={-42} r={22} fill="#6d4d3a" /><circle cx={-6} cy={-42} r={12} fill="#e2a893" /><path d="M-40 -10 Q-30 -54 20 -48 Q70 -30 98 4 Q90 18 60 18 Q-30 30 -40 -10Z" fill={c} /><circle cx={97} cy={5} r={9 + S(t * 8)} fill="#2c1b18" /><Eye x={34} y={-20} r={12} t={t + ph} look={look} />{[-10, 0, 10].map((r) => <path key={r} d="M74 8 l58 8" transform={`rotate(${r + S(t * 8) * 3} 74 8)`} stroke="#fff" strokeWidth={2} opacity={0.6} />)}</g>
  </>);
};
export const Turtle: React.FC<A> = (a) => { const {t, walk = 1, ph = 0} = a; const w = t * 4 + ph; return put(a, 0, <><Leg x={-60} y={-32} l={38} w={36} c="#5d7c4a" ph={w} walk={walk} /><Leg x={66} y={-32} l={38} w={34} c="#5d7c4a" ph={w + 3} walk={walk} /><g transform={`translate(98 -58) rotate(${S(t * 1.3) * 6})`}><path d="M-20 18 Q0 -30 46 -30 Q80 -20 70 2 Q40 22 -20 26Z" fill="#7da05f" /><Eye x={44} y={-12} r={8} t={t} /></g><path d="M-120 -34 Q-110 -130 0 -134 Q108 -130 118 -34Z" fill="#8a6a3a" /><path d="M-76 -40 L-52 -106 L0 -122 L52 -106 L74 -40 M-52 -106 L52 -106 M-20 -106 L-28 -38 M20 -106 L28 -38" stroke="#5a4222" strokeWidth={7} fill="none" /></>); };
export const Croc: React.FC<A> = (a) => { const {t, walk = 1, ph = 0, c = '#5f7a5a'} = a; const w = t * 6 + ph; return put(a, 0, <><Leg x={-70} y={-56} l={60} w={26} c="#40543d" ph={w + 3} walk={walk} /><Leg x={70} y={-56} l={60} w={22} c="#40543d" ph={w} walk={walk} /><path d={`M-90 -92 Q-190 -84 ${-300} ${-40 + S(w * 0.6) * 18} Q-180 -44 -80 -50Z`} fill={c} /><path d="M-110 -74 Q-60 -112 60 -104 L112 -122 Q160 -128 176 -112 L258 -96 Q262 -84 250 -82 L150 -82 Q90 -40 -40 -44 Q-100 -48 -110 -74Z" fill={c} />{many(9, (i) => <path d={`M${-96 + i * 18} ${-94 - S(i / 2.8) * 10} l7 -14 l9 13Z`} fill="#40543d" />)}{many(6, (i) => <path d={`M${172 + i * 13} -84 l5 11 l5 -11Z`} fill="#fff3da" />)}<Eye x={140} y={-110} r={8} t={t} lid={0.3} /><Leg x={-90} y={-54} l={58} w={30} c={c} ph={w} walk={walk} /><Leg x={52} y={-54} l={58} w={26} c={c} ph={w + 3} walk={walk} /></>); };
export const Lizard: React.FC<A> = (a) => { const {t, c = '#c9b24a'} = a; return put(a, 0, <><path d={`M-40 -30 Q-120 ${-10 + S(t * 3) * 12} -190 ${-30 + S(t * 3 - 1) * 24}`} stroke={c} strokeWidth={18} fill="none" strokeLinecap="round" /><path d="M-60 -28 Q-40 -58 30 -52 Q84 -70 112 -44 Q112 -28 74 -26 Q0 -8 -60 -28Z" fill={c} /><path d="M-30 -20 l-22 20 M40 -22 l20 22" stroke="#8c7a2c" strokeWidth={12} strokeLinecap="round" /><Eye x={86} y={-46} r={8} t={t} /></>); };

export const Crinoid: React.FC<{x: number; y: number; s: number; t: number; c?: string; droop?: number}> = ({x, y, s, t, c = '#e0708a', droop = 0}) => {
  const sway = S(t * 0.9 + x * 0.01) * 26 * (1 - droop), hx = sway + droop * 90, hy = -330 + droop * 190;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - droop * 0.35}>
      <path d={`M0 0 Q${-sway * 0.6} -170 ${hx} ${hy}`} stroke={c} strokeWidth={15} fill="none" strokeLinecap="round" /><path d={`M0 0 Q${-sway * 0.6} -170 ${hx} ${hy}`} stroke="#fff" strokeWidth={15} fill="none" strokeDasharray="4 12" opacity={0.25} />
      <g transform={`translate(${hx} ${hy}) rotate(${sway * 0.5 + droop * 118})`}><path d="M-26 6 Q0 34 26 6 L18 -26 H-18Z" fill={c} />
        {[-64, -43, -22, 0, 22, 43, 64].map((a, i) => { const o = a * (0.55 + 0.45 * S(t * 1.1 + x)) * (1 - droop * 0.6) + S(t * 1.6 + i) * 4; return <g key={a} transform={`translate(0 -18) rotate(${o})`}><path d={`M0 0 Q${a * 0.4} -76 ${a * 0.12} -148`} stroke={c} strokeWidth={11} fill="none" strokeLinecap="round" />{many(5, (j) => <path d={`M${a * 0.2} ${-44 - j * 21} l-15 -13 M${a * 0.2} ${-44 - j * 21} l15 -13`} stroke={c} strokeWidth={5} strokeLinecap="round" />)}</g>; })}
      </g>
    </g>);
};
export const Ammonite: React.FC<{x: number; y: number; s: number; t: number; c?: string; o?: number; r?: number; dead?: boolean}> = ({x, y, s, t, c = '#d98c5f', o = 1, r = 0, dead}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s}) rotate(${r + (dead ? 0 : S(t * 1.2 + x) * 7)})`}>
    {dead ? null : <>{[-24, -8, 8, 24, 40].map((a, i) => <path key={a} d={`M88 34 q 52 ${a * 0.5} ${84 + S(t * 3 + i) * 12} ${a + S(t * 3 + i) * 16}`} stroke="#f7c9a6" strokeWidth={12} fill="none" strokeLinecap="round" />)}<path d="M50 0 Q112 -8 116 36 Q106 74 50 66Z" fill="#f7c9a6" /><Eye x={86} y={20} r={12} t={t + x} /></>}
    <circle r={92} fill={c} />{many(17, (i) => <path d="M56 0 L90 5" transform={`rotate(${i * 21})`} stroke="#7d3f2c" strokeWidth={6} opacity={0.6} strokeLinecap="round" />)}
    <path d={(() => { let d = ''; for (let i = 0; i < 60; i++) { const q = i * 0.27, k = 88 * Math.exp(-q * 0.16); d += `${i ? 'L' : 'M'}${(Math.cos(-q + 0.7) * k).toFixed(1)} ${(S(-q + 0.7) * k).toFixed(1)}`; } return d; })()} stroke="#7d3f2c" strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);
export const Fish: React.FC<{x: number; y: number; s: number; t: number; c?: string; flip?: boolean}> = ({x, y, s, t, c = '#f2c14e', flip}) => at(x, y, s, <><path d={`M-50 0 L-92 ${-30 + S(t * 8) * 10} L-82 0 L-92 ${30 + S(t * 8) * 10}Z`} fill={c} /><path d="M-60 0 Q-10 -46 64 0 Q-10 46 -60 0Z" fill={c} /><path d="M-10 -28 Q4 -50 22 -26" fill={c} /><Eye x={34} y={-6} r={7} t={t + x} /></>, flip);
export const Gnat: React.FC<{x: number; y: number; s: number; t: number; fly?: number; pull?: number; c?: string}> = ({x, y, s, t, fly = 1, pull = 0, c = '#3b2b33'}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${S(t * 9) * 5 * pull})`}>
    {[-1, 1].map((k) => <path key={k} transform={`rotate(${k * (18 + S(t * 60) * 34 * fly)} 4 -44)`} d="M4 -44 Q-34 -150 10 -186 Q48 -140 4 -44Z" fill="#dff3ff" opacity={0.6} stroke="#fff" strokeWidth={3} />)}
    {[-34, -8, 18].map((lx, i) => <path key={lx} d={`M${lx * 0.6} -14 q${lx + 10} ${20 - pull * 10 * Math.max(0, S(t * 7 + i * 2))} ${lx * 1.3} ${66 - pull * 16 * Math.max(0, S(t * 7 + i * 2))} M${lx * 0.6} -14 q${lx + 34} 10 ${lx * 1.3 + 40} ${62 - pull * 16 * Math.max(0, S(t * 6 + i))}`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <path d="M-100 14 Q-50 -40 0 -36 L6 -4 Q-40 8 -100 14Z" fill={c} /><circle cx={12} cy={-28} r={30} fill={c} /><circle cx={54} cy={-18} r={21} fill="#5b3f47" /><Eye x={60} y={-22} r={11} t={t} /><path d="M66 -34 q26 -34 52 -30 M60 -36 q10 -40 36 -48" stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
export const Mite: React.FC<{x: number; y: number; s: number; t: number; move?: number}> = ({x, y, s, t, move = 1}) => at(x, y, s, <>{[0, 1].map((i) => <path key={i} d={`M58 ${-8 + i * 18} q34 ${-30 + i * 60} 62 ${-22 + i * 46 + S(t * 6 + i * 2) * 8 * move}`} stroke="#7a4b2c" strokeWidth={9} fill="none" strokeLinecap="round" />)}<path d="M-120 4 Q-60 -34 40 -34 Q92 -28 92 0 Q92 28 40 34 Q-60 34 -120 4Z" fill="#e7b98a" />{many(9, (i) => <path d={`M${-80 + i * 15} ${-20 - i * 1.4} q8 22 0 ${42 + i * 2.6}`} stroke="#a36f45" strokeWidth={4} fill="none" />)}<Eye x={66} y={-6} r={8} t={t} /></>);
export const Coral: React.FC<{x: number; y: number; s: number; t: number; c: string; g: number; k: number}> = ({x, y, s, t, c, g, k}) => at(x, y, s * g, k % 3 === 0
  ? <g stroke={c} strokeWidth={30} strokeLinecap="round" fill="none"><path d="M0 10 V-110 M0 -60 Q-60 -80 -66 -160 M0 -90 Q56 -110 62 -200 M0 -110 V-220 M-66 -130 l-34 -50 M62 -160 l38 -34" /></g>
  : k % 3 === 1 ? <><path d="M-110 10 Q-120 -120 0 -126 Q120 -120 110 10Z" fill={c} />{many(5, (i) => <path d={`M${-80 + i * 34} 0 q${i % 2 ? 20 : -20} -50 ${8} -${88 + S(i * 0.8) * 22}`} stroke="#fff" strokeWidth={7} opacity={0.3} fill="none" />)}</>
  : <>{many(7, (i) => <path d={`M${-60 + i * 20} 10 Q${-90 + i * 30} -80 ${-96 + i * 32 + S(t * 1.4 + i) * 10} ${-150 - S(i * 0.52) * 60}`} stroke={c} strokeWidth={17} fill="none" strokeLinecap="round" />)}</>);
export const Print: React.FC<{x: number; y: number; s: number; r?: number; c?: string; o?: number}> = ({x, y, s, r = 0, c = '#4a3128', o = 1}) => <g opacity={o} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c}><path d="M-14 40 Q-34 -10 -78 -52 Q-84 -74 -62 -66 Q-24 -40 -14 -20 Q-22 -80 0 -124 Q22 -80 14 -20 Q24 -40 62 -66 Q84 -74 78 -52 Q34 -10 14 40 Q0 56 -14 40Z" /></g>;
export const Person: React.FC<{x: number; y: number; s: number; t: number; coat: string; hair: string; flip?: boolean; arm?: number; hat?: boolean}> = ({x, y, s, t, coat, hair, flip, arm = 0, hat}) => at(x, y, s, <>
  <path d="M-34 0 L-26 -170 H26 L38 0 H8 L0 -120 L-8 0Z" fill="#3a3f55" /><path d="M-50 -150 Q-52 -300 0 -306 Q52 -300 50 -150Z" fill={coat} /><path d="M0 -300 V-156" stroke="#000" strokeWidth={4} opacity={0.2} />
  <g transform={`rotate(${S(t * 1.3) * 2} 0 -300)`}><rect x={-13} y={-326} width={26} height={30} fill="#e2ae87" /><circle cy={-366} r={46} fill="#eebd95" /><path d="M-48 -362 Q-56 -424 0 -424 Q54 -422 48 -372 Q20 -398 -20 -392 Q-36 -386 -48 -362Z" fill={hair} />{hat ? <path d="M-72 -392 Q0 -412 72 -392 L44 -402 Q40 -446 0 -446 Q-40 -446 -44 -402Z" fill="#7a5a34" /> : null}<Eye x={20} y={-366} r={6} t={t} /><path d="M12 -340 q12 6 22 0" stroke="#8a4f3a" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
  <g transform={`rotate(${-arm + S(t * 2) * 3} 34 -280)`}><path d="M34 -280 L64 -200 L118 -176" stroke={coat} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx={124} cy={-174} r={15} fill="#eebd95" /></g><path d="M-34 -280 L-58 -204 L-40 -160" stroke={coat} strokeWidth={28} fill="none" strokeLinecap="round" />
</>, flip);
export const Planet: React.FC<{x: number; y: number; r: number; t: number; land?: string; sea?: string; children?: React.ReactNode}> = ({x, y, r, t, land = '#c98148', sea = '#2a6a93', children}) => (
  <g transform={`translate(${x} ${y}) scale(${r / 300})`}><defs><clipPath id="pl"><circle r={300} /></clipPath></defs><circle r={330} fill="#9fd4ff" opacity={0.12} /><circle r={300} fill={sea} />
    <g clipPath="url(#pl)"><g transform={`translate(${S(t * 0.12) * 40} 0) rotate(${S(t * 0.1) * 4})`}>
      {/* Pangea: a jagged C that opens east onto the Tethys Sea */}
      <path d="M-120 -262 L-60 -280 L-20 -262 L34 -284 L96 -266 L150 -232 L196 -204 L178 -172 L204 -138 L160 -118 L120 -128 L86 -100 L40 -92 L20 -60 L-14 -52 L4 -26 L-10 6 L22 26 L64 22 L92 48 L142 58 L128 96 L156 126 L120 160 L128 204 L84 232 L40 226 L10 262 L-44 256 L-66 214 L-104 196 L-98 148 L-134 118 L-122 70 L-160 44 L-150 -8 L-182 -40 L-168 -92 L-198 -128 L-170 -170 L-176 -212Z" fill={land} stroke={land} strokeWidth={16} strokeLinejoin="round" />
      <path d="M52 -60 l26 -12 l14 20 l-22 16Z M112 -30 l20 -6 l8 18 l-20 8Z M-226 -60 l18 -14 l12 24 l-18 12Z" fill={land} />
      {many(9, (k) => <path d={`M${-128 + k * 11} ${-150 + k * 27} l17 -32 l17 32Z`} fill="#000" opacity={0.2} />)}{many(6, (k) => <path d={`M${20 + k * 15} ${110 + (k % 3) * 34} q22 -14 44 0`} stroke="#000" strokeWidth={5} fill="none" opacity={0.16} />)}
      {children}</g><path d="M60 -310 Q240 -120 150 310 H330 V-310Z" fill="#04081a" opacity={0.42} /></g></g>
);
export const Thermo: React.FC<{x: number; y: number; s: number; v: number}> = ({x, y, s, v}) => at(x, y, s, <><rect x={-34} y={-330} width={68} height={330} rx={34} fill="#f4ead2" /><circle cy={20} r={62} fill="#f4ead2" /><circle cy={20} r={42} fill="#d8402f" /><rect x={-14} y={-20 - 270 * v} width={28} height={40 + 270 * v} rx={14} fill="#d8402f" />{many(6, (i) => <path d={`M36 ${-40 - i * 48} h22`} stroke="#f4ead2" strokeWidth={6} />)}</>);
export const Txt: React.FC<{x: number; y: number; size: number; children: React.ReactNode; c?: string; o?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size, children, c = '#fff', o = 1, anchor = 'middle'}) => <text x={x} y={y} fontSize={size} textAnchor={anchor} fontFamily={SERIF} fontWeight={700} fill={c} opacity={o}>{children}</text>;
