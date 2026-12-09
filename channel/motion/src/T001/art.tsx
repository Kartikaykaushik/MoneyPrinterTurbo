// Original drawings for T001 (why a pencil costs less than ₹5): pencil, slats, poplars, receipt, sandwich machine,
// tax tags, sharpener, eraser, fan teaser. All hand-built shapes; no brand names or packaging.
import React from 'react';
import {C} from '../kit';

export {At, Big, Chip, Clock, Figure} from '../T003/art';
export {Pencil} from '../T004/art';

export const WOOD = '#f1c27d';
export const WOOD_D = '#d9a066';
export const GRAPHITE = '#4a4f5c';
export const PAINT = '#ffd166';

/** Wood shaving, used for the background drift. */
export const Shaving: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    <path d="M-36 10 Q-30 -30 10 -34 Q40 -30 36 0 Q30 30 0 30 Q-20 28 -18 10 Q-14 -6 4 -6 Q16 -4 14 8" fill="#f6dcb2" stroke={C.edge} strokeWidth={3} />
  </svg>
);

/** A pencil seen from the front, pointing right, length `w`. `split` 0→1 pulls it apart into its parts. */
export const BigPencil: React.FC<{w: number; split?: number; paint?: string}> = ({w, split = 0, paint = PAINT}) => {
  const d = 60 * split;
  return (
    <svg width={w} height={w * 0.36} viewBox="-260 -90 520 180" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${-d})`}>
        <path d="M-200 -36 L150 -36 L210 0 L-200 0 Z" fill={WOOD} stroke={C.ink} strokeWidth={6} />
        <rect x={-200} y={-36} width={350} height={20} fill={paint} stroke={C.ink} strokeWidth={6} opacity={1 - split} />
      </g>
      <g transform={`translate(0 ${d})`}>
        <path d="M-200 0 L210 0 L150 36 L-200 36 Z" fill={WOOD} stroke={C.ink} strokeWidth={6} />
        <rect x={-200} y={16} width={350} height={20} fill={paint} stroke={C.ink} strokeWidth={6} opacity={1 - split} />
      </g>
      <rect x={-200} y={-8} width={400} height={16} rx={6} fill={GRAPHITE} transform={`translate(${30 * split} 0)`} />
      <path d="M206 -4 L240 0 L206 4 Z" fill={GRAPHITE} opacity={1 - split} />
      <rect x={-250} y={-36} width={50} height={72} rx={8} fill="#ef8fa1" stroke={C.ink} strokeWidth={6} transform={`translate(${-40 * split} 0)`} />
    </svg>
  );
};

/** Price tag with text. */
export const Tag: React.FC<{text: string; w?: number; color?: string}> = ({text, w = 260, color = C.cost}) => (
  <svg width={w} height={w * 0.55} viewBox="-130 -70 260 140" style={{overflow: 'visible'}}>
    <path d="M-120 -56 L80 -56 L124 0 L80 56 L-120 56 Z" fill={color} stroke={C.ink} strokeWidth={6} />
    <circle cx={82} cy={0} r={10} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <text x={-30} y={18} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={54} fill="#fff">{text}</text>
  </svg>
);

/** Plain pencil pack (no brand). */
export const Pack: React.FC<{w: number; n?: number}> = ({w, n = 10}) => (
  <svg width={w} height={w * 0.7} viewBox="-150 -110 300 210">
    {Array.from({length: n}, (_, i) => (
      <g key={i} transform={`translate(${-120 + i * 26} -96)`}>
        <rect x={0} y={20} width={20} height={70} fill={PAINT} stroke={C.ink} strokeWidth={3} />
        <path d="M0 20 L10 0 L20 20 Z" fill={WOOD} stroke={C.ink} strokeWidth={3} />
      </g>
    ))}
    <rect x={-140} y={-30} width={280} height={130} rx={12} fill={C.ticket} stroke={C.ink} strokeWidth={6} />
    <text x={0} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#fff">× {n}</text>
  </svg>
);

/** Poplar tree; `h` 0→1 grows it. */
export const Poplar: React.FC<{size: number; h?: number; color?: string}> = ({size, h = 1, color = '#2a9d8f'}) => (
  <svg width={size * 0.5} height={size} viewBox="-50 -200 100 200" style={{overflow: 'visible'}}>
    <rect x={-6} y={-40 * h} width={12} height={40 * h} fill="#8d6e63" />
    <ellipse cx={0} cy={-40 * h - 70 * h} rx={34 * Math.max(0.2, h)} ry={80 * h} fill={color} stroke={C.ink} strokeWidth={4} />
  </svg>
);

/** A thin slat with optional grooves and cores. */
export const Slat: React.FC<{w: number; grooves?: number; cores?: number; top?: number}> = ({w, grooves = 0, cores = 0, top = 0}) => {
  const n = 8;
  return (
    <svg width={w} height={w * 0.5} viewBox="-200 -110 400 200" style={{overflow: 'visible'}}>
      <rect x={-190} y={0} width={380} height={50} rx={6} fill={WOOD} stroke={C.ink} strokeWidth={5} />
      {Array.from({length: n}, (_, i) => {
        const x = -170 + i * 47;
        return (
          <g key={i}>
            <rect x={x} y={0} width={28} height={14} fill={WOOD_D} opacity={Math.min(1, Math.max(0, grooves * n - i))} />
            <circle cx={x + 14} cy={6 - 40 * (1 - Math.min(1, Math.max(0, cores * n - i)))} r={12} fill={GRAPHITE}
              opacity={Math.min(1, Math.max(0, cores * n - i))} />
          </g>
        );
      })}
      {top > 0 && <rect x={-190} y={-50 - 60 * (1 - top)} width={380} height={50} rx={6} fill={WOOD} stroke={C.ink} strokeWidth={5} opacity={Math.min(1, top * 2)} />}
    </svg>
  );
};

/** Hexagon pencil ends after the cut. */
export const Hexes: React.FC<{n: number; k: number; paint?: number}> = ({n, k, paint = 0}) => (
  <div style={{display: 'flex', gap: 14}}>
    {Array.from({length: n}, (_, i) => (
      <svg key={i} width={70} height={70} viewBox="-40 -40 80 80" style={{opacity: Math.min(1, Math.max(0, k * n - i)), transform: `translateY(${(1 - Math.min(1, Math.max(0, k * n - i))) * -20}px)`}}>
        <polygon points="34,0 17,29 -17,29 -34,0 -17,-29 17,-29" fill={paint > 0 ? PAINT : WOOD} stroke={C.ink} strokeWidth={4} />
        <circle r={10} fill={GRAPHITE} />
      </svg>
    ))}
  </div>
);

/** Receipt with lines that appear by `k` values. */
export const Receipt: React.FC<{lines: {t: string; v?: string; k: number}[]; w?: number; stamp?: number}> = ({lines, w = 520, stamp = 0}) => (
  <div style={{width: w, background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 10, padding: '26px 30px', fontFamily: 'Inter',
    boxShadow: '0 20px 50px rgba(29,43,83,.14)', position: 'relative', backgroundImage: 'repeating-linear-gradient(#fff 0 58px, #f1f3f7 58px 60px)'}}>
    <div style={{fontWeight: 800, fontSize: 34, color: C.muted, letterSpacing: 2, marginBottom: 12}}>RECEIPT · 1 PENCIL</div>
    {lines.map((l, i) => (
      <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 38, color: C.ink, height: 60, alignItems: 'center',
        opacity: Math.min(1, l.k * 1.4), transform: `translateX(${(1 - Math.min(1, l.k)) * 40}px)`}}>
        <span>{l.t}</span><span style={{color: C.green}}>{l.v ?? '✓'}</span>
      </div>
    ))}
    {stamp > 0 && (
      <div style={{position: 'absolute', right: 30, bottom: 30, border: `6px solid ${C.cost}`, color: C.cost, fontWeight: 800, fontSize: 54, padding: '4px 18px',
        borderRadius: 10, transform: `rotate(-12deg) scale(${1.6 - 0.6 * stamp})`, opacity: stamp}}>PAID ₹4</div>
    )}
  </div>
);

/** Element tile (chemistry style). */
export const Element: React.FC<{sym: string; name: string; crossed?: number; color?: string}> = ({sym, name, crossed = 0, color = C.panel}) => (
  <div style={{width: 220, height: 240, background: color, border: `6px solid ${C.ink}`, borderRadius: 18, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', position: 'relative', fontFamily: 'Inter'}}>
    <div style={{fontWeight: 800, fontSize: 120, color: C.ink, lineHeight: 1}}>{sym}</div>
    <div style={{fontWeight: 700, fontSize: 30, color: C.muted}}>{name}</div>
    {crossed > 0 && <div style={{position: 'absolute', left: -10, right: -10, top: '50%', height: 14, background: C.cost, transform: `rotate(-30deg) scaleX(${crossed})`, borderRadius: 7}} />}
  </div>
);

/** Sharpener and eraser icons. */
export const Sharpener: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <rect x={-40} y={-30} width={80} height={60} rx={10} fill={C.ticket} stroke={C.ink} strokeWidth={5} />
    <circle cx={-10} cy={0} r={14} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <rect x={10} y={-20} width={22} height={40} fill="#c9ced8" stroke={C.ink} strokeWidth={3} />
  </svg>
);
export const Eraser: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <rect x={-42} y={-24} width={84} height={48} rx={10} fill="#ef8fa1" stroke={C.ink} strokeWidth={5} />
    <rect x={-42} y={-24} width={40} height={48} rx={10} fill="#fff" stroke={C.ink} strokeWidth={5} />
  </svg>
);

/** Bag of slats with a count. */
export const Bag: React.FC<{size: number; label?: string}> = ({size, label}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120">
    <path d="M-40 -30 Q-46 50 -30 54 L30 54 Q46 50 40 -30 Z" fill="#e9d5b0" stroke={C.ink} strokeWidth={5} />
    <path d="M-40 -30 Q0 -50 40 -30" stroke={C.ink} strokeWidth={5} fill="none" />
    {[-24, -10, 4, 18].map((x) => <rect key={x} x={x} y={-52} width={8} height={30} fill={WOOD} stroke={C.ink} strokeWidth={2} />)}
    {label && <text y={26} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>{label}</text>}
  </svg>
);

/** Ceiling fan for the teaser. */
export const Fan: React.FC<{size: number; spin: number}> = ({size, spin}) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240">
    <rect x={-4} y={-120} width={8} height={70} fill={C.ink} />
    <g transform={`rotate(${spin})`}>
      {[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-55} rx={14} ry={52} fill="#fff" stroke={C.ink} strokeWidth={5} transform={`rotate(${a})`} />)}
    </g>
    <circle r={20} fill={C.ticket} stroke={C.ink} strokeWidth={5} />
  </svg>
);
