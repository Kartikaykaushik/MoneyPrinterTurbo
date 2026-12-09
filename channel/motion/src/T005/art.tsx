// Original drawings for T005 (BLDC fans): fan, watt meter, two motor cut-aways, circuit board, star label,
// calculator, transmission tower. All hand-built shapes; no brand names or official label artwork.
import React from 'react';
import {C} from '../kit';

export {At, Big, Chip, Clock} from '../T003/art';
export {Fan, Pencil} from '../T001/art';
export {Mango, Plane} from '../T004/art';

export const COPPER = '#d4824a';
export const IRON = '#9aa3b5';
export const HEAT = '#ff6b35';
export const MAG_N = '#e63946';
export const MAG_S = '#2f80ed';

/** Breeze swirl, used for the background drift. */
export const Swirl: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    <path d="M-40 0 Q-20 -24 6 -12 Q24 -2 14 12 Q4 20 -4 10" fill="none" stroke="#bde0fe" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

/** Watt meter with a needle at `w` (0–100 W). */
export const Meter: React.FC<{w: number; size: number; color?: string}> = ({w, size, color = C.ink}) => {
  const a = Math.PI + (Math.min(100, w) / 100) * Math.PI;
  return (
    <svg width={size} height={size * 0.68} viewBox="-110 -100 220 150">
      <rect x={-104} y={-96} width={208} height={142} rx={18} fill={C.panel} stroke={C.ink} strokeWidth={5} />
      <path d="M-80 10 A80 80 0 0 1 80 10" fill="none" stroke="#e6e9ef" strokeWidth={16} />
      <line x1={0} y1={10} x2={Math.cos(a) * 70} y2={10 + Math.sin(a) * 70} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <circle cy={10} r={8} fill={C.ink} />
      <text y={40} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill={C.ink}>{Math.round(w)} W</text>
    </svg>
  );
};

/** Induction motor cut-away: outer stator coils, a rotating field arrow, an inner rotor with bars that carry
 *  induced current (`cur`) and glow with heat (`heat`); the rotor angle lags the field by `slip` degrees. */
export const Induction: React.FC<{size: number; t: number; cur?: number; heat?: number; slip?: number}> = ({size, t, cur = 0, heat = 0, slip = 0}) => {
  const field = (t * 90) % 360;
  const rot = field - 20 * slip - 30;
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260">
      <circle r={124} fill={IRON} stroke={C.ink} strokeWidth={6} />
      <circle r={96} fill={C.bg2} stroke={C.ink} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const lit = Math.cos(a - (field * Math.PI) / 180) > 0.6;
        return <rect key={i} x={-12} y={-118} width={24} height={26} rx={5} fill={lit ? COPPER : '#b87a4b'} stroke={C.ink} strokeWidth={3}
          transform={`rotate(${i * 30})`} opacity={lit ? 1 : 0.7} />;
      })}
      <g transform={`rotate(${rot})`}>
        <circle r={78} fill={heat > 0 ? `rgba(255,107,53,${0.15 + 0.5 * heat})` : '#cfd6e2'} stroke={C.ink} strokeWidth={5} />
        {Array.from({length: 10}, (_, i) => (
          <rect key={i} x={-5} y={-74} width={10} height={40} rx={3} fill={cur > 0 ? COPPER : IRON} stroke={C.ink} strokeWidth={2} transform={`rotate(${i * 36})`}
            style={{filter: heat > 0 ? `drop-shadow(0 0 ${8 * heat}px ${HEAT})` : undefined}} />
        ))}
        <circle r={14} fill={C.ink} />
      </g>
      <g transform={`rotate(${field})`}><path d="M0 -60 L14 -40 L5 -40 L5 0 L-5 0 L-5 -40 L-14 -40 Z" fill={C.green} stroke={C.ink} strokeWidth={2} opacity={0.9} /></g>
    </svg>
  );
};

/** BLDC (outer-rotor) cut-away: still coils in the middle, a spinning ring of magnets around them, coils lighting
 *  in sequence (`step`), an optional sensor blink. No heat in the rotor. */
