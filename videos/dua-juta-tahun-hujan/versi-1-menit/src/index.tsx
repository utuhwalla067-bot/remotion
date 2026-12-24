import React from 'react';
import {registerRoot, Composition, Still} from 'remotion';
import {Cover} from './Cover';
import {Short} from './Short';
import tl from './timeline.json';
registerRoot(() => <><Composition id="Short" component={Short} fps={30} width={1080} height={1920} durationInFrames={Math.round(tl.duration * 30)} /><Still id="Cover" component={Cover} width={1080} height={1920} /></>);
