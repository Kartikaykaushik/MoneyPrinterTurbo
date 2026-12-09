// Channel banner, 2560x1440. Everything that must be read sits inside YouTube's safe area
// (1546x423, centred: x 507-2053, y 508-931); the rest is decoration that only TVs/desktops show.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DriftField, Kernel, Ticket, Tub, fontFaces} from './kit';
import {Tik} from './Tik';
import {Cooker, Bulb, Coin} from './icons';

const SAFE = {x: 507, y: 508, w: 1546, h: 423};

export const Banner: React.FC<{guides?: boolean}> = ({guides = false}) => (
  <AbsoluteFill style={{background: `radial-gradient(1500px 900px at 50% 50%, ${C.bg2}, ${C.bg})`, overflow: 'hidden', fontFamily: 'Inter'}}>
    <style>{fontFaces}</style>
    <DriftField />
    {/* decoration outside the safe area */}
    <div style={{position: 'absolute', left: 90, top: 380, transform: 'rotate(-8deg)'}}><Tub size={420} /></div>
    <div style={{position: 'absolute', left: 2150, top: 330, transform: 'rotate(10deg)'}}><Ticket w={330} /></div>
    <div style={{position: 'absolute', left: 2170, top: 760}}><Cooker size={300} /></div>
    <div style={{position: 'absolute', left: 260, top: 1000, transform: 'rotate(-6deg)'}}><Bulb size={230} /></div>
    {[[360, 140], [2300, 140], [1880, 1150], [700, 1180], [1280, 150]].map(([x, y], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, opacity: 0.9}}>{i % 2 ? <Coin size={110} /> : <Kernel size={110} />}</div>
    ))}
    {/* safe area content: centred with a margin so device crops and Studio's labels never touch it */}
    <div style={{position: 'absolute', left: SAFE.x, top: SAFE.y, width: SAFE.w, height: SAFE.h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50}}>
      <div>
        <div style={{fontWeight: 800, fontSize: 104, color: C.ink, letterSpacing: -3, lineHeight: 1, whiteSpace: 'nowrap'}}>
          Made <span style={{color: C.ticket}}>Moved</span> <span style={{color: C.cost}}>Priced</span>
        </div>
        <div style={{fontWeight: 700, fontSize: 50, color: C.ink, marginTop: 20, opacity: 0.85}}>Everyday things, explained</div>
        <div style={{display: 'inline-block', marginTop: 22, background: C.snack, color: C.ink, fontWeight: 800, fontSize: 34, padding: '6px 22px', borderRadius: 16, border: `4px solid ${C.ink}`}}>New explainers every week</div>
      </div>
      <div style={{position: 'relative', width: 220, height: 330}}>
        <Tik x={110} y={10} scale={0.5} pose="cheer" lookX={-1} cues={[]} withAudio={false} smile />
      </div>
    </div>
    {guides && <div style={{position: 'absolute', left: SAFE.x, top: SAFE.y, width: SAFE.w, height: SAFE.h, border: '6px dashed red'}} />}
  </AbsoluteFill>
);
export const BannerGuides: React.FC = () => <Banner guides />;
