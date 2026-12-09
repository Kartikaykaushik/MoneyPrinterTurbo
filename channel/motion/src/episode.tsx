// Shared shell for a full video from T003 on: scenes keyed to caption phrases, Tik, word captions, the voice and
// soft sound effects. Each video supplies its own cues (src/<ID>/cues.json), scenes, Tik moves and effects.
// T002 keeps its own Video.tsx (already approved and rendered).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, DriftField, f, fontFaces} from './kit';
import {Captions, Cue} from './Captions';
import {Tik, Pose} from './Tik';
import {Show, Whip, hasVoice} from './Hook';

export type Scene = {anchor: string; el: React.FC};
export type TikMove = {anchor: string; x: number; y: number; s: number; pose: Pose; look: number};
export type Fx = {anchor: string; file: string; vol?: number; d?: number};

// House mix (kk, 2026-12-08: effects "should not overpower the narration at all"): every effect is quiet, and
// quieter still while a caption line is being spoken.
const MIX = 0.45;
const DUCK = 0.55;

export const Episode: React.FC<{
  cues: Cue[]; at: (p: string) => number; seconds: number; scenes: Scene[]; tik: TikMove[]; fx: Fx[];
  drift?: (i: number, size: number) => React.ReactNode; highlight?: RegExp;
}> = ({cues, at, seconds, scenes, tik, fx, drift, highlight}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const voice = hasVoice();
  const starts = scenes.map((s) => at(s.anchor));
  const keys = tik.map((k) => ({...k, at: at(k.anchor)})).sort((a, b) => a.at - b.at);
  const speaking = (x: number) => cues.some((c) => x >= c.start && x <= c.end);
  const have = new Set(getStaticFiles().map((s) => s.name));
  const sfx = [
    ...starts.slice(1).map((s) => ({at: s, file: 'sfx/whoosh.mp3', vol: 0.22})),
    ...fx.map((x) => ({at: at(x.anchor) + (x.d ?? 0), file: x.file, vol: x.vol ?? 0.25})),
  ];

  // Tik hops between positions and changes pose on its phrases.
  const i = Math.max(0, keys.findLastIndex((k) => k.at <= t));
  const k = keys[i];
  const prev = keys[Math.max(0, i - 1)];
  const move = interpolate(t, [k.at, k.at + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tx = prev.x + (k.x - prev.x) * move;
  const ty = prev.y + (k.y - prev.y) * move - Math.sin(move * Math.PI) * (prev.x !== k.x ? 160 : 0);
  const ts = prev.s + (k.s - prev.s) * move;
  const enter = interpolate(t, [keys[0].at, keys[0].at + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: `radial-gradient(1400px 900px at 30% 35%, ${C.bg2}, ${C.bg})`, fontFamily: 'Inter'}}>
      <style>{fontFaces}</style>
      <DriftField item={drift} count={10} />
      {scenes.map(({el: El}, n) => (
        <Show key={n} a={n === 0 ? 0 : starts[n]} b={starts[n + 1] ?? seconds + 1}>
          {n === 0 ? <El /> : <Whip at={starts[n]}><El /></Whip>}
        </Show>
      ))}
      <Tik x={tx} y={ty} scale={ts} pose={k.pose} lookX={k.look} cues={cues} withAudio={voice} enter={enter} />
      <Captions cues={cues} highlight={highlight} />
      {voice && <Audio src={staticFile('voice.mp3')} />}
      {sfx.filter((x) => have.has(x.file)).map((x, n) => (
        <Sequence key={n} from={f(x.at)} durationInFrames={f(3)}>
          <Audio src={staticFile(x.file)} volume={(fr) => x.vol * MIX * (speaking(x.at + fr / 30) ? DUCK : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
