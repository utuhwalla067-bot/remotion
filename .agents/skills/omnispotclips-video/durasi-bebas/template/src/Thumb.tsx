/** One 1280x720 thumbnail: two worlds split by a slanted line, one bright subject, one threat, at most two short lines of text. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {many, R, Rain, Clouds, Sun, Mesa, Hills, Fern, Cracks, Dino, Hunter} from './lib';
const Big: React.FC<{x: number; y: number; size: number; c: string; children: React.ReactNode}> = ({x, y, size, c, children}) => (
  <text x={x} y={y} fontFamily="'Inter Display Black','Inter Display','DejaVu Sans',sans-serif" fontWeight={900} fontSize={size} fill={c} stroke="#0b1220" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round">{children}</text>);
const Svg: React.FC<{children: React.ReactNode; f?: string}> = ({children, f}) => <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: f}}>{children}</svg>;
export const Thumb: React.FC = () => (<AbsoluteFill style={{background: 'linear-gradient(#e8893c,#ffd98a)'}}>
  <Svg><Sun x={400} y={640} r={120} t={1} /><Mesa x={110} y={840} s={1.2} c="#c8713f" /><Mesa x={640} y={850} s={0.9} c="#b35c36" /><rect y={840} width={1920} height={300} fill="#a5482c" /><Cracks y={880} c="#6f2a1c" n={26} /></Svg>
  <AbsoluteFill style={{clipPath: 'polygon(50% 0,100% 0,100% 100%,36% 100%)', background: 'linear-gradient(#0d1b33,#3f7890)'}}>
    <Svg><Hills y={800} c="#1f4250" k="ta" h={90} /><path d="M1730 100 L1650 300 L1720 290 L1650 480 L1810 250 L1745 262 L1810 100Z" fill="#fff6c4" style={{filter: 'drop-shadow(0 0 30px #bfe6ff)'}} />
      <g style={{filter: 'brightness(0)'}} opacity={0.88}><g transform="translate(1730 900) scale(-1 1)"><Hunter x={0} y={0} s={1.2} t={1} walk={0} jaw={24} /></g></g><rect y={870} width={1920} height={300} fill="#1f4a3c" />
      <Clouds t={3} cs={['#24344c', '#31445e', '#1b2940']} y={-10} />{many(8, (i) => <Fern x={760 + i * 170} y={1070} s={0.7 + R('tf' + i) * 0.35} t={i} c="#2f7d52" />)}</Svg>
    <Rain t={2} n={420} o={0.7} /></AbsoluteFill>
  <Svg><path d="M960 0 L691 1080" stroke="#fff4d8" strokeWidth={12} /></Svg>
  <Svg f="drop-shadow(0 0 16px rgba(255,240,200,.75)) drop-shadow(0 18px 14px rgba(0,0,0,.5))"><Dino x={715} y={925} s={1.6} t={0.35} walk={1} look={1} c="#f0702c" /></Svg>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 55% 50%, transparent 55%, rgba(5,8,18,0.6) 100%)'}} />
  <Svg><Big x={60} y={225} size={225} c="#ffd22e">TEKS UTAMA</Big><Big x={60} y={1035} size={122} c="#ffffff">PERTANYAAN PENDEK?</Big></Svg>
</AbsoluteFill>);
