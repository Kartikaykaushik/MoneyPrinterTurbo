// Original drawings for T004 (Indian mango to America): mango cut-away, pests, map, plane, ship, conveyor,
// the PPQ 203 form, stamps, a dose dial, the Radura-style symbol, bars. All hand-built shapes, no traced maps.
import React from 'react';
import {C} from '../kit';

export {At, Big, Chip, Clock, Figure} from '../T003/art';

export const MANGO = '#ffb703';
export const MANGO_D = '#f4a261';
export const LEAF = '#2a9d8f';
export const SCAN = '#7bd389';

/** Leaf, used for the background drift. */
export const Leaf: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    <path d="M-40 30 Q-30 -40 40 -36 Q34 34 -40 30 Z" fill="#bfe8c6" stroke={C.edge} strokeWidth={3} />
    <path d="M-36 26 Q0 0 34 -30" stroke={C.edge} strokeWidth={3} fill="none" />
  </svg>
);

/** Whole mango (size = width). `ripe` 0 → 1 → 2 goes green → yellow → over-ripe brown. */
export const Mango: React.FC<{size: number; ripe?: number; sticker?: boolean}> = ({size, ripe = 1, sticker}) => {
  const fill = ripe < 1 ? mix('#9ccc65', MANGO, ripe) : mix(MANGO, '#8d5524', Math.min(1, ripe - 1));
  return (
    <svg width={size} height={size} viewBox="-60 -66 120 124" style={{overflow: 'visible'}}>
      <path d="M-10 -44 Q40 -50 46 6 Q48 50 0 50 Q-46 48 -40 4 Q-36 -38 -10 -44 Z" fill={fill} stroke={C.ink} strokeWidth={5} />
      <path d="M-6 -44 Q12 -66 34 -58 Q18 -42 -6 -44 Z" fill={LEAF} stroke={C.ink} strokeWidth={4} />
      <ellipse cx={14} cy={-14} rx={14} ry={8} fill="#fff" opacity={0.45} />
      {sticker && <g transform="translate(-14 18) scale(0.26)"><Radura size={100} bare /></g>}
    </svg>
  );
};

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};

/** Mango cut in half: flesh, seed, and a grub's tunnel. `path` 0→1 draws the tunnel, `heal` 0→1 closes it,
 *  `scan` 0→1 sweeps a soft green band across the fruit. */
export const MangoCut: React.FC<{w: number; path?: number; heal?: number; scan?: number; gas?: number}> = ({w, path = 0, heal = 0, scan = -1, gas = 0}) => {
  const L = 260;
  const grub = path > 0 ? pointOn(path) : null;
  return (
    <svg width={w} height={w * 0.8} viewBox="-160 -130 320 256" style={{overflow: 'visible'}}>
      <path d="M-30 -110 Q110 -120 130 10 Q136 116 0 118 Q-130 114 -120 8 Q-110 -96 -30 -110 Z" fill={MANGO} stroke={C.ink} strokeWidth={7} />
      <path d="M-30 -110 Q110 -120 130 10 Q136 116 0 118 Q-130 114 -120 8 Q-110 -96 -30 -110 Z" fill="none" stroke="#e76f51" strokeWidth={14} opacity={0.35} transform="scale(0.97)" />
      <ellipse cx={4} cy={6} rx={58} ry={84} fill="#f6e7c1" stroke={C.ink} strokeWidth={6} />
      <path d="M4 -70 Q10 6 4 82" stroke={C.edge} strokeWidth={4} fill="none" />
      {path > 0 && (
        <path d="M118 -40 Q80 -30 60 -10 Q40 6 20 4" stroke="#8d5524" strokeWidth={10} strokeLinecap="round" fill="none"
          strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, path))} opacity={1 - heal} />
      )}
      {grub && <ellipse cx={grub[0]} cy={grub[1]} rx={13} ry={8} fill="#fff6e0" stroke={C.ink} strokeWidth={3} />}
      <clipPath id="mango-body"><path d="M-30 -110 Q110 -120 130 10 Q136 116 0 118 Q-130 114 -120 8 Q-110 -96 -30 -110 Z" /></clipPath>
      {scan >= 0 && scan <= 1 && <rect x={-160 + 320 * scan - 18} y={-130} width={36} height={256} fill={SCAN} opacity={0.55} clipPath="url(#mango-body)" />}
      {gas > 0 && [0, 1, 2, 3].map((i) => {
        const a = (-130 + i * 30) * (Math.PI / 180);
        const r = 150 + 30 * Math.sin(gas * Math.PI);
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={22} fill="#cfd8dc" stroke={C.ink} strokeWidth={3} opacity={gas} />;
      })}
    </svg>
  );
};
const pointOn = (p: number): [number, number] => {
  const t = Math.min(1, p);
  // two quadratic segments of the tunnel, approximated
  if (t < 0.5) {
    const u = t * 2;
    return [lerp3(118, 80, 60, u), lerp3(-40, -30, -10, u)];
  }
  const u = (t - 0.5) * 2;
  return [lerp3(60, 40, 20, u), lerp3(-10, 6, 4, u)];
};
const lerp3 = (a: number, b: number, c: number, u: number) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;

