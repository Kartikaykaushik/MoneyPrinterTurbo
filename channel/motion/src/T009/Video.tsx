// T009 full video: "How an LED bulb went from ₹310 to ₹38".
import React from 'react';
import {Episode} from '../episode';
import {Ray} from './art';
import {FX, SCENES, TIK} from './scenes';
import {CUES, SECONDS, at} from './timing';

export {SECONDS};

const HOT = /^(\d[\d.,]*|rupees?|LEDs?|blue|yellow|white|heat|percent|bulbs?|cheaper|subscribe|Tik)$/i;

export const T009Video: React.FC = () => (
  <Episode cues={CUES} at={at} seconds={SECONDS} scenes={SCENES} tik={TIK} fx={FX} drift={(_i, s) => <Ray size={s} />} highlight={HOT} />
);
