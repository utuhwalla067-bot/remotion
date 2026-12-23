import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Short} from './Short';
import tl from './timeline.json';
registerRoot(() => <Composition id="Short" component={Short} fps={30} width={1080} height={1920} durationInFrames={Math.round(tl.duration * 30)} />);