/** Simple insect icons: fly, scale, weevil. `sterile` adds a tiny tag. */
export const Bug: React.FC<{kind: 'fly' | 'scale' | 'weevil'; size: number; color?: string; tag?: string}> = ({kind, size, color = C.ink, tag}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
    {kind === 'fly' && (
      <>
        <ellipse cx={-14} cy={-18} rx={22} ry={12} fill="#d8ecff" stroke={color} strokeWidth={3} transform="rotate(-25 -14 -18)" />
        <ellipse cx={14} cy={-18} rx={22} ry={12} fill="#d8ecff" stroke={color} strokeWidth={3} transform="rotate(25 14 -18)" />
        <ellipse cx={0} cy={8} rx={12} ry={24} fill="#f4a261" stroke={color} strokeWidth={4} />
        <circle cx={0} cy={-20} r={9} fill="#e63946" stroke={color} strokeWidth={3} />
      </>
    )}
    {kind === 'scale' && (
      <>
        <ellipse rx={30} ry={22} fill="#e9c46a" stroke={color} strokeWidth={4} />
        <path d="M-20 0 Q0 -14 20 0 M-14 10 Q0 2 14 10" stroke={color} strokeWidth={3} fill="none" />
      </>
    )}
    {kind === 'weevil' && (
      <>
        <ellipse cx={6} cy={4} rx={26} ry={18} fill="#8d6e63" stroke={color} strokeWidth={4} />
        <circle cx={-24} cy={-4} r={10} fill="#8d6e63" stroke={color} strokeWidth={4} />
        <path d="M-32 -4 L-46 6" stroke={color} strokeWidth={5} strokeLinecap="round" />
        {[-6, 8, 22].map((x) => <path key={x} d={`M${x} 18 L${x - 6} 30`} stroke={color} strokeWidth={4} strokeLinecap="round" />)}
      </>
    )}
    {tag && (
      <g transform="translate(24 -34)">
        <rect x={-6} y={-14} width={tag.length * 11 + 14} height={26} rx={8} fill={C.green} stroke={color} strokeWidth={2.5} />
        <text x={2} y={5} fontFamily="Inter" fontWeight={800} fontSize={17} fill="#fff">{tag}</text>
      </g>
    )}
  </svg>
);

/** Mango tree with fruit. */
export const Tree: React.FC<{w: number; fruit?: number}> = ({w, fruit = 1}) => (
  <svg width={w} height={w} viewBox="-150 -160 300 300">
    <rect x={-16} y={20} width={32} height={120} rx={10} fill="#8d6e63" stroke={C.ink} strokeWidth={6} />
    {[[-70, -40, 80], [60, -40, 84], [0, -90, 90], [-10, -10, 90]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={LEAF} stroke={C.ink} strokeWidth={6} />
    ))}
    {[[-80, 10], [40, 20], [-20, -60], [80, -60], [10, 30]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={14} ry={20} fill={MANGO} stroke={C.ink} strokeWidth={4} opacity={Math.min(1, Math.max(0, fruit * 5 - i))} />
    ))}
  </svg>
);

/** Mango box (open lid optional) with a label. */
export const Box: React.FC<{w: number; open?: number; label?: string; color?: string}> = ({w, open = 0, label, color = '#f2c48d'}) => (
  <svg width={w} height={w * 0.8} viewBox="-100 -90 200 160" style={{overflow: 'visible'}}>
    {open > 0 && [-40, 0, 40].map((x) => <ellipse key={x} cx={x} cy={-30 - 10 * open} rx={22} ry={16} fill={MANGO} stroke={C.ink} strokeWidth={4} opacity={open} />)}
    <rect x={-90} y={-36} width={180} height={100} rx={10} fill={color} stroke={C.ink} strokeWidth={6} />
    <g transform={`rotate(${-70 * open} -90 -36)`}><rect x={-94} y={-50} width={188} height={20} rx={6} fill="#e0a96d" stroke={C.ink} strokeWidth={6} /></g>
    {label && <text x={0} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={C.ink}>{label}</text>}
  </svg>
);

