// Simple original icons for the scenes (flat shapes, no logos).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './kit';

type P = {size?: number};

export const Coin: React.FC<P> = ({size = 80}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <circle r={48} fill="#d98a00" /><circle r={40} fill={C.snack} />
    <text y={17} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={48} fill={C.ink}>₹</text>
  </svg>
);

export const Building: React.FC<P> = ({size = 200}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <rect x={20} y={40} width={160} height={150} rx={10} fill={C.ticket} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={38 + (i % 4) * 36} y={58 + Math.floor(i / 4) * 36} width={24} height={24} rx={4} fill={i % 3 ? C.paper : C.snack} />
    ))}
    <rect x={80} y={150} width={40} height={40} rx={4} fill={C.ink} />
    <rect x={10} y={30} width={180} height={16} rx={8} fill={C.ink} />
  </svg>
);

export const Bulb: React.FC<P> = ({size = 200}) => {
  const frame = useCurrentFrame();
  const g = 0.85 + 0.15 * Math.sin(frame / 4);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx={100} cy={80} r={70 * g} fill={C.snack} opacity={0.25} />
      <circle cx={100} cy={80} r={52} fill={C.snack} />
      <rect x={74} y={124} width={52} height={40} rx={8} fill={C.muted} />
      <rect x={82} y={166} width={36} height={14} rx={7} fill={C.ink} />
    </svg>
  );
};

export const Person: React.FC<P & {color?: string}> = ({size = 200, color = C.ink}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx={100} cy={62} r={34} fill={color} />
    <path d="M40 190 Q40 110 100 110 Q160 110 160 190 Z" fill={color} />
  </svg>
);

export const Seat: React.FC<P & {color?: string}> = ({size = 120, color = C.cost}) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <rect x={22} y={10} width={76} height={72} rx={18} fill={color} />
    <rect x={10} y={56} width={20} height={50} rx={9} fill={color} opacity={0.8} />
    <rect x={90} y={56} width={20} height={50} rx={9} fill={color} opacity={0.8} />
    <rect x={22} y={72} width={76} height={30} rx={10} fill={color} opacity={0.9} />
  </svg>
);

export const Reel: React.FC<P> = ({size = 200}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200">
      <g transform={`rotate(${frame * 3})`}>
        <circle r={92} fill={C.ink} />
        <circle r={14} fill={C.paper} />
        {Array.from({length: 5}).map((_, i) => {
          const a = (i * 2 * Math.PI) / 5;
          return <circle key={i} cx={Math.cos(a) * 54} cy={Math.sin(a) * 54} r={22} fill={C.paper} />;
        })}
      </g>
    </svg>
  );
};

export const Clapper: React.FC<P> = ({size = 200}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <rect x={20} y={80} width={160} height={100} rx={10} fill={C.ink} />
    <g transform="rotate(-12 20 80)">
      <rect x={20} y={48} width={160} height={32} rx={6} fill={C.paper} />
      {[0, 1, 2, 3].map((i) => <polygon key={i} points={`${36 + i * 40},48 ${56 + i * 40},48 ${44 + i * 40},80 ${24 + i * 40},80`} fill={C.ink} />)}
    </g>
    <rect x={40} y={110} width={90} height={12} rx={6} fill={C.paper} opacity={0.6} />
    <rect x={40} y={136} width={60} height={12} rx={6} fill={C.paper} opacity={0.4} />
  </svg>
);

export const Projector: React.FC<P> = ({size = 200}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx={62} cy={58} r={36} fill={C.ink} /><circle cx={62} cy={58} r={10} fill={C.paper} />
    <circle cx={128} cy={52} r={30} fill={C.ink} /><circle cx={128} cy={52} r={8} fill={C.paper} />
    <rect x={30} y={92} width={130} height={70} rx={12} fill={C.ticket} />
    <rect x={160} y={110} width={28} height={34} rx={6} fill={C.ink} />
    <rect x={50} y={162} width={14} height={30} rx={6} fill={C.ink} /><rect x={126} y={162} width={14} height={30} rx={6} fill={C.ink} />
  </svg>
);

export const Phone: React.FC<P & {children?: React.ReactNode}> = ({size = 300, children}) => (
  <div style={{width: size, height: size * 1.9, borderRadius: size * 0.16, background: C.ink, padding: size * 0.06, boxShadow: '0 30px 60px rgba(0,0,0,.2)'}}>
    <div style={{width: '100%', height: '100%', borderRadius: size * 0.1, background: C.paper, overflow: 'hidden', position: 'relative'}}>{children}</div>
  </div>
);

export const Court: React.FC<P> = ({size = 360}) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 400 320">
    <polygon points="20,110 200,20 380,110" fill={C.ink} />
    <rect x={30} y={110} width={340} height={24} rx={4} fill={C.ink} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={52 + i * 66} y={140} width={34} height={130} rx={6} fill={C.ticket} />)}
    <rect x={20} y={272} width={360} height={30} rx={6} fill={C.ink} />
  </svg>
);

export const Bottle: React.FC<P> = ({size = 200}) => (
  <svg width={size * 0.6} height={size} viewBox="0 0 120 200">
    <rect x={44} y={4} width={32} height={22} rx={6} fill={C.ticket} />
    <rect x={20} y={26} width={80} height={170} rx={26} fill="#bfe3ff" stroke={C.ink} strokeWidth={5} />
    <rect x={20} y={90} width={80} height={44} fill={C.ticket} />
  </svg>
);

export const BabyBottle: React.FC<P> = ({size = 200}) => (
  <svg width={size * 0.6} height={size} viewBox="0 0 120 200">
    <ellipse cx={60} cy={20} rx={16} ry={20} fill={C.cost} />
    <rect x={30} y={36} width={60} height={24} rx={8} fill={C.snack} />
    <rect x={26} y={60} width={68} height={136} rx={24} fill={C.paper} stroke={C.ink} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={36} y={84 + i * 26} width={22} height={6} rx={3} fill={C.muted} />)}
  </svg>
);

export const Cooker: React.FC<P> = ({size = 300}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible'}}>
      {Array.from({length: 6}).map((_, i) => {
        const v = ((frame / 30) * 0.8 + i / 6) % 1;
        return <circle key={i} cx={150 + Math.sin(i * 2 + frame / 20) * 20 * v} cy={70 - 160 * v} r={12 + 30 * v} fill={C.paper} opacity={0.8 * (1 - v)} />;
      })}
      <rect x={130} y={58} width={40} height={36} rx={8} fill={C.cost} transform={`translate(0 ${Math.sin(frame) * 2})`} />
      <rect x={40} y={96} width={220} height={36} rx={16} fill={C.ink} />
      <rect x={256} y={104} width={80} height={20} rx={10} fill={C.ink} />
      <rect x={50} y={128} width={200} height={150} rx={30} fill="#c9ced8" />
    </svg>
  );
};
