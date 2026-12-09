// Channel icon (800x800). YouTube crops it to a circle, so Tik sits inside the central ~85% circle.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, fontFaces} from './kit';
import {Tik} from './Tik';

const Icon: React.FC<{bg: string; ring: string}> = ({bg, ring}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <style>{fontFaces}</style>
    <div style={{position: 'absolute', left: 40, top: 40, width: 720, height: 720, borderRadius: 360, background: `radial-gradient(circle at 40% 35%, ${C.bg2}, ${ring})`}} />
    <Tik x={390} y={670} scale={1.42} pose="cheer" lookX={0} cues={[]} withAudio={false} smile />
  </AbsoluteFill>
);
export const IconSunny: React.FC = () => <Icon bg={C.snack} ring={C.bg} />;
export const IconBlue: React.FC = () => <Icon bg={C.ticket} ring="#cfe2ff" />;
