/** OmniSpotClips video: scenes, captions, logo, Subscribe, chapter cards. Usually needs no change per topic. */
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {siInstagram, siTiktok, siFacebook, siYoutube} from 'simple-icons';
import {useCamera, Particles, Rays, Grade, PaperWipe} from './fx';
import {SCENES} from './scenes';
import {World} from './world';
import {LOOKS, LookContext, LookFilters, Look, STYLE, StyleName} from './style';
import tl from './timeline.json';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT = "'DejaVu Sans', sans-serif";
const SERIF = "'DejaVu Serif', serif";

/** every world has its own light, laid over the same old paper */
const LIGHT: [string, number, string][] = [['#1f7fd0', 0.55, 'mendarat pintu meja mesin berhenti petakaca sekolahkaca kursitamu'], ['#0f9a8c', 0.55, 'laut nyanyian muncul salam bercerita samasama redup tangan tenggelam rekaman janjilaut'], ['#3f86d8', 0.45, 'tanganbatu'], ['#e8a020', 0.4, 'pesta tamupesta'], ['#7a55c0', 0.4, 'telur terlambat'], ['#d98a1c', 0.38, 'pasir pesan amuk remuk jawab'], ['#2f55e8', 0.6, 'malam makhlukterakhir renung lambai'], ['#e0603a', 0.25, 'pantai tinggal pertanyaan tempattepat luka tunas menua kuepasir'], ['#4fa038', 0.42, 'hutan buku makhlukbaru kotak']];
const lightOf = (name: string) => LIGHT.find((l) => l[2].split(' ').includes(name));
const Scene: React.FC<{name: string; i: number; dur: number}> = ({name, i, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cam = useCamera(i + 1, dur);
  const [draw, mood] = SCENES[name];
  const look = React.useContext(LookContext);
  // whip into the new shot, then settle
  const enter = interpolate(f, [0, 16], [1.07, 1], {...clamp, easing: (n) => 1 - (1 - n) ** 3});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(enter)}}><World draw={draw} q={{cam, t: f / fps, p: Math.min(1, f / dur), d: dur / fps}} i={i} /></AbsoluteFill>
      {look.over ? <AbsoluteFill style={look.over} /> : null}
      {lightOf(name) ? <AbsoluteFill style={{background: lightOf(name)![0], opacity: lightOf(name)![1], mixBlendMode: 'soft-light'}} /> : null}<Rays mood={mood} /><Particles mood={mood} seed={i} /><Particles mood={mood} seed={i + 9} near /><Grade mood={mood} />
    </AbsoluteFill>
  );
};
const Captions: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const c = tl.captions.find((x) => t >= x.start - 0.05 && t < x.end + 0.25);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', bottom: 34, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{maxWidth: 1640, textWrap: 'balance', textAlign: 'center', fontFamily: FONT, fontSize: 36, lineHeight: 1.35, color: '#fff', background: 'rgba(0,0,0,0.62)', padding: '12px 30px', borderRadius: 14}}>{c.text}</div>
    </div>
  );
};

const Brand: React.FC = () => (
  <div style={{position: 'absolute', top: 34, right: 56, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.55, filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.8))'}}>
    {[siInstagram, siTiktok, siFacebook, siYoutube].map((i) => (
      <svg key={i.slug} width={30} height={30} viewBox="0 0 24 24" fill="#fff"><path d={i.path} /></svg>
    ))}
    <span style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: '#fff', marginLeft: 4}}>OmniSpotClips</span>
  </div>
);

