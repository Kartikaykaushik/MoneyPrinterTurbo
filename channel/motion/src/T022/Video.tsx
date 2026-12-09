// T022 full video: "How electricity gets from a power plant to your plug".
import React from 'react';
import {Episode} from '../episode';
import {Spark} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|volts?|hertz|grid|heat|transformer|generators?|frequency|percent|subscribe|Tik)$/i;

export const T022Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Spark size={s} />} highlight={HOT} />
);
