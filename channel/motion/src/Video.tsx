// T002 full video: the hook scenes (0–39 s) followed by every body scene, each keyed to its spoken phrase.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, DriftField, f, fontFaces} from './kit';
import {Captions} from './Captions';
import {Tik} from './Tik';
import {CUES, VIDEO_SECONDS, at} from './timing';
import {BODY, BODY_TIK} from './Body';
import {S1Tub, S2Scale, S3Slam, S4Receipt, S5Viral, SFX as HOOK_SFX, Show, TIK as HOOK_TIK, Whip, hasVoice} from './Hook';

export {VIDEO_SECONDS};

const STARTS = BODY.map((s) => at(s.anchor));
const END = VIDEO_SECONDS + 1;

const KEYS = [
  ...HOOK_TIK,
  ...BODY_TIK.map(({anchor, ...k}) => ({...k, at: at(anchor)})),
].sort((a, b) => a.at - b.at);

// Sound design: soft accents that sit well under the voice (kk, 2026-12-08: "should not overpower the
// narration at all"). Every effect is quiet, and quieter still (DUCK) while a caption line is being spoken.
const MIX = 0.45; // overall effects level relative to the original hook values
const DUCK = 0.55; // extra cut while the narrator is talking
const BODY_STARTS = new Set(STARTS.map((s) => s.toFixed(2)));
const ALL_SFX: {at: number; file: string; vol?: number}[] = [
  ...HOOK_SFX,
  ...STARTS.map((s) => ({at: s, file: 'sfx/whoosh.mp3', vol: 0.22})),
  // a soft pop when Tik reacts mid-scene, a light chime when Tik cheers
  ...BODY_TIK.filter((k) => !BODY_STARTS.has(at(k.anchor).toFixed(2))).map((k) => ({
    at: at(k.anchor), file: k.pose === 'cheer' ? 'sfx/ding.mp3' : 'sfx/pop.mp3', vol: k.pose === 'cheer' ? 0.18 : 0.22,
  })),
];

const speaking = (t: number) => CUES.some((c) => t >= c.start && t <= c.end);

const Sfx: React.FC = () => {
  const have = new Set(getStaticFiles().map((s) => s.name));
  return <>{ALL_SFX.filter((x) => have.has(x.file)).map((x, i) => (
    <Sequence key={i} from={f(x.at)} durationInFrames={f(3)}>
      <Audio src={staticFile(x.file)} volume={(fr) => (x.vol ?? 0.35) * MIX * (speaking(x.at + fr / 30) ? DUCK : 1)} />
    </Sequence>
  ))}</>;
};

const Mascot: React.FC<{withAudio: boolean}> = ({withAudio}) => {
  const t = useCurrentFrame() / 30;
  const i = Math.max(0, KEYS.findLastIndex((k) => k.at <= t));
  const k = KEYS[i];
  const prev = KEYS[Math.max(0, i - 1)];
  const move = interpolate(t, [k.at, k.at + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = prev.x + (k.x - prev.x) * move;
  const y = prev.y + (k.y - prev.y) * move - Math.sin(move * Math.PI) * (prev.x !== k.x ? 160 : 0);
  const s = prev.s + (k.s - prev.s) * move;
  const enter = interpolate(t, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'});
  return <Tik x={x} y={y} scale={s} pose={k.pose} lookX={k.look} cues={CUES} withAudio={withAudio} enter={enter} />;
};

export const Video: React.FC = () => {
  const voice = hasVoice();
  return (
    <AbsoluteFill style={{background: `radial-gradient(1400px 900px at 30% 35%, ${C.bg2}, ${C.bg})`, fontFamily: 'Inter'}}>
      <style>{fontFaces}</style>
      <DriftField />
      <Show a={0} b={4.9}><S1Tub /></Show>
      <Show a={4.9} b={12.9}><Whip at={4.9}><S2Scale /></Whip></Show>
      <Show a={12.9} b={15.9}><Whip at={12.9}><S3Slam /></Whip></Show>
      <Show a={15.9} b={31.3}><Whip at={15.9}><S4Receipt /></Whip></Show>
      <Show a={31.3} b={STARTS[0]}><Whip at={31.3}><S5Viral /></Whip></Show>
      {BODY.map(({el: El}, i) => (
        <Show key={i} a={STARTS[i]} b={STARTS[i + 1] ?? END}><Whip at={STARTS[i]}><El /></Whip></Show>
      ))}
      <Mascot withAudio={voice} />
      <Captions cues={CUES} />
      {voice && <Audio src={staticFile('voice.mp3')} />}
      <Sfx />
    </AbsoluteFill>
  );
};
