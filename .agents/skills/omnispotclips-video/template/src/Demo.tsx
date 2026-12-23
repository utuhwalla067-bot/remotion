/** The five tools of extra.tsx, about four seconds each. Copy a scene from here when a video needs one. */
import React from 'react';
import Matter from 'matter-js';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {many, R, S, ip, Conifer, Mesa, Rock, Sun, Hills, Cracks, Rhyncho, Hunter, Dino, Clouds} from './lib';
import {Cut, HandDrawn, Morph, Paper3D, usePhysics, WorldMap} from './extra';

const Label: React.FC<{children: string}> = ({children}) => <div style={{position: 'absolute', left: 60, bottom: 50, padding: '12px 28px', borderRadius: 14, background: 'rgba(5,8,18,.7)', color: '#fff', font: "700 38px 'DejaVu Sans', sans-serif"}}>{children}</div>;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const ease = Easing.inOut(Easing.cubic);

export const Space: React.FC = () => { const t = useT(), q = ip(t, [0, 4], [0, 1], ease); return (
  <Paper3D camera={[-520 + 760 * q, 330 - 120 * q, 1900 - 1250 * q]} look={[80 * q, 190, -700]} sky="#f3b377" fog={[1400, 5200]} sun={[900, 1500, 1300]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14000, 14000]} /><meshStandardMaterial color="#a5552f" /></mesh>
    <Cut x={300} y={620} z={-3600} s={3.4} ry={0} thick={2}><circle r={130} fill="#fff0c0" /></Cut>
    {many(5, (i) => <Cut x={-2300 + i * 1150} y={0} z={-2700 + (i % 2) * 500} s={3 + R('m3' + i)} ry={0} thick={14}><Mesa x={0} y={0} s={1} c={['#d18a5c', '#c0714a'][i % 2]} /></Cut>)}
    {many(16, (i) => <Cut x={(i % 2 ? 1 : -1) * (430 + R('tx' + i) * 900)} y={0} z={1000 - i * 170} s={1.1 + R('ts' + i) * 0.7} ry={(R('tr' + i) - 0.5) * 0.7} thick={10}><Conifer x={0} y={0} s={1} t={t + i} c={['#4f7a4a', '#3f6a40']} /></Cut>)}
    <Cut x={-330} y={0} z={-260} s={1.5} ry={0.25} thick={9}><Rhyncho x={0} y={0} s={1} t={t} look={1} head={S(t * 2) * 6} /></Cut>
    <Cut x={210 + 60 * t} y={0} z={-520} s={1.25} ry={-0.2} thick={9}><Dino x={0} y={0} s={1} t={t} walk={1} /></Cut>
    <Cut x={620} y={0} z={-60} s={1.2} ry={0} thick={18}><Rock x={0} y={0} s={1} c="#7d3b24" /></Cut>
  </Paper3D>); };

const EGG = 'M0 -300 C120 -300 190 -150 190 -90 C190 20 110 80 0 80 C-110 80 -190 20 -190 -90 C-190 -150 -120 -300 0 -300Z';
const CURL = 'M20 -260 C150 -270 215 -170 200 -70 C190 40 60 90 -50 70 C-170 55 -215 -40 -190 -130 C-170 -190 -120 -190 -100 -150 C-90 -90 -40 -60 10 -90 C60 -120 40 -160 0 -170 C-60 -180 -70 -240 20 -260Z';
const BODY = 'M-410 -226 Q-330 -196 -200 -182 Q-60 -196 40 -186 Q84 -184 98 -240 Q100 -284 148 -284 Q198 -280 228 -248 Q234 -232 220 -228 Q172 -226 148 -218 Q138 -150 74 -118 L40 -100 L42 0 L-34 0 L-34 -104 Q-110 -112 -200 -138 Q-330 -176 -410 -226Z';
export const Birth: React.FC = () => { const t = useT(), p = ip(t, [0.8, 2.6], [0, 1], (n) => n), wob = t < 0.9 ? S(t * 30) * 5 * ip(t, [0.2, 0.7], [0, 1]) : 0; return (
  <AbsoluteFill style={{background: 'linear-gradient(#3c4f86,#ffc786)'}}><svg width={1920} height={1080}><Sun x={1480} y={400} r={130} t={t} /><Hills y={840} c="#3f6b3b" k="bi" h={40} />
    <g transform={`translate(1000 ${900 - 128 * (1 - p) - ip(p, [0.4, 0.75, 1], [0, 60, 0])}) scale(1.6) rotate(${wob})`} style={{filter: 'drop-shadow(0 12px 9px rgba(0,0,0,.45))'}}>
      {t < 2.6 ? <Morph shapes={[EGG, CURL, BODY]} colors={['#f0dcae', '#eaa566', '#d9793f']} p={p} /> : <Dino x={0} y={0} s={1} t={t} walk={ip(t, [2.9, 3.3], [0, 1])} look={1} hop={2.7} />}</g></svg></AbsoluteFill>); };

