// Caption-driven timing: every scene and reveal is keyed to the moment a phrase is spoken.
import cuesJson from './cues.json';
import type {Cue} from './Captions';

export const CUES: Cue[] = cuesJson as Cue[];
export const VIDEO_SECONDS = 445.7;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.%₹ ]/g, '');

/** Start time (s) of the first caption that begins with `prefix`; or, failing that, of the caption containing it,
 * estimated by character position. Throws if the phrase isn't in the captions, so a typo fails the build. */
export const atIn = (cues: Cue[]) => (prefix: string): number => {
  const p = norm(prefix);
  const hit = cues.find((c) => norm(c.text).startsWith(p));
  if (hit) return hit.start;
  for (const c of cues) {
    const t = norm(c.text);
    const i = t.indexOf(p);
    if (i >= 0) return c.start + ((c.end - c.start) * i) / Math.max(1, t.length);
  }
  throw new Error(`phrase not in captions: ${prefix}`);
};

export const at = atIn(CUES);

/** Per-video timing: each video keeps its captions in src/<ID>/cues.json (scripts/cues.py writes them from
 * the voice render's captions.srt). Length = last caption + `tail` seconds for the end screen. */
export const makeTiming = (cues: Cue[], tail = 6) => ({
  CUES: cues,
  at: atIn(cues),
  SECONDS: Math.ceil((cues[cues.length - 1].end + tail) * 10) / 10,
});
