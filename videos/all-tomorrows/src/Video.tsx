import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, random} from 'remotion';
import {siInstagram, siTiktok, siFacebook, siYoutube} from 'simple-icons';
import tl from './timeline.json';
import {ENV} from './env';
import {STORY} from './stories';
import bookmap from './bookmap.json';
import space from './space.json';
import {SCENES} from './art';
import {moodOf, useCamera, cameraStyle, Particles, Rays, Grade, PaperWipe} from './fx';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT = "'DejaVu Sans', 'Liberation Sans', sans-serif";
const SERIF = "'DejaVu Serif', 'Liberation Serif', serif";

const Stars: React.FC<{t: number}> = ({t}) => (
  <svg width={1920} height={1080} style={{position: 'absolute'}}>
    {new Array(220).fill(0).map((_, i) => {
      const depth = 0.3 + random('d' + i);
      const x = (random('x' + i) * 1920 + t * 3 * depth) % 1920;
      return <circle key={i} cx={x} cy={random('y' + i) * 1080} r={depth * 1.5} fill="#fff" opacity={0.25 + 0.3 * depth + 0.2 * Math.sin(t * 1.5 + i)} />;
    })}
  </svg>
);

// The ink filter is far too slow to run on every video frame, so each scene's art is baked once
// into a few poses (see bake.mjs) and the poses are played back like stop motion.
export const POSES = 12;
export const PROGRESSIVE = ['handfade', 'terraform', 'ominous', 'dyingsun', 'dawn'];
const pose = (name: string, f: number, dur: number, fps: number) => {
  if (PROGRESSIVE.includes(name)) return Math.min(POSES - 1, Math.floor((f / dur) * POSES));
  const i = Math.floor((f / fps) * 6) % (2 * POSES - 2);
  return i < POSES ? i : 2 * POSES - 2 - i;
};

export const Art: React.FC<{name: string; t: number}> = ({name, t}) => {
  const [kind, id, layer] = name.split(':');
  const art = kind === 'env' ? ENV[id][layer as 'back' | 'front']!(t) : SCENES[name].art(t);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <filter id="ink" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1960" height="1120" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feComponentTransfer in="d" result="solid"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1" /></feComponentTransfer>
          <feMorphology in="solid" operator="dilate" radius="3" result="fat" />
          <feFlood floodColor="#160e09" /><feComposite in2="fat" operator="in" result="line" />
          <feColorMatrix in="d" type="matrix" values="0.56 0.33 0.07 0 0.02  0.20 0.66 0.07 0 0.005  0.17 0.29 0.44 0 0  0 0 0 1 0" result="muted" />
          <feOffset in="solid" dx="-26" dy="-30" result="o1" />
          <feComposite in="solid" in2="o1" operator="out" result="rim1" />
          <feGaussianBlur in="rim1" stdDeviation="9" result="rim1b" />
          <feFlood floodColor="#1b0f08" floodOpacity="0.75" /><feComposite in2="rim1b" operator="in" /><feComposite in2="solid" operator="in" result="shade" />
          <feOffset in="solid" dx="14" dy="17" result="o2" />
          <feComposite in="solid" in2="o2" operator="out" result="rim2" />
          <feGaussianBlur in="rim2" stdDeviation="6" result="rim2b" />
          <feFlood floodColor="#fff0cc" floodOpacity="0.5" /><feComposite in2="rim2b" operator="in" /><feComposite in2="solid" operator="in" result="light" />
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.10  0 0 0 0 0.06  0 0 0 0 0.03  1.6 0 0 0 -0.72" />
          <feComposite in2="solid" operator="in" result="skin" />
          <feMerge><feMergeNode in="line" /><feMergeNode in="muted" /><feMergeNode in="skin" /><feMergeNode in="shade" /><feMergeNode in="light" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#ink)">{art}</g>
    </svg>
  );
};

const Scene: React.FC<{name: string; label: string; dur: number; index: number}> = ({name, label, dur, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const m = bookmap as Record<string, string>;
  const art = m[`${name}|${label}`] ?? m[name];
  const fade = interpolate(f, [0, 16, dur - 1, dur + 16], [0, 1, 1, 0], clamp);
  const cam = useCamera(index, dur);
  const mood = moodOf(art ?? name);
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <Img src={staticFile(`book/bg-${(space as string[]).includes(art ?? name) ? 'night' : 'day'}.webp`)} style={{width: 1920, height: 1080, position: 'absolute', ...cameraStyle(cam, 0.35), scale: '1.05'}} />
      <Rays mood={mood} />
      <AbsoluteFill style={cameraStyle(cam, 0.6)}><Particles mood={mood} seed={index} /></AbsoluteFill>
      <AbsoluteFill style={cameraStyle(cam, 1)}>
        <Img src={staticFile(`book/${art ?? name}-${pose(name, f, dur, fps)}.webp`)} style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
      <AbsoluteFill style={cameraStyle(cam, 1.5)}><Particles mood={mood} seed={index} near /></AbsoluteFill>
      <Grade mood={mood} />
      {label ? (
        <div style={{position: 'absolute', left: 90, top: 80, fontFamily: SERIF, color: '#fff', fontSize: 54, fontWeight: 700,
          borderLeft: '8px solid #ffb347', paddingLeft: 26, textShadow: '0 3px 16px #000',
          opacity: interpolate(t, [0.3, 1, 7, 8], [0, 1, 1, 0], clamp), transform: `translateX(${interpolate(t, [0.3, 1], [-60, 0], clamp)}px)`}}>{label}</div>
      ) : null}
    </AbsoluteFill>
  );
};

