// Bold word-by-word captions. Word times are spread across each caption cue by character length.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FPS} from './kit';

export type Cue = {start: number; end: number; text: string};

type Word = {w: string; t: number};

const toWords = (cues: Cue[]): Word[][] =>
  cues.map((c) => {
    const words = c.text.split(/\s+/);
    const total = words.reduce((n, w) => n + w.length + 1, 0);
    let acc = 0;
    return words.map((w) => {
      const t = c.start + ((c.end - c.start) * acc) / total;
      acc += w.length + 1;
      return {w, t};
    });
  });

const HIGHLIGHT = /^(₹?\d[\d.,]*|rupees?|percent|ticket|popcorn|snack|business|model|viral|bill|movie)$/i;

export const Captions: React.FC<{cues: Cue[]; group?: number}> = ({cues, group = 3}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const lines = toWords(cues);
  const ci = cues.findIndex((c, i) => t >= c.start - 0.05 && t < (cues[i + 1]?.start ?? c.end + 0.4));
  if (ci < 0) return null;
  const words = lines[ci];
  const cur = Math.max(0, words.findLastIndex((w) => w.t <= t));
  const g0 = Math.floor(cur / group) * group;
  const chunk = words.slice(g0, Math.min(g0 + group, cur + 1));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 54, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap: 22, background: 'rgba(10,11,15,.72)', padding: '14px 34px', borderRadius: 22}}>
      {chunk.map((w, i) => {
        const idx = g0 + i;
        const shown = idx <= cur;
        const pop = Math.min(1, Math.max(0, (t - w.t) * 8));
        const hot = HIGHLIGHT.test(w.w.replace(/[^\w₹.]/g, ''));
        return (
          <span key={idx} style={{
            fontFamily: 'Inter', fontWeight: 800, fontSize: 64, letterSpacing: -1,
            color: hot ? C.snack : C.fg, opacity: shown ? 1 : 0.0,
            transform: `translateY(${(1 - pop) * 14}px) scale(${0.9 + 0.1 * pop})`,
            textShadow: '0 4px 18px rgba(0,0,0,.65)', WebkitTextStroke: '2px rgba(0,0,0,.35)',
          }}>{w.w}</span>
        );
      })}
      </div>
    </div>
  );
};
