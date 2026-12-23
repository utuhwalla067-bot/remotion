import React from 'react';
import {AbsoluteFill} from 'remotion';
import {many, R, Rain, Clouds, Sun, Mesa, Hills, Conifer, Fern, Cracks, Dino, Rhyncho, Hunter} from './lib';
const F = "'Inter Display Black','Inter Display','DejaVu Sans',sans-serif";
const Big: React.FC<{x: number; y: number; size: number; c: string; children: React.ReactNode; w?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size, c, children, w, anchor = 'start'}) => (
  <text x={x} y={y} fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#0b1220" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round" textAnchor={anchor} textLength={w} lengthAdjust="spacingAndGlyphs">{children}</text>);
const Svg: React.FC<{children: React.ReactNode; clip?: string; f?: string}> = ({children, clip, f}) => <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, clipPath: clip, filter: f}}>{children}</svg>;
const vig = <AbsoluteFill style={{background: 'radial-gradient(ellipse at 55% 50%, transparent 55%, rgba(5,8,18,0.6) 100%)'}} />;
/** A: the dinosaur steps out of the desert into the rain */
export const ThumbA: React.FC = () => (<AbsoluteFill style={{background: 'linear-gradient(#e8893c,#ffd98a)'}}>
  <Svg><Sun x={440} y={640} r={120} t={1} /><Mesa x={120} y={840} s={1.2} c="#c8713f" /><Mesa x={640} y={850} s={1} c="#b35c36" /><rect y={840} width={1920} height={300} fill="#a5482c" /><Cracks y={880} c="#6f2a1c" n={26} /></Svg>
  <AbsoluteFill style={{clipPath: 'polygon(48% 0,100% 0,100% 100%,38% 100%)', background: 'linear-gradient(#0d1b33,#33617a)'}}>
    <Svg><Hills y={800} c="#1f4250" k="ta" h={90} /><Conifer x={1130} y={870} s={0.8} t={0} /><Conifer x={1800} y={880} s={1.05} t={1} /><Conifer x={1620} y={860} s={0.8} t={2} /><rect y={850} width={1920} height={300} fill="#1f4a3c" />
      <Clouds t={3} cs={['#24344c', '#31445e', '#1b2940']} y={60} />{many(7, (i) => <Fern x={800 + i * 180} y={1050} s={0.8 + R('tf' + i) * 0.4} t={i} c="#2f7d52" />)}</Svg>
    <Rain t={2} n={420} o={0.75} /></AbsoluteFill>
  <Svg><path d="M922 0 L730 1080" stroke="#fff4d8" strokeWidth={12} /></Svg>
  <Svg f="drop-shadow(0 0 16px rgba(255,240,200,.75)) drop-shadow(0 18px 14px rgba(0,0,0,.5))"><Dino x={1010} y={1000} s={2.3} t={0.35} walk={1} look={1} c="#f0702c" /></Svg>
  {vig}
  <Svg><Big x={70} y={250} size={230} c="#ffd22e">2 JUTA</Big><Big x={70} y={440} size={190} c="#ffffff">TAHUN</Big></Svg>
</AbsoluteFill>);
/** B: the last of the old rulers, alone in the storm, watched by a hunter */
export const ThumbB: React.FC = () => (<AbsoluteFill style={{background: 'linear-gradient(#081226,#3b7086)'}}>
  <Svg><Hills y={800} c="#1b3a48" k="tb" h={90} /><g style={{filter: 'brightness(0)'}} opacity={0.8}><g transform="translate(1480 935) scale(-1 1)"><Hunter x={0} y={0} s={1.28} t={1} walk={0} jaw={24} /></g></g>
    <path d="M1650 60 L1570 300 L1640 290 L1560 520 L1730 250 L1660 262 L1740 60Z" fill="#fff6c4" style={{filter: 'drop-shadow(0 0 30px #bfe6ff)'}} /><Clouds t={5} cs={['#24344c', '#31445e', '#1b2940']} y={-40} /><rect y={890} width={1920} height={300} fill="#17382f" /></Svg>
  <Rain t={2} n={420} o={0.6} />
  <Svg f="drop-shadow(0 0 16px rgba(200,235,255,.7)) drop-shadow(0 18px 14px rgba(0,0,0,.5))"><Rhyncho x={480} y={1010} s={1.75} t={0.5} look={1} head={-10} c="#e39a4a" /></Svg>
  {vig}
  <Svg><Big x={70} y={220} size={165} c="#ffffff">SIAPA YANG</Big><Big x={70} y={410} size={190} c="#ffd22e">BERTAHAN?</Big></Svg>
</AbsoluteFill>);
/** Final: the dinosaur steps from the desert into the storm, where the old ruler waits */
export const ThumbFinal: React.FC = () => (<AbsoluteFill style={{background: 'linear-gradient(#e8893c,#ffd98a)'}}>
  <Svg><Sun x={400} y={640} r={120} t={1} /><Mesa x={110} y={840} s={1.2} c="#c8713f" /><Mesa x={640} y={850} s={0.9} c="#b35c36" /><rect y={840} width={1920} height={300} fill="#a5482c" /><Cracks y={880} c="#6f2a1c" n={26} /></Svg>
  <AbsoluteFill style={{clipPath: 'polygon(50% 0,100% 0,100% 100%,36% 100%)', background: 'linear-gradient(#0d1b33,#3f7890)'}}>
    <Svg><Hills y={800} c="#1f4250" k="ta" h={90} /><path d="M1730 100 L1650 300 L1720 290 L1650 480 L1810 250 L1745 262 L1810 100Z" fill="#fff6c4" style={{filter: 'drop-shadow(0 0 30px #bfe6ff)'}} />
      <g style={{filter: 'brightness(0)'}} opacity={0.88}><g transform="translate(1730 900) scale(-1 1)"><Hunter x={0} y={0} s={1.2} t={1} walk={0} jaw={24} /></g></g><rect y={870} width={1920} height={300} fill="#1f4a3c" />
      <Clouds t={3} cs={['#24344c', '#31445e', '#1b2940']} y={-10} />{many(8, (i) => <Fern x={760 + i * 170} y={1070} s={0.7 + R('tf' + i) * 0.35} t={i} c="#2f7d52" />)}</Svg>
    <Rain t={2} n={420} o={0.7} /></AbsoluteFill>
  <Svg><path d="M960 0 L691 1080" stroke="#fff4d8" strokeWidth={12} /></Svg>
  <Svg f="drop-shadow(0 0 16px rgba(255,240,200,.75)) drop-shadow(0 18px 14px rgba(0,0,0,.5))"><Dino x={715} y={925} s={1.6} t={0.35} walk={1} look={1} c="#f0702c" /></Svg>
  {vig}
  <Svg><Big x={60} y={225} size={225} c="#ffd22e">2 JUTA TAHUN</Big><Big x={60} y={1035} size={122} c="#ffffff">SIAPA YANG BERTAHAN?</Big></Svg>
</AbsoluteFill>);
