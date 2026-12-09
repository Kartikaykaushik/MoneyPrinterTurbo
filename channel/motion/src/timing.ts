// Caption-driven timing: every scene and reveal is keyed to the moment a phrase is spoken.
import cuesJson from './cues.json';
import type {Cue} from './Captions';

export const CUES: Cue[] = cuesJson as Cue[];
export const VIDEO_SECONDS = 445.7;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.%₹ ]/g, '');

/** Start time (s) of the first caption that begins with `prefix`; or, failing that, of the caption containing it,
 * estimated by character position. Throws if the phrase isn't in the captions, so a typo fails the build. */
export const at = (prefix: string): number => {
  const p = norm(prefix);
  const hit = CUES.find((c) => norm(c.text).startsWith(p));
  if (hit) return hit.start;
  for (const c of CUES) {
    const t = norm(c.text);
    const i = t.indexOf(p);
    if (i >= 0) return c.start + ((c.end - c.start) * i) / Math.max(1, t.length);
  }
  throw new Error(`phrase not in captions: ${prefix}`);
};
