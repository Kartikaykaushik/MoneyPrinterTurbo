// Original drawings for T009 (LED bulb ₹310 → ₹38): filament bulb, LED bulb that explodes into its parts, blue chip
// with phosphor, wafer, sealed bid envelope, order box, warranty shield, envelope with six PIN boxes.
// All hand-built shapes; no brand names or logos.
import React from 'react';
import {C} from '../kit';

export {At, Big, Chip, Clock} from '../T003/art';
export {Fan, Tag} from '../T001/art';
export {Houses, Tower} from '../T005/art';

export const BLUE = '#3a6df0';
export const PHOS = '#ffd23f';
export const HEAT = '#ff6b35';
export const WARM = '#fff3c4';

/** Soft light ray, used for the background drift. */
export const Ray: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {[0, 45, 90, 135].map((a) => <rect key={a} x={-4} y={-40} width={8} height={80} rx={4} fill="#ffe9a8" transform={`rotate(${a})`} />)}
  </svg>
);

/** Classic filament bulb; `glow` 0–1 lights the filament, `heat` draws rising heat waves (t = seconds). */
export const Filament: React.FC<{size: number; glow?: number; heat?: number; t?: number}> = ({size, glow = 0, heat = 0, t = 0}) => (
  <svg width={size} height={size * 1.3} viewBox="-70 -110 140 182" style={{overflow: 'visible'}}>
    {heat > 0 && [-30, 0, 30].map((x, i) => (
      <path key={x} d={`M${x} ${-90 - ((t * 40 + i * 20) % 40)} q8 -10 0 -20 q-8 -10 0 -20`} stroke={HEAT} strokeWidth={5} fill="none" opacity={heat * 0.8} strokeLinecap="round" />
    ))}
    <circle cy={-30} r={70} fill="#ffcf7a" opacity={0.45 * glow} />
    <path d="M-44 -30 A48 48 0 1 1 44 -30 Q40 0 22 18 L-22 18 Q-40 0 -44 -30 Z" fill={glow > 0.3 ? '#fff4d6' : '#f3f6fb'} stroke={C.ink} strokeWidth={5} />
    <path d="M-10 18 L-10 -10 L-16 -30 L-8 -40 L0 -30 L8 -40 L16 -30 L10 -10 L10 18" fill="none" stroke={glow > 0.3 ? HEAT : '#9aa3b5'} strokeWidth={4} />
    <rect x={-22} y={18} width={44} height={34} rx={4} fill="#9aa3b5" stroke={C.ink} strokeWidth={4} />
    {[28, 38, 48].map((y) => <line key={y} x1={-22} x2={22} y1={y} y2={y} stroke={C.ink} strokeWidth={3} />)}
  </svg>
);

/** LED bulb. `explode` 0–1 pulls the parts apart vertically; `on` lights the dome; `hl` highlights a part. */
export type Part = 'dome' | 'chips' | 'driver' | 'sink' | 'base';
export const LedBulb: React.FC<{size: number; explode?: number; on?: number; hl?: Part | null}> = ({size, explode = 0, on = 0, hl = null}) => {
  const e = explode * 60;
  const ring = (p: Part) => (hl === p ? C.cost : C.ink);
  return (
    <svg width={size} height={(size * (290 + 4 * e)) / 180} viewBox={`-90 ${-120 - 2 * e} 180 ${290 + 4 * e}`} style={{overflow: 'visible'}}>
      <circle cy={-40 - 2 * e} r={90} fill="#fff6cc" opacity={0.6 * on} />
      <g transform={`translate(0 ${-2 * e})`}>
        <path d="M-56 -20 A56 56 0 1 1 56 -20 L56 -14 L-56 -14 Z" fill={on > 0.3 ? '#fffbe6' : '#f6f8fc'} stroke={ring('dome')} strokeWidth={5} opacity={0.95} />
      </g>
      <g transform={`translate(0 ${-e})`}>
        <rect x={-50} y={-16} width={100} height={14} rx={4} fill="#2a9d8f" stroke={ring('chips')} strokeWidth={4} />
        {[-30, -10, 10, 30].map((x) => <rect key={x} x={x - 6} y={-24} width={12} height={10} rx={2} fill={PHOS} stroke={C.ink} strokeWidth={2} />)}
      </g>
      <g>
        <rect x={-30} y={2} width={60} height={40} rx={4} fill="#1f6f62" stroke={ring('driver')} strokeWidth={4} />
        {[-16, 0, 16].map((x) => <rect key={x} x={x - 5} y={10} width={10} height={14} fill="#e6e9ef" />)}
      </g>
      <g transform={`translate(0 ${e})`}>
        <path d="M-56 -4 L56 -4 L40 60 L-40 60 Z" fill="#c8ced9" stroke={ring('sink')} strokeWidth={5} />
        {[-36, -18, 0, 18, 36].map((x) => <line key={x} x1={x} x2={x * 0.75} y1={4} y2={56} stroke="#9aa3b5" strokeWidth={4} />)}
      </g>
      <g transform={`translate(0 ${2 * e})`}>
        <rect x={-26} y={60} width={52} height={40} rx={5} fill="#9aa3b5" stroke={ring('base')} strokeWidth={5} />
        {[72, 84].map((y) => <line key={y} x1={-26} x2={26} y1={y} y2={y} stroke={C.ink} strokeWidth={3} />)}
        <rect x={-8} y={100} width={16} height={10} rx={3} fill={C.ink} />
      </g>
    </svg>
  );
};

