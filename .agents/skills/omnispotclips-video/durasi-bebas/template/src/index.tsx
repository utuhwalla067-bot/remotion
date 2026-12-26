import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Video, Shot} from './Video';
import {Thumb} from './Thumb';
import {Demo, DEMO_SECONDS} from './Demo';
import {ITEMS, Katalog} from './Katalog';
import {Dunia3D, SUDUT3D_SECONDS} from './Dunia3D';
import tl from './timeline.json';
const base = {fps: 24, width: 1920, height: 1080};
const Root = () => <>
  <Composition id="Video" component={Video} {...base} defaultProps={{style: null}} durationInFrames={Math.round(tl.duration * 24)} />
  <Composition id="Shot" component={Shot} {...base} durationInFrames={384} defaultProps={{name: tl.scenes[0].name, style: null}} />
  <Composition id="Demo" component={Demo} {...base} durationInFrames={DEMO_SECONDS * 24} />
  <Composition id="Katalog" component={Katalog} {...base} durationInFrames={ITEMS.length * 72} />
  <Composition id="Dunia3D" component={Dunia3D} {...base} durationInFrames={SUDUT3D_SECONDS * 24} />
  <Composition id="Dunia3DTegak" component={Dunia3D} fps={24} width={1080} height={1920} durationInFrames={SUDUT3D_SECONDS * 24} />
  <Composition id="Thumb" component={Thumb} {...base} durationInFrames={1} />
</>;
registerRoot(Root);
