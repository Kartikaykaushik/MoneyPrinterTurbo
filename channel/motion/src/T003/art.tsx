// Original drawings for T003 (pressure cooker): pot, flame, thermometer, cut-away cooker, gauge, figures.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from '../kit';

export const STEEL = '#c9ced8';
export const STEEL_D = '#8c94a6';
export const WATER = '#8ecae6';
export const RUBBER = '#3b3f4a';

export const Big: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({
  children, color = C.fg, size = 110, style,
}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -2, lineHeight: 1.05, ...style}}>{children}</div>
);

export const At: React.FC<{x: number; y: number; children: React.ReactNode; k?: number; rot?: number; style?: React.CSSProperties}> = ({
  x, y, children, k = 1, rot = 0, style,
}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * k}) rotate(${rot}deg)`,
    opacity: Math.min(1, k * 1.4), ...style}}>{children}</div>
);

/** Rounded label chip. */
export const Chip: React.FC<{children: React.ReactNode; bg?: string; fg?: string; size?: number}> = ({children, bg = C.panel, fg = C.ink, size = 40}) => (
  <div style={{background: bg, color: fg, borderRadius: 18, padding: '10px 24px', fontFamily: 'Inter', fontWeight: 800, fontSize: size,
    whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(29,43,83,.14)', border: `4px solid ${C.ink}`}}>{children}</div>
);

/** Steam puff, used for the background drift. */
export const Puff: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    {[[-18, 6, 22], [14, 8, 24], [0, -12, 26], [26, -6, 16], [-30, -6, 14]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" stroke={C.edge} strokeWidth={3} />
    ))}
  </svg>
);

/** Gas flame; `k` scales it (0 = off). */
export const Flame: React.FC<{w: number; k: number}> = ({w, k}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={w} height={w * 0.5} viewBox="-100 -100 200 100" style={{overflow: 'visible'}}>
      {Array.from({length: 7}).map((_, i) => {
        const x = -78 + i * 26;
        const h = (30 + 26 * k + Math.sin(frame / 3 + i * 1.7) * 8 * k) * Math.min(1, k * 3);
        return (
          <g key={i}>
            <path d={`M${x - 11} 0 Q${x} ${-h * 1.4} ${x + 11} 0 Z`} fill="#3a86ff" opacity={0.85} />
            <path d={`M${x - 6} 0 Q${x} ${-h * 0.8} ${x + 6} 0 Z`} fill="#bde0fe" />
          </g>
        );
      })}
      <rect x={-96} y={0} width={192} height={14} rx={7} fill={C.ink} />
    </svg>
  );
};

/** Vertical thermometer reading `value` °C (scale 80–130). */
export const Thermo: React.FC<{value: number; h?: number; marks?: number[]; ceiling?: number}> = ({value, h = 600, marks = [100, 120], ceiling}) => {
  const lo = 80, hi = 130;
  const y = (v: number) => h - 60 - ((v - lo) / (hi - lo)) * (h - 140);
  const col = value > 101 ? C.cost : C.snack;
  return (
    <svg width={260} height={h} viewBox={`-130 0 260 ${h}`} style={{overflow: 'visible'}}>
      <rect x={-34} y={20} width={68} height={h - 70} rx={34} fill={C.panel} stroke={C.ink} strokeWidth={6} />
      <rect x={-16} y={y(value)} width={32} height={h - 60 - y(value)} fill={col} />
      <circle cx={0} cy={h - 50} r={52} fill={col} stroke={C.ink} strokeWidth={6} />
      {marks.map((m) => (
        <g key={m}>
          <line x1={34} x2={64} y1={y(m)} y2={y(m)} stroke={C.ink} strokeWidth={5} />
          <text x={74} y={y(m) + 14} fontFamily="Inter" fontWeight={800} fontSize={40} fill={C.ink}>{m}°</text>
        </g>
      ))}
      {ceiling !== undefined && (
        <line x1={-110} x2={40} y1={y(ceiling)} y2={y(ceiling)} stroke={C.cost} strokeWidth={8} strokeDasharray="18 12" />
      )}
    </svg>
  );
};

/** Open pot with water; `boil` 0–1 adds bubbles. */
export const Pot: React.FC<{w: number; boil: number; lid?: number}> = ({w, boil, lid = 0}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={w} height={w * 0.75} viewBox="-200 -170 400 300" style={{overflow: 'visible'}}>
      <rect x={-170} y={-60} width={340} height={180} rx={34} fill={STEEL} stroke={C.ink} strokeWidth={7} />
      <rect x={-156} y={-30} width={312} height={136} rx={24} fill={WATER} />
      {Array.from({length: 9}).map((_, i) => {
        const u = ((frame / 30) * (0.6 + (i % 3) * 0.3) + i / 9) % 1;
        return <circle key={i} cx={-130 + i * 32} cy={96 - u * 120} r={5 + (i % 3) * 3} fill="#ffffff" opacity={boil * (1 - u)} />;
      })}
      <rect x={-210} y={-62} width={420} height={20} rx={10} fill={STEEL_D} stroke={C.ink} strokeWidth={6} />
      <rect x={-250} y={-40} width={60} height={22} rx={11} fill={C.ink} />
      <rect x={190} y={-40} width={60} height={22} rx={11} fill={C.ink} />
      {lid > 0 && (
        <g transform={`translate(0 ${-140 * (1 - lid)})`} opacity={Math.min(1, lid * 2)}>
          <path d="M-190 -64 Q0 -150 190 -64 Z" fill={STEEL_D} stroke={C.ink} strokeWidth={7} />
          <rect x={-26} y={-142} width={52} height={30} rx={10} fill={C.ink} />
        </g>
      )}
    </svg>
  );
};

/** Cut-away pressure cooker. `lift` raises the weight (px), `jet` 0–1 shows escaping steam,
 * `gap` shows a leak at the gasket, `hi` highlights a part. */
export const Cutaway: React.FC<{w: number; lift?: number; jet?: number; gap?: number; hi?: 'gasket' | 'weight' | 'vent' | 'plug' | null; fill?: number; blocked?: number; plugGone?: number; gasketOut?: number}> = ({
  w, lift = 0, jet = 0, gap = 0, hi = null, fill = 0.55, blocked = 0, plugGone = 0, gasketOut = 0,
}) => {
  const frame = useCurrentFrame();
  const glow = (p: string) => (hi === p ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 8)) : 0);
  return (
    <svg width={w} height={w * 0.95} viewBox="-260 -330 520 495" style={{overflow: 'visible'}}>
      {/* body */}
      <path d="M-210 -120 L-210 110 Q-210 150 -170 150 L170 150 Q210 150 210 110 L210 -120 Z" fill={STEEL} stroke={C.ink} strokeWidth={8} />
      <rect x={-190} y={-120 + 250 * (1 - fill)} width={380} height={250 * fill + 10} rx={20} fill={WATER} />
      {/* steam dots trapped above the water */}
      {Array.from({length: 16}).map((_, i) => {
        const x = -170 + ((i * 53 + frame * (i % 2 ? 1.6 : -1.3)) % 340 + 340) % 340;
        const y = -110 + ((i * 37 + frame * (0.9 + (i % 3) * 0.4)) % 100);
        return <circle key={i} cx={x} cy={y} r={7} fill="#ffffff" opacity={0.85} />;
      })}
      {/* lid, sitting inside the rim */}
      <path d="M-200 -128 Q0 -200 200 -128 L200 -112 L-200 -112 Z" fill={STEEL_D} stroke={C.ink} strokeWidth={8} />
      {/* gasket ring at the lid edge */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s < 0 ? -214 - gasketOut * 40 : 196} y={-132} width={18} height={26} rx={6} fill={RUBBER}
            stroke={glow('gasket') ? C.snack : 'none'} strokeWidth={8 * glow('gasket')} />
        </g>
      ))}
      {gap > 0 && Array.from({length: 4}).map((_, i) => {
        const u = ((frame / 30) * 1.2 + i / 4) % 1;
        return <circle key={i} cx={214 + 60 * u} cy={-120 - 40 * u} r={10 + 16 * u} fill="#ffffff" opacity={gap * (1 - u)} />;
      })}
      {/* handle */}
      <rect x={200} y={-150} width={160} height={30} rx={15} fill={C.ink} />
      {/* safety plug */}
      <g opacity={1 - plugGone}>
        <rect x={-120} y={-196} width={34} height={28} rx={6} fill="#b8b8b8" stroke={glow('plug') ? C.snack : C.ink} strokeWidth={glow('plug') ? 10 : 5} />
      </g>
      {plugGone > 0 && Array.from({length: 5}).map((_, i) => {
        const u = ((frame / 30) * 1.4 + i / 5) % 1;
        return <circle key={i} cx={-103 + Math.sin(i * 3) * 20 * u} cy={-200 - 120 * u} r={10 + 20 * u} fill="#ffffff" opacity={plugGone * (1 - u)} />;
      })}
      {gasketOut > 0 && Array.from({length: 5}).map((_, i) => {
        const u = ((frame / 30) * 1.4 + i / 5) % 1;
        return <circle key={i} cx={-250 - 70 * u} cy={-120 - 30 * u} r={10 + 18 * u} fill="#ffffff" opacity={gasketOut * (1 - u)} />;
      })}
      {/* vent pipe */}
      <rect x={-14} y={-232} width={28} height={60} rx={6} fill={STEEL_D} stroke={glow('vent') ? C.snack : C.ink} strokeWidth={glow('vent') ? 10 : 6} />
      {blocked > 0 && <rect x={-9} y={-205} width={18} height={30} rx={4} fill={C.muted} opacity={blocked} />}
      {/* weight (regulator) */}
      <g transform={`translate(0 ${-lift})`}>
        <path d="M-38 -204 L38 -204 L28 -262 Q0 -280 -28 -262 Z" fill={C.cost} stroke={glow('weight') ? C.snack : C.ink} strokeWidth={glow('weight') ? 10 : 6} />
      </g>
      {jet > 0 && Array.from({length: 7}).map((_, i) => {
        const u = ((frame / 30) * 1.8 + i / 7) % 1;
        const side = i % 2 ? 1 : -1;
        return <circle key={i} cx={side * (30 + 120 * u)} cy={-210 - lift - 50 * u} r={9 + 18 * u} fill="#ffffff" opacity={jet * (1 - u)} />;
      })}
    </svg>
  );
};

/** Round pressure gauge; `v` from 0 to `max`, with labelled marks. */
export const Gauge: React.FC<{v: number; max: number; size?: number; marks?: {v: number; label: string; c?: string}[]; unit?: string}> = ({
  v, max, size = 420, marks = [], unit = '',
}) => {
  const ang = (x: number) => -220 + (Math.min(x, max) / max) * 260;
  const pt = (x: number, r: number) => {
    const a = (ang(x) * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const [nx, ny] = pt(v, 150);
  return (
    <svg width={size} height={size} viewBox="-210 -210 420 420" style={{overflow: 'visible'}}>
      <circle r={200} fill={C.panel} stroke={C.ink} strokeWidth={10} />
      {marks.map((m, i) => {
        const [x1, y1] = pt(m.v, 170), [x2, y2] = pt(m.v, 196), [tx, ty] = pt(m.v, 122);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={m.c ?? C.ink} strokeWidth={8} />
            <text x={tx} y={ty + 12} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={m.c ?? C.ink}>{m.label}</text>
          </g>
        );
      })}
      <line x1={0} y1={0} x2={nx} y2={ny} stroke={C.cost} strokeWidth={12} strokeLinecap="round" />
      <circle r={20} fill={C.ink} />
      {unit && <text y={165} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} fill={C.muted}>{unit}</text>}
    </svg>
  );
};

/** Plain figure outline (no face). */
export const Figure: React.FC<{h: number; color?: string}> = ({h, color = C.ticket}) => (
  <svg width={h * 0.45} height={h} viewBox="-45 -100 90 200">
    <circle cx={0} cy={-70} r={26} fill={color} />
    <rect x={-34} y={-38} width={68} height={92} rx={28} fill={color} />
    <rect x={-28} y={44} width={22} height={56} rx={11} fill={color} />
    <rect x={6} y={44} width={22} height={56} rx={11} fill={color} />
  </svg>
);

/** A lentil that softens (rounder, paler) as `k` goes 0 → 1. */
export const Lentil: React.FC<{size: number; k: number}> = ({size, k}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    <ellipse rx={44 + 4 * k} ry={30 - 10 * k} fill={k > 0.95 ? '#ffd166' : '#f4a261'} stroke={C.ink} strokeWidth={4}
      transform={`rotate(${-10 + 10 * k})`} />
    <ellipse cx={-12} cy={-8 + 3 * k} rx={12} ry={5} fill="#fff" opacity={0.5} />
  </svg>
);

/** Clock face with one hand sweeping by `p` (0–1 of a turn). */
export const Clock: React.FC<{size: number; p: number; color?: string}> = ({size, p, color = C.ink}) => {
  const a = p * 2 * Math.PI - Math.PI / 2;
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120">
      <circle r={54} fill={C.panel} stroke={color} strokeWidth={8} />
      <path d={`M0 0 L0 -50 A50 50 0 ${p > 0.5 ? 1 : 0} 1 ${Math.cos(a) * 50} ${Math.sin(a) * 50} Z`} fill={color} opacity={0.2} />
      <line x1={0} y1={0} x2={Math.cos(a) * 42} y2={Math.sin(a) * 42} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <circle r={6} fill={color} />
    </svg>
  );
};

/** Numbered shield for the safety layers. */
export const Shield: React.FC<{n: number; size: number; color: string; off?: boolean}> = ({n, size, color, off}) => (
  <svg width={size} height={size * 1.15} viewBox="-50 -55 100 115">
    <path d="M0 -50 L44 -34 Q44 26 0 56 Q-44 26 -44 -34 Z" fill={off ? C.muted : color} stroke={C.ink} strokeWidth={5} opacity={off ? 0.5 : 1} />
    <text y={16} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={46} fill="#fff">{n}</text>
  </svg>
);

/** Simple mango for the end screen. */
export const Mango: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120">
    <path d="M-10 -44 Q40 -50 46 6 Q48 50 0 50 Q-46 48 -40 4 Q-36 -38 -10 -44 Z" fill="#ffb703" stroke={C.ink} strokeWidth={5} />
    <path d="M-6 -44 Q12 -66 34 -58 Q18 -42 -6 -44 Z" fill={C.green} stroke={C.ink} strokeWidth={4} />
    <ellipse cx={14} cy={-14} rx={14} ry={8} fill="#fff" opacity={0.45} />
  </svg>
);

/** Papin-style digester: a line drawing of a closed vessel with a lever-and-weight valve (original). */
export const Digester: React.FC<{w: number; lever?: number}> = ({w, lever = 0}) => (
  <svg width={w} height={w} viewBox="-150 -170 300 300" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round">
    <rect x={-80} y={-60} width={160} height={170} rx={14} fill="#f3e6cf" />
    <rect x={-96} y={-84} width={192} height={26} rx={6} fill="#e2c9a0" />
    <path d="M-60 -84 L-60 -130 M60 -84 L60 -130 M-80 -130 L80 -130" />
    <path d="M-110 -40 L-80 -40 M80 -40 L110 -40" />
    <g transform={`rotate(${-6 * lever} -10 -100)`}>
      <line x1={-10} y1={-100} x2={130} y2={-100} />
      <circle cx={120} cy={-82} r={16} fill={C.cost} />
    </g>
    <circle cx={-10} cy={-100} r={8} fill={C.ink} />
  </svg>
);
