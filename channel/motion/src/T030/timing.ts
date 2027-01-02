// T030 timing: caption cues from this video's voice render (scripts/cues.py from-srt), or estimates before it exists. 6 s stay after the last word for the end screen.
import cues from './cues.json';
import type {Cue} from '../Captions';
import {makeTiming} from '../timing';

export const {CUES, at, SECONDS} = makeTiming(cues as Cue[], 6);
