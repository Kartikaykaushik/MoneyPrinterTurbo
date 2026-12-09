// T003 full video: "Inside a pressure cooker: the physics of the whistle".
import React from 'react';
import {Episode} from '../episode';
import {Puff} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|degrees?|pressure|steam|whistles?|weight|gasket|atmosphere|faster|half|kilograms?|blocked|subscribe|Tik)$/i;

export const T003Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Puff size={s} />} highlight={HOT} />
);
