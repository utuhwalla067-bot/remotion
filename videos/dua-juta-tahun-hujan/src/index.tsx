import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Video, Shot} from './Video';
import {ThumbA, ThumbB, ThumbFinal} from './Thumb';
import tl from './timeline.json';
const Root = () => <>
  <Composition id="Video" component={Video} fps={24} width={1920} height={1080} durationInFrames={Math.round(tl.duration * 24)} />
  <Composition id="Shot" component={Shot} fps={24} width={1920} height={1080} durationInFrames={384} defaultProps={{name: 'hook'}} />
  <Composition id="ThumbFinal" component={ThumbFinal} fps={24} width={1920} height={1080} durationInFrames={1} /><Composition id="ThumbA" component={ThumbA} fps={24} width={1920} height={1080} durationInFrames={1} /><Composition id="ThumbB" component={ThumbB} fps={24} width={1920} height={1080} durationInFrames={1} />
</>;
registerRoot(Root);
