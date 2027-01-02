// T030: "Why diamonds are suddenly so cheap". The whole video in the channel's 3D style: shots.tsx is the opening, body.tsx the rest.
import React from 'react';
import {AbsoluteFill, Audio, getStaticFiles, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../Captions';
import {hasVoice} from '../Hook';
import {fontFaces} from '../kit';
import {FX, SHOTS} from './shots';
import {BODY, BODY_FX} from './body';
import {CUES, SECONDS} from './timing';

export const ALL = [...SHOTS, ...BODY], SOUNDS = [...FX, ...BODY_FX];

export {SECONDS};
const HOT = /^(\d[\d.,]*|weeks|collapsed|dragged|cheap|subscribe|Tik)$/i;

export const T030Full: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const n = Math.max(0, ALL.findLastIndex((s) => s.from <= t + 1e-6));
  const El = ALL[n].el;
  const push = n ? 1 + 0.035 * Math.exp(-14 * (t - ALL[n].from)) : 1; // each cut lands with a small push
  const have = new Set(getStaticFiles().map((f) => f.name));
  const speaking = (x: number) => CUES.some((c) => x >= c.start && x <= c.end);
  return (
    <AbsoluteFill style={{fontFamily: 'Inter', background: '#cdbfa9'}}>
      <style>{fontFaces}</style>
      <AbsoluteFill style={{transform: `scale(${push})`}}><El key={n} /></AbsoluteFill>
      <Captions cues={CUES} highlight={HOT} size={48} bg="rgba(34,36,42,.82)" hotColor="#f0c987" />
      {hasVoice() && <Audio src={staticFile('voice.mp3')} />}
      {SOUNDS.filter((x) => have.has(x.file)).map((x, i) => (
        <Sequence key={i} from={Math.round(x.t * 30)} durationInFrames={90}>
          <Audio src={staticFile(x.file)} volume={(fr) => x.vol * 0.45 * (speaking(x.t + fr / 30) ? 0.55 : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