/** Plane, nose pointing right. */
export const Plane: React.FC<{w: number; color?: string}> = ({w, color = C.ticket}) => (
  <svg width={w} height={w * 0.5} viewBox="-100 -50 200 100" style={{overflow: 'visible'}}>
    <path d="M-90 -6 Q-90 -16 -70 -16 L70 -14 Q96 -10 96 0 Q96 10 70 14 L-70 16 Q-90 16 -90 6 Z" fill="#fff" stroke={C.ink} strokeWidth={6} />
    <path d="M-10 -14 L-40 -48 L-20 -48 L30 -14 Z M-10 14 L-40 48 L-20 48 L30 14 Z" fill={color} stroke={C.ink} strokeWidth={5} />
    <path d="M-82 -14 L-94 -40 L-78 -40 L-62 -14 Z" fill={color} stroke={C.ink} strokeWidth={5} />
    {[-40, -20, 0, 20, 40].map((x) => <circle key={x} cx={x} cy={-2} r={4} fill={C.ink} />)}
  </svg>
);

/** Cargo ship, bow to the right. */
export const Ship: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.55} viewBox="-100 -60 200 110" style={{overflow: 'visible'}}>
    {[-60, -30, 0, 30].map((x, i) => <rect key={x} x={x} y={-30} width={28} height={26} fill={[C.cost, C.ticket, C.snack, C.green][i]} stroke={C.ink} strokeWidth={4} />)}
    <rect x={48} y={-50} width={26} height={46} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <path d="M-92 -4 L96 -4 L76 36 L-80 36 Z" fill={C.ink} />
    <path d="M-100 44 Q-75 34 -50 44 Q-25 54 0 44 Q25 34 50 44 Q75 54 100 44" stroke={C.ticket} strokeWidth={5} fill="none" />
  </svg>
);

/** Two simplified land shapes (not a real map) with a dotted great-circle-style arc from India to the US.
 *  `p` 0→1 draws the arc; `plane` puts a plane on it; `dest` picks the end point. */
