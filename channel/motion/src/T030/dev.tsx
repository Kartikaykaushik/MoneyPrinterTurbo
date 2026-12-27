import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ALL, T030Full, SECONDS} from './Video';
// `starts` lets a preview script ask for one still per shot.
registerRoot(() => <Composition id="T030Full" component={T030Full as React.FC<Record<string, unknown>>} defaultProps={{starts: ALL.map((s) => s.from)}} durationInFrames={Math.round(SECONDS * 30)} fps={30} width={1920} height={1080} />);
