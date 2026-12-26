/** The numbered catalogue the user picks a look from. Three seconds per look; the poster is made of stills. */
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Grade, Mood, Particles, Rays, useCamera} from './fx';
import {City, DeadTree, Gear, Ghost, House, Hut, Robot, Ship, Volcano} from './props';
import {Clouds, Conifer, Dino, Hills, Layer, many, P, Person, Planet, R, Rain, Rhyncho, S, Sky, Sun, Water} from './lib';
import {Desert} from './sets';
import {Look, LookContext, LookFilters, LOOKS, StyleName} from './style';
import {Notebook, Space} from './Demo';
import {Sudut3D} from './Dunia3D';

const purba = (q: P) => (<Desert {...q} dusk><Rhyncho x={560} y={920} s={1.4} t={q.t} look={1} walk={0.4} /><Dino x={1500} y={915} s={0.9} t={q.t} walk={1} /></Desert>);
const kota = ({cam, t}: P) => (<><Sky a="#59c1e8" b="#d9f4ee" /><Layer cam={cam} depth={0.3}><Sun x={1560} y={230} r={100} t={t} /><Clouds t={t} cs={['#fff', '#eefaff']} y={120} n={6} /><City y={800} t={t} k="ka" n={13} cs={['#9bd3e6', '#86c5dc']} lit="#c5ebf5" h={420} /></Layer>
  <Layer cam={cam} depth={0.7}><City y={890} t={t} k="kb" n={9} cs={['#ff8f6a', '#4a7fd0', '#ffc24d', '#5cc09a']} lit="#fff3cf" h={470} /></Layer><Layer cam={cam} depth={1}><path d="M-200 880 H2120 V1300 H-200Z" fill="#3f9e6e" /><path d="M-200 940 H2120 V1040 H-200Z" fill="#41506b" /><Robot x={1180} y={930} s={1.05} t={t} c="#f4f7fb" glow="#ff7a4d" /><Person x={740} y={930} s={1.15} t={t} coat="#ff6a4d" hair="#3a2a22" arm={40} /></Layer></>);
const angker = ({cam, t}: P) => (<><Sky a="#3a2340" b="#f0a04a" /><Layer cam={cam} depth={0.3}><Sun x={1130} y={420} r={210} t={t} c="#ffe2a0" /><Hills y={790} c="#8a5638" k="an" h={150} /></Layer>
  <Layer cam={cam} depth={1}><Hills y={890} c="#222" k="a2" h={60} /><House x={1330} y={900} s={1.05} t={t} wall="#222" lit="#222" /><DeadTree x={360} y={930} s={1.1} t={t} c="#222" /><Ghost x={760} y={930} s={0.95} t={t} c="#222" />{many(9, (i) => <path d={`M${60 + i * 220} 940 v${-60 - (i % 3) * 14} m-34 28 h68`} stroke="#222" strokeWidth={18} />)}</Layer>
  {/* just under depth 1: stays lit while the main layer turns black */}<Layer cam={cam} depth={0.99}>{[[1120, 658], [1424, 438], [1424, 648]].map(([x, y], i) => <g key={i} opacity={i === 1 && S(t * 9) > 0.8 ? 0.2 : 1}><rect x={x} y={y} width={65} height={97} fill="#ffb13d" /><path d={`M${x + 32} ${y} v97 M${x} ${y + 46} h65`} stroke="#000" strokeWidth={8} /></g>)}{[742, 778].map((x) => <circle key={x} cx={x} cy={548 + S((t) * 1.3) * 8} r={7} fill="#ff5a3c" />)}</Layer></>);
const kejar = ({cam, t}: P) => (<><Sky a="#1b2350" b="#c2476a" /><Layer cam={cam} depth={0.3}><Sun x={420} y={300} r={130} t={t} c="#ffe9a8" /><City y={830} t={t} k="kj" n={10} cs={['#3a3f7a', '#4b3f86']} lit="#ffd35e" h={520} /></Layer>
  <Layer cam={cam} depth={1}><path d="M-200 880 H2120 V1300 H-200Z" fill="#5a4a78" /><Person x={720} y={930} s={1.55} t={t} coat="#d8402f" hair="#1c1420" arm={70} hat /><Ghost x={1400} y={940} s={1.35} t={t} c="#23a094" /><circle cx={1382} cy={400} r={16} fill="#fff" /><circle cx={1430} cy={400} r={16} fill="#fff" /></Layer><Rain t={t} n={110} o={0.5} /></>);
const desa = ({cam, t}: P) => (<><Sky a="#8fc7d8" b="#fbe3bd" /><Layer cam={cam} depth={0.5}><Sun x={1420} y={320} r={110} t={t} /><path d="M-100 860 L420 330 L760 700 L1080 430 L1560 860Z" fill="#7f9fb5" /><path d="M420 330 L330 424 L410 410 L470 452 L520 436Z" fill="#fff" /></Layer>
  <Layer cam={cam} depth={1}><Hills y={800} c="#8fb86a" k="d1" h={70} /><Hut x={1300} y={850} s={1.35} t={t} roof="#8a4a33" /><Hut x={1690} y={820} s={0.85} t={t} roof="#a0603a" />{[0, 1, 2].map((i) => <Hills key={i} y={880 + i * 62} c={['#a9c766', '#7fae58', '#5f9450'][i]} k={'d' + (i + 2)} h={26} />)}<Person x={640} y={960} s={1.35} t={t} coat="#d9793f" hair="#2b1d18" arm={20} hat /></Layer></>);