const COLS = ['#d98a5a', '#b4633c', '#e3b07a', '#98492d', '#8fb0bf'];
export const Collapse: React.FC = () => { const f = useCurrentFrame(), t = useT();
  const poses = usePhysics('tower', 110, (M, w) => {
    const b = [M.Bodies.rectangle(1050, 990, 4000, 160, {isStatic: true, friction: 1})];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) b.push(M.Bodies.rectangle(900 + c * 150 + (r % 2) * 40, 866 - r * 90, 146, 88, {friction: 0.7, density: 0.0012, restitution: 0.05}));
    b.push(M.Bodies.circle(-260, 330, 120, {density: 0.007, friction: 0.6, isStatic: false})); M.Composite.add(w, b); M.Body.setStatic(b[b.length - 1], true); return b;
  }, (k, b) => { if (k === 22) { const m = b[b.length - 1]; launch(m); } });
  const at = poses[Math.min(f, poses.length - 1)], hit = Math.max(0, t - 1.45), shake = hit > 0 ? Math.exp(-hit * 5) * 22 : 0; const ball = at[at.length - 1];
  return (<AbsoluteFill style={{background: 'linear-gradient(#6b3a5c,#f0a35e)', transform: `translate(${S(t * 70) * shake}px, ${S(t * 83) * shake}px) scale(1.05)`}}><svg width={1920} height={1080}><Hills y={800} c="#b4633c" k="co" h={130} /><rect y={910} width={1920} height={200} fill="#7d3b24" /><Cracks y={940} c="#4f2215" />
    <g style={{filter: 'drop-shadow(0 9px 6px rgba(0,0,0,.45))'}}>{at.slice(1, -1).map((b, i) => <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}><rect x={-73} y={-44} width={146} height={88} rx={7} fill={COLS[Math.floor(i / 4) % 5]} /><path d="M-60 -12 H40 M-30 16 H62" stroke="#000" strokeOpacity={0.16} strokeWidth={6} /></g>)}
      <g transform={`translate(${ball.x} ${ball.y}) rotate(${ball.r})`}><circle r={120} fill="#3d2a2c" /><circle cx={-40} cy={-30} r={28} fill="#2a1b1e" /><circle cx={46} cy={34} r={20} fill="#2a1b1e" /><circle cx={30} cy={-58} r={13} fill="#54393b" /></g></g></svg></AbsoluteFill>); };
const launch = (m: Matter.Body) => { Matter.Body.setStatic(m, false); Matter.Body.setVelocity(m, {x: 34, y: 2}); };

export const Notebook: React.FC = () => { const f = useCurrentFrame(), t = useT(), seed = 1 + Math.floor(f / 4) % 6; return (
  <AbsoluteFill style={{background: '#efe4cb'}}><svg width={1920} height={1080}>{many(16, (i) => <path d={`M0 ${70 + i * 66} H1920`} stroke="#8fb0bf" strokeOpacity={0.35} strokeWidth={3} />)}<path d="M170 0 V1080" stroke="#d8402f" strokeOpacity={0.4} strokeWidth={4} />
    <HandDrawn seed={seed} ink="#2b2320" fill="hachure" wobble={1.4} gap={8}><Clouds t={t} cs={['#a9b7bf']} y={110} n={5} /><Hunter x={600 + t * 40} y={900} s={1.15} t={t} walk={1} jaw={10 + 10 * S(t * 4)} /><Rhyncho x={1500 + t * 30} y={905} s={0.95} t={t * 1.4} walk={1} look={1} /><path d="M200 908 Q960 890 1860 910 L1860 920 Q960 902 200 918Z" fill="#5b4636" /></HandDrawn></svg></AbsoluteFill>); };

export const Atlas: React.FC = () => { const t = useT(), q = ip(t, [0.2, 2.4], [0, 1], ease); return (
  <AbsoluteFill style={{background: 'radial-gradient(#1c2c55,#050818)'}}><svg width={1920} height={1080}>{many(130, (i) => <circle cx={R('ax' + i) * 1920} cy={R('ay' + i) * 1080} r={1 + R('ar' + i) * 2} fill="#fff" opacity={0.6} />)}
    <WorldMap lon={20 + 97 * q} lat={12 - 15 * q} zoom={0.95 + 2.5 * q * q} sea="#1f6286" land="#b9a27a" hot={{Indonesia: '#ffb13d'}} pins={[{lon: 118, lat: -8.25, label: 'Tambora, 1815', k: Math.max(0, (t - 2.3) / 1.6)}]} /></svg></AbsoluteFill>); };

const LIST: [React.FC, string][] = [[Space, 'three.js: kamera terbang di dunia kertas'], [Birth, 'flubber: telur menjadi dinosaurus'], [Collapse, 'matter-js: runtuh dengan berat sungguhan'], [Notebook, 'rough.js: digambar dengan tangan'], [Atlas, 'd3-geo: peta dunia akurat']];
export const DEMO_SECONDS = LIST.length * 4;
export const Demo: React.FC = () => { const {fps} = useVideoConfig(); return <AbsoluteFill style={{background: '#000'}}>{LIST.map(([C, name], i) => <Sequence key={name} from={i * 4 * fps} durationInFrames={4 * fps}><C /><Label>{name}</Label></Sequence>)}</AbsoluteFill>; };
