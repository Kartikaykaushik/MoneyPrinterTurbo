import React from 'react';
import {Composition} from 'remotion';
import {Hook, HOOK_SECONDS} from './Hook';
import {Video, VIDEO_SECONDS} from './Video';
import {FPS} from './kit';
import {ThumbA, ThumbB} from './Thumbs';

export const Root: React.FC = () => (
  <>
    <Composition id="T002Hook" component={Hook} durationInFrames={Math.round(HOOK_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T002Full" component={Video} durationInFrames={Math.round(VIDEO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T002ThumbA" component={ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T002ThumbB" component={ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
  </>
);
