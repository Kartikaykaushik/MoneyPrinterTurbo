// Original drawings for T022 (power plant to plug): generator cut-away, sine wave, wire with current dots,
// transformer, voltage ladder, globe, regional grid circles, substation, pole transformer, socket, balance scale,
// frequency dial, flywheel, solar panel, overloaded line, LED bulb. All hand-built shapes; no map of India, no logos.
import React from 'react';
import {C} from '../kit';

export {At, Big, Chip, Clock} from '../T003/art';
export {Fan, Pencil} from '../T001/art';
export {Houses, Tower} from '../T005/art';

export const COPPER = '#d4824a';
export const HEAT = '#ff6b35';
export const VOLT = '#2f80ed';
export const SPARK = '#ffb703';

/** Little lightning spark, used for the background drift. */
export const Spark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <path d="M8 -40 L-18 6 L2 6 L-8 40 L22 -8 L2 -8 Z" fill="#ffe08a" stroke="#f4c542" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

/** Generator cut-away: a ring of copper coils around a spinning two-pole magnet. */
export const Gen: React.FC<{size: number; spin: number; glow?: number}> = ({size, spin, glow = 0}) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240">
    <circle r={112} fill="#e6e9ef" stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={-16} y={-104} width={32} height={34} rx={6} fill={COPPER} stroke={C.ink} strokeWidth={4}
        transform={`rotate(${i * 30})`} opacity={0.75 + 0.25 * glow} />
    ))}
    <circle r={64} fill={C.panel} stroke={C.ink} strokeWidth={5} />
    <g transform={`rotate(${spin})`}>
      <rect x={-22} y={-60} width={44} height={60} rx={8} fill="#e63946" stroke={C.ink} strokeWidth={4} />
      <rect x={-22} y={0} width={44} height={60} rx={8} fill="#2f80ed" stroke={C.ink} strokeWidth={4} />
      <text y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">N</text>
      <text y={44} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">S</text>
    </g>
    <circle r={8} fill={C.ink} />
  </svg>
);