/** Close-up LED chip: blue die, optional yellow phosphor coat (0–1), light rays (blue/yellow/white). */
export const Die: React.FC<{size: number; glow?: number; coat?: number; mix?: number}> = ({size, glow = 0, coat = 0, mix = 0}) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240">
    {glow > 0 && Array.from({length: 9}, (_, i) => {
      const a = -160 + i * 17.5;
      const col = mix > 0.5 ? '#ffe9a8' : coat > 0.5 && i % 2 ? PHOS : '#6d9bff';
      return <line key={i} x1={0} y1={-30} x2={Math.cos((a * Math.PI) / 180) * 110} y2={-30 + Math.sin((a * Math.PI) / 180) * 110} stroke={col} strokeWidth={7} opacity={glow} strokeLinecap="round" />;
    })}
    <rect x={-90} y={20} width={180} height={40} rx={8} fill="#c8ced9" stroke={C.ink} strokeWidth={5} />
    <rect x={-50} y={-30} width={100} height={50} rx={6} fill={BLUE} stroke={C.ink} strokeWidth={5} />
    {coat > 0 && <path d={`M-62 20 L-62 ${-30 - 14 * coat} Q0 ${-60 - 20 * coat} 62 ${-30 - 14 * coat} L62 20 Z`} fill={PHOS} opacity={0.75 * coat} stroke={C.ink} strokeWidth={3} />}
  </svg>
);

/** Silicon-style wafer disc with a grid of chips. */
export const Wafer: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200">
    <defs><clipPath id="wf"><circle r={86} /></clipPath></defs>
    <circle r={90} fill="#d7dce6" stroke={C.ink} strokeWidth={5} />
    <g clipPath="url(#wf)">
      {Array.from({length: 12}, (_, i) => Array.from({length: 12}, (_, j) => (
        <rect key={`${i}-${j}`} x={-90 + i * 15} y={-90 + j * 15} width={13} height={13} fill={BLUE} opacity={0.75} />
      )))}
    </g>
  </svg>
);

/** Sealed bid envelope with a price; `open` 0–1 flips the flap; `win` adds a stamp. */
export const Bid: React.FC<{w: number; price: string; open: number; win?: number}> = ({w, price, open, win = 0}) => (
  <svg width={w} height={w * 0.75} viewBox="-100 -80 200 150" style={{overflow: 'visible'}}>
    <rect x={-90} y={-50} width={180} height={110} rx={8} fill="#fff" stroke={C.ink} strokeWidth={5} />
    <path d={`M-90 -50 L0 ${-50 + 60 * (1 - 2 * open)} L90 -50`} fill="#f3e6c8" stroke={C.ink} strokeWidth={5} />
    <text y={36} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill={win > 0.5 ? C.cost : C.ink} opacity={open}>{price}</text>
    {win > 0 && <g transform={`rotate(-14) scale(${0.6 + 0.4 * win})`} opacity={win}>
      <rect x={-62} y={-44} width={124} height={38} rx={6} fill="none" stroke={C.green} strokeWidth={6} />
      <text y={-15} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.green}>LOWEST</text>
    </g>}
  </svg>
);

/** Big order box. */
export const Crate: React.FC<{w: number; label?: string}> = ({w, label}) => (
  <svg width={w} height={w * 0.8} viewBox="-100 -80 200 160">
    <path d="M-80 -40 L0 -70 L80 -40 L80 60 L0 80 L-80 60 Z" fill="#e2b06a" stroke={C.ink} strokeWidth={5} />
    <path d="M-80 -40 L0 -10 L80 -40 M0 -10 L0 80" fill="none" stroke={C.ink} strokeWidth={5} />
    {label && <text x={-40} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill={C.ink} transform="skewY(20)">{label}</text>}
  </svg>
);

/** Warranty shield. */
export const Shield: React.FC<{size: number; text: string}> = ({size, text}) => (
  <svg width={size} height={size * 1.1} viewBox="-60 -66 120 132">
    <path d="M0 -60 L52 -40 Q52 30 0 60 Q-52 30 -52 -40 Z" fill={C.green} stroke={C.ink} strokeWidth={5} />
    <text y={10} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">{text}</text>
  </svg>
);

/** Envelope with six empty PIN boxes, for the teaser. */
export const Letter: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.66} viewBox="-100 -66 200 132">
    <rect x={-92} y={-58} width={184} height={116} rx={8} fill="#fff" stroke={C.ink} strokeWidth={5} />
    <path d="M-92 -58 L0 4 L92 -58" fill="none" stroke={C.ink} strokeWidth={4} />
    {Array.from({length: 6}, (_, i) => <rect key={i} x={-66 + i * 23} y={26} width={18} height={22} rx={3} fill="#fff" stroke={C.cost} strokeWidth={3} />)}
  </svg>
);
