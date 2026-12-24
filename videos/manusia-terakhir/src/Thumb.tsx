/** One 1280x720 thumbnail: a tiny last human, a giant spacecraft, one green sprout, and the knock that should not be there. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Ark, Pot, Space, Tumi, You} from './semesta';
import {World} from './world';
const Big: React.FC<{x: number; y: number; size: number; c: string; children: React.ReactNode}> = ({x, y, size, c, children}) => (
  <text x={x} y={y} fontFamily="'Inter Display Black','Inter Display','DejaVu Sans',sans-serif" fontWeight={900} fontSize={size} fill={c} stroke="#14100c" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round">{children}</text>);
const Svg: React.FC<{children: React.ReactNode; f?: string}> = ({children, f}) => <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: f}}>{children}</svg>;
export const Thumb: React.FC = () => (<AbsoluteFill style={{background: '#0a0c12'}}>
  <World i={0} q={{t: 3, p: 0.5, d: 1, cam: {x: 0, y: 0, zoom: 1}}} draw={(q) => <Space q={q} n={260} a="#07090f" b="#232a3b" back={<><circle cx={1370} cy={560} r={400} fill="#ffe08a" opacity={0.3} /><circle cx={1370} cy={560} r={330} fill="#fff4cf" /></>}>
      <Ark x={1150} y={300} s={0.7} t={3} r={-6} fire={1.2} lit={0.85} /><path d="M-300 1500 V905 Q900 850 2300 905 V1500Z" fill="#5a4a3c" /><You x={1330} y={960} s={1.5} t={1} bow={-10} /><Tumi x={1600} y={975} s={1.25} t={1} tilt={-10} /><Pot x={1130} y={960} s={1.05} t={1} g={0.32} /></Space>} />
  <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: 0.7}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 66% 55%, transparent 50%, rgba(5,6,12,0.7) 100%)'}} />
  <Svg><Big x={56} y={640} size={178} c="#ffd22e">MANUSIA</Big><Big x={56} y={822} size={178} c="#ffd22e">TERAKHIR</Big><Big x={60} y={1010} size={132} c="#ffffff">TOK. TOK. TOK.</Big></Svg>
</AbsoluteFill>);