export const Bldc: React.FC<{size: number; t: number; drive?: number; sensor?: boolean}> = ({size, t, drive = 0, sensor}) => {
  const rot = drive > 0 ? t * 90 : 0;
  const active = Math.floor(((rot % 360) + 360) % 360 / 45);
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260">
      <g transform={`rotate(${rot})`}>
        <circle r={124} fill="#e6e9ef" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d="M-30 -120 L30 -120 L24 -94 L-24 -94 Z" fill={i % 2 ? MAG_S : MAG_N} stroke={C.ink} strokeWidth={3} transform={`rotate(${i * 45})`} />
        ))}
        {Array.from({length: 8}, (_, i) => (
          <text key={i} x={0} y={-101} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={14} fill="#fff" transform={`rotate(${i * 45})`}>{i % 2 ? 'S' : 'N'}</text>
        ))}
      </g>
      <circle r={88} fill={C.bg2} stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 8}, (_, i) => (
        <rect key={i} x={-12} y={-84} width={24} height={44} rx={5} fill={drive > 0 && i === active ? C.snack : COPPER} stroke={C.ink} strokeWidth={3}
          transform={`rotate(${i * 45 + 22.5})`} />
      ))}
      <circle r={36} fill={IRON} stroke={C.ink} strokeWidth={4} />
      {sensor && <circle cx={0} cy={-90} r={6} fill={Math.sin(t * 12) > 0 ? C.green : '#fff'} stroke={C.ink} strokeWidth={2} />}
    </svg>
  );
};

/** Small circuit board. */
export const Board: React.FC<{w: number; glow?: number}> = ({w, glow = 0}) => (
  <svg width={w} height={w * 0.6} viewBox="-100 -60 200 120">
    <rect x={-96} y={-56} width={192} height={112} rx={10} fill="#2a9d8f" stroke={C.ink} strokeWidth={5} />
    <rect x={-30} y={-24} width={60} height={48} rx={4} fill={C.ink} />
    {[-70, -54, 54, 70].map((x) => <rect key={x} x={x - 5} y={-30} width={10} height={60} rx={3} fill="#fff" opacity={0.8} />)}
    {[-40, -20, 0, 20, 40].map((x) => <line key={x} x1={x} y1={-56} x2={x} y2={-30} stroke="#ffd166" strokeWidth={3} />)}
    <circle cx={80} cy={-40} r={7} fill={glow > 0.5 ? '#7bd389' : '#555'} />
  </svg>
);

/** Generic star label (not BEE artwork): five stars, `n` filled. */
export const Stars: React.FC<{n: number; size?: number}> = ({n, size = 60}) => (
  <div style={{display: 'flex', gap: 8, background: C.panel, border: `5px solid ${C.ink}`, borderRadius: 14, padding: '10px 16px'}}>
    {Array.from({length: 5}, (_, i) => (
      <svg key={i} width={size} height={size} viewBox="-50 -50 100 100">
        <polygon points="0,-46 13,-14 46,-14 19,6 29,40 0,20 -29,40 -19,6 -46,-14 -13,-14" fill={i < n ? C.snack : '#e6e9ef'} stroke={C.ink} strokeWidth={5} />
      </svg>
    ))}
  </div>
);

/** Fan regulator knob, with an optional heat wisp. */
export const Knob: React.FC<{size: number; turn: number; heat?: number}> = ({size, turn, heat = 0}) => (
  <svg width={size} height={size} viewBox="-60 -70 120 130" style={{overflow: 'visible'}}>
    <rect x={-56} y={-56} width={112} height={112} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
    <g transform={`rotate(${-120 + 240 * turn})`}><circle r={34} fill={IRON} stroke={C.ink} strokeWidth={5} /><rect x={-4} y={-32} width={8} height={18} fill={C.ink} /></g>
    {heat > 0 && <path d="M-10 -64 Q0 -84 -6 -100 M10 -64 Q20 -84 14 -100" stroke={HEAT} strokeWidth={5} fill="none" opacity={heat} />}
  </svg>
);

/** Transmission tower for the teaser. */
export const Tower: React.FC<{h: number}> = ({h}) => (
  <svg width={h * 0.6} height={h} viewBox="-60 -100 120 200">
    <path d="M-30 100 L-8 -90 L8 -90 L30 100 M-22 40 L22 40 M-16 -10 L16 -10 M-50 -60 L50 -60 M-40 -80 L40 -80 M-22 40 L16 -10 M22 40 L-16 -10" stroke={C.ink} strokeWidth={5} fill="none" />
    {[-50, 50, -40, 40].map((x, i) => <circle key={i} cx={x} cy={i < 2 ? -56 : -76} r={4} fill={C.ticket} />)}
  </svg>
);

/** Row of simple houses, `lit` of them highlighted. */
export const Houses: React.FC<{n: number; lit: number; size?: number}> = ({n, lit, size = 40}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, width: (size + 6) * 20}}>
    {Array.from({length: n}, (_, i) => (
      <svg key={i} width={size} height={size} viewBox="-20 -20 40 40">
        <path d="M-16 0 L0 -16 L16 0 L16 18 L-16 18 Z" fill={i < lit ? C.snack : '#e6e9ef'} stroke={C.ink} strokeWidth={2.5} />
      </svg>
    ))}
  </div>
);
