// "Tik", the channel mascot: a living price tag with a magnifying glass (Made / Moved / Priced).
// Original character drawn in SVG. Mouth opens with the narration: from voice.mp3 loudness when the
// audio is present, otherwise from caption timing.
import React from 'react';
import {useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {C, FPS} from './kit';
import type {Cue} from './Captions';

export type Pose = 'idle' | 'point' | 'shock' | 'think' | 'cheer';

const useTalk = (cues: Cue[], withAudio: boolean): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audio = withAudio ? useAudioData(staticFile('voice.mp3')) : null; // eslint-disable-line react-hooks/rules-of-hooks
  if (audio) {
    const v = visualizeAudio({fps, frame, audioData: audio, numberOfSamples: 16});
    const loud = v.slice(1, 8).reduce((a, b) => a + b, 0) / 7;
    return Math.min(1, loud * 9);
  }
  const t = frame / FPS;
  const speaking = cues.some((c) => t >= c.start && t <= c.end);
  if (!speaking) return 0;
  // syllable-ish flapping at ~6 Hz with some variation
  return 0.25 + 0.75 * Math.abs(Math.sin(t * 19 + Math.sin(t * 7) * 2));
};

export const Tik: React.FC<{
  x: number; y: number; scale?: number; pose?: Pose; lookX?: number; cues: Cue[]; withAudio: boolean; enter?: number; smile?: boolean;
}> = ({x, y, scale = 1, pose = 'idle', lookX = 0, cues, withAudio, enter = 1, smile = false}) => {
  const frame = useCurrentFrame();
  const talk = useTalk(cues, withAudio);
  const t = frame / FPS;
  const bob = Math.sin(t * 2.4) * 8;
  const tilt = Math.sin(t * 1.3) * 3 + (pose === 'shock' ? -6 : 0) + (pose === 'think' ? 7 : 0);
  const blink = (frame % 97) < 4 ? 0.1 : 1;
  const brow = pose === 'shock' ? -16 : pose === 'think' ? -6 : 0;
  const mouthH = 6 + talk * 34 + (pose === 'shock' ? 18 : 0);
  const armR = pose === 'point' ? -70 : pose === 'cheer' ? -140 : pose === 'shock' ? -120 : 20 + Math.sin(t * 3) * 6;
  const armL = pose === 'cheer' ? 140 : pose === 'shock' ? 120 : pose === 'think' ? 120 : -20 - Math.sin(t * 3) * 6;
  const squash = 1 + talk * 0.025;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${scale * enter})`, transformOrigin: 'center bottom'}}>
      <svg width={420} height={560} viewBox="-210 -300 420 560" style={{overflow: 'visible'}}>
        {/* shadow */}
        <ellipse cx={0} cy={250} rx={120 - bob} ry={16} fill="#000" opacity={0.35} />
        <g transform={`translate(0,${bob}) rotate(${tilt}) scale(${1 / squash},${squash})`}>
          {/* string loop */}
          <path d="M0 -205 C -60 -300, 70 -310, 30 -230" stroke={C.limb} strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* legs */}
          <rect x={-58} y={150} width={26} height={78} rx={13} fill={C.limb} />
          <rect x={32} y={150} width={26} height={78} rx={13} fill={C.limb} />
          <ellipse cx={-50} cy={230} rx={34} ry={16} fill={C.ticket} />
          <ellipse cx={50} cy={230} rx={34} ry={16} fill={C.ticket} />
          {/* arms */}
          <g transform={`translate(-130,40) rotate(${armL})`}>
            <rect x={-12} y={0} width={24} height={100} rx={12} fill={C.limb} />
            <circle cx={0} cy={108} r={20} fill={C.limb} />
          </g>
          <g transform={`translate(130,40) rotate(${armR})`}>
            <rect x={-12} y={0} width={24} height={100} rx={12} fill={C.limb} />
            <circle cx={0} cy={108} r={20} fill={C.limb} />
            {/* magnifying glass */}
            <g transform="translate(0,118) rotate(-20)">
              <rect x={-7} y={0} width={14} height={46} rx={7} fill={C.cost} />
              <circle cx={0} cy={74} r={34} fill="rgba(160,200,255,.35)" stroke={C.limb} strokeWidth={9} />
            </g>
          </g>
          {/* tag body: notched top like a price tag */}
          <path d="M-100 -150 L0 -230 L100 -150 Q140 -150 140 -110 L140 130 Q140 170 100 170 L-100 170 Q-140 170 -140 130 L-140 -110 Q-140 -150 -100 -150 Z" fill={C.snack} stroke={C.limb} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-100 -150 L0 -230 L100 -150 Q140 -150 140 -110 L140 -96 L-140 -96 L-140 -110 Q-140 -150 -100 -150 Z" fill="#e0a020" />
          <circle cx={0} cy={-185} r={15} fill={C.bg2} stroke="#c98a10" strokeWidth={5} />
          {/* ₹ badge on belly */}
          <circle cx={0} cy={110} r={34} fill="#e0a020" />
          <text x={0} y={124} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={42} fill={C.ink}>₹</text>
          {/* eyes */}
          {[-52, 52].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-30} rx={34} ry={40 * blink} fill="#fff" />
              <circle cx={ex + lookX * 12} cy={-24} r={16 * Math.max(blink, 0.2)} fill={C.ink} />
              <circle cx={ex + lookX * 12 + 6} cy={-31} r={5 * blink} fill="#fff" />
              <rect x={ex - 30} y={-92 + brow * (ex < 0 ? 1 : 0.6)} width={60} height={11} rx={6} fill={C.ink}
                transform={`rotate(${pose === 'think' ? (ex < 0 ? -12 : 8) : 0} ${ex} -86)`} />
            </g>
          ))}
          {/* cheeks */}
          <ellipse cx={-92} cy={22} rx={18} ry={10} fill={C.cost} opacity={0.45} />
          <ellipse cx={92} cy={22} rx={18} ry={10} fill={C.cost} opacity={0.45} />
          {/* mouth */}
          {smile ? (
            <path d="M-40 30 Q0 78 40 30 Z" fill={C.ink} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          ) : <g transform="translate(0,40)">
            <rect x={-34} y={-mouthH / 2} width={68} height={mouthH} rx={Math.min(30, mouthH / 2)} fill={C.ink} />
            {mouthH > 18 && <ellipse cx={0} cy={mouthH / 2 - 9} rx={20} ry={Math.min(9, mouthH / 4)} fill={C.cost} />}
          </g>}
        </g>
      </svg>
    </div>
  );
};
