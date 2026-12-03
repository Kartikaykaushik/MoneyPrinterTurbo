import React from 'react';
import {Composition} from 'remotion';
import {Hook, HOOK_SECONDS} from './Hook';
import {FPS} from './kit';

export const Root: React.FC = () => (
  <Composition id="T002Hook" component={Hook} durationInFrames={Math.round(HOOK_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
);
