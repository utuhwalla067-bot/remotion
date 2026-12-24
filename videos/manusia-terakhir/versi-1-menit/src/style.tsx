/** The look of the whole video. Change STYLE to one of the names below; script, timing, scenes and sound stay as they are. */
import React, {createContext} from 'react';

export type Look = {
  scene?: string; // CSS filter over everything drawn in a scene
  main?: string; // CSS filter on the layer with the characters
  far?: string; // extra filter on distant layers
  over?: React.CSSProperties; // texture laid over the scene
  paper: number; // strength of the paper texture
};
const SHADOW = 'drop-shadow(0 9px 7px rgba(0,0,0,0.42))';
export const LOOKS = {
  papercut: {main: SHADOW, paper: 1},
  datar: {paper: 0, scene: 'saturate(1.25) contrast(1.05)'},
  wayang: {main: 'brightness(0) drop-shadow(0 0 10px rgba(255,190,90,0.8))', far: 'sepia(0.75) saturate(1.7)', paper: 0.7},
  komik: {scene: 'url(#look-komik)', paper: 0.3, over: {backgroundImage: 'radial-gradient(rgba(0,0,0,0.5) 24%, transparent 26%)', backgroundSize: '9px 9px', opacity: 0.28, mixBlendMode: 'multiply'}},
  catair: {scene: 'url(#look-catair) saturate(0.85) brightness(1.12)', paper: 1.0},
  neon: {scene: 'url(#look-neon)', paper: 0},
  cetakbiru: {scene: 'url(#look-cetakbiru)', paper: 0.2, over: {backgroundImage: 'linear-gradient(rgba(255,255,255,0.13) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.13) 2px, transparent 2px)', backgroundSize: '80px 80px'}},
  sketsa: {scene: 'url(#look-sketsa)', paper: 1},
} satisfies Record<string, Look>;
export type StyleName = keyof typeof LOOKS;

export const STYLE: StyleName = 'sketsa';

export const LookContext = createContext<Look>(LOOKS[STYLE]);
const EDGE = '-1 -1 -1 -1 8 -1 -1 -1 -1';
const box = {x: '0', y: '0', width: '100%', height: '100%', colorInterpolationFilters: 'sRGB'} as const;
export const LookFilters: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="look-komik" {...box}>
      <feConvolveMatrix in="SourceGraphic" order="3" kernelMatrix={EDGE} preserveAlpha="true" result="e" />
      <feColorMatrix in="e" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.09  3 3 3 0 -0.35" result="ink" />
      <feMorphology in="ink" operator="dilate" radius="1.6" result="line" />
      <feColorMatrix in="SourceGraphic" type="saturate" values="1.5" result="flat" />
      <feMerge><feMergeNode in="flat" /><feMergeNode in="line" /></feMerge>
    </filter>
    <filter id="look-catair" {...box}>
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={4} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={46} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feGaussianBlur in="d" stdDeviation="1.2" result="b" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  0.7 0 0 0 -0.26" result="wash" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="wash" /></feMerge>
    </filter>
    <filter id="look-neon" {...box}>
      <feConvolveMatrix in="SourceGraphic" order="3" kernelMatrix={EDGE} preserveAlpha="true" result="e" />
      <feMorphology in="e" operator="dilate" radius="1.5" result="l" />
      <feColorMatrix in="l" type="matrix" values="3 0.2 0.6 0 -0.1  0.4 2.6 0.6 0 -0.1  0.8 1 3 0 -0.1  0 0 0 0 1" result="c" />
      <feGaussianBlur in="c" stdDeviation="9" result="g" />
      <feComposite in="c" in2="g" operator="arithmetic" k1="0" k2="1" k3="1.1" k4="0.05" />
    </filter>
    <filter id="look-cetakbiru" {...box}>
      <feConvolveMatrix in="SourceGraphic" order="3" kernelMatrix={EDGE} preserveAlpha="true" result="e" />
      <feMorphology in="e" operator="dilate" radius="1.2" result="l" />
      <feColorMatrix in="l" type="matrix" values="1.8 1.8 1.8 0 -0.1  1.8 1.8 1.8 0 -0.1  1.8 1.8 1.8 0 -0.1  0 0 0 0 1" result="w" />
      <feColorMatrix in="w" type="matrix" values="0.92 0 0 0 0.04  0 0.8 0 0 0.19  0 0 0.6 0 0.4  0 0 0 0 1" />
    </filter>
    <filter id="look-sketsa" {...box}>
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={2} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={7} result="d" />
      <feConvolveMatrix in="d" order="3" kernelMatrix={EDGE} preserveAlpha="true" result="e" />
      <feColorMatrix in="e" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.14  0 0 0 0 0.13  2.4 2.4 2.4 0 -0.2" result="k" />
      <feMorphology in="k" operator="dilate" radius="1" result="pen" />
      <feColorMatrix in="d" type="matrix" values="0.32 0.2 0.08 0 0.4  0.2 0.3 0.09 0 0.375  0.16 0.18 0.2 0 0.33  0 0 0 0 1" result="tint" />
      {/* light and living things keep their colour */}
      <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 8 -8 0 -1.5" result="alive" />
      {/* pure black, used for writing, stays solid */}
      <feColorMatrix in="d" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.1  -5 -5 -5 0 1.4" result="solid" />
      <feMerge><feMergeNode in="tint" /><feMergeNode in="alive" /><feMergeNode in="solid" /><feMergeNode in="pen" /></feMerge>
    </filter>
  </svg>
);
