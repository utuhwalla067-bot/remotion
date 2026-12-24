/** One 1280x720 thumbnail: a tiny last human, a giant spacecraft, one green sprout, and the knock that should not be there. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {many, R} from './lib';
import {Ark, Pot, Tumi, You} from './semesta';
import {LookFilters} from './style';
const Big: React.FC<{x: number; y: number; size: number; c: string; children: React.ReactNode}> = ({x, y, size, c, children}) => (
  <text x={x} y={y} fontFamily="'Inter Display Black','Inter Display','DejaVu Sans',sans-serif" fontWeight={900} fontSize={size} fill={c} stroke="#14100c" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round">{children}</text>);
const Svg: React.FC<{children: React.ReactNode; f?: string}> = ({children, f}) => <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: f}}>{children}</svg>;
export const Thumb: React.FC = () => (<AbsoluteFill style={{background: '#0a0c12'}}><LookFilters />
  <AbsoluteFill style={{transform: 'scale(1.025)', filter: 'url(#look-sketsa) contrast(1.25)', background: 'linear-gradient(#05070d,#1d2433)'}}>
    <Svg>{many(120, (i) => <circle cx={R('tx' + i) * 1920} cy={R('ty' + i) * 800} r={1.5 + R('tr' + i) * 3} fill="#cfd6e2" />)}
      <circle cx={1370} cy={600} r={400} fill="#ffe9a8" /><circle cx={1370} cy={600} r={330} fill="#fff4cf" />
      <Ark x={1130} y={292} s={0.8} t={3} r={-6} fire={1} lit={0.85} />
      <path d="M-100 1080 V960 Q900 800 2020 960 V1080Z" fill="#3a332c" />
      <You x={1330} y={905} s={1.35} t={1} bow={-10} coat="#4b6076" /><Tumi x={1580} y={915} s={1.15} t={1} tilt={-10} /><Pot x={1165} y={900} s={0.92} t={1} g={0.32} /></Svg>
  </AbsoluteFill>
  <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: 0.7}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 66% 55%, transparent 50%, rgba(5,6,12,0.7) 100%)'}} />
  <Svg><Big x={56} y={640} size={178} c="#ffd22e">MANUSIA</Big><Big x={56} y={822} size={178} c="#ffd22e">TERAKHIR</Big><Big x={60} y={1010} size={132} c="#ffffff">TOK. TOK. TOK.</Big></Svg>
</AbsoluteFill>);
