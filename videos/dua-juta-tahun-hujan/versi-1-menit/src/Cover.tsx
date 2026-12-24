/** Vertical cover, 1080x1920. Everything that matters sits inside y 260-1660, which survives the 3:4 and 4:5 profile grids. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {siYoutube} from 'simple-icons';
import {Clouds, Conifer, Cracks, Dino, DryBush, Fern, Hills, Hunter, many, Mesa, Rain, Rock, Sky, Splashes, Sun} from './lib';
const FONT = "'Inter Display','DejaVu Sans',sans-serif", T = 2.2;
const Line: React.FC<{y: number; size: number; c: string; children: string}> = ({y, size, c, children}) => <text x={540} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} stroke="#0b1220" strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round" letterSpacing={-4}>{children}</text>;
const Half: React.FC<{clip: string; children: React.ReactNode}> = ({clip, children}) => <AbsoluteFill style={{clipPath: clip}}>{children}</AbsoluteFill>;
const svg = (c: React.ReactNode, style?: React.CSSProperties) => <svg width={1080} height={1920} style={{position: 'absolute', ...style}}>{c}</svg>;
export const Cover: React.FC = () => (
  <AbsoluteFill style={{background: '#0b1220'}}>
    <Half clip="polygon(0 0, 62% 0, 38% 100%, 0 100%)">
      <Sky a="#a8432f" b="#ffc36b" />
      {svg(<><Sun x={210} y={1080} r={150} t={T} /><Mesa x={40} y={1400} s={0.95} c="#c9703f" /><Hills y={1340} c="#b85c38" k="ca" h={60} /><Hills y={1450} c="#98492d" k="cb" h={30} w={400} /><g transform="translate(-300 0)"><Cracks y={1560} c="#6f2f1c" n={26} /></g><DryBush x={90} y={1470} s={1.4} t={T} /></>)}
    </Half>
    <Half clip="polygon(62% 0, 100% 0, 100% 100%, 38% 100%)">
      <Sky a="#0a1220" b="#4a7391" />
      {svg(<><Clouds t={T} cs={['#24344c', '#31445e', '#1b2940']} y={150} /><path d="M700 880 L645 1000 H700 L660 1105 L775 965 H718 L752 880Z" fill="#fff3b0" stroke="#ffd22e" strokeWidth={6} strokeLinejoin="round" /><Hills y={1340} c="#2c5560" k="cc" h={150} />{many(4, (i) => <Conifer x={620 + i * 150} y={1410} s={0.72} t={T} />)}<Hills y={1400} c="#24453a" k="cd" h={30} w={400} />{many(4, (i) => <Fern x={560 + i * 170} y={1700} s={1.1} t={T + i} c="#1f4a33" />)}<Splashes t={T} y={1520} /></>)}
    </Half>
    <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(1.78)', transformOrigin: '0 0', left: -300, clipPath: 'none'}}><div style={{clipPath: 'polygon(28.4% 0, 100% 0, 100% 100%, 20.8% 100%)', width: 1920, height: 1080}}><Rain t={T} n={420} o={0.6} /></div></div>
    {svg(<path d="M670 0 L410 1920" stroke="#fff3d6" strokeWidth={12} />)}
    {svg(<g style={{filter: 'brightness(0.16)'}}><Hunter x={800} y={1375} s={0.98} t={T} jaw={24} head={-6} flip /></g>, {filter: 'drop-shadow(0 0 10px #9fd0f0) drop-shadow(0 0 26px rgba(159,208,240,.6))'})}
    {svg(<><circle cx={760} cy={0} r={0} /><Dino x={300} y={1545} s={1.02} t={T} walk={1} look={1} /></>, {filter: 'drop-shadow(0 0 6px #fff3d6) drop-shadow(0 14px 16px rgba(0,0,0,.55))'})}
    <AbsoluteFill style={{background: 'linear-gradient(rgba(6,9,20,.45), rgba(6,9,20,0) 45%, rgba(6,9,20,0) 80%, rgba(6,9,20,.6))'}} />
    <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover'}} />
    {svg(<><Line y={440} size={170} c="#ffffff">HUJAN</Line><Line y={650} size={236} c="#ffd22e">2 JUTA</Line><Line y={850} size={220} c="#ffd22e">TAHUN</Line><Line y={1645} size={88} c="#ffffff">Siapa yang bertahan?</Line></>, {filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.5))'})}
    <div style={{position: 'absolute', top: 190, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: 0.85, fontFamily: FONT, fontSize: 38, fontWeight: 700, color: '#fff'}}><svg width={40} height={40} viewBox="0 0 24 24" fill="#fff"><path d={siYoutube.path} /></svg>OmniSpotClips</div>
  </AbsoluteFill>
);
