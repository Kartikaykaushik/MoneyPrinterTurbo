// T004 full video: "How an Indian mango gets to America".
import React from 'react';
import {Episode} from '../episode';
import {Leaf} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|mangoe?s?|radiation|gray|inspectors?|sterilise|form|PPQ|fly|flight|rejected|paper|subscribe|Tik)$/i;

export const T004Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Leaf size={s} />} highlight={HOT} />
);
