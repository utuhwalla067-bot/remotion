// Story settings for the creatures taken from the book: the scenes of the first version, without its drawn creatures.
import React from 'react';
import {S, R, many, at, Ground, Ship, Planet, Towers, Sun, Galaxy, Pyramids, Rocks, Skull, Limb} from './art';

type F = (t: number) => React.ReactNode;
type Env = {bg: [string, string]; back?: F; front?: F};
const P = ({d, c, o}: {d: string; c: string; o?: number}) => <path d={d} fill={c} opacity={o ?? 1} />;
const Palm = ({x, t, k = 1}: {x: number; t: number; k?: number}) => at(x, 870, k, <><Limb c="#8a5a3a" w={46} d="M0 0 Q70 -220 20 -450" />{many(7, (i) => <Limb c={i % 2 ? '#3f9a5a' : '#2f7a46'} w={34} d={`M20 -450 q${Math.cos(i) * 140} ${S(i) * 60 - 90} ${Math.cos(i) * 260 + S(t + i) * 14} ${S(i) * 120}`} />)}<circle cx={5} cy={-425} r={28} fill="#a86a2a" /><circle cx={55} cy={-430} r={28} fill="#c08030" /></>);
const Grass = ({t, c, y = 1000, h = 90, n = 55}: {t: number; c: string; y?: number; h?: number; n?: number}) => (<g>{many(n, (i) => { const x = i * (1960 / n) - 20, s = S(t * 2 + i) * 12; return <path d={`M${x - 16} ${y} q10 ${-h * (0.5 + R('g' + i) * 0.7)} ${28 + s} ${-h * (0.6 + R('h' + i) * 0.6)} q-12 ${h * 0.5} 8 ${h * (0.6 + R('h' + i) * 0.6)}Z`} fill={c} />; })}<rect x={-60} y={y - 6} width={2040} height={200} fill={c} /></g>);
const Waves = ({t, y, c, o = 1}: {t: number; y: number; c: string; o?: number}) => <P c={c} o={o} d={`M-100 ${y} ${new Array(14).fill(0).map((_, i) => `q80 ${-34 - 8 * S(t * 2 + i)} 160 0`).join(' ')} V1200 H-100Z`} />;
const Hills = ({c, y, a, k}: {c: string; y: number; a: number; k: number}) => <P c={c} d={`M-100 ${y} ${new Array(8).fill(0).map((_, i) => `L${i * 290 - 60} ${y - a * R('hl' + k + i)} L${i * 290 + 90} ${y + 20}`).join(' ')} L2020 ${y} V1200 H-100Z`} />;
const Bubbles = ({t}: {t: number}) => (<g>{many(26, (i) => <circle cx={R('bx' + i) * 1920 + S(t + i) * 12} cy={1100 - ((R('by' + i) * 1100 + t * 60) % 1100)} r={5 + R('br' + i) * 10} fill="none" stroke="#bfefff" strokeWidth={4} />)}</g>);
const Rays = ({t}: {t: number}) => (<g>{many(6, (i) => <P c="#8fe0ff" o={0.12} d={`M${i * 360 - 100} -20 h140 L${i * 360 - 180 + S(t * 0.5 + i) * 80} 1100 h-240Z`} />)}</g>);
const Spikes = ({c, up, n = 11}: {c: string; up: boolean; n?: number}) => (<g>{many(n, (i) => { const x = i * (1960 / n) + R('sp' + i + up) * 80, h = 90 + R('sq' + i + up) * 230; return <P c={c} d={up ? `M${x - 60} 1000 L${x} ${1000 - h} L${x + 70} 1000Z` : `M${x - 60} -30 L${x} ${h} L${x + 70} -30Z`} />; })}</g>);
const Dots = ({t, c, n = 30, r = 9}: {t: number; c: string; n?: number; r?: number}) => (<g>{many(n, (i) => <circle cx={R('dx' + i + c) * 1920 + Math.cos(t * (0.5 + R('e' + i)) + i) * 40} cy={60 + R('dy' + i + c) * 700 + S(t + i * 2) * 30} r={r} fill={c} />)}</g>);
const Disc = ({x, y, r, c}: {x: number; y: number; r: number; c: string}) => <circle cx={x} cy={y} r={r} fill={c} />;
const Ring = ({t}: {t: number}) => <ellipse cx={960} cy={560} rx={760} ry={330} fill="none" stroke="#7d6a9a" strokeWidth={30} strokeDasharray="130 50" strokeDashoffset={t * 30} />;
const land = (bg: [string, string], g: string, extra?: F, front?: F): Env => ({bg, back: (t) => <>{extra?.(t)}<Ground c={g} /></>, front});
const sea: [string, string] = ['#0e6a8a', '#032033'];
const space: [string, string] = ['#05071a', '#141a3d'];

