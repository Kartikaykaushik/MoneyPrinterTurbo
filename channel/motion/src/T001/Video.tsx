// T001 full video: "Why a pencil costs less than ₹5".
import React from 'react';
import {Episode} from '../episode';
import {Shaving} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|rupees?|paise|pencils?|graphite|poplar|slats?|Kashmir|GST|tax|zero|profit|volume|subscribe|Tik)$/i;

export const T001Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Shaving size={s} />} highlight={HOT} />
);