// Subscribe call-to-action in the opening seconds: slides in, gets clicked, rings the bell, leaves.
const Subscribe: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const inOut = interpolate(t, [0, 0.6, 7.2, 8], [0, 1, 1, 0], clamp);
  const clicked = t >= 3.4;
  const press = interpolate(t, [3.2, 3.4, 3.65], [1, 0.9, 1], clamp);
  const ring = clicked && t < 5 ? Math.sin((t - 3.4) * 26) * 18 * (1 - (t - 3.4) / 1.6) : 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center', opacity: inOut, transform: `translateY(${(1 - inOut) * -50}px)`}}>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 20, padding: '16px 30px', borderRadius: 60, fontFamily: FONT, fontSize: 38, fontWeight: 700,
        color: '#fff', background: clicked ? 'rgba(70,70,70,0.94)' : 'rgba(224,0,0,0.95)', transform: `scale(${press})`, boxShadow: '0 8px 28px rgba(0,0,0,0.55)'}}>
        <svg width={54} height={54} viewBox="0 0 24 24" fill="#fff"><path d={siYoutube.path} /></svg>
        <span>{clicked ? 'Subscribed' : 'Subscribe'} OmniSpotClips</span>
        <svg width={46} height={46} viewBox="0 0 24 24" fill="#fff" style={{transform: `rotate(${ring}deg)`, transformOrigin: '50% 10%'}}>
          <path d="M12 2a2 2 0 0 0-2 2v.3A6 6 0 0 0 6 10v5l-2 3h16l-2-3v-5a6 6 0 0 0-4-5.700V4a2 2 0 0 0-2-2zm-2.500 17a2.500 2.500 0 0 0 5 0z" />
        </svg>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{position: 'absolute', right: 120, bottom: -44, opacity: interpolate(t, [1.8, 2.2, 4.2, 4.6], [0, 1, 1, 0], clamp),
          transform: `translate(${interpolate(t, [1.8, 3.2], [180, 0], clamp)}px, ${interpolate(t, [1.8, 3.2], [140, 0], clamp)}px)`}}>
          <path d="M5 2l14 11h-7l4 8-3 1.500-4-8-4 4.500z" fill="#fff" stroke="#000" strokeWidth={1.200} />
        </svg>
      </div>
    </div>
  );
};

const Chapter: React.FC<{num: number; title: string}> = ({num, title}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, 62, 76], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#05050c', opacity: o, justifyContent: 'center', alignItems: 'center', color: '#fff', fontFamily: SERIF}}>
      <div style={{fontSize: 36, letterSpacing: 14, color: '#ffb347'}}>BAGIAN {num}</div>
      <div style={{fontSize: 76, fontWeight: 700, marginTop: 24, textAlign: 'center', maxWidth: 1600, letterSpacing: interpolate(f, [0, 76], [0, 3])}}>{title}</div>
    </AbsoluteFill>
  );
};

export const Video: React.FC<{style: StyleName | null}> = ({style: chosen}) => {
  const style = chosen ?? STYLE;
  const {fps, durationInFrames} = useVideoConfig();
  const at = (s: number) => Math.round(s * fps);
  const look: Look = LOOKS[style];
  return (
    <LookContext.Provider value={look}><AbsoluteFill style={{background: '#05050c'}}><LookFilters />
      {tl.scenes.map((s, i) => {
        const from = i ? at(s.start) : 0;
        const dur = (i + 1 < tl.scenes.length ? at(tl.scenes[i + 1].start) : durationInFrames) - from;
        return <Sequence key={s.name} from={from} durationInFrames={dur}><Scene name={s.name} i={i} dur={dur} /></Sequence>;
      })}
      {tl.scenes.slice(1).map((s, i) => tl.scenes[i].ch === s.ch ? <Sequence key={s.name} from={at(s.start) - 11} durationInFrames={22}><PaperWipe dir={i % 2 ? 1 : -1} tone={['#c9b48c', '#6b5a45', '#a8916c', '#4a3f33'][i % 4]} /></Sequence> : null)}
      {tl.chapters.map((c) => <Sequence key={c.num} from={at(c.start) - 6} durationInFrames={76}><Chapter num={c.num} title={c.title} /></Sequence>)}
      <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: look.paper}} />
      <Captions />
      <Brand />
      <Sequence from={at(tl.scenes[1].start + 1)} durationInFrames={at(8)}><Subscribe /></Sequence>
    </AbsoluteFill></LookContext.Provider>
  );
};
// one scene on its own, for checking the art
export const Shot: React.FC<{name: string; style: StyleName | null}> = ({name, style}) => <LookContext.Provider value={LOOKS[style ?? STYLE]}><AbsoluteFill><LookFilters /><Scene name={name} i={Object.keys(SCENES).indexOf(name)} dur={384} /><Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080, opacity: (LOOKS[style ?? STYLE] as Look).paper}} /></AbsoluteFill></LookContext.Provider>;
