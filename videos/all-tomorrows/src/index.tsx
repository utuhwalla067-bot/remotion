import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Video} from './Video';
import tl from './timeline.json';
const Root = () => <Composition id="Video" component={Video} fps={24} width={1920} height={1080} durationInFrames={Math.ceil(tl.duration * 24)} />;
registerRoot(Root);