/** A sine wave `cycles` long, drawn up to `k` (0–1), scrolling with `phase`. */
export const Wave: React.FC<{w: number; h: number; cycles: number; k?: number; phase?: number; color?: string}> = ({w, h, cycles, k = 1, phase = 0, color = VOLT}) => {
  const n = 160;
  const pts = Array.from({length: Math.max(2, Math.round(n * k))}, (_, i) => {
    const x = (i / n) * w;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(h / 2 - Math.sin((i / n) * cycles * 2 * Math.PI + phase) * h * 0.42).toFixed(1)}`;
  }).join(' ');
  return (
    <svg width={w} height={h}>
      <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="#d5d9e2" strokeWidth={3} />
      <path d={pts} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** A length of wire with current dots moving along it. `fat` dots = big current; `heat` makes the wire glow. */
export const Wire: React.FC<{w: number; t: number; fat?: boolean; heat?: number; speed?: number}> = ({w, t, fat, heat = 0, speed = 1}) => {
  const r = fat ? 16 : 7;
  const gap = fat ? 70 : 46;
  const n = Math.ceil(w / gap) + 1;
  const off = (t * 160 * speed) % gap;
  return (
    <svg width={w} height={90} viewBox={`0 -45 ${w} 90`}>
      {heat > 0 && <rect x={0} y={-34} width={w} height={68} rx={34} fill={HEAT} opacity={0.35 * heat} />}
      <rect x={0} y={-14} width={w} height={28} rx={14} fill={heat > 0.5 ? '#ffb38a' : '#cfd5df'} stroke={C.ink} strokeWidth={4} />
      {Array.from({length: n}, (_, i) => {
        const x = i * gap + off - gap / 2;
        return x > 0 && x < w ? <circle key={i} cx={x} cy={0} r={r} fill={fat ? SPARK : VOLT} stroke={C.ink} strokeWidth={2} /> : null;
      })}
    </svg>
  );
};

/** Transformer: a box with two coil stacks and a lightning label. */
export const Transformer: React.FC<{size: number; hum?: number; color?: string}> = ({size, hum = 0, color = '#9aa3b5'}) => (
  <svg width={size} height={size * 0.9} viewBox="-110 -100 220 200">
    <rect x={-96} y={-70} width={192} height={150} rx={14} fill={color} stroke={C.ink} strokeWidth={6} />
    {[-50, 50].map((x) => (
      <g key={x}>
        {Array.from({length: 5}, (_, i) => <rect key={i} x={x - 26} y={-50 + i * 24} width={52} height={16} rx={8} fill={COPPER} stroke={C.ink} strokeWidth={3} />)}
      </g>
    ))}
    {[-60, 0, 60].map((x) => <rect key={x} x={x - 8} y={-96} width={16} height={28} rx={4} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
    <path d="M6 -40 L-10 0 L4 0 L-4 36 L14 -6 L0 -6 Z" fill={SPARK} stroke={C.ink} strokeWidth={3} transform={`scale(${1 + 0.08 * Math.sin(hum)})`} />
  </svg>
);

/** Vertical voltage ladder (log scale): rungs from 230 V to 765 kV; `level` marks the current rung. */
export const RUNGS = [
  {v: 230, t: '230 V'}, {v: 11000, t: '11 kV'}, {v: 33000, t: '33 kV'}, {v: 220000, t: '220 kV'}, {v: 765000, t: '765 kV'},
];
export const Ladder: React.FC<{h: number; level: number; show?: number}> = ({h, level, show = 5}) => {
  const y = (v: number) => h - 30 - ((Math.log10(v) - Math.log10(230)) / (Math.log10(765000) - Math.log10(230))) * (h - 60);
  const ly = y(level);
  return (
    <svg width={340} height={h}>
      <rect x={40} y={20} width={26} height={h - 40} rx={13} fill="#e6e9ef" stroke={C.ink} strokeWidth={4} />
      <rect x={40} y={ly} width={26} height={h - 20 - ly} rx={13} fill={VOLT} />
      {RUNGS.slice(0, show).map((r) => (
        <g key={r.t}>
          <line x1={30} x2={76} y1={y(r.v)} y2={y(r.v)} stroke={C.ink} strokeWidth={4} />
          <text x={96} y={y(r.v) + 12} fontFamily="Inter" fontWeight={800} fontSize={34} fill={Math.abs(Math.log10(r.v / level)) < 0.05 ? C.cost : C.ink}>{r.t}</text>
        </g>
      ))}
      <circle cx={53} cy={ly} r={18} fill={C.cost} stroke={C.ink} strokeWidth={4} />
    </svg>
  );
};

/** Globe with `wraps` rings of wire drawn round it (0–12). */
export const Globe: React.FC<{size: number; wraps: number; spin: number}> = ({size, wraps, spin}) => (
  <svg width={size} height={size} viewBox="-110 -110 220 220">
    <circle r={90} fill="#bde0fe" stroke={C.ink} strokeWidth={5} />
    <g transform={`rotate(${spin * 0.2})`} opacity={0.8}>
      <path d="M-60 -40 Q-30 -70 0 -50 Q20 -30 -10 -10 Q-40 0 -60 -40 Z M20 10 Q50 0 60 30 Q40 60 20 40 Z M-40 30 Q-20 20 -10 50 Q-30 70 -40 30 Z" fill={C.green} />
    </g>
    {Array.from({length: Math.floor(wraps)}, (_, i) => (
      <ellipse key={i} rx={104} ry={14 + i * 6} fill="none" stroke={SPARK} strokeWidth={3.5} transform={`rotate(${-30 + i * 15})`} opacity={0.9} />
    ))}
  </svg>
);

/** Five regional grids as circles; `links` = how many of the four links are drawn; `sync` pulses them together. */
const REG = [
  {id: 'N', x: 0, y: -120}, {id: 'W', x: -150, y: 10}, {id: 'E', x: 150, y: 0}, {id: 'NE', x: 270, y: -110}, {id: 'S', x: -10, y: 160},
];
const LINKS: [number, number][] = [[0, 1], [0, 2], [2, 3], [1, 4]];
export const Regions: React.FC<{links: number; sync: number; pulse: number; size?: number}> = ({links, sync, pulse, size = 640}) => (
  <svg width={size} height={size * 0.8} viewBox="-230 -220 560 450">
    {LINKS.map(([a, b], i) => {
      const k = Math.min(1, Math.max(0, links - i));
      if (k <= 0) return null;
      const A = REG[a], B = REG[b];
      return <line key={i} x1={A.x} y1={A.y} x2={A.x + (B.x - A.x) * k} y2={A.y + (B.y - A.y) * k} stroke={i === 3 ? C.cost : C.ink} strokeWidth={i === 3 ? 10 : 7} strokeLinecap="round" />;
    })}
    {REG.map((r) => {
      const s = 1 + sync * 0.08 * Math.sin(pulse);
      return (
        <g key={r.id} transform={`translate(${r.x} ${r.y}) scale(${s})`}>
          <circle r={62} fill={sync > 0.5 ? C.green : C.panel} stroke={C.ink} strokeWidth={6} />
          <text y={14} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill={sync > 0.5 ? '#fff' : C.ink}>{r.id}</text>
        </g>
      );
    })}
  </svg>
);

/** Substation: a fenced yard with bus bars and two transformers. */
export const Substation: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.6} viewBox="-150 -90 300 180">
    <rect x={-140} y={-30} width={280} height={110} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
    <line x1={-120} x2={120} y1={-60} y2={-60} stroke={C.ink} strokeWidth={6} />
    {[-80, 0, 80].map((x) => <line key={x} x1={x} x2={x} y1={-60} y2={-10} stroke={C.ink} strokeWidth={5} />)}
    {[-60, 60].map((x) => (
      <g key={x}>
        <rect x={x - 40} y={-10} width={80} height={70} rx={8} fill="#9aa3b5" stroke={C.ink} strokeWidth={5} />
        <path d={`M${x + 4} 0 L${x - 8} 26 L${x + 2} 26 L${x - 4} 50 L${x + 10} 20 L${x} 20 Z`} fill={SPARK} stroke={C.ink} strokeWidth={2} />
      </g>
    ))}
  </svg>
);

/** Pole with a grey distribution transformer box. */
export const PoleTx: React.FC<{h: number}> = ({h}) => (
  <svg width={h * 0.6} height={h} viewBox="-60 -100 120 200">
    <rect x={-6} y={-96} width={12} height={196} fill="#8d6e63" stroke={C.ink} strokeWidth={3} />
    <line x1={-50} x2={50} y1={-80} y2={-80} stroke={C.ink} strokeWidth={6} />
    {[-44, 0, 44].map((x) => <circle key={x} cx={x} cy={-86} r={6} fill="#fff" stroke={C.ink} strokeWidth={3} />)}
    <rect x={-38} y={-50} width={76} height={70} rx={8} fill="#9aa3b5" stroke={C.ink} strokeWidth={5} />
    <path d="M4 -40 L-8 -14 L2 -14 L-4 10 L10 -20 L0 -20 Z" fill={SPARK} stroke={C.ink} strokeWidth={2} />
  </svg>
);

/** Indian-style three-pin wall socket with a plug going in (`k` 0–1). */
export const Socket: React.FC<{size: number; k: number; on?: boolean}> = ({size, k, on}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200">
    <rect x={-80} y={-80} width={160} height={160} rx={18} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <circle cx={0} cy={-28} r={12} fill={C.ink} />
    <circle cx={-26} cy={20} r={10} fill={C.ink} />
    <circle cx={26} cy={20} r={10} fill={C.ink} />
    <rect x={44} y={-66} width={22} height={34} rx={4} fill={on ? C.cost : '#e6e9ef'} stroke={C.ink} strokeWidth={3} />
    <g transform={`translate(0 ${(1 - k) * 120})`} opacity={k > 0 ? 1 : 0}>
      <rect x={-50} y={-50} width={100} height={110} rx={20} fill="#1d2b53" opacity={0.92} />
      <rect x={-6} y={60} width={12} height={40} fill="#1d2b53" />
    </g>
  </svg>
);

/** Balance scale: `tilt` -1 (supply side down) … 1 (demand side down). */
export const Scale: React.FC<{w: number; tilt: number; left: React.ReactNode; right: React.ReactNode}> = ({w, tilt, left, right}) => {
  const a = tilt * 12;
  const dy = Math.sin((a * Math.PI) / 180) * (w * 0.4);
  return (
    <div style={{position: 'relative', width: w, height: w * 0.7}}>
      <svg width={w} height={w * 0.7} viewBox={`${-w / 2} 0 ${w} ${w * 0.7}`} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M-30 ${w * 0.68} L0 ${w * 0.25} L30 ${w * 0.68} Z`} fill={C.panel} stroke={C.ink} strokeWidth={5} />
        <g transform={`translate(0 ${w * 0.25}) rotate(${a})`}>
          <rect x={-w * 0.42} y={-7} width={w * 0.84} height={14} rx={7} fill={C.ink} />
        </g>
        <circle cy={w * 0.25} r={12} fill={C.snack} stroke={C.ink} strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.08 - 90, top: w * 0.25 - dy - 160, width: 180, height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>{left}</div>
      <div style={{position: 'absolute', left: w * 0.92 - 90, top: w * 0.25 + dy - 160, width: 180, height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>{right}</div>
    </div>
  );
};

/** Frequency dial: needle at `hz` (49.5–50.5), green band around 50. */
export const Dial: React.FC<{size: number; hz: number}> = ({size, hz}) => {
  const p = Math.min(1, Math.max(0, (hz - 49.5) / 1));
  const a = Math.PI + p * Math.PI;
  const col = Math.abs(hz - 50) < 0.06 ? C.green : C.cost;
  return (
    <svg width={size} height={size * 0.7} viewBox="-110 -100 220 154">
      <rect x={-104} y={-96} width={208} height={146} rx={18} fill={C.panel} stroke={C.ink} strokeWidth={5} />
      <path d="M-80 10 A80 80 0 0 1 80 10" fill="none" stroke="#e6e9ef" strokeWidth={16} />
      <path d={`M${Math.cos(Math.PI * 1.45) * 80} ${10 + Math.sin(Math.PI * 1.45) * 80} A80 80 0 0 1 ${Math.cos(Math.PI * 1.55) * 80} ${10 + Math.sin(Math.PI * 1.55) * 80}`} fill="none" stroke={C.green} strokeWidth={16} />
      <line x1={0} y1={10} x2={Math.cos(a) * 70} y2={10 + Math.sin(a) * 70} stroke={col} strokeWidth={6} strokeLinecap="round" />
      <circle cy={10} r={8} fill={C.ink} />
      <text y={42} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill={C.ink}>{hz.toFixed(2)} Hz</text>
    </svg>
  );
};

/** Heavy flywheel. */
export const Flywheel: React.FC<{size: number; spin: number}> = ({size, spin}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200">
    <g transform={`rotate(${spin})`}>
      <circle r={90} fill="#9aa3b5" stroke={C.ink} strokeWidth={6} />
      <circle r={66} fill="#c8ced9" stroke={C.ink} strokeWidth={4} />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 40} cy={Math.sin((a * Math.PI) / 180) * 40} r={12} fill={C.panel} stroke={C.ink} strokeWidth={3} />)}
      <circle r={16} fill={C.ink} />
    </g>
  </svg>
);

