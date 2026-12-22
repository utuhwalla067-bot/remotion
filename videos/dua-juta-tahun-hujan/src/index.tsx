import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Video, Shot} from './Video';
import tl from './timeline.json';
const Root = () => <>
  <Composition id="Video" component={Video} fps={24} width={1920} height={1080} durationInFrames={Math.round(tl.duration * 24)} />
  <Composition id="Shot" component={Shot} fps={24} width={1920} height={1080} durationInFrames={384} defaultProps={{name: 'hook'}} />
</>;
registerRoot(Root);
