// Shared look and building blocks for the channel's motion graphics.
import React from 'react';
import {getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// bg/bg2: background gradient · fg: text · paper/ink: light surfaces and the text on them · limb: mascot limbs, outlines
export const THEMES = {
  sunny: {bg: '#ffe2b8', bg2: '#fff8ec', panel: '#ffffff', fg: '#1d2b53', muted: '#6b7280', ticket: '#2f80ed', snack: '#ff9f1c',
    cost: '#e63946', cream: '#fffdf6', edge: '#e2b06a', green: '#2a9d8f', paper: '#ffffff', ink: '#1d2b53', limb: '#1d2b53',
    capBg: 'rgba(29,43,83,.9)', capFg: '#ffffff', drift: 0.35},
  ocean: {bg: '#0f4c5c', bg2: '#2a8c9e', panel: 'rgba(255,255,255,.16)', fg: '#ffffff', muted: '#c9eef3', ticket: '#3a86ff', snack: '#ffbe0b',
    cost: '#ff5a5f', cream: '#fff8e7', edge: 'none', green: '#06d6a0', paper: '#fffaf0', ink: '#10303a', limb: '#fffaf0',
    capBg: 'rgba(8,30,38,.78)', capFg: '#ffffff', drift: 0.16},
  candy: {bg: '#ffc8d8', bg2: '#d9f1ff', panel: '#ffffff', fg: '#2b2d42', muted: '#6d6f8a', ticket: '#5e60ce', snack: '#ffb703',
    cost: '#ef476f', cream: '#fffdf6', edge: '#e79ab3', green: '#06d6a0', paper: '#ffffff', ink: '#2b2d42', limb: '#2b2d42',
    capBg: 'rgba(43,45,66,.9)', capFg: '#ffffff', drift: 0.35},
  night: {bg: '#14161c', bg2: '#1b1f29', panel: '#20242d', fg: '#f2efe8', muted: '#9aa0ab', ticket: '#5b8def', snack: '#f2b134',
    cost: '#c0533b', cream: '#faecc4', edge: 'none', green: '#5fb482', paper: '#f2efe8', ink: '#14161c', limb: '#f2efe8',
    capBg: 'rgba(10,11,15,.72)', capFg: '#f2efe8', drift: 0.12},
};
export type ThemeName = keyof typeof THEMES;
export const C = THEMES[((getInputProps() as {theme?: ThemeName}).theme ?? 'sunny')];

export const fontFaces = `
@font-face{font-family:Inter;font-weight:500;src:url(${staticFile('fonts/Inter-Medium.otf')})}
@font-face{font-family:Inter;font-weight:700;src:url(${staticFile('fonts/Inter-Bold.otf')})}
@font-face{font-family:Inter;font-weight:800;src:url(${staticFile('fonts/Inter-ExtraBold.otf')})}`;

export const FPS = 30;
export const f = (sec: number) => Math.round(sec * FPS);

/** 0→1 spring starting at `atSec` (absolute video time). */
export const useSpringAt = (atSec: number, cfg: {damping?: number; mass?: number; stiffness?: number} = {}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - f(atSec), fps, config: {damping: 14, mass: 0.8, ...cfg}});
};

/** Eased 0→1 over [a, b] seconds. */
export const useEase = (a: number, b: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f(a), f(b)], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
};

export const Rupee: React.FC<{value: number; prefix?: string}> = ({value, prefix = '₹'}) => (
  <>{prefix}{Math.round(value).toLocaleString('en-IN')}</>
);

/** Number that counts up from 0 between a and b seconds. */
export const CountUp: React.FC<{to: number; a: number; b: number; prefix?: string; suffix?: string; decimals?: number}> = ({
  to, a, b, prefix = '', suffix = '', decimals = 0,
}) => {
  const p = useEase(a, b);
  const v = (to * p).toFixed(decimals);
  return <>{prefix}{decimals ? v : Number(v).toLocaleString('en-IN')}{suffix}</>;
};

