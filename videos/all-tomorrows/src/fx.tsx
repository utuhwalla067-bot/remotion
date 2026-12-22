/** Cinematic layer: virtual camera, depth particles, light, grade and paper transitions. */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type Mood = 'space' | 'sea' | 'war' | 'dark' | 'land';

const SEA = ['swimmer', 'fisher', 'sail', 'colonial', 'temptor', 'breeder', 'astero'];
const WAR = ['war', 'spacewar', 'invasion', 'killer', 'ruins', 'ominous', 'dyingsun'];
const SPACE = ['galaxy', 'quship', 'radio', 'lonely', 'earth', 'twoworlds', 'ruinedworlds', 'starman', 'spacer', 'gravital', 'newage', 'network', 'empire', 'empire2', 'contact', 'terrestrial', 'newmachine', 'fossil', 'title', 'colonies'];
const DARK = ['qu', 'worm', 'pyramids', 'blindfolk', 'bonecrusher', 'subjects', 'researcher', 'author', 'handfade', 'modular', 'snake'];
export const moodOf = (art: string): Mood => (SEA.includes(art) ? 'sea' : WAR.includes(art) ? 'war' : SPACE.includes(art) ? 'space' : DARK.includes(art) ? 'dark' : 'land');

// A new framing every few seconds: [zoom, x, y]. The move between two framings is eased, then keeps drifting.
const FRAMES = [[1.02, 0, 0], [1.1, -32, -8], [1.05, 26, 0], [1.13, 20, -18], [1.03, -20, 6], [1.09, 34, -4]];
export const useCamera = (seed: number, dur: number) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = 6.5 * fps;
  const n = Math.max(1, Math.round(dur / beat));
  const len = dur / n;
  const i = Math.min(n - 1, Math.floor(f / len));
  const at = (k: number) => FRAMES[(seed * 3 + k) % FRAMES.length];
  const move = interpolate(f - i * len, [0, 1.1 * fps], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const from = at(i ? i - 1 : 0), to = at(i);
  const v = (j: number) => from[j] + (to[j] - from[j]) * move;
  const drift = (f - i * len) / len;
  return {zoom: v(0) + 0.03 * drift, x: v(1) + (seed % 2 ? 14 : -14) * drift, y: v(2)};
};
export const cameraStyle = (c: {zoom: number; x: number; y: number}, depth: number): React.CSSProperties => ({
  transform: `translate(${c.x * depth}px, ${c.y * depth}px) scale(${1 + (c.zoom - 1) * depth})`,
  transformOrigin: '50% 62%',
});

const R = (s: string) => random(s);
const COLORS: Record<Mood, string> = {space: '#dbe4ff', sea: '#c8f4ff', war: '#ffb257', dark: '#c99cff', land: '#ffe3ad'};
// Floating matter. near = big soft flecks in front of the figures, far = fine ones behind them.
export const Particles: React.FC<{mood: Mood; near?: boolean; seed: number}> = ({mood, near, seed}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const n = near ? 14 : 55;
  const rise = mood === 'sea' || mood === 'war' || mood === 'dark';
  return (
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      {new Array(n).fill(0).map((_, i) => {
        const k = `p${seed}-${near ? 'n' : 'f'}-${i}`;
        const speed = (near ? 60 : 22) * (0.5 + R(k + 's'));
        const y0 = R(k + 'y') * 1200;
        const y = rise ? 1140 - ((y0 + t * speed) % 1200) : ((y0 + t * speed * 0.35) % 1200) - 60;
        const x = ((R(k + 'x') * 2040 + Math.sin(t * 0.7 + i) * 26 + (mood === 'space' ? t * speed : 0)) % 2040) - 60;
        const r = near ? 7 + R(k + 'r') * 16 : 1 + R(k + 'r') * 3;
        const o = (near ? 0.13 : 0.55) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        return mood === 'sea' && !near
          ? <circle key={i} cx={x} cy={y} r={r * 2} fill="none" stroke={COLORS[mood]} strokeWidth={1.5} opacity={o} />
          : <circle key={i} cx={x} cy={y} r={r} fill={COLORS[mood]} opacity={o} />;
      })}
    </svg>
  );
};

// slow shafts of light
export const Rays: React.FC<{mood: Mood}> = ({mood}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (mood === 'space' || mood === 'war') return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', mixBlendMode: 'screen'}}>
      <defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COLORS[mood]} stopOpacity="0.2" /><stop offset="1" stopColor={COLORS[mood]} stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3].map((i) => {
        const x = 260 + i * 460 + Math.sin(t * 0.25 + i * 2) * 90;
        return <path key={i} d={`M${x} -40 L${x + 90} -40 L${x - 120} 1080 L${x - 420} 1080Z`} fill="url(#ray)" opacity={0.55 + 0.45 * Math.sin(t * 0.5 + i * 1.7)} />;
      })}
    </svg>
  );
};

const TINT: Record<Mood, string> = {space: 'rgba(20,30,80,0.55)', sea: 'rgba(0,50,70,0.5)', war: 'rgba(80,14,0,0.55)', dark: 'rgba(40,0,60,0.55)', land: 'rgba(60,28,0,0.45)'};
export const Grade: React.FC<{mood: Mood}> = ({mood}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, ${TINT[mood]} 100%)`}} />
      {mood === 'war' ? <AbsoluteFill style={{background: '#ff6a2a', opacity: Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 3.1)) ** 3 * 0.16, mixBlendMode: 'screen'}} /> : null}
    </>
  );
};

// A torn paper sheet sweeps across the screen; the scene changes while it covers the middle.
export const PaperWipe: React.FC<{dir: 1 | -1; tone: string}> = ({dir, tone}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 9, 13, 22], [-2500, -200, -200, 2100], {...clamp, easing: Easing.inOut(Easing.quad)});
  const edge = (x0: number, s: string) => new Array(19).fill(0).map((_, i) => `L${x0 + (R(s + i) - 0.5) * 90} ${i * 62 - 20}`).join(' ');
  const sheet = (dx: number, fill: string, s: string) => (
    <path d={`M${dx} -20 ${edge(dx, s + 'a')} L${dx + 2300} 1100 ${new Array(19).fill(0).map((_, i) => `L${dx + 2300 + (R(s + 'b' + i) - 0.5) * 90} ${1096 - i * 62}`).join(' ')}Z`} fill={fill} />
  );
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', transform: dir < 0 ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 0 24px rgba(0,0,0,0.55))'}}>
      <g transform={`translate(${x} 0)`}>{sheet(0, '#f4ead2', 'w1')}{sheet(90, tone, 'w2')}</g>
    </svg>
  );
};