export const ENV: Record<string, Env> = {
  crowd: land(['#140b26', '#40204a'], '#2a1a38'),
  starman: land(['#0c1b3d', '#3a6a9a'], '#173052', (t) => <><Disc x={1420} y={330} r={200} c="#fff0c0" /><Towers t={t} base={890} c="#20406a" /></>),
  qu: {bg: ['#10041c', '#33104a'], back: (t) => <><Disc x={960} y={450} r={400} c="#4a1a70" />{many(8, (i) => at(960 + Math.cos(i * 0.8 + t * 0.2) * 780, 500 + S(i * 0.8 + t * 0.2) * 380, 1, <P c="#c77dff" d="M0 -60 L60 20 L0 44 L-60 20Z" />))}</>},
  worm: {bg: ['#2a150f', '#160a07'], back: (t) => <><P c="#d8903a" d="M-60 -40 H1980 V190 Q960 250 -60 190Z" /><P c="#3b2418" d="M-60 180 Q960 250 1980 180 V1200 H-60Z" />{many(60, (i) => <circle cx={R('sx' + i) * 1920} cy={290 + R('sy' + i) * 760} r={8 + R('sr' + i) * 24} fill="#5a3a28" />)}<ellipse cx={960} cy={610} rx={540} ry={350} fill="#1d100a" /><Limb c="#1d100a" w={200} d="M-50 760 Q300 620 500 640 M1420 600 Q1700 520 1980 640" /></>},
  titan: land(['#4a6a9a', '#e8b878'], '#8a7a3a', () => <><Disc x={300} y={260} r={110} c="#fff0c0" /><Hills c="#7a8a6a" y={820} a={200} k={1} /></>, (t) => <Grass t={t} c="#b59a42" y={1010} h={120} />),
  predator: land(['#3a0f1a', '#c4673f'], '#4a2a1a', () => <><Disc x={960} y={520} r={170} c="#e8a050" /><Hills c="#5a2430" y={800} a={180} k={2} /></>, (t) => <Grass t={t} c="#6a3a22" y={1020} h={100} />),
  mantelope: land(['#0f1440', '#6a4a7a'], '#26402a', () => <><Disc x={1550} y={250} r={100} c="#f4f0d8" /><Hills c="#1c2c3a" y={830} a={170} k={3} /></>, (t) => <Grass t={t} c="#3a5a34" y={1010} h={150} />),
  swimmer: {bg: sea, back: (t) => <><Rays t={t} /><Hills c="#0a3a50" y={900} a={260} k={4} />{many(8, (i) => <Limb c="#2f8a6a" w={28} d={`M${120 + i * 250} 1080 q${S(t + i) * 60} -130 ${S(t + i + 1) * 30} -${220 + R('sw' + i) * 180}`} />)}</>, front: (t) => <Bubbles t={t} />},
  herder: land(['#20406a', '#e0a060'], '#5a5a32', () => <Hills c="#3a5a48" y={850} a={170} k={21} />),
  colonial: {bg: ['#241018', '#6a3a3a'], back: () => <><Pyramids /><Ground c="#2a1418" /></>},
  flyer: {bg: ['#2a5a9a', '#f0b878'], back: (t) => <><Disc x={1600} y={270} r={110} c="#fff0c0" />{many(5, (i) => at(((i * 460 + t * 40) % 2300) - 180, 180 + (i % 3) * 180, 1, <P c="#f4e4d0" d="M-130 0 q20 -60 80 -40 q40 -60 100 -10 q70 -10 70 50Z" />))}<Hills c="#4a6a7a" y={940} a={260} k={5} /><Hills c="#2a3a4a" y={1010} a={150} k={6} /></>},
  lopsider: land(['#1a1030', '#6a4a6a'], '#3a2a3a', (t) => <><Planet x={1550} y={270} r={200} c="#8a6a9a" land="#5a3a6a" t={t} seed="lo" /><Hills c="#2a1c3a" y={840} a={90} k={7} /></>),
  strider: land(['#1a3a4a', '#a8d0a0'], '#3a5a3a', (t) => <><Planet x={350} y={270} r={120} c="#d8d0b0" land="#a89f80" t={t} seed="st" />{[220, 520, 1420, 1720].map((x, i) => <g key={i}><Limb c="#4a4a2a" w={18} d={`M${x} 870 L${x + S(t + i) * 8} ${420 + (i % 2) * 90}`} /><ellipse cx={x + S(t + i) * 8} cy={420 + (i % 2) * 90} rx={110} ry={40} fill="#5a7a4a" /></g>)}</>),
  parasite: land(['#2a0a14', '#6a2a3a'], '#241018', () => <><Hills c="#3a1220" y={830} a={240} k={8} /></>),
  hedonist: {bg: ['#2a80c0', '#ffd9a0'], back: (t) => <><Disc x={1560} y={240} r={120} c="#fff6c0" /><Waves t={t} y={640} c="#2f8ab0" /><Waves t={t + 1} y={720} c="#3aa0bc" /><P c="#e0c47a" d="M-60 900 Q500 720 960 790 T1980 850 V1200 H-60Z" /><Palm x={330} t={t} k={1.15} /><Palm x={1610} t={t + 1} /></>, front: (t) => <><P c="#d8b868" d="M-60 1000 Q960 900 1980 1000 V1200 H-60Z" />{[470, 540, 505, 1400, 1465].map((x, i) => <circle cx={x} cy={965 - (i === 2 ? 52 : 0)} r={36} fill={i % 2 ? '#e8702a' : '#d8402a'} />)}<Grass t={t} c="#3f8a4a" y={1060} h={90} n={30} /></>},
  temptor: {bg: ['#3a2050', '#d8807a'], back: () => <><Disc x={420} y={330} r={130} c="#ffc890" /><Hills c="#5a3050" y={800} a={200} k={9} /></>, front: (t) => <><P c="#4a2a3a" d="M-60 850 Q500 800 960 840 T1980 830 V1200 H-60Z" /><Grass t={t} c="#6a4a3a" y={1030} h={80} /></>},
  bonecrusher: land(['#2a1a10', '#a8703a'], '#3a2a1a', () => <Hills c="#4a2a18" y={820} a={260} k={10} />),
  insect: land(['#14281a', '#8a9a4a'], '#24341c', () => <>{[260, 560, 1450, 1720].map((x, i) => <P c="#5a4a24" d={`M${x - 110} 890 Q${x - 30} ${420 + (i % 2) * 130} ${x} ${400 + (i % 2) * 130} Q${x + 40} ${430 + (i % 2) * 130} ${x + 110} 890Z`} />)}</>, (t) => <Dots t={t} c="#d8ff6a" />),
  flappers: {bg: ['#2a3a5a', '#c08a6a'], back: (t) => <><Disc x={380} y={280} r={110} c="#f8e0c0" /><Hills c="#3a3a4a" y={830} a={260} k={11} /><Ground c="#4a3a30" />{many(7, (i) => <Limb c="#2f5a4a" w={24} d={`M${150 + i * 280} 900 q${S(t + i) * 50} -150 ${S(t + i + 1) * 30} -${240 + R('fp' + i) * 150}`} />)}</>},
  blindfolk: {bg: ['#05060c', '#1a1420'], back: (t) => <><Spikes c="#2a2230" up={false} /><Ground c="#2a2028" /><Dots t={t * 0.2} c="#6fe8d0" n={45} r={7} /></>, front: () => <Spikes c="#181218" up={true} n={7} />},
  fisher: {bg: ['#2a6a9a', '#f0d0a0'], back: (t) => <><Disc x={1500} y={250} r={110} c="#fff6d0" />{[220, 700, 1650].map((x, i) => <g key={i}><P c="#3a6a4a" d={`M${x - 190} 620 Q${x} ${470 - i * 30} ${x + 190} 620Z`} /><Palm x={x} t={t + i} k={0.3} /></g>)}<Waves t={t} y={620} c="#2f8ab0" /></>},
  sail: {bg: ['#1a4a6a', '#d8c090'], back: (t) => <><Disc x={380} y={280} r={120} c="#fff0c8" /><Waves t={t} y={650} c="#2a6a8a" />{at(1620, 620, 1, <><P c="#e8dcc0" d="M0 -190 L90 -20 H0Z" /><P c="#5a3a2a" d="M-90 -10 H110 L70 30 H-60Z" /></>)}</>, front: (t) => <><Waves t={t + 1} y={840} c="#1e5a7a" /><Waves t={t + 2} y={930} c="#164a68" /></>},
  fossil: {bg: ['#5a4636', '#2a2018'], back: () => <><P c="#8a6a48" d="M-60 140 Q600 90 1100 160 T1980 130 V1200 H-60Z" /><P c="#6a4e36" d="M-60 420 Q600 480 1100 400 T1980 440 V1200 H-60Z" /><P c="#4a3626" d="M-60 850 Q700 800 1200 880 T1980 830 V1200 H-60Z" />{many(26, (i) => <ellipse cx={R('fx' + i) * 1920} cy={180 + R('fy' + i) * 850} rx={14 + R('fr' + i) * 36} ry={10 + R('fs' + i) * 16} fill="#b89a74" />)}<ellipse cx={960} cy={540} rx={520} ry={430} fill="#2e2218" /></>},
  spacer: {bg: space, back: (t) => <><Rocks t={t} /><Ring t={t} /></>},
  ruins: land(['#14202a', '#7a6a4a'], '#1c1c18', (t) => <Towers t={t} ruin c="#2a2e2c" lit={null} base={890} />, () => at(1520, 960, 0.6, <Skull />)),
  snake: land(['#2a1a3a', '#d8906a'], '#2a1c2a', () => <Hills c="#4a2a4a" y={840} a={200} k={22} />),
  killer: land(['#1a0a1a', '#8a3a4a'], '#20101a', (t) => <Towers t={t} c="#2a0f1c" lit="#ffb060" base={890} />),
  breeder: {bg: ['#0a4a5a', '#02141f'], back: (t) => <><Rays t={t} />{[300, 1620].map((x, i) => <g key={i} transform={`translate(${x} ${560 + S(t + i) * 24})`}><ellipse rx={190} ry={150} fill="#a85a7a" />{many(6, (k) => <Limb c="#c97a95" w={20} d={`M${(k - 2.5) * 55} 120 q${S(t * 2 + k) * 40} 90 ${S(t * 2 + k + 1) * 60} 220`} />)}<circle cy={-20} r={50} fill="#fff6e0" /><circle cy={-20} r={26} fill="#0a6a6a" /></g>)}<Hills c="#06303a" y={960} a={160} k={12} /></>, front: (t) => <Bubbles t={t} />},
  modular: land(['#10283a', '#5a8a9a'], '#14242c', () => <>{[240, 480, 1450, 1700].map((x, i) => <P c="#2a4a58" d={`M${x - 90} 890 v-${260 + (i % 2) * 150} q90 -110 180 0 v${260 + (i % 2) * 150}Z`} />)}</>),
  satyriac: {bg: ['#4a1a50', '#f09050'], back: (t) => <><Palm x={250} t={t} k={1.05} /><Palm x={1680} t={t + 1} />{many(16, (i) => <><Limb c="#3a2030" w={5} d={`M${i * 128} 130 q64 50 128 0`} /><circle cx={i * 128 + 64} cy={170 + S(t * 3 + i) * 6} r={24} fill={['#ffd24a', '#ff6a5a', '#7ae0c0', '#ff9ad0'][i % 4]} /></>)}<Ground c="#5a2a2a" /></>, front: (t) => <Dots t={t * 2} c="#ffd24a" n={40} r={7} />},
  bugface: land(['#3a4a2a', '#e0b070'], '#3a2c1c', () => <>{[260, 520, 1460, 1720].map((x, i) => <P c="#4a3624" d={`M${x - 70} 890 L${x - 24} ${300 + (i % 2) * 140} L${x + 24} ${300 + (i % 2) * 140} L${x + 70} 890Z`} />)}</>),
  winged: land(['#2a5a9a', '#f0c090'], '#4a4a5a', (t) => <Towers t={t} c="#5a5a78" lit="#ffe0a0" base={890} />),
  saurian: land(['#20406a', '#e0a060'], '#4a4a2a', (t) => <Towers t={t} c="#2f4a38" lit="#d8ff9a" base={890} />),
  network: {bg: space, back: (t) => <Galaxy t={t} />},
  empire2: land(['#0c2050', '#4a8aa0'], '#10223a', (t) => <><Galaxy t={t} /><Towers t={t} c="#1a3458" lit="#bfe8ff" base={890} /></>),
  gravital: {bg: ['#06090f', '#1a2838'], back: (t) => <><Ring t={t} /><Hills c="#101a28" y={960} a={220} k={13} /></>},
  invasion: land(['#1a0206', '#5a1a1a'], '#140608', (t) => <Towers t={t} c="#22080c" lit="#ff8a50" base={890} />),
  subjects: land(['#0c1018', '#3a4050'], '#14181f', () => <>{many(6, (i) => <Limb c="#7fe3ff" w={5} d={`M960 190 L${260 + i * 280} 660`} />)}</>),
  astero: {bg: space, back: (t) => <><Galaxy t={t} /><Ring t={t} /></>},
  terrestrial: land(['#1a2a1a', '#8a9a5a'], '#2a2a1c', () => <>{many(9, (i) => <><Limb c="#4a5a3a" w={14} d={`M${i * 240 - 100} 880 L${i * 240 + 300} -30`} /><Limb c="#4a5a3a" w={14} d={`M${i * 240 + 300} 880 L${i * 240 - 100} -30`} /></>)}</>),
  newmachine: {bg: space, back: (t) => <><Planet x={320} y={780} r={330} c="#3a6a9a" land="#4a8a6a" t={t} seed="nm" /><Planet x={1620} y={250} r={150} c="#c48a4a" land="#8f5a2a" t={t} seed="nm2" />{at(((t * 90) % 2300) - 150, 170, 1, <Ship t={t} />)}</>},
  contact: {bg: ['#08041a', '#3a1a4a'], back: (t) => <><Galaxy t={t} />{at(360, 220, 1.4, <Ship t={t} />)}<Ring t={t} /></>},
  researcher: {bg: ['#2a1c10', '#6a4a24'], back: () => <>{many(4, (r) => <g key={r}><rect x={60} y={150 + r * 200} width={1800} height={24} fill="#3a2614" />{many(46, (i) => <rect x={80 + i * 38} y={150 + r * 200 - 90 - R('bk' + r + i) * 60} width={28} height={90 + R('bk' + r + i) * 60} fill={['#7a3a2a', '#3a5a4a', '#8a6a2a', '#4a3a5a'][(i + r) % 4]} />)}</g>)}<Ground c="#2a1a0e" y={900} /></>},
  earthback: {bg: ['#2a6ab0', '#f8d8a0'], back: (t) => <><Disc x={300} y={260} r={110} c="#fff6d0" /><Hills c="#4a7a5a" y={760} a={260} k={14} /><Waves t={t} y={800} c="#2f8ab0" /><P c="#d8c080" d="M-60 930 Q600 820 1100 900 T1980 860 V1200 H-60Z" /></>},
  author: {bg: ['#050308', '#1c1424'], back: () => <><Disc x={960} y={500} r={430} c="#8a7448" /><Hills c="#3a2c24" y={860} a={120} k={15} /></>},
};