export const Kernel: React.FC<{size: number; color?: string}> = ({size, color = C.cream}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}} stroke={C.edge} strokeWidth={3}>
    <circle cx={-22} cy={6} r={28} fill={color} />
    <circle cx={22} cy={6} r={28} fill={color} />
    <circle cx={0} cy={-20} r={30} fill={color} />
    <circle cx={0} cy={18} r={26} fill={color} />
    <circle cx={0} cy={4} r={11} fill={C.snack} stroke="none" />
  </svg>
);

/** Striped paper tub heaped with popcorn. Width ≈ 1.1 × size. */
export const Tub: React.FC<{size: number; wobble?: number}> = ({size, wobble = 0}) => {
  const stripes = Array.from({length: 6});
  const heap = [[-110, -10], [-55, -38], [0, -52], [55, -38], [110, -10], [-82, -88], [-25, -100], [35, -96], [90, -70], [-45, -140], [18, -150], [70, -122], [-8, -188]];
  return (
    <svg width={size * 1.1} height={size * 1.25} viewBox="-165 -260 330 560" style={{overflow: 'visible'}}>
      {heap.map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y + Math.sin(wobble + i) * 3})`} stroke={C.edge} strokeWidth={3}>
          <circle cx={-14} cy={4} r={26} fill={C.cream} />
          <circle cx={14} cy={4} r={26} fill={C.cream} />
          <circle cx={0} cy={-14} r={27} fill={C.cream} />
          <circle cx={0} cy={4} r={9} fill={C.snack} />
        </g>
      ))}
      {stripes.map((_, i) => {
        const a = -150 + i * 50, b = -110 + i * 36.7;
        return <polygon key={i} points={`${a},20 ${a + 50},20 ${b + 36.7},300 ${b},300`} fill={i % 2 ? C.paper : C.cost} />;
      })}
      <rect x={-160} y={6} width={320} height={28} rx={12} fill={C.snack} />
    </svg>
  );
};

export const Ticket: React.FC<{w: number; color?: string; label?: string}> = ({w, color = C.ticket, label = 'ADMIT ONE'}) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 400 200">
    <path d="M20 0 H380 a20 20 0 0 0 20 20 V80 a20 20 0 0 0 0 40 V180 a20 20 0 0 0 -20 20 H20 a20 20 0 0 0 -20 -20 V120 a20 20 0 0 0 0 -40 V20 a20 20 0 0 0 20 -20 Z" fill={color} />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={292} y={18 + i * 22} width={6} height={12} rx={3} fill="#000" opacity={0.25} />)}
    <text x={40} y={92} fill="#ffffff" fontFamily="Inter" fontWeight={800} fontSize={40}>{label}</text>
    <rect x={40} y={118} width={190} height={14} rx={7} fill="#ffffff" opacity={0.55} />
    <rect x={40} y={146} width={130} height={14} rx={7} fill="#ffffff" opacity={0.35} />
  </svg>
);

/** Slowly drifting popcorn in the background, for depth. */
export const DriftField: React.FC<{count?: number; opacity?: number; item?: (i: number, size: number) => React.ReactNode}> = ({
  count = 14, opacity = C.drift, item = (_i, s) => <Kernel size={s} />,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const speed = 0.6 + (i % 5) * 0.25;
        const y = ((frame * speed + i * 157) % 1300) - 120;
        const x = (i * 431) % 1920 + Math.sin(frame / 40 + i) * 20;
        const s = 40 + (i % 4) * 18;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity, transform: `rotate(${frame * (i % 2 ? 0.6 : -0.6) + i * 40}deg)`}}>
            {item(i, s)}
          </div>
        );
      })}
    </>
  );
};

export const Footnote: React.FC<{children: React.ReactNode; at: number}> = ({children, at}) => {
  const p = useEase(at, at + 0.5);
  return (
    <div style={{position: 'absolute', left: 80, top: 40, color: C.muted, fontSize: 24, fontWeight: 500, opacity: p}}>
      {children}
    </div>
  );
};
