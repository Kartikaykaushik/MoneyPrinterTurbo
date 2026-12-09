// T005 full video: "Why BLDC fans cost double but use far less power".
import React from 'react';
import {Episode} from '../episode';
import {Swirl} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|watts?|magnets?|heat|slip|BLDC|stars?|rupees?|motor|subscribe|Tik)$/i;

export const T005Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Swirl size={s} />} highlight={HOT} />
);