/** Solar panel on a stand. */
export const Solar: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.8} viewBox="-100 -70 200 160">
    <g transform="skewX(-12)">
      <rect x={-80} y={-60} width={160} height={100} rx={6} fill="#2f5aa8" stroke={C.ink} strokeWidth={5} />
      {[-40, 0, 40].map((x) => <line key={x} x1={x} x2={x} y1={-60} y2={40} stroke="#bde0fe" strokeWidth={3} />)}
      {[-27, 6].map((y) => <line key={y} x1={-80} x2={80} y1={y} y2={y} stroke="#bde0fe" strokeWidth={3} />)}
    </g>
    <rect x={-6} y={40} width={12} height={44} fill={C.ink} />
  </svg>
);

/** A line drawn as a pipe: `cap` (design) vs `flow`; bulges and reddens when flow > cap; `cut` breaks it. */
export const Pipe: React.FC<{w: number; cap: number; flow: number; cut?: number}> = ({w, cap, flow, cut = 0}) => {
  const over = Math.max(0, flow / cap - 1);
  const h = 60 + over * 50;
  return (
    <svg width={w} height={200} viewBox={`0 -100 ${w} 200`}>
      <rect x={0} y={-h / 2} width={w * (cut > 0 ? 0.48 : 1)} height={h} rx={h / 2} fill={over > 0 ? '#ffb38a' : '#bde0fe'} stroke={C.ink} strokeWidth={6} />
      {cut > 0 && <rect x={w * 0.52} y={-h / 2} width={w * 0.48} height={h} rx={h / 2} fill="#e6e9ef" stroke={C.ink} strokeWidth={6} />}
      {cut > 0 && <path d={`M${w * 0.47} -50 L${w * 0.53} -10 L${w * 0.48} 10 L${w * 0.53} 50`} stroke={C.cost} strokeWidth={8} fill="none" />}
    </svg>
  );
};

/** LED bulb for the teaser. */
export const Bulb: React.FC<{size: number; on?: number}> = ({size, on = 1}) => (
  <svg width={size} height={size} viewBox="-60 -70 120 140">
    <circle cy={-14} r={52} fill="#fff3b0" opacity={0.5 * on} />
    <path d="M-34 -14 A34 34 0 1 1 34 -14 Q30 10 20 22 L-20 22 Q-30 10 -34 -14 Z" fill="#fffdf6" stroke={C.ink} strokeWidth={5} />
    <rect x={-20} y={22} width={40} height={30} rx={4} fill="#9aa3b5" stroke={C.ink} strokeWidth={4} />
    {[30, 40].map((y) => <line key={y} x1={-20} x2={20} y1={y} y2={y} stroke={C.ink} strokeWidth={3} />)}
    <rect x={-14} y={-22} width={28} height={10} rx={3} fill={SPARK} opacity={on} />
  </svg>
);
