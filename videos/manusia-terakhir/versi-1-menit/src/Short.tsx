/** The upright video: scenes, word-by-word captions, logo, wipes, closing card. Usually needs no change per topic. */
import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {siFacebook, siInstagram, siTiktok, siYoutube} from 'simple-icons';
import {Grade, PaperWipe, Particles, Rays} from './fx';
import {ip, P, S} from './lib';
import {BACK, CLOSING, SCENES} from './scenes';
import {pop} from './sets';
import {Look, LookContext, LookFilters, LOOKS, STYLE, StyleName} from './style';
import {FONT, said, Tall} from './tempat';
import {World} from './world';
import tl from './timeline.json';

const Closing: React.FC<{q: P}> = ({q}) => { const when = (w: string, or: number) => { try { return said('penutup', w); } catch { return or; } }; const y = Math.max(0, S(q.t * 4)) * 14; return (<><AbsoluteFill style={{background: 'rgba(6,9,20,0.62)'}} />
  <AbsoluteFill style={{alignItems: 'center', fontFamily: FONT, color: '#fff', textAlign: 'center'}}>
    <div style={{marginTop: CLOSING.thumb ? 300 : 560, fontSize: 92, fontWeight: 900, lineHeight: 1.12, scale: String(pop(q.t, 0.05))}}>{CLOSING.line[0]}<br /><span style={{color: '#ffd22e'}}>{CLOSING.line[1]}</span></div>
    {CLOSING.thumb ? <div style={{position: 'relative', marginTop: 50, width: 900, height: 506, borderRadius: 34, overflow: 'hidden', border: '8px solid #fff', boxShadow: '0 24px 60px rgba(0,0,0,.6)', scale: String(pop(q.t, when('lengkap', 0.5)))}}><Img src={staticFile(CLOSING.thumb)} style={{width: '100%', height: '100%'}} /><div style={{position: 'absolute', left: '25%', top: '23%', translate: '-50% -50%', scale: String(1 + 0.06 * S(q.t * 5))}}><svg width={190} height={134} viewBox="0 0 190 134"><rect width={190} height={134} rx={36} fill="#f00" /><path d="M74 36 L132 67 L74 98Z" fill="#fff" /></svg></div><div style={{position: 'absolute', right: 16, bottom: 14, padding: '4px 14px', borderRadius: 10, background: 'rgba(0,0,0,.85)', fontSize: 34, fontWeight: 700}}>{CLOSING.length}</div></div> : null}
    <div style={{marginTop: 46, fontSize: 60, fontWeight: 800, scale: String(pop(q.t, when('tonton', 1.6)))}}>Tonton di channel YouTube</div>
    <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 22, padding: '22px 44px', borderRadius: 70, background: '#e00000', fontSize: 66, fontWeight: 900, translate: `0 ${-y}px`, scale: String(pop(q.t, when('omni', 2.4)))}}><svg width={74} height={74} viewBox="0 0 24 24" fill="#fff"><path d={siYoutube.path} /></svg>OmniSpotClips</div>
  </AbsoluteFill></>); };
const Scene: React.FC<{name: string; i: number; dur: number}> = ({name, i, dur}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), look = React.useContext(LookContext), p = Math.min(1, f / dur), side = i % 2 ? 1 : -1, end = name === 'penutup';
  const [draw, mood] = end ? [BACK, 'space' as const] : SCENES[name];
  const cam = {zoom: 1.02 + 0.07 * p + ip(f, [0, 10], [0.07, 0], Easing.out(Easing.cubic)), x: side * (14 - 28 * p), y: 0}, q = {cam, t: f / fps, p, d: dur / fps};
  return (<AbsoluteFill><AbsoluteFill><World draw={draw} q={q} i={i} /></AbsoluteFill>{look.over ? <AbsoluteFill style={look.over} /> : null}
    <Tall><Rays mood={mood} /><Particles mood={mood} seed={i} /><Particles mood={mood} seed={i + 9} near /></Tall><Grade mood={mood} />{end ? <Closing q={q} /> : null}</AbsoluteFill>);
};
const Captions: React.FC = () => { const t = useCurrentFrame() / useVideoConfig().fps, end = tl.scenes[tl.scenes.length - 1].start; if (t >= end) return null;
  const i = tl.bites.findIndex((b, k) => t >= b[0].a - 0.06 && t < Math.min(b[b.length - 1].b + 0.35, (tl.bites[k + 1]?.[0].a ?? 1e9) - 0.06)); if (i < 0) return null; const b = tl.bites[i];
  return (<div style={{position: 'absolute', left: 60, right: 60, top: 1440, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1.15, scale: String(ip(t - b[0].a, [-0.06, 0.08], [0.9, 1]))}}>{b.map((w, k) => <span key={k} style={{color: t >= w.a - 0.03 && t < (b[k + 1]?.a ?? 1e9) - 0.03 ? '#ffd22e' : '#fff', WebkitTextStroke: '14px #0b1220', paintOrder: 'stroke fill'}}>{w.w}</span>)}</div>); };
export const Short: React.FC<{style: StyleName | null}> = ({style}) => { const look: Look = LOOKS[style ?? STYLE], cuts = [...tl.chapters.map((c) => c.start), tl.scenes[tl.scenes.length - 1].start]; const {fps, durationInFrames} = useVideoConfig(), at = (s: number) => Math.round(s * fps); return (
  <LookContext.Provider value={look}><AbsoluteFill style={{background: '#05050c'}}><LookFilters />
    {tl.scenes.map((s, i) => { const from = at(s.start), dur = (i + 1 < tl.scenes.length ? at(tl.scenes[i + 1].start) : durationInFrames) - from; return <Sequence key={s.name} from={from} durationInFrames={dur}><Scene name={s.name} i={i} dur={dur} /></Sequence>; })}
    {cuts.map((c, i) => <Sequence key={c} from={at(c) - 11} durationInFrames={22}><Tall><PaperWipe dir={i % 2 ? 1 : -1} tone={['#c9b48c', '#6b5a45', '#a8916c', '#4a3f33'][i % 4]} /></Tall></Sequence>)}
    <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', opacity: look.paper}} />
    <Captions />
    <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: 0.6, filter: 'drop-shadow(0 1px 4px rgba(0,0,0,.8))'}}>{[siInstagram, siTiktok, siFacebook, siYoutube].map((i) => <svg key={i.slug} width={32} height={32} viewBox="0 0 24 24" fill="#fff"><path d={i.path} /></svg>)}<span style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: '#fff'}}>OmniSpotClips</span></div>
  </AbsoluteFill></LookContext.Provider>); };