const antariksa = ({cam, t}: P) => (<><Sky a="#050818" b="#101a3c" t={t} stars /><Layer cam={cam} depth={0.9}><Planet x={1500} y={330} r={210} t={t} land="#e0558a" sea="#2a6ad0" /></Layer><Layer cam={cam} depth={1}><City y={900} t={t} k="nx" n={10} cs={['#7a1f5a', '#1f4a8a', '#1f7a6a']} lit="#ffe95e" h={430} /><path d="M-200 890 H2120 V1300 H-200Z" fill="#0c1230" /><Robot x={620} y={960} s={1.3} t={t} c="#e84a9a" glow="#5ef0ff" /></Layer></>);
const mesin = ({cam, t}: P) => (<><Sky a="#203a5a" b="#203a5a" /><Layer cam={cam} depth={0.9}><Ship x={690} y={800} s={1.35} t={t} hull="#c98a4b" sail="#f4ead2" /><Gear x={1500} y={390} s={1.5} t={t} n={16} c="#e0a050" dir={1} /><Gear x={1716} y={640} s={0.95} t={t} n={10} c="#d0d8e0" dir={-1} /><path d="M150 940 H1230 M150 920 V960 M1230 920 V960" stroke="#fff" strokeWidth={6} /><path d="M1290 800 H1800 M1290 850 H1690 M1290 900 H1750" stroke="#fff" strokeWidth={8} /></Layer></>);
const gunung = ({cam, t}: P) => (<><Sky a="#6b5a70" b="#f0b070" /><Layer cam={cam} depth={1}><Volcano x={1080} y={880} s={1.2} t={t} c="#6a4a42" /><Hills y={870} c="#a08a5a" k="gn" h={40} />{many(6, (i) => <Conifer x={1240 + i * 130} y={920 + (i % 2) * 30} s={0.55} t={t} />)}<Hut x={330} y={930} s={0.9} t={t} roof="#8a5a3c" /><Person x={650} y={960} s={1.1} t={t} coat="#6a8aa0" hair="#2b1d18" arm={95} hat /></Layer></>);

type Item = {name: string; use: string; look: StyleName | null; mood: Mood; draw: ((q: P) => React.ReactNode) | null; solo: React.FC | null};
export const ITEMS: Item[] = [
  {name: 'PAPERCUT', use: 'alam, sejarah, purba', look: 'papercut', mood: 'land', draw: purba, solo: null},
  {name: 'DATAR', use: 'sains, ekonomi, cara kerja', look: 'datar', mood: 'land', draw: kota, solo: null},
  {name: 'WAYANG', use: 'horor, legenda, misteri', look: 'wayang', mood: 'land', draw: angker, solo: null},
  {name: 'KOMIK', use: 'kriminal, petualangan, aksi', look: 'komik', mood: 'dark', draw: kejar, solo: null},
  {name: 'CAT AIR', use: 'drama, budaya, kisah hidup', look: 'catair', mood: 'land', draw: desa, solo: null},
  {name: 'NEON', use: 'teknologi, antariksa, masa depan', look: 'neon', mood: 'space', draw: antariksa, solo: null},
  {name: 'CETAK BIRU', use: 'mesin, bangunan, penemuan', look: 'cetakbiru', mood: 'space', draw: mesin, solo: null},
  {name: 'SKETSA TUA', use: 'arsip, bencana, detektif', look: 'sketsa', mood: 'land', draw: gunung, solo: null},
  {name: 'KERTAS 3D', use: 'pembuka megah, dunia baru', look: null, mood: 'land', draw: null, solo: Space},
  {name: 'GORESAN TANGAN', use: 'catatan harian, dongeng', look: null, mood: 'land', draw: null, solo: Notebook},
  {name: 'SKETSA 3D', use: 'kamera bebas, aksi, film', look: null, mood: 'land', draw: null, solo: () => <Sudut3D i={4} label={false} />},
];
const Card: React.FC<{i: number}> = ({i}) => {
  const t = useCurrentFrame() / useVideoConfig().fps, cam = useCamera(i + 1, 96), {name, use, look, mood, draw, solo: Solo} = ITEMS[i], l: Look | null = look ? LOOKS[look] : null;
  return (<AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{translate: '0 -105px'}}>{l && draw ? <LookContext.Provider value={l}><LookFilters /><AbsoluteFill style={{filter: l.scene, scale: l.scene ? '1.012' : '1'}}>{draw({cam, t: t + 1, p: Math.min(1, t / 3), d: 3})}</AbsoluteFill>{l.over ? <AbsoluteFill style={l.over} /> : null}<Rays mood={mood} /><Particles mood={mood} seed={i} /><Grade mood={mood} /><Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: l.paper}} /></LookContext.Provider> : null}
    {Solo ? <Solo /> : null}</AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 190, display: 'flex', alignItems: 'center', gap: 40, padding: '0 50px', background: 'rgba(6,9,20,0.93)', color: '#fff', fontFamily: "'Inter Display','DejaVu Sans',sans-serif"}}>
      <div style={{width: 130, height: 130, borderRadius: 65, background: '#ffd22e', color: '#0b1220', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
      <div><div style={{fontSize: 74, fontWeight: 900, lineHeight: 1.1}}>{name}</div><div style={{fontSize: 48, color: '#c9d3e6'}}>{use}</div></div></div>
  </AbsoluteFill>);
};
export const Katalog: React.FC = () => <AbsoluteFill>{ITEMS.map((x, i) => <Sequence key={x.name} from={i * 72} durationInFrames={72}><Card i={i} /></Sequence>)}</AbsoluteFill>;