export const RouteMap: React.FC<{w: number; p: number; plane?: boolean; dest?: 'sfo' | 'jfk' | 'both'}> = ({w, p, plane, dest = 'sfo'}) => {
  const from = [560, 250];
  const ends = {sfo: [120, 210], jfk: [250, 180]};
  const arcs = (dest === 'both' ? ['sfo', 'jfk'] : [dest]) as ('sfo' | 'jfk')[];
  return (
    <svg width={w} height={w * 0.5} viewBox="0 0 700 350" style={{overflow: 'visible'}}>
      <rect x={0} y={0} width={700} height={350} rx={30} fill="#cfe9f7" stroke={C.ink} strokeWidth={5} />
      <path d="M60 130 Q120 90 230 110 Q290 140 270 200 Q220 260 150 250 Q80 230 60 180 Z" fill="#c7e59b" stroke={C.ink} strokeWidth={4} />
      <path d="M520 180 Q560 160 600 190 Q610 230 570 300 Q540 260 520 220 Z" fill="#c7e59b" stroke={C.ink} strokeWidth={4} />
      <text x={150} y={290} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>USA</text>
      <text x={590} y={330} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={C.ink}>INDIA</text>
      <circle cx={from[0]} cy={from[1]} r={10} fill={C.cost} stroke={C.ink} strokeWidth={3} />
      {arcs.map((d) => {
        const [x, y] = ends[d];
        const cx = (from[0] + x) / 2, cy = Math.min(from[1], y) - 170;
        const u = Math.min(1, p);
        const px = (1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * cx + u * u * x;
        const py = (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * cy + u * u * y;
        const dx = 2 * (1 - u) * (cx - from[0]) + 2 * u * (x - cx), dy = 2 * (1 - u) * (cy - from[1]) + 2 * u * (y - cy);
        const q = (v: number) => [(1 - v) * (1 - v) * from[0] + 2 * (1 - v) * v * cx + v * v * x, (1 - v) * (1 - v) * from[1] + 2 * (1 - v) * v * cy + v * v * y];
        const dots = Array.from({length: 36}, (_, i) => (i + 1) / 36).filter((v) => v <= u + 1e-6);
        return (
          <g key={d}>
            {dots.map((v) => { const [qx, qy] = q(v); return <circle key={v} cx={qx} cy={qy} r={4} fill={C.cost} />; })}
            {u >= 1 && <circle cx={x} cy={y} r={10} fill={C.ticket} stroke={C.ink} strokeWidth={3} />}
            {plane && u > 0 && u < 1 && <g transform={`translate(${px} ${py}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}><g transform="translate(-30 -15) scale(0.3)"><Plane w={200} /></g></g>}
          </g>
        );
      })}
    </svg>
  );
};

/** The form: "PPQ 203", lines, a signature that draws with `sign`, a blank dose line, and an optional stamp. */
export const Form: React.FC<{w: number; sign?: number; blank?: number; stamp?: 'ok' | 'rejected' | null; stampK?: number}> = ({
  w, sign = 0, blank = 0, stamp = null, stampK = 1,
}) => (
  <svg width={w} height={w * 1.3} viewBox="-100 -130 200 260" style={{overflow: 'visible'}}>
    <rect x={-90} y={-120} width={180} height={240} rx={10} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <text x={0} y={-82} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill={C.ink}>PPQ 203</text>
    {[-50, -26, -2].map((y) => <rect key={y} x={-66} y={y} width={132} height={8} rx={4} fill="#d6dbe4" />)}
    <text x={-66} y={34} fontFamily="Inter" fontWeight={700} fontSize={15} fill={C.muted}>dose record</text>
    <rect x={-66} y={42} width={132} height={10} rx={4} fill={blank > 0 ? C.cost : '#d6dbe4'} opacity={blank > 0 ? 0.25 + 0.5 * blank : 1} />
    {blank > 0 && <text x={0} y={52} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={18} fill={C.cost} opacity={blank}>?</text>}
    <path d="M-60 92 Q-40 64 -24 92 Q-8 116 8 84 Q20 64 40 92" stroke={C.ticket} strokeWidth={5} fill="none" strokeLinecap="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, sign)} />
    {stamp && (
      <g transform={`rotate(-14) scale(${1.6 - 0.6 * stampK})`} opacity={stampK}>
        <rect x={-84} y={-24} width={168} height={48} rx={8} fill="none" stroke={stamp === 'ok' ? C.green : C.cost} strokeWidth={6} />
        <text x={0} y={12} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={32} fill={stamp === 'ok' ? C.green : C.cost}>
          {stamp === 'ok' ? 'CLEARED' : 'REJECTED'}
        </text>
      </g>
    )}
  </svg>
);

/** Dose dial in gray, needle at `v`, floor mark at 400. */
export const Dial: React.FC<{v: number; size: number}> = ({v, size}) => {
  const max = 1000;
  const ang = (x: number) => Math.PI + (Math.min(max, x) / max) * Math.PI;
  const pt = (x: number, r: number) => [Math.cos(ang(x)) * r, Math.sin(ang(x)) * r];
  const [nx, ny] = pt(v, 70);
  const [mx, my] = pt(400, 92);
  const [mx2, my2] = pt(400, 70);
  return (
    <svg width={size} height={size * 0.62} viewBox="-110 -105 220 136">
      <path d="M-90 0 A90 90 0 0 1 90 0" fill="none" stroke="#e6e9ef" strokeWidth={22} />
      <path d={`M-90 0 A90 90 0 0 1 ${pt(Math.min(v, max), 90)[0]} ${pt(Math.min(v, max), 90)[1]}`} fill="none" stroke={v >= 400 ? C.green : C.snack} strokeWidth={22} />
      <line x1={mx2} y1={my2} x2={mx} y2={my} stroke={C.cost} strokeWidth={6} />
      <line x1={0} y1={0} x2={nx} y2={ny} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <circle r={9} fill={C.ink} />
      <text y={26} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={C.ink}>{Math.round(v)} Gy</text>
    </svg>
  );
};

/** A generic irradiation symbol in the style of the international one: a circle open at the top, a dot and two
 *  leaf shapes. Drawn by us. `bare` drops the label. */
export const Radura: React.FC<{size: number; bare?: boolean}> = ({size, bare}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{overflow: 'visible'}}>
    <path d="M-30 -42 A50 50 0 1 0 30 -42" fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" />
    <circle cx={0} cy={-6} r={10} fill={C.green} />
    <path d="M0 26 Q-36 22 -30 -4 Q-6 0 0 26 Z M0 26 Q36 22 30 -4 Q6 0 0 26 Z" fill={C.green} />
    <rect x={-46} y={30} width={92} height={10} fill={C.green} />
    {!bare && <text y={84} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={16} fill={C.ink}>treated with radiation</text>}
  </svg>
);

/** Building facade with a sign. */
export const Building: React.FC<{w: number; sign: string}> = ({w, sign}) => (
  <svg width={w} height={w * 0.6} viewBox="-150 -100 300 180" style={{overflow: 'visible'}}>
    <rect x={-140} y={-60} width={280} height={140} fill="#f1e3c8" stroke={C.ink} strokeWidth={6} />
    <rect x={-150} y={-84} width={300} height={30} rx={6} fill={C.green} stroke={C.ink} strokeWidth={6} />
    <text x={0} y={-62} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={18} fill="#fff">{sign}</text>
    {[-100, -50, 50, 100].map((x) => <rect key={x} x={x - 18} y={-36} width={36} height={30} fill="#cfe9f7" stroke={C.ink} strokeWidth={4} />)}
    <rect x={-30} y={10} width={60} height={70} fill={C.snack} stroke={C.ink} strokeWidth={5} />
  </svg>
);

/** Conveyor through a shielded chamber; boxes move by `t` (seconds), the chamber glows softly. */
export const Conveyor: React.FC<{w: number; t: number; glow?: number}> = ({w, t, glow = 1}) => (
  <svg width={w} height={w * 0.42} viewBox="-300 -110 600 250" style={{overflow: 'visible'}}>
    <rect x={-290} y={60} width={580} height={22} rx={11} fill="#9aa3b5" stroke={C.ink} strokeWidth={5} />
    {[-260, -180, -100, -20, 60, 140, 220].map((x) => <circle key={x} cx={x} cy={71} r={7} fill={C.ink} />)}
    {[0, 1, 2, 3].map((i) => {
      const x = (((t * 60 + i * 150) % 600) + 600) % 600 - 300;
      return <g key={i} transform={`translate(${x} 22) scale(0.4)`}><Box w={200} label="" /></g>;
    })}
    <rect x={-80} y={-100} width={160} height={164} rx={12} fill="#cfd6e2" stroke={C.ink} strokeWidth={6} opacity={0.96} />
    <rect x={-60} y={-80} width={120} height={124} rx={8} fill={SCAN} opacity={0.25 + 0.25 * glow * (0.5 + 0.5 * Math.sin(t * 4))} />
    <text x={0} y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill={C.ink}>≥ 400 Gy</text>
  </svg>
);

/** Earth with its diameter bar. */
export const Earth: React.FC<{size: number; k?: number}> = ({size, k = 1}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{overflow: 'visible'}}>
    <circle r={50} fill="#8ecae6" stroke={C.ink} strokeWidth={4} />
    <path d="M-30 -20 Q-10 -36 10 -24 Q20 -6 0 4 Q-24 6 -30 -20 Z M10 20 Q30 10 40 24 Q30 40 14 36 Z" fill="#c7e59b" stroke={C.ink} strokeWidth={3} />
    <line x1={-50} y1={0} x2={-50 + 100 * k} y2={0} stroke={C.cost} strokeWidth={5} strokeDasharray="6 5" />
  </svg>
);

/** Crate for the stacks of rejected shipments. */
export const Crate: React.FC<{size: number; color?: string}> = ({size, color = '#d9a066'}) => (
  <svg width={size} height={size} viewBox="-30 -30 60 60">
    <rect x={-26} y={-26} width={52} height={52} rx={5} fill={color} stroke={C.ink} strokeWidth={4} />
    <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={C.ink} strokeWidth={3} opacity={0.5} />
  </svg>
);

/** Airport pin with a code. */
export const Pin: React.FC<{code: string; k?: number; color?: string}> = ({code, k = 1, color = C.cost}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * -30}px)`}}>
    <svg width={60} height={80} viewBox="-30 -40 60 80"><path d="M0 38 Q-28 4 -28 -10 A28 28 0 1 1 28 -10 Q28 4 0 38 Z" fill={color} stroke={C.ink} strokeWidth={4} /><circle cy={-10} r={10} fill="#fff" /></svg>
    <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 34, color: C.ink}}>{code}</div>
  </div>
);

/** Pencil for the next-video teaser. */
export const Pencil: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.2} viewBox="-150 -30 300 60">
    <rect x={-120} y={-20} width={210} height={40} fill="#ffd166" stroke={C.ink} strokeWidth={5} />
    <rect x={-146} y={-20} width={30} height={40} rx={6} fill="#ef8fa1" stroke={C.ink} strokeWidth={5} />
    <path d="M90 -20 L140 0 L90 20 Z" fill="#f1d3a7" stroke={C.ink} strokeWidth={5} />
    <path d="M124 -6 L140 0 L124 6 Z" fill={C.ink} />
  </svg>
);
