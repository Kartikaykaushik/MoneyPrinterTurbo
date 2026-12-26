import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {T030Opening, SECONDS} from './Video';
registerRoot(() => <Composition id="T030Opening" component={T030Opening} durationInFrames={Math.round(SECONDS * 30)} fps={30} width={1920} height={1080} />);