const artOf = (name: string, label: string) => {
  const m = bookmap as Record<string, string>;
  return m[`${name}|${label}`] ?? m[name] ?? name;
};
// consecutive scenes about the same creature are one continuous story
const SHOTS = tl.scenes.reduce<{start: number; name: string; label: string}[]>((a, s) => {
  const last = a[a.length - 1];
  return last && !s.label && STORY[artOf(s.name, s.label)] && artOf(last.name, last.label) === artOf(s.name, s.label) ? a : [...a, s];
}, []);

const StoryScene: React.FC<{art: string; label: string; dur: number; index: number}> = ({art, label, dur, index}) => {
  const cam = useCamera(index, dur);
  const mood = moodOf(art);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = Math.floor((f / fps) * 12) / 12; // stop-motion steps
  const p = Math.min(1, t / (dur / fps));
  const env = ENV[art];
  const dark = parseInt(env.bg[0].slice(1, 3), 16) < 24;
  const layer = {position: 'absolute', left: 0, top: 0} as const;
  return (
    <AbsoluteFill style={{opacity: interpolate(f, [0, 16, dur - 1, dur + 16], [0, 1, 1, 0], clamp)}}>
      <AbsoluteFill style={cameraStyle(cam, 0.25)}>
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${env.bg[0]}, ${env.bg[1]})`, filter: 'sepia(0.45) saturate(0.95)'}} />
        {dark ? <Stars t={t} /> : null}
      </AbsoluteFill>
      <Rays mood={mood} />
      <AbsoluteFill style={cameraStyle(cam, 0.55)}>
        <svg width={1920} height={1080} style={{...layer, filter: 'drop-shadow(0 -5px 10px rgba(0,0,0,0.4)) sepia(0.25)'}}>{env.back?.(t)}</svg>
        <Particles mood={mood} seed={index} />
      </AbsoluteFill>
      <AbsoluteFill style={cameraStyle(cam, 1)}>
        {STORY[art](p, t)}
      </AbsoluteFill>
      <AbsoluteFill style={cameraStyle(cam, 1.5)}>
        {env.front ? <svg width={1920} height={1080} style={{...layer, filter: 'drop-shadow(0 -5px 8px rgba(0,0,0,0.4)) sepia(0.25)'}}>{env.front(t)}</svg> : null}
        <Particles mood={mood} seed={index} near />
      </AbsoluteFill>
      <Grade mood={mood} />
      {label ? (
        <div style={{position: 'absolute', left: 90, top: 80, fontFamily: SERIF, color: '#fff', fontSize: 54, fontWeight: 700,
          borderLeft: '8px solid #ffb347', paddingLeft: 26, textShadow: '0 3px 16px #000',
          opacity: interpolate(t, [0.3, 1, 7, 8], [0, 1, 1, 0], clamp), transform: `translateX(${interpolate(t, [0.3, 1], [-60, 0], clamp)}px)`}}>{label}</div>
      ) : null}
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const c = tl.captions.find((x) => t >= x.start - 0.05 && t < x.end + 0.25);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', bottom: 56, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{maxWidth: 1500, textAlign: 'center', fontFamily: FONT, fontSize: 40, lineHeight: 1.35, color: '#fff', background: 'rgba(0,0,0,0.62)', padding: '12px 30px', borderRadius: 14}}>{c.text}</div>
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
  const o = interpolate(f, [0, 12, 70, 86], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#05050c', opacity: o, justifyContent: 'center', alignItems: 'center', color: '#fff', fontFamily: SERIF}}>
      <div style={{fontSize: 36, letterSpacing: 14, color: '#ffb347'}}>BAGIAN {num}</div>
      <div style={{fontSize: 76, fontWeight: 700, marginTop: 24, textAlign: 'center', maxWidth: 1600, letterSpacing: interpolate(f, [0, 86], [0, 3])}}>{title}</div>
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const at = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{background: '#05050c'}}>
      <Audio src={staticFile('narration.wav')} />
      {SHOTS.map((s, i) => {
        const from = i === 0 ? 0 : at(s.start);
        const end = i + 1 < SHOTS.length ? at(SHOTS[i + 1].start) : durationInFrames;
        const art = artOf(s.name, s.label);
        return (
          <Sequence key={i} from={from} durationInFrames={end - from + 16}>
            {STORY[art] ? <StoryScene art={art} label={s.label} dur={end - from} index={i} /> : <Scene name={s.name} label={s.label} dur={end - from} index={i} />}
          </Sequence>
        );
      })}
      {SHOTS.slice(1).map((s, i) => (
        <Sequence key={'w' + i} from={at(s.start) - 11} durationInFrames={22}><PaperWipe dir={i % 2 ? 1 : -1} tone={['#7a3b2a', '#243a5e', '#3d2a55', '#2f4f3a'][i % 4]} /></Sequence>
      ))}
      {tl.chapters.map((c) => (
        <Sequence key={c.num} from={at(c.start)} durationInFrames={86}><Chapter num={c.num} title={c.title} /></Sequence>
      ))}
      <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1920, height: 1080}} />
      <Captions />
      <div style={{position: 'absolute', top: 84, right: 56, fontFamily: FONT, fontSize: 21, color: '#fff', opacity: 0.6, textShadow: '0 1px 4px #000'}}>Ilustrasi: C.M. Kosemen, “All Tomorrows”</div>
      <Brand />
      <Sequence from={at(1.5)} durationInFrames={at(8)}><Subscribe /></Sequence>
    </AbsoluteFill>
  );
};
