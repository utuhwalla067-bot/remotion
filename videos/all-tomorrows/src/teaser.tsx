import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {siInstagram, siTiktok, siFacebook, siYoutube} from 'simple-icons';
import tz from './teaser.json';

// 9:16 teaser. Safe zones follow the OmniSpotClips Reels layout: logo strip at y 210-270,
// picture 290-1150, text 1150-1400, nothing important below 1400.
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONT = "'DejaVu Sans', sans-serif";

// k = zoom on the 1920x1080 art; (ax, ay) = art point placed at screen (540, sy)
const Shot: React.FC<{name: string; k: number; ax: number; ay: number; sy?: number; dur: number; once?: boolean; bg: [string, string]}> = ({name, k, ax, ay, sy = 720, dur, once, bg}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const i = Math.floor((f / fps) * 6) % 22;
  const p = once ? Math.min(11, Math.floor((f / dur) * 12)) : i < 12 ? i : 22 - i;
  return (
    <AbsoluteFill style={{background: bg[0]}}>
      <Img src={staticFile(`book/bg-${bg[1]}.webp`)} style={{position: 'absolute', height: 1920, width: 3413, maxWidth: 'none', left: -1166}} />
      <AbsoluteFill style={{transform: `scale(${interpolate(f, [0, dur], [1, 1.12])})`, transformOrigin: `540px ${sy}px`, opacity: interpolate(f, [0, 6], [0.2, 1], clamp)}}>
        <Img src={staticFile(`book/${name}-${p}.webp`)} style={{position: 'absolute', width: 1920 * k, height: 1080 * k, maxWidth: 'none', left: 540 - ax * k, top: sy - ay * k, maskImage: 'linear-gradient(180deg, black 0, black 80%, transparent 97%)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Icons: React.FC<{size: number}> = ({size}) => (
  <>{[siInstagram, siTiktok, siFacebook, siYoutube].map((i) => <svg key={i.slug} width={size} height={size} viewBox="0 0 24 24" fill="#fff"><path d={i.path} /></svg>)}</>
);

const End: React.FC = () => {
  const f = useCurrentFrame();
  const pop = (d: number) => ({opacity: interpolate(f, [d, d + 8], [0, 1], clamp), transform: `translateY(${interpolate(f, [d, d + 8], [40, 0], clamp)}px)`});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #6a2418 0%, #1a080a 55%, #050203 100%)', alignItems: 'center', fontFamily: FONT, color: '#fff', fontWeight: 900, textAlign: 'center'}}>
      <div style={{marginTop: 420, fontSize: 70, ...pop(0)}}>CERITA LENGKAPNYA<br />29 MENIT DI</div>
      <div style={{marginTop: 60, display: 'flex', alignItems: 'center', gap: 26, fontSize: 92, ...pop(8)}}>
        <svg width={130} height={130} viewBox="0 0 24 24" fill="#ff1f1f"><path d={siYoutube.path} /></svg>YouTube
      </div>
      <div style={{marginTop: 46, fontSize: 64, background: '#ffd21f', color: '#141008', padding: '14px 36px', ...pop(16)}}>OmniSpotClips</div>
      <div style={{marginTop: 70, fontSize: 46, color: '#ffcf8a', transform: `scale(${1 + 0.05 * Math.sin(f / 5)})`, opacity: interpolate(f, [24, 32], [0, 1], clamp)}}>👉 Link di bio 👈</div>
    </AbsoluteFill>
  );
};

const Teaser = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const at = (s: number) => Math.round(s * FPS);
  const [, b, c, d] = tz.shots;
  const mid = b + 5.4;
  const shots = [
    {from: 0, to: b, name: 'handfade', k: 1.35, ax: 960, ay: 520, once: true, bg: ['#140c10', 'night']},
    {from: b, to: mid, name: 'qu', k: 1.15, ax: 960, ay: 500, bg: ['#150a1c', 'night']},
    {from: mid, to: c, name: 'titan', k: 1.15, ax: 960, ay: 520, bg: ['#24140f', 'day']},
    {from: c, to: d, name: 'crowd', k: 0.62, ax: 970, ay: 560, bg: ['#1c1018', 'day']},
    {from: d, to: tz.endcard, name: 'mantelope', k: 1.25, ax: 790, ay: 430, bg: ['#160f18', 'day']},
  ] as const;
  const line = tz.lines.find((l) => t >= l.start && t < l.end + 0.1);
  return (
    <AbsoluteFill style={{background: '#0a0506'}}>
      <Audio src={staticFile('teaser.wav')} />
      {shots.map((s) => (
        <Sequence key={s.name} from={at(s.from)} durationInFrames={at(s.to) - at(s.from)}>
          <Shot name={s.name} k={s.k} ax={s.ax} ay={s.ay} once={'once' in s} bg={[...s.bg]} dur={at(s.to) - at(s.from)} />
        </Sequence>
      ))}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,4,5,0.65) 0%, rgba(8,4,5,0) 20%, rgba(8,4,5,0) 55%, rgba(8,4,5,0.92) 72%, #080405 100%)'}} />
      <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1080, height: 1920, opacity: 0.4}} />
      <div style={{position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 22, color: '#fff', opacity: 0.65}}>Ilustrasi: C.M. Kosemen, “All Tomorrows”</div>
      {t < 3.2 ? (
        <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 82, lineHeight: 1.15, color: '#fff', textShadow: '0 5px 20px #000'}}>
          SUATU HARI<br />TANGANMU<br /><span style={{background: '#ffd21f', color: '#141008', textShadow: 'none', padding: '0 20px'}}>DIAMBIL</span>
        </div>
      ) : null}
      {line ? (
        <div style={{position: 'absolute', top: 1160, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.22, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>{line.text}</div>
      ) : null}
      <Sequence from={at(tz.endcard)}><End /></Sequence>
      <div style={{position: 'absolute', top: 218, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: 0.7}}>
        <Icons size={44} />
        <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#fff'}}>OmniSpotClips</span>
      </div>
    </AbsoluteFill>
  );
};
registerRoot(() => <Composition id="Teaser" component={Teaser} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(tz.duration * FPS)} />);
