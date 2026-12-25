/** Vertical cover, 1080x1920. Everything that matters sits inside y 260-1660, which survives the 3:4 and 4:5 profile grids. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {siYoutube} from 'simple-icons';
import {Space, Tumi, You} from './semesta';
import {FONT} from './tempat';
import {World} from './world';
const draw = (q: any) => <Space q={q} n={320} a="#04050a" b="#1b2030"><circle cx={960} cy={470} r={34} fill="#ffe08a" />{[90, 170, 270, 390].map((r, i) => <circle key={r} cx={960} cy={470} r={r} stroke="#ffe08a" strokeWidth={13 - i * 2.5} fill="none" opacity={0.95 - i * 0.2} />)}<path d="M-300 1700 V985 Q960 940 2300 985 V1700Z" fill="#4a3e33" /><You x={930} y={985} s={1.55} t={1} back /><Tumi x={1190} y={1000} s={1.2} t={1} flip tilt={10} /></Space>;
const Line: React.FC<{y: number; size: number; c: string; children: string}> = ({y, size, c, children}) => <text x={540} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} stroke="#0b0d14" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round" letterSpacing={-3}>{children}</text>;
export const Cover: React.FC = () => (<AbsoluteFill style={{background: '#05060a'}}><World draw={draw} i={0} q={{t: 1, p: 0.5, d: 1, cam: {x: 0, y: 0, zoom: 1}}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 26% at 50% 46%, rgba(255,196,70,.42), transparent 100%)', mixBlendMode: 'screen'}} />
  <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', opacity: 0.6}} />
  <svg width={1080} height={1920} style={{position: 'absolute'}}><Line y={410} size={186} c="#ffd22e">MANUSIA</Line><Line y={585} size={186} c="#ffd22e">TERAKHIR</Line><Line y={735} size={150} c="#ffffff">DI SEMESTA</Line><Line y={1610} size={96} c="#ffffff">Siapa yang mengetuk?</Line></svg>
  <div style={{position: 'absolute', top: 175, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: 0.85, fontFamily: FONT, fontSize: 38, fontWeight: 700, color: '#fff'}}><svg width={40} height={40} viewBox="0 0 24 24" fill="#fff"><path d={siYoutube.path} /></svg>OmniSpotClips</div>
</AbsoluteFill>);
