import React from 'react';
import {Composition} from 'remotion';
import {Hook, HOOK_SECONDS} from './Hook';
import {Video, VIDEO_SECONDS} from './Video';
import {FPS} from './kit';
import {ThumbA, ThumbB} from './Thumbs';
import {T001ThumbC, T002ThumbC, T003ThumbC, T004ThumbC, T005ThumbC} from './ThumbsC';
import {T003Video, SECONDS as T003_SECONDS} from './T003/Video';
import {T003ThumbA, T003ThumbB} from './T003/Thumbs';
import {T004Video, SECONDS as T004_SECONDS} from './T004/Video';
import {T004ThumbA, T004ThumbB} from './T004/Thumbs';
import {T001Video, SECONDS as T001_SECONDS} from './T001/Video';
import {T001ThumbA, T001ThumbB} from './T001/Thumbs';
import {T005Video, SECONDS as T005_SECONDS} from './T005/Video';
import {T005ThumbA, T005ThumbB} from './T005/Thumbs';
import {T022Video, SECONDS as T022_SECONDS} from './T022/Video';
import {T022ThumbA, T022ThumbB, T022ThumbC} from './T022/Thumbs';
import {T009Video, SECONDS as T009_SECONDS} from './T009/Video';
import {T030Full, SECONDS as T030_OPENING_SECONDS} from './T030/Video';
import {T030ThumbA, T030ThumbB, T030ThumbC} from './T030/Thumbs';
import {T009ThumbA, T009ThumbB, T009ThumbC} from './T009/Thumbs';

export const Root: React.FC = () => (
  <>
    <Composition id="T002Hook" component={Hook} durationInFrames={Math.round(HOOK_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T002Full" component={Video} durationInFrames={Math.round(VIDEO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T002ThumbA" component={ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T002ThumbB" component={ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T002ThumbC" component={T002ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T003Full" component={T003Video} durationInFrames={Math.round(T003_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T003ThumbA" component={T003ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T003ThumbB" component={T003ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T003ThumbC" component={T003ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T004Full" component={T004Video} durationInFrames={Math.round(T004_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T004ThumbA" component={T004ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T004ThumbB" component={T004ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T004ThumbC" component={T004ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T001Full" component={T001Video} durationInFrames={Math.round(T001_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T001ThumbA" component={T001ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T001ThumbB" component={T001ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T001ThumbC" component={T001ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T005Full" component={T005Video} durationInFrames={Math.round(T005_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T005ThumbA" component={T005ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T005ThumbB" component={T005ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T005ThumbC" component={T005ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T022Full" component={T022Video} durationInFrames={Math.round(T022_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T022ThumbA" component={T022ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T022ThumbB" component={T022ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T022ThumbC" component={T022ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T009Full" component={T009Video} durationInFrames={Math.round(T009_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="T009ThumbA" component={T009ThumbA} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T009ThumbB" component={T009ThumbB} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T009ThumbC" component={T009ThumbC} durationInFrames={30} fps={FPS} width={1280} height={720} />
    <Composition id="T030ThumbA" component={T030ThumbA} durationInFrames={300} fps={FPS} width={1920} height={1080} />
    <Composition id="T030ThumbB" component={T030ThumbB} durationInFrames={300} fps={FPS} width={1920} height={1080} />
    <Composition id="T030ThumbC" component={T030ThumbC} durationInFrames={300} fps={FPS} width={1920} height={1080} />
    <Composition id="T030Full" component={T030Full} durationInFrames={Math.round(T030_OPENING_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
