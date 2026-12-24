/** One 1280x720 thumbnail: the last human, and glowing strangers who say they are still here. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Lama} from './s3';
import {Space, Tumi, You} from './semesta';
import {World} from './world';
const Big: React.FC<{x: number; y: number; size: number; c: string; children: React.ReactNode}> = ({x, y, size, c, children}) => (
  <text x={x} y={y} fontFamily="'Inter Display Black','Inter Display','DejaVu Sans',sans-serif" fontWeight={900} fontSize={size} fill={c} stroke="#14100c" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round">{children}</text>);
const Svg: React.FC<{children: React.ReactNode; f?: string}> = ({children, f}) => <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: f}}>{children}</svg>;
export const Thumb: React.FC = () => (<AbsoluteFill style={{background: '#0a0c12'}}>
  <World i={0} q={{t: 3, p: 0.5, d: 1, cam: {x: 0, y: 0, zoom: 1}}} draw={(q) => <Space q={q} n={260} a="#07090f" b="#1b2030"><path d="M-300 1500 V925 Q900 880 2300 925 V1500Z" fill="#4a3e33" />
      {[[1420, 1.95], [1715, 2.2]].map(([x, s], i) => <Lama key={x} x={x} y={965} s={s} t={0.05} up={i ? 1 : 0} o={1} fx={1600} fy={1050} />)}<You x={1105} y={985} s={1.75} t={1} bow={-12} arm={30} /><Tumi x={1290} y={1010} s={1.15} t={1} tilt={-12} /></Space>} />
  <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: 0.7}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 34% 62% at 82% 46%, rgba(255,196,70,0.62) 0%, rgba(255,170,50,0.28) 55%, transparent 100%)', mixBlendMode: 'screen'}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 66% 50%, transparent 62%, rgba(5,6,12,0.6) 100%)'}} />
  <Svg><Big x={56} y={640} size={178} c="#ffd22e">MANUSIA</Big><Big x={56} y={822} size={178} c="#ffd22e">TERAKHIR</Big><Big x={58} y={985} size={88} c="#ffffff">“KAMI MASIH DI SINI”</Big></Svg>
</AbsoluteFill>);
