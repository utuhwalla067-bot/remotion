import React from 'react';
import {Composition, registerRoot, Still} from 'remotion';
import {Cover} from './Cover';
import {Short} from './Short';
import tl from './timeline.json';
const size = {width: 1080, height: 1920};
registerRoot(() => <><Composition id="Short" component={Short} {...size} fps={30} defaultProps={{style: null}} durationInFrames={Math.round(tl.duration * 30)} /><Still id="Cover" component={Cover} {...size} /></>);
