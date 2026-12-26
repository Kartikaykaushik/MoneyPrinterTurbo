// T030 timing: caption cues from this video's voice render (scripts/cues.py from-srt), or estimates before it exists.
import cues from './cues.json';
import type {Cue} from '../Captions';
import {makeTiming} from '../timing';

export const {CUES, at, SECONDS} = makeTiming(cues as Cue[], 0.7);
