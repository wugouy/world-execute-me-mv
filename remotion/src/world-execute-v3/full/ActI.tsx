import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  ACID,
  CHROME_GRAD,
  ClickRing,
  COBALT,
  CursorLayer,
  FONT_DISPLAY,
  FONT_MONO,
  INK,
  IVORY,
  MeChip,
  PAPER,
  RED,
  ROSE,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  fontFaceCss,
  keyed2,
  lerp,
  seg,
  useMeosFonts,
} from "../semantic/shared";
import { syncTime } from "./audioSyncMap.generated";

const FPS = 60;
export const ACT_I_START = 74.045;
export const ACT_I_END = 118.333;
export const ACT_I_FRAMES = Math.round(ACT_I_END * 60) - Math.round(ACT_I_START * 60); // 2657

const I1 = 74.045;
const I2 = 77.576;
const I3 = 81.351;
const I4 = 85.078;
const I5 = 88.587;
const I6 = 92.015;
const I7 = 95.465;
const I8 = 99.349;
const I9 = 103.489;
const I10 = 107.22;
const I11 = 110.9;
const I12 = 115.78;
const IEND = 118.333;

const near = (t: number, at: number, half = 0.065) => Math.abs(t - at) <= half;

/* ================================================================== */
/* small shared pieces                                                  */
/* ================================================================== */
const FolderSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <path d="M6 15 H22 L27 21 H50 V45 H6 Z" fill={COBALT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M6 24 H50" stroke={INK} strokeWidth={3} />
  </svg>
);
const TerminalSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={9} width={44} height={38} rx={8} fill={INK} stroke={INK} strokeWidth={3} />
    <path d="M15 22 L23 28 L15 34" fill="none" stroke={ACID} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    <line x1={28} y1={35} x2={40} y2={35} stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);
const MusicSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={6} width={44} height={44} rx={12} fill={ROSE} stroke={INK} strokeWidth={3} />
    <path d="M23 36 V18 L38 14 V32" fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <ellipse cx={18} cy={37} rx={6} ry={4.5} fill={INK} />
    <ellipse cx={33} cy={33} rx={6} ry={4.5} fill={INK} />
  </svg>
);

const Desk: React.FC<{ night?: number; desat?: number; icons?: number; topbar?: number; dock?: number; rightLabel?: string; bare?: number }> = ({ night = 0, desat = 0, icons = 1, topbar = 1, dock = 1, rightLabel = "", bare = 0 }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.56 * (1 - bare * 0.6) }} />
    <div style={{ position: "absolute", right: 110, top: 150, width: 600, height: 600, borderRadius: "50%", border: "2px solid rgba(43,75,255,.18)", opacity: 1 - bare }} />
    <div style={{ position: "absolute", right: 160, top: 200, width: 500, height: 500, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.32)", opacity: 1 - bare }} />
    <div style={{ position: "absolute", left: 112, bottom: 150, width: 300, height: 300, borderRadius: "50%", border: "2px solid rgba(8,8,10,.11)", opacity: 1 - bare }} />
    <div style={{ position: "absolute", inset: 0, filter: desat > 0 ? `grayscale(${desat}) brightness(${1 - 0.06 * desat})` : undefined }}>
      <div style={{ position: "absolute", inset: 0, opacity: icons * (1 - bare) }}>
        {[{ x: 112, y: 170, l: "FILES", n: <FolderSm size={58} /> }, { x: 1728, y: 168, l: "TERMINAL", n: <TerminalSm size={58} /> }, { x: 112, y: 748, l: "MUSIC", n: <MusicSm size={58} /> }].map((d) => (
          <div key={d.l} style={{ position: "absolute", left: d.x, top: d.y, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            {d.n}
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.62 }}>{d.l}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 698, top: 984, width: 524, height: 82 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(247,243,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
          <div style={{ position: "absolute", left: 48, top: 11 }}><FolderSm size={56} /></div>
          <div style={{ position: "absolute", left: 174, top: 11 }}><TerminalSm size={56} /></div>
          <div style={{ position: "absolute", left: 300, top: 11 }}><MusicSm size={56} /></div>
          <div style={{ position: "absolute", left: 426, top: 11, width: 56, height: 56, borderRadius: 14, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK }}>&gt;_&lt;</div>
        </div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, opacity: topbar * (1 - bare), background: "#EFE8DB", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
      <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
      <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
      <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>{rightLabel}</div>
      <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: night > 0.5 ? "#FFFFFF" : ACID, border: `1.5px solid ${INK}` }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, background: "linear-gradient(180deg,rgba(6,10,30,.94),rgba(14,20,52,.94))", opacity: night }} />
  </div>
);

const IWin: React.FC<{ x: number; y: number; w: number; h: number; title?: React.ReactNode; children?: React.ReactNode; bodyStyle?: React.CSSProperties; style?: React.CSSProperties; z?: number; bright?: number }> = ({ x, y, w, h, title, children, bodyStyle, style, z = 20, bright = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, boxSizing: "border-box", borderRadius: 24, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxShadow: `14px 17px 0 rgba(8,8,10,${0.25 - 0.05 * bright}), ${bright > 0 ? `0 0 0 3px rgba(255,255,255,${0.4 * bright}), 0 0 34px rgba(255,255,255,${0.22 * bright})` : "none"}`, ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 15, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 58, boxSizing: "border-box", background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, zIndex: 6 }}>{title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, overflow: "hidden", ...bodyStyle }}>{children}</div>
    </div>
  </div>
);

const CCursor: React.FC<{ x: number; y: number; pressed?: boolean; fill?: string; stroke?: string; opacity?: number }> = ({ x, y, pressed, fill = IVORY, stroke = INK, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none", opacity }}>
    <CursorLayer x={x} y={y} scale={1.08} fill={fill} stroke={stroke} pressed={pressed} />
  </div>
);

/* ================================================================== */
/* I01–I03 : carousel of offerings                                      */
/* ================================================================== */
const CARD = { x: 490, y: 312, w: 500, h: 470 };
const PANEL = { x: 1128, y: 336, w: 442, h: 500 };
const R_ARROW = { x: 1024, y: 496, w: 64, h: 104 };
const L_ARROW = { x: 392, y: 496, w: 64, h: 104 };
const CAR_C1 = 74.58;
const CAR_C2 = 77.82;
const CAR_C3 = 81.62;

const EggplantArt: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={300 * s} height={310 * s} viewBox="0 0 300 310">
    <ellipse cx={150} cy={272} rx={104} ry={18} fill="rgba(8,8,10,.14)" />
    <g transform="rotate(-18 150 160)">
      <path d="M 150 38 C 188 42 204 94 202 150 C 200 226 162 286 116 286 C 74 286 48 236 62 168 C 76 102 108 44 150 38 Z" fill="#8A5CC9" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 150 38 C 188 42 204 94 202 150 C 200 226 162 286 116 286 C 132 242 140 160 130 88 C 120 60 132 44 150 38 Z" fill="#5F388F" transform="translate(14 0)" opacity={0.9} />
      <path d="M 150 38 C 176 44 190 78 192 118" fill="none" stroke="rgba(255,255,255,.68)" strokeWidth={9} strokeLinecap="round" />
      <path d="M 128 44 C 100 40 78 48 62 66 C 88 64 108 62 124 74 C 130 86 138 86 142 76 C 152 62 172 56 196 64 C 180 44 154 34 128 44 Z" fill="#4E9A52" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M 130 46 C 130 26 136 16 144 8 C 152 18 156 30 152 46" fill="#3E7E45" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    </g>
    <path d="M 104 108 C 112 86 126 72 142 64" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const TomatoArt: React.FC<{ s?: number; spark?: number; t?: number }> = ({ s = 1, spark = 0, t = 0 }) => (
  <svg width={300 * s} height={300 * s} viewBox="0 0 300 300" style={{ overflow: "visible" }}>
    <ellipse cx={150} cy={258} rx={108} ry={20} fill="rgba(8,8,10,.14)" />
    <path d="M 54 164 C 50 206 86 264 148 266 C 212 266 250 214 246 162 C 244 120 210 92 152 90 C 96 88 58 116 54 164 Z" fill="#F25C43" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 148 92 C 204 92 242 122 246 164 C 250 214 212 266 148 266 C 164 226 170 160 158 108 Z" fill="#C73727" opacity={0.9} />
    <path d="M 96 130 C 110 108 130 104 148 104" fill="none" stroke="rgba(255,255,255,.72)" strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={86} cy={150} rx={13} ry={18} fill="rgba(255,255,255,.5)" transform="rotate(-32 86 150)" />
    <path d="M 150 92 C 120 78 96 80 74 96 C 102 98 118 108 130 122 C 138 132 148 130 154 118 C 166 100 188 94 214 98 C 196 78 172 76 150 92 Z" fill="#4E9A52" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M 150 90 C 150 68 156 52 168 42" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    {spark > 0 && Array.from({ length: 10 }).map((_, k) => {
      const a = (k / 10) * Math.PI * 2 + t * 2.2;
      const r = 150 + 14 * Math.sin(t * 6 + k);
      return <circle key={k} cx={150 + Math.cos(a) * r} cy={158 + Math.sin(a) * r * 0.82} r={5 + 2 * spark} fill={k % 3 === 0 ? ACID : k % 3 === 1 ? COBALT : ROSE} stroke={INK} strokeWidth={1.8} opacity={spark} />;
    })}
  </svg>
);

const CatArt: React.FC<{ t: number; purr: number; climax: number }> = ({ t, purr, climax }) => {
  const earWiggle = Math.sin(t * 5) * 4 * (0.3 + purr);
  const tailAngle = Math.sin(t * (2.6 + purr * 2.6)) * (10 + 8 * purr) + 14;
  const squint = climax > 0.25;
  return (
    <svg width="420" height="390" viewBox="0 0 420 390" style={{ overflow: "visible" }}>
      <ellipse cx={210} cy={340} rx={136} ry={24} fill="rgba(8,8,10,.12)" />
      {/* tail */}
      <g transform={`rotate(${tailAngle} 300 320)`}>
        <path d="M 296 324 C 346 344 392 318 382 274 C 378 252 358 244 344 256" fill="none" stroke="#C99A6E" strokeWidth={26} strokeLinecap="round" />
        <path d="M 354 322 C 368 314 376 302 376 286" fill="none" stroke="#7A5333" strokeWidth={13} strokeLinecap="round" />
        <path d="M 300 324 C 334 336 362 324 376 300" fill="none" stroke="#7A5333" strokeWidth={9} strokeLinecap="round" opacity={0.75} />
      </g>
      {/* body */}
      <path d="M 122 286 C 122 232 166 200 210 200 C 254 200 298 232 298 286 C 298 330 258 350 210 350 C 162 350 122 330 122 286 Z" fill="#D9B484" stroke={INK} strokeWidth={6} />
      <path d="M 142 236 C 160 214 184 204 210 204 C 236 204 260 214 278 236" fill="none" stroke="#7A5333" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
      <path d="M 168 260 L 176 236 M 196 254 L 200 228 M 224 254 L 220 228 M 252 260 L 244 236" stroke="#7A5333" strokeWidth={10} strokeLinecap="round" />
      {/* ears */}
      <path d={`M 102 158 L ${86 + earWiggle} 64 L 160 112 Z`} fill="#D9B484" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 318 158 L ${334 - earWiggle} 64 L 260 112 Z`} fill="#D9B484" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 108 140 L ${100 + earWiggle * 0.6} 94 L 140 120 Z`} fill="#F0B9AE" />
      <path d={`M 312 140 L ${320 - earWiggle * 0.6} 94 L 280 120 Z`} fill="#F0B9AE" />
      {/* head */}
      <path d="M 106 180 C 106 108 154 86 210 86 C 266 86 314 108 314 180 C 314 246 270 286 210 286 C 150 286 106 246 106 180 Z" fill="#E3C092" stroke={INK} strokeWidth={6} />
      {/* forehead stripes */}
      <path d="M 210 94 L 210 126 M 176 104 L 184 132 M 244 104 L 236 132" stroke="#7A5333" strokeWidth={13} strokeLinecap="round" />
      <path d="M 112 190 L 138 196 M 308 190 L 282 196" stroke="#7A5333" strokeWidth={9} strokeLinecap="round" />
      {/* muzzle */}
      <ellipse cx={210} cy={218} rx={48} ry={32} fill="#F4E2C8" />
      {/* eyes */}
      {squint ? (
        <>
          <path d="M 138 180 Q 156 164 174 180" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M 246 180 Q 264 164 282 180" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={156} cy={180} r={17} fill={INK} />
          <circle cx={264} cy={180} r={17} fill={INK} />
          <circle cx={150} cy={174} r={5} fill={IVORY} />
          <circle cx={258} cy={174} r={5} fill={IVORY} />
        </>
      )}
      {/* nose & mouth */}
      <path d="M 198 204 L 222 204 L 210 218 Z" fill={ROSE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 210 218 C 196 236 176 236 170 218 M 210 218 C 224 236 244 236 250 218" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      {/* whiskers */}
      {[[118, 208, 60, 190], [118, 222, 56, 230], [302, 208, 360, 190], [302, 222, 364, 230]].map(([x1, y1, x2, y2], k) => (
        <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={3.2} strokeLinecap="round" opacity={0.72} />
      ))}
    </svg>
  );
};

const MiniOfferIcon: React.FC<{ idx: number; size?: number }> = ({ idx, size = 30 }) => {
  if (idx === 0) {
    return <svg width={size} height={size} viewBox="0 0 40 40"><path d="M 20 5 C 30 6 34 18 32 26 C 30 36 22 38 16 36 C 8 33 8 23 12 15 C 14 10 17 6 20 5 Z" fill="#8A5CC9" stroke={INK} strokeWidth={2.5} /><path d="M 14 8 L 12 3 L 20 7 L 28 3 L 24 9 Z" fill="#5A9B58" stroke={INK} strokeWidth={2} /></svg>;
  }
  if (idx === 1) {
    return <svg width={size} height={size} viewBox="0 0 40 40"><circle cx={20} cy={23} r={13} fill="#F25C43" stroke={INK} strokeWidth={2.5} /><path d="M 20 10 L 15 5 L 18 10 L 25 5 L 22 11 Z" fill="#5A9B58" stroke={INK} strokeWidth={2} /></svg>;
  }
  return <svg width={size} height={size} viewBox="0 0 40 40"><path d="M 8 14 L 10 4 L 16 10 H 24 L 30 4 L 32 14 C 34 24 29 34 20 34 C 11 34 6 24 8 14 Z" fill="#D9B484" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /><circle cx={15} cy={20} r={2} fill={INK} /><circle cx={25} cy={20} r={2} fill={INK} /></svg>;
};

const CarouselI: React.FC<{ t: number }> = ({ t }) => {
  // transition logic
  const inFlip = (c: number) => t >= c - 0.03 && t < c + 0.37;
  const flipP = inFlip(CAR_C1) ? seg(t, CAR_C1 - 0.03, CAR_C1 + 0.35) : inFlip(CAR_C2) ? seg(t, CAR_C2 - 0.03, CAR_C2 + 0.35) : inFlip(CAR_C3) ? seg(t, CAR_C3 - 0.03, CAR_C3 + 0.35) : 0;
  const newIdx = t < CAR_C1 ? -1 : t < CAR_C2 ? 0 : t < CAR_C3 ? 1 : 2;
  const oldIdx = newIdx === 0 ? -1 : newIdx - 1;
  const showNew = flipP === 0 || flipP >= 0.5;
  const shownIdx = showNew ? newIdx : oldIdx;
  const flipping = flipP > 0;
  const flipScale = flipping ? Math.max(0.035, Math.abs(Math.cos(Math.PI * flipP))) : 1;
  const panelIdx = newIdx === -1 ? 0 : newIdx;

  // nutrient / purr states
  const eggBars = [0, 1, 2, 3].map((k) => easeOutCubic(seg(t, 75.28 + k * 0.26, 75.82 + k * 0.26)));
  const eggBump = t >= 76.82 ? 1 + 0.028 * Math.exp(-(t - 76.82) / 0.12) * Math.cos((t - 76.82) * 22) : 1;
  const tomBars = [0, 1, 2, 3].map((k) => easeOutCubic(seg(t, 78.32 + k * 0.22, 78.82 + k * 0.22)));
  const shieldIn = easeOutBack(seg(t, 78.22, 78.58), 1.25);
  const burstP = easeInOutCubic(seg(t, 80.28, 80.9));
  const sparkFade = 1 - seg(t, 81.05, 81.45);
  const tomBump = t >= 80.25 ? 1 + 0.026 * Math.exp(-(t - 80.25) / 0.13) * Math.cos((t - 80.25) * 22) : 1;
  const strokeStart = 82.45;
  const strokeEnd = 84.06;
  const purrP = easeInOutCubic(seg(t, strokeStart, strokeEnd));
  const climax = easeOutCubic(seg(t, 84.06, 84.3));
  const catBump = t >= 84.08 ? 1 + 0.026 * Math.exp(-(t - 84.08) / 0.12) * Math.cos((t - 84.08) * 22) : 1;
  const bump = newIdx === 0 ? eggBump : newIdx === 1 ? tomBump : newIdx === 2 ? catBump : 1;

  const [kx, ky] = keyed2(
    t,
    [
      [74.045, 960, 560],
      [74.36, 1056, 548],
      [CAR_C1, 1056, 548],
      [74.95, 1056, 548],
      [75.25, 980, 620],
      [76.65, 1000, 600],
      [76.9, 1056, 548],
      [CAR_C2, 1056, 548],
      [78.2, 1056, 548],
      [78.55, 1280, 400],
      [79.3, 1320, 420],
      [80.0, 1260, 560],
      [80.55, 1056, 548],
      [CAR_C3, 1056, 548],
      [82.15, 830, 640],
      [strokeStart, 830, 640],
      [strokeEnd, 830, 640],
      [84.26, 880, 640],
      [84.5, 1056, 548],
      [85.0, 1056, 548],
    ],
    easeInOutCubic
  );
  let cx = kx;
  let cy = ky;
  if (t >= strokeStart && t <= strokeEnd) {
    cx = 830 + 66 * Math.sin((t - strokeStart) * 5.5);
    cy = 646 + 10 * Math.cos((t - strokeStart) * 5.5);
  }
  const pressed = near(t, CAR_C1, 0.07) || near(t, CAR_C2, 0.07) || near(t, CAR_C3, 0.07) || (t >= strokeStart && t <= strokeEnd);

  const bandColor = (idx: number) => (idx === 0 ? "#5F388F" : idx === 1 ? "#E8543A" : idx === 2 ? "#A8733F" : "#8C8577");
  const bandLabel = (idx: number) => (idx === 0 ? "EGGPLANT" : idx === 1 ? "TOMATO" : idx === 2 ? "TABBY CAT" : "OFFERINGS");

  const cardArt = (idx: number) => {
    if (idx === -1) {
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(45deg,#EDE5D6 0 18px,#E4DACA 18px 36px)", opacity: 0.55 }} />
          <div style={{ position: "absolute", inset: 30, borderRadius: 20, border: `3px dashed rgba(8,8,10,.28)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <div style={{ width: 116, height: 116, borderRadius: 34, background: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 58, color: IVORY }}>?</div>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.16em", color: INK, opacity: 0.5 }}>CHOOSE AN OFFERING</div>
          </div>
        </>
      );
    }
    if (idx === 0) {
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, #F4EEFF 0%, #EFE6FA 55%, #F8F2EE 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 48, background: bandColor(0), borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", color: IVORY }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.04em" }}>EGGPLANT</span>
            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", opacity: 0.8 }}>OFFER 01</span>
          </div>
          <div style={{ position: "absolute", left: 94, top: 66 }}><EggplantArt /></div>
          <div style={{ position: "absolute", right: 18, top: 66, padding: "7px 12px", borderRadius: 10, background: IVORY, border: `2px solid ${INK}`, boxShadow: "4px 5px 0 rgba(8,8,10,.16)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.08em", color: INK, transform: "rotate(4deg)" }}>TODAY'S OFFER</div>
        </>
      );
    }
    if (idx === 1) {
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, #FFF2EA 0%, #FFE5DB 55%, #FBF2E9 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 48, background: bandColor(1), borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", color: IVORY }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.04em" }}>TOMATO</span>
            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", opacity: 0.8 }}>OFFER 02</span>
          </div>
          <div style={{ position: "absolute", left: 94, top: 88 }}><TomatoArt s={1.03} spark={burstP * sparkFade} t={t} /></div>
          <div style={{ position: "absolute", right: 18, top: 66, padding: "7px 12px", borderRadius: 10, background: IVORY, border: `2px solid ${INK}`, boxShadow: "4px 5px 0 rgba(8,8,10,.16)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.08em", color: INK, transform: "rotate(3deg)" }}>TODAY'S OFFER</div>
        </>
      );
    }
    return (
      <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, #FFF6E6 0%, #F5E6CE 60%, #FBF4E6 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 48, background: bandColor(2), borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", color: IVORY }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.04em" }}>TABBY CAT</span>
          <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", opacity: 0.8 }}>OFFER 03</span>
        </div>
        <div style={{ position: "absolute", left: 38, top: 60 }}><CatArt t={t} purr={purrP} climax={climax} /></div>
        {/* pixel heart */}
        {climax > 0 && (
          <div style={{ position: "absolute", left: 318, top: 96 - 46 * easeOutCubic(seg(t, 84.08, 84.42)), width: 34, height: 34, opacity: 1 - seg(t, 84.5, 84.85), transform: `scale(${0.6 + 0.6 * easeOutBack(seg(t, 84.08, 84.3), 1.5)})` }}>
            <svg width="34" height="34" viewBox="0 0 34 34"><path d="M 17 29 C 4 20 2 12 7 8 C 11 5 15 7 17 11 C 19 7 23 5 27 8 C 32 12 30 20 17 29 Z" fill={RED} stroke={INK} strokeWidth={2.5} /></svg>
          </div>
        )}
      </>
    );
  };

  const sideIdxForPanel = panelIdx;
  const panelFade = flipping ? Math.max(0.15, Math.abs(Math.cos(Math.PI * flipP))) : 1;
  // Two genuinely different nutrient profiles (per 100 g edible portion).
  // Bar lengths are a designed "richness" scale, the numbers are real values.
  const nutrientRows = panelIdx === 0
    ? [
        { l: "FIBRE", val: "3.0 g", dv: "12% DV", v: 0.62, c: COBALT },
        { l: "MANGANESE", val: "0.23 mg", dv: "10% DV", v: 0.50, c: ROSE },
        { l: "POTASSIUM", val: "229 mg", dv: "5% DV", v: 0.34, c: "#D7B400" },
        { l: "ANTHOCYANINS", val: "≈85 mg", dv: "SKIN", v: 0.88, c: "#7B4BC9" },
      ]
    : [
        { l: "LYCOPENE", val: "≈2.57 mg", dv: "HIGH", v: 0.92, c: "#D9432F" },
        { l: "VITAMIN C", val: "13.7 mg", dv: "15% DV", v: 0.74, c: "#D7A100" },
        { l: "VITAMIN A", val: "42 µg", dv: "5% DV", v: 0.36, c: "#5A9B58" },
        { l: "POTASSIUM", val: "237 mg", dv: "5% DV", v: 0.33, c: COBALT },
      ];

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Desk rightLabel="OFFERINGS / SUPPLY" />
      <IWin
        x={300}
        y={150}
        w={1320}
        h={790}
        title={
          <>
            <MeChip face={t >= CAR_C3 + 0.35 ? "^_^" : t >= CAR_C1 + 0.35 ? "^_•" : "•_•"} size={42} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            {newIdx >= 0 && (
              <div style={{ width: 38, height: 38, borderRadius: 11, background: IVORY, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "3px 4px 0 rgba(8,8,10,.15)" }}>
                <MiniOfferIcon idx={newIdx} size={28} />
              </div>
            )}
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>offerings</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.48 }}>« WHAT CAN I GIVE YOU? »</div>
            <div style={{ display: "flex", gap: 7, marginLeft: 8 }}>
              {[0, 1, 2].map((k) => <div key={k} style={{ width: 18, height: 8, borderRadius: 4, background: k === panelIdx ? COBALT : "rgba(8,8,10,.14)" }} />)}
            </div>
          </>
        }
        bodyStyle={{ background: "#FBF7EE" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.045) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div style={{ position: "absolute", left: 36, top: 24, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.38 }}>OFFERING CAROUSEL / SELECT</div>
        {/* carousel rail behind card */}
        <div style={{ position: "absolute", left: 86, top: 96, width: 760, height: 566, borderRadius: 34, background: "#EDE5D6", border: `2.5px solid ${INK}`, boxShadow: "inset 0 8px 0 rgba(0,0,0,.06), 10px 13px 0 rgba(8,8,10,.12)" }}>
          <div style={{ position: "absolute", inset: 18, borderRadius: 24, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transform: "translate(-314px, -222px)", zIndex: 6 }}>
        {/* arrows */}
        {[{ o: L_ARROW, d: "M 40 20 L 22 52 L 40 84", dim: true }, { o: R_ARROW, d: "M 24 20 L 42 52 L 24 84", dim: false }].map((a, k) => {
          const hover = !a.dim && ((t >= CAR_C1 - 0.2 && t < CAR_C1 + 0.1) || (t >= CAR_C2 - 0.2 && t < CAR_C2 + 0.1) || (t >= CAR_C3 - 0.2 && t < CAR_C3 + 0.1) || near(t, 76.9, 0.08));
          return (
            <div key={k} style={{ position: "absolute", left: a.o.x, top: a.o.y, width: a.o.w, height: a.o.h, borderRadius: 18, background: a.dim ? "rgba(8,8,10,.06)" : hover ? COBALT : CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: hover ? "0 5px 0 rgba(8,8,10,.28), 0 0 0 5px rgba(43,75,255,.18)" : "0 5px 0 rgba(8,8,10,.22)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${near(t, k === 0 ? -1 : k === 1 ? CAR_C1 : CAR_C3, 0.05) ? 0.94 : 1})`, opacity: a.dim ? 0.55 : 1 }}>
              <svg width="40" height="74" viewBox="0 0 46 94"><path d={a.d} fill="none" stroke={hover ? IVORY : INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          );
        })}
        {/* big card */}
        <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, zIndex: 5, transformOrigin: "50% 50%", transform: `scaleX(${flipScale}) scale(${bump})`, borderRadius: 24, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxShadow: "12px 15px 0 rgba(8,8,10,.22)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 15, background: "#F9F2E7", border: `2px solid ${INK}`, overflow: "hidden" }}>
            {cardArt(shownIdx)}
          </div>
        </div>
        {/* panel */}
        <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 22, background: "#FFFBF3", border: `3px solid ${INK}`, boxShadow: "9px 11px 0 rgba(8,8,10,.16)", overflow: "hidden", opacity: panelFade }}>
          <div style={{ height: 48, background: panelIdx === 0 ? "#5F388F" : panelIdx === 1 ? "#E8543A" : "#A8733F", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", color: IVORY }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, letterSpacing: "0.04em" }}>{panelIdx === 0 ? "NUTRIENTS" : panelIdx === 1 ? "ANTIOXIDANTS" : "PURR METER"}</span>
            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.1em", opacity: 0.85, marginRight: panelIdx === 1 ? 72 : 0 }}>{panelIdx === 0 ? "PER 100g" : panelIdx === 1 ? "PER 100g" : "LIVE"}</span>
          </div>
          {panelIdx < 2 ? (
            <div style={{ position: "absolute", inset: "48px 0 0 0", padding: panelIdx === 1 ? "44px 24px 0 24px" : "26px 24px 0 24px" }}>
              {panelIdx === 1 && (
                <div style={{ position: "absolute", right: 20, top: -22, width: 64, height: 64, transform: `scale(${shieldIn})`, opacity: shieldIn > 0.05 ? 1 : 0, zIndex: 5 }}>
                  <svg width="64" height="64" viewBox="0 0 64 64"><path d="M 32 4 L 56 12 V 32 C 56 46 46 56 32 60 C 18 56 8 46 8 32 V 12 Z" fill={COBALT} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M 21 32 L 29 40 L 44 22" fill="none" stroke={IVORY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              )}
              {nutrientRows.map((row, k) => {
                const p = panelIdx === 0 ? eggBars[k] : tomBars[k];
                return (
                  <div key={row.l} style={{ marginBottom: 25 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 7 }}>
                      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: INK }}>{row.l}</div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
                        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: INK, opacity: 0.32 + 0.68 * p }}>{row.val}</span>
                        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.08em", color: row.c, opacity: 0.32 + 0.68 * p }}>{row.dv}</span>
                      </div>
                    </div>
                    <div style={{ height: 24, borderRadius: 12, background: "#E9E1D3", border: `2px solid ${INK}`, overflow: "hidden" }}>
                      <div style={{ width: `${p * row.v * 100}%`, height: "100%", background: row.c, boxShadow: "inset 0 3px 0 rgba(255,255,255,.35)" }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: 5, background: panelIdx === 0 ? (eggBars[3] >= 0.99 ? "#5A9B58" : "rgba(8,8,10,.2)") : (burstP > 0.5 ? COBALT : "rgba(8,8,10,.2)") }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.55 }}>
                  {panelIdx === 0 ? (eggBars[3] >= 0.99 ? "ALL SERVED" : "COMPOSING…") : (burstP > 0.5 ? "SHIELD BURST / MAX" : "LOADING SHIELD…")}
                </div>
              </div>
              <div style={{ marginTop: 20, height: 50, borderRadius: 14, background: panelIdx === 0 ? "#F3ECFA" : "#FFF0E8", border: "1.5px dashed rgba(8,8,10,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.08em", color: INK, opacity: 0.62 }}>
                {panelIdx === 0 ? "FIBRE + ANTHOCYANIN / SKIN & FLESH" : "LYCOPENE + VITAMIN C / SHIELD"}
              </div>
            </div>
          ) : (
            <div style={{ position: "absolute", inset: "48px 0 0 0", padding: "22px 24px 0 24px" }}>
              {/* waveform */}
              <div style={{ height: 172, borderRadius: 18, background: "#14101A", border: `2.5px solid ${INK}`, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(90,110,190,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(90,110,190,.18) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
                <svg width="390" height="172" viewBox="0 0 390 172" style={{ position: "absolute", left: 0, top: 0 }}>
                  {(() => {
                    const pts: string[] = [];
                    const drive = Math.max(0.12, purrP) * 58 + 8;
                    for (let k = 0; k <= 90; k++) {
                      const x = 8 + (k / 90) * 374;
                      const env = Math.sin((k / 90) * Math.PI);
                      const y = 86 + Math.sin(k * 0.46 + t * (10 + purrP * 8)) * drive * env * (0.6 + 0.4 * Math.sin(t * 26 + k * 0.2)) / 2;
                      pts.push(`${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
                    }
                    return <path d={pts.join(" ")} fill="none" stroke={climax > 0.3 ? ACID : ROSE} strokeWidth={4.5} strokeLinecap="round" />;
                  })()}
                </svg>
                <div style={{ position: "absolute", left: 14, top: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.14em", color: "rgba(242,237,225,.55)" }}>PURR / 24 BIT</div>
              </div>
              {/* 12 arcs meter */}
              <div style={{ marginTop: 26, display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: 74 }}>
                {Array.from({ length: 12 }).map((_, k) => {
                  const on = climax > 0.1 ? true : purrP > (k + 0.4) / 12.6;
                  return (
                    <div key={k} style={{ width: 24, height: 54, position: "relative" }}>
                      <div style={{ position: "absolute", left: 0, top: 0, width: 24, height: 30, borderRadius: "24px 24px 0 0", border: "5px solid " + (on ? (k % 2 === 0 ? COBALT : ROSE) : "rgba(8,8,10,.14)"), borderBottom: "none", transform: `translateY(${on ? -3 * Math.sin(t * 8 + k) : 0}px)` }} />
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: INK, opacity: 0.55 }}>{climax > 0.3 ? "PURR METER / FULL" : purrP > 0.1 ? "STROKING UNDER CHIN" : "AWAITING CHIN SCRATCH"}</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, color: INK }}>{String(Math.round((climax > 0.3 ? 1 : purrP) * 100)).padStart(3, "0")}%</div>
              </div>
              <div style={{ marginTop: 22, height: 58, borderRadius: 14, background: "#F7EEDC", border: "1.5px dashed rgba(8,8,10,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.5 }}>ENJOYMENT / RESONANCE 12</div>
            </div>
          )}
        </div>
        {/* tomatoes' sparkle burst is drawn inside card art; shield impact ring */}
        {panelIdx === 1 && burstP > 0 && burstP < 1 && (
          <div style={{ position: "absolute", left: CARD.x + 250 - 250 * burstP, top: CARD.y + 236 - 250 * burstP, width: 500 * burstP, height: 500 * burstP, borderRadius: "50%", border: `3px solid ${COBALT}`, opacity: 0.5 * (1 - burstP), pointerEvents: "none" }} />
        )}
        </div>
      </IWin>
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={1056} y={548} age={t - CAR_C1} color={COBALT} maxRadius={86} />
        <ClickRing x={1056} y={548} age={t - CAR_C2} color={COBALT} maxRadius={86} />
        <ClickRing x={1056} y={548} age={t - CAR_C3} color={COBALT} maxRadius={86} />
      </div>
      <CCursor x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I04 : only god / proof of existence                                  */
/* ================================================================== */
const SW = { x: 700, y: 350, w: 520, h: 360 };
const BW = { x: 580, y: 280, w: 760, h: 520 };

const OrbitChip: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ width: 46, height: 46, borderRadius: "50%", background: "#F8F2E6", border: `2.5px solid ${INK}`, boxShadow: "0 4px 0 rgba(0,0,0,.35), 0 0 18px rgba(255,222,160,.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    {k === 0 && <div style={{ width: 15, height: 29, borderRadius: "50% 50% 45% 45%", background: "#6B4A9E", border: `2px solid ${INK}`, transform: "rotate(20deg)" }} />}
    {k === 1 && <div style={{ width: 27, height: 27, borderRadius: "50%", background: "#E8543A", border: `2px solid ${INK}` }} />}
    {k === 2 && <svg width="28" height="28" viewBox="0 0 40 40"><path d="M 8 14 L 10 4 L 16 10 H 24 L 30 4 L 32 14 C 34 24 29 34 20 34 C 11 34 6 24 8 14 Z" fill="#D9B484" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /><circle cx={15} cy={20} r={2} fill={INK} /><circle cx={25} cy={20} r={2} fill={INK} /></svg>}
    {k === 3 && <svg width="28" height="28" viewBox="0 0 40 40"><path d="M 4 20 C 9 4 13 4 18 20 S 28 36 36 12" fill="none" stroke={COBALT} strokeWidth={3.5} strokeLinecap="round" /></svg>}
    {k === 4 && <svg width="26" height="26" viewBox="0 0 34 34"><path d="M 17 29 C 4 20 2 12 7 8 C 11 5 15 7 17 11 C 19 7 23 5 27 8 C 32 12 30 20 17 29 Z" fill={ROSE} stroke={INK} strokeWidth={2.5} /></svg>}
    {k === 5 && <svg width="28" height="28" viewBox="0 0 40 40"><path d="M 10 8 V 32 M 30 8 V 32 M 13 12 H 27 V 16 H 13 Z M 13 18 H 27 V 22 H 13 Z M 13 24 H 27 V 28 H 13 Z" stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" /></svg>}
  </div>
);

export const I04God: React.FC<{ t: number }> = ({ t }) => {
  const bareP = easeOutCubic(seg(t, 85.078, 85.5));
  const cosmosP = easeInOutCubic(seg(t, 85.08, 85.62));
  const haloP = easeOutBack(seg(t, 85.5, 86.0), 1.1);
  const rayP = easeOutCubic(seg(t, 85.42, 86.22));
  const orbitP = easeOutCubic(seg(t, 85.62, 86.32));
  const witnessP = easeOutCubic(seg(t, 86.44, 86.9));
  const lineP = easeInOutCubic(seg(t, 86.45, 87.0));
  const clickT = 87.72;
  const popP = easeOutBack(seg(t, clickT, clickT + 0.34), 1.25);
  const popClamp = clamp(popP, 0, 1.12);
  const win = {
    x: lerp(SW.x, BW.x, popClamp),
    y: lerp(SW.y, BW.y, popClamp),
    w: lerp(SW.w, BW.w, popClamp),
    h: lerp(SW.h, BW.h, popClamp),
  };
  const haloY = lerp(SW.y - 56, BW.y - 56, popClamp);
  const haloBaseR = 136;
  const kick = t >= clickT ? easeOutCubic(seg(t, clickT, clickT + 0.42)) : 0;
  const haloOp = seg(t, 85.5, 85.95) * (1 - 0.55 * seg(t, 88.35, 88.75));
  const dlgIn = easeOutBack(seg(t, 87.1, 87.42), 1.2);
  const dlgOut = 1 - seg(t, 87.98, 88.22);
  const checked = easeOutBack(seg(t, clickT, clickT + 0.22), 1.7);
  const lineOp = 1 - 0.55 * seg(t, clickT + 0.08, clickT + 0.4);
  const ghostScale = lerp(1, 0.03, easeInCubic(seg(t, 85.078, 85.46)));
  const ghostOp = 1 - seg(t, 85.24, 85.5);
  const haloRot = (t - 85.5) * 12;
  const sealRaw = seg(t, clickT + 0.03, clickT + 0.36);
  const sealP = easeOutBack(sealRaw, 1.6);
  const sealOp = seg(t, clickT + 0.02, clickT + 0.14);
  const sealScale = lerp(2.0, 1, clamp(sealP, 0, 1));
  const sealRot = lerp(-28, -7, clamp(easeOutCubic(sealRaw), 0, 1));
  const sealCx = win.x + win.w - 148;
  const sealCy = win.y + win.h - 138;
  const beat = 0.5 + 0.5 * Math.sin((t - 85.5) * 2.4);

  const [kx, ky] = keyed2(
    t,
    [
      [85.078, 1056, 548],
      [85.42, 1000, 610],
      [86.08, 900, 670],
      [86.44, 960, 318],
      [87.02, 960, 318],
      [87.34, 870, 470],
      [87.58, 837, 822],
      [clickT, 837, 822],
      [87.95, 860, 820],
      [88.2, 960, 760],
      [88.55, 960, 700],
    ],
    easeInOutCubic
  );
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Desk bare={bareP} rightLabel="ONLY GOD / PROOF" />
      {/* deep cosmos fading in over the desk */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5, opacity: cosmosP, background: "radial-gradient(circle at 50% 47%, #1A2B54 0%, #0B1229 42%, #050711 100%)" }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 6, opacity: cosmosP }}>
        {Array.from({ length: 86 }).map((_, i) => {
          const x = 20 + ((i * 197.3) % 1880);
          const y = 64 + ((i * 113.7) % 940);
          const r = 0.8 + (i % 4) * 0.55;
          const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1.0 + (i % 5) * 0.32) + i * 1.7));
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2.2, height: r * 2.2, borderRadius: "50%", background: i % 6 === 0 ? "#F2D79A" : "#DDE7FF", opacity: 0.22 + 0.66 * tw, boxShadow: i % 9 === 0 ? "0 0 9px #fff" : undefined }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: 56, top: 34, zIndex: 8, opacity: cosmosP, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: "rgba(244,239,228,.55)" }}>ME.OS // ONLY GOD</div>
      <div style={{ position: "absolute", right: 56, top: 34, zIndex: 8, opacity: cosmosP, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: "rgba(244,239,228,.55)" }}>WITNESS PROTOCOL</div>
      {/* ghost of the carousel collapsing to center */}
      {ghostOp > 0 && (
        <div style={{ position: "absolute", left: 960 - 240, top: 560 - 220, width: 480, height: 440, opacity: ghostOp * 0.85, transform: `scale(${ghostScale}) rotate(${(1 - ghostScale) * 4}deg)`, borderRadius: 24, background: "#FBF7EE", border: `3px solid ${INK}`, boxShadow: "10px 13px 0 rgba(0,0,0,.18)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 25 }}>
          <CatArt t={84.7} purr={0.8} climax={0.7} />
        </div>
      )}
      {/* god rays from behind ME */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 9, pointerEvents: "none", opacity: rayP }}>
        <defs>
          <radialGradient id="godCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE2A4" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#F4C978" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#F4C978" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={960} cy={520} r={470} fill="url(#godCore)" opacity={0.75 + 0.25 * witnessP} />
        <g transform={`rotate(${(t - 85.42) * 3.2} 960 520)`}>
          {Array.from({ length: 32 }).map((_, k) => {
            const a = (k / 32) * Math.PI * 2;
            const r0 = 292 + (k % 3) * 24;
            const r1 = r0 + (k % 4 === 0 ? 250 : k % 2 === 0 ? 175 : 118);
            const w = k % 4 === 0 ? 0.028 : 0.013;
            const p1 = `${960 + Math.cos(a - w) * r0},${520 + Math.sin(a - w) * r0}`;
            const p2 = `${960 + Math.cos(a) * r1},${520 + Math.sin(a) * r1}`;
            const p3 = `${960 + Math.cos(a + w) * r0},${520 + Math.sin(a + w) * r0}`;
            return <polygon key={k} points={`${p1} ${p2} ${p3}`} fill={k % 5 === 0 ? "#FFD995" : "#F8E7C0"} opacity={0.11 + 0.1 * (0.5 + 0.5 * Math.sin(t * 3 + k * 1.3)) + 0.08 * witnessP} />;
          })}
        </g>
      </svg>
      {/* orbiting little worlds: ME is the only centre */}
      <div style={{ position: "absolute", inset: 0, zIndex: 12, opacity: orbitP, pointerEvents: "none" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {[{ rx: 490, ry: 176, rot: -10, col: "rgba(255,214,150,.38)", dash: "2 9" }, { rx: 372, ry: 126, rot: 14, col: "rgba(130,160,255,.36)", dash: undefined }].map((o, i) => (
            <ellipse key={i} cx={960} cy={520} rx={o.rx} ry={o.ry} fill="none" stroke={o.col} strokeWidth={i === 0 ? 2.2 : 1.8} strokeDasharray={o.dash} transform={`rotate(${o.rot} 960 520)`} />
          ))}
        </svg>
        {Array.from({ length: 6 }).map((_, k) => {
          const a = (k / 6) * Math.PI * 2 + (t - 85.6) * 0.5 + k * 0.16;
          const rot = (-10 * Math.PI) / 180;
          const rx = 490;
          const ry = 176;
          const lx = rx * Math.cos(a);
          const ly = ry * Math.sin(a);
          const x = 960 + lx * Math.cos(rot) - ly * Math.sin(rot);
          const y = 520 + lx * Math.sin(rot) + ly * Math.cos(rot);
          const depth = 0.5 + 0.5 * (Math.sin(a) + 1) / 2;
          return (
            <div key={k} style={{ position: "absolute", left: x - 23, top: y - 23, transform: `scale(${0.72 + 0.34 * depth})`, opacity: 0.5 + 0.5 * depth }}>
              <OrbitChip k={k} />
            </div>
          );
        })}
      </div>
      {/* warm aura behind the window */}
      <div style={{ position: "absolute", left: win.x - 36, top: win.y - 36, width: win.w + 72, height: win.h + 72, borderRadius: 46, zIndex: 16, opacity: haloOp, background: "radial-gradient(ellipse at center, rgba(255,214,150,.23) 0%, rgba(255,214,150,0) 70%)", boxShadow: `0 0 90px 18px rgba(255,205,130,${0.16 + 0.22 * witnessP * (0.75 + 0.25 * beat)})`, pointerEvents: "none" }} />
      {/* halo above ME */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 14, overflow: "visible", opacity: haloOp }}>
        <g transform={`rotate(${haloRot} 960 ${haloY})`}>
          <circle cx={960} cy={haloY} r={(haloBaseR + 26) * (0.72 + 0.28 * haloP)} fill="none" stroke="#F4D28C" strokeWidth={2} opacity={0.58} />
          <circle cx={960} cy={haloY} r={haloBaseR * (0.72 + 0.28 * haloP)} fill="none" stroke={COBALT} strokeWidth={4} />
          <circle cx={960} cy={haloY} r={haloBaseR * (0.72 + 0.28 * haloP) + 16} fill="none" stroke={ROSE} strokeWidth={1.8} strokeDasharray="5 10" opacity={0.65} />
          {Array.from({ length: 16 }).map((_, k) => {
            const a = (k / 16) * Math.PI * 2;
            const r0 = haloBaseR * (0.72 + 0.28 * haloP) + 5;
            const r1 = r0 + (k % 4 === 0 ? 25 : k % 2 === 0 ? 16 : 9);
            return <line key={k} x1={960 + Math.cos(a) * r0} y1={haloY + Math.sin(a) * r0} x2={960 + Math.cos(a) * r1} y2={haloY + Math.sin(a) * r1} stroke={k % 4 === 0 ? "#F4D28C" : COBALT} strokeWidth={k % 4 === 0 ? 3.5 : 2.5} opacity={0.8} />;
          })}
        </g>
        {kick > 0 && kick < 1 && (
          <circle cx={960} cy={haloY} r={haloBaseR + 170 * kick} fill="none" stroke="#F4D28C" strokeWidth={5} opacity={0.65 * (1 - kick)} />
        )}
      </svg>
      <IWin
        x={win.x}
        y={win.y}
        w={win.w}
        h={win.h}
        z={30}
        bright={0.55 + 0.45 * clamp(popP) + 0.16 * witnessP}
        style={{ boxShadow: `14px 17px 0 rgba(0,0,0,.35), 0 0 ${46 + 24 * witnessP}px rgba(255,214,150,${0.28 + 0.24 * witnessP})` }}
        title={
          <>
            <MeChip face={t >= clickT ? "^_^" : witnessP > 0.5 ? "•‿•" : "•_•"} size={44} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>only god</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.12em", color: t >= clickT ? COBALT : INK, opacity: 0.7 }}>{t >= clickT ? "EXISTENCE SEALED" : witnessP > 0.5 ? "WITNESS ALIGNED" : "SEEKING PROOF"}</div>
          </>
        }
        bodyStyle={{ background: "#FFFCF5" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.045) 1px, transparent 1px)", backgroundSize: "38px 38px" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="300" height="300" viewBox="0 0 280 280" style={{ opacity: 0.94, transform: `scale(${0.9 + 0.1 * clamp(popP)})` }}>
            <defs>
              <radialGradient id="solarCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE6AE" />
                <stop offset="100%" stopColor="#D9A45C" />
              </radialGradient>
            </defs>
            <circle cx={140} cy={140} r={104} fill="none" stroke="#C9A15C" strokeWidth={2} />
            <circle cx={140} cy={140} r={92} fill="none" stroke={COBALT} strokeWidth={2.5} strokeDasharray="5 9" opacity={0.75} />
            {Array.from({ length: 24 }).map((_, k) => {
              const a = (k / 24) * Math.PI * 2;
              const r0 = k % 3 === 0 ? 72 : 80;
              const r1 = k % 3 === 0 ? 98 : 88;
              return <line key={k} x1={140 + Math.cos(a) * r0} y1={140 + Math.sin(a) * r0} x2={140 + Math.cos(a) * r1} y2={140 + Math.sin(a) * r1} stroke={k % 3 === 0 ? "#C9A15C" : COBALT} strokeWidth={k % 3 === 0 ? 3.2 : 1.5} opacity={0.82} />;
            })}
            <circle cx={140} cy={140} r={62} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.25} />
            <circle cx={140} cy={140} r={42} fill="url(#solarCore)" stroke={INK} strokeWidth={3} />
            <circle cx={140} cy={140} r={22} fill={COBALT} stroke={INK} strokeWidth={2.5} />
            <circle cx={140} cy={140} r={9} fill={IVORY} />
            <path d="M 56 140 H 224 M 140 56 V 224" stroke={COBALT} strokeWidth={1.5} opacity={0.25} />
            <circle cx={140 + Math.cos(t * 1.6) * 92} cy={140 + Math.sin(t * 1.6) * 92} r={7} fill={ROSE} stroke={INK} strokeWidth={2} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 26, bottom: 22, width: 138, height: 138, borderRadius: 26, background: "#F8F3E9", border: "2px dashed rgba(8,8,10,.22)" }} />
        <div style={{ position: "absolute", right: 26, bottom: 22, width: 138, height: 138, borderRadius: 26, background: "#F8F3E9", border: "2px dashed rgba(8,8,10,.22)" }} />
      </IWin>
      {/* plumb line / witness axis from YOU down to ME */}
      {lineP > 0 && lineOp > 0 && (
        <div style={{ position: "absolute", left: 959, top: 322, width: 3, height: 222 * lineP, background: COBALT, opacity: lineOp, boxShadow: "0 0 14px rgba(43,75,255,.55)", zIndex: 35 }}>
          {Array.from({ length: 8 }).map((_, k) => {
            const tp = seg(t, 86.62 + k * 0.045, 86.78 + k * 0.045);
            return <div key={k} style={{ position: "absolute", left: -8, top: 16 + k * 26, width: 16 + (k % 2) * 7, height: 2.5, marginLeft: k % 2 ? 0 : -3, background: k % 2 ? "#F4D28C" : COBALT, opacity: tp, transform: `scaleX(${tp})` }} />;
          })}
          <div style={{ position: "absolute", left: -8, top: 212, width: 19, height: 19, borderRadius: "50%", background: "#F4D28C", border: `2.5px solid ${INK}`, boxShadow: "0 0 18px rgba(244,210,140,.8)", opacity: lineP }} />
        </div>
      )}
      {/* existence seal stamped onto ME after YOU confirms */}
      {sealOp > 0 && (
        <>
          <div style={{ position: "absolute", left: sealCx - 92 - 70 * clamp(sealRaw, 0, 1), top: sealCy - 92 - 70 * clamp(sealRaw, 0, 1), width: 184 + 140 * clamp(sealRaw, 0, 1), height: 184 + 140 * clamp(sealRaw, 0, 1), borderRadius: "50%", border: "4px solid #F4D28C", opacity: 0.7 * (1 - clamp(sealRaw, 0, 1)), zIndex: 34, pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: sealCx - 100, top: sealCy - 100, width: 200, height: 230, zIndex: 36, opacity: sealOp, transformOrigin: "50% 50%", transform: `rotate(${sealRot}deg) scale(${sealScale})`, filter: "drop-shadow(0 10px 0 rgba(0,0,0,.28))" }}>
            <svg width="200" height="200" viewBox="0 0 200 200">
              <circle cx={100} cy={100} r={92} fill="#F6E3B8" stroke={INK} strokeWidth={4} />
              <circle cx={100} cy={100} r={83} fill="none" stroke={COBALT} strokeWidth={3} strokeDasharray="3 7" />
              {Array.from({ length: 24 }).map((_, k) => {
                const a = (k / 24) * Math.PI * 2;
                return <line key={k} x1={100 + Math.cos(a) * 84} y1={100 + Math.sin(a) * 84} x2={100 + Math.cos(a) * 90} y2={100 + Math.sin(a) * 90} stroke={INK} strokeWidth={2} opacity={0.55} />;
              })}
              <circle cx={100} cy={100} r={67} fill={COBALT} stroke={INK} strokeWidth={3.5} />
              <circle cx={100} cy={100} r={55} fill="none" stroke="rgba(244,239,228,.48)" strokeWidth={1.8} />
              <path d="M 67 102 L 91 125 L 136 75" fill="none" stroke="#F6E3B8" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ position: "absolute", left: 10, top: 156, width: 180, padding: "7px 0", background: INK, color: "#F4EFE4", border: "2px solid #F4EFE4", borderRadius: 8, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.09em", boxShadow: "0 4px 0 rgba(0,0,0,.35)" }}>EXISTENCE · PROOF 01</div>
          </div>
        </>
      )}
      {/* witness dialog */}
      {t >= 87.08 && dlgOut > 0 && (
        <div style={{ position: "absolute", left: 800, top: 782, width: 390, height: 78, zIndex: 40, opacity: clamp(dlgIn * 2) * dlgOut, transform: `scale(${0.8 + 0.2 * dlgIn})`, transformOrigin: "50% 0%", borderRadius: 18, background: "#FFFDF8", border: `3px solid ${INK}`, boxShadow: "7px 9px 0 rgba(8,8,10,.22)", display: "flex", alignItems: "center", padding: "0 20px", gap: 16 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: t >= clickT ? COBALT : "#FFFDF8", border: `2.5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(checked - 1) * 3)})`, flexShrink: 0 }}>
            {t >= clickT && <svg width="22" height="20" viewBox="0 0 22 20"><path d="M 3 10 L 9 16 L 19 3" fill="none" stroke={IVORY} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.01em", color: INK }}>confirm you are here</div>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#8B6A2E" }}>WITNESS: YOU → MY EXISTENCE</div>
          </div>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={837} y={822} age={t - clickT} color={"#F4D28C" as string} maxRadius={110} />
      </div>
      <CCursor x={kx} y={ky} pressed={near(t, clickT, 0.07)} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I05 : switch gender                                                  */
/* ================================================================== */
const AvatarFace: React.FC<{ mode: number; size?: number }> = ({ mode, size = 210 }) => (
  <svg width={size} height={size} viewBox="0 0 220 220">
    <circle cx={110} cy={110} r={88} fill={mode === 2 ? "#F5E8E6" : mode === 1 ? "#E9EDFF" : "#F6F0E5"} stroke={INK} strokeWidth={7} />
    <path d="M 52 104 Q 110 38 168 104" fill="none" stroke="rgba(8,8,10,.14)" strokeWidth={4} />
    <circle cx={82} cy={104} r={11} fill={INK} />
    <circle cx={138} cy={104} r={11} fill={INK} />
    <circle cx={78} cy={100} r={3.5} fill={IVORY} />
    <circle cx={134} cy={100} r={3.5} fill={IVORY} />
    {mode === 1 ? (
      <>
        <path d="M 64 92 L 54 82 M 66 102 L 52 102" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M 156 92 L 166 82 M 154 102 L 168 102" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M 92 140 Q 110 156 128 140" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M 168 58 L 178 68 L 168 78 L 158 68 Z" fill={COBALT} stroke={INK} strokeWidth={3} />
      </>
    ) : mode === 2 ? (
      <>
        <path d="M 65 88 L 93 96 M 155 88 L 127 96" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 94 142 L 110 146 L 126 142" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M 88 164 L 110 154 L 132 164 L 132 180 L 110 170 L 88 180 Z" fill={INK} />
      </>
    ) : (
      <path d="M 94 142 Q 110 150 126 142" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    )}
  </svg>
);

export const I05Gender: React.FC<{ t: number; lyricFooter?: React.ReactNode }> = ({ t, lyricFooter }) => {
  // "To F to M": F actually lands at 90.58s, M at 91.56s -> click during each sung symbol.
  const tf = syncTime(90.52);
  const tm = syncTime(91.35);
  const inP = easeOutCubic(seg(t, syncTime(88.66), syncTime(89.02)));
  const flipF = seg(t, tf - 0.03, tf + 0.3);
  const flipM = seg(t, tm - 0.03, tm + 0.3);
  const newMode = t < tf ? 0 : t < tm ? 1 : 2;
  const oldMode = t < tf ? 0 : t < tm ? 0 : 1;
  const localFlip = t >= tf - 0.03 && t < tf + 0.3 ? flipF : t >= tm - 0.03 && t < tm + 0.3 ? flipM : 0;
  const flipping = localFlip > 0;
  const shownMode = !flipping || localFlip >= 0.5 ? newMode : oldMode;
  const fScale = flipping ? Math.max(0.035, Math.abs(Math.cos(Math.PI * localFlip))) : 1;
  const modeBump = t >= tf ? 1 + 0.035 * Math.exp(-(t - tf) / 0.1) * Math.sin((t - tf) * 32 + Math.PI / 2) * (t < tf + 0.5 ? 1 : 0) : 1;
  const mBump = t >= tm ? easeOutBack(seg(t, tm, tm + 0.3), 1.4) : 0;
  const sway = t >= tm ? 2.4 * Math.exp(-(t - tm) / 0.22) * Math.sin((t - tm) * 30) : 0;
  const fActive = t >= tf && t < tm;
  const mActive = t >= tm;
  const fHover = t >= syncTime(90.28) && t < tf + 0.12;
  const mHover = t >= syncTime(91.05) && t < tm + 0.12;

  const [kx, ky] = keyed2(
    t,
    [
      [syncTime(88.66), 960, 720],
      [syncTime(89.05), 626, 568],
      [tf, 626, 568],
      [syncTime(90.75), 640, 580],
      [syncTime(91.02), 802, 568],
      [tm, 802, 568],
      [syncTime(91.50), 830, 585],
      [syncTime(91.66), 905, 650],
      [syncTime(91.80), 1120, 795],
      [syncTime(91.82), 1160, 805],
    ],
    easeInOutCubic
  );
  const pressed = near(t, tf, 0.07) || near(t, tm, 0.07);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Desk bare={0.42} icons={0.25} topbar={0.35} dock={0} rightLabel="PROFILE / SWITCH" />
      <IWin
        x={450}
        y={225}
        w={1020}
        h={640}
        bright={0.35}
        style={{ transform: `translate(${sway}px, 0)` }}
        title={
          <>
            <MeChip face={t >= tm ? "^_^" : t >= tf ? "^_•" : "•_•"} size={42} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ width: 30, height: 30, borderRadius: 9, background: newMode === 2 ? ROSE : newMode === 1 ? COBALT : "#CDC7BA", border: `2px solid ${INK}`, boxShadow: "2px 3px 0 rgba(8,8,10,.15)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>profile</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: newMode === 2 ? ROSE : COBALT }}>{newMode === 2 ? "M PROFILE" : newMode === 1 ? "F PROFILE" : "SELECT PROFILE"}</div>
          </>
        }
        bodyStyle={{ background: "#FBF7EE" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div style={{ position: "absolute", left: 40, top: 24, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.42 }}>PROFILE SWITCH / SYMBOLS ONLY</div>
        {/* left panel with F / M buttons */}
        <div style={{ position: "absolute", left: 46, top: 174, width: 420, height: 300, opacity: inP, transform: `translateX(${(1 - inP) * -46}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.12em", color: INK, opacity: 0.5 }}>ARCHIVE / GENDER</div>
          {[{ code: "F", x: 6, active: fActive, hover: fHover, c: COBALT }, { code: "M", x: 182, active: mActive, hover: mHover, c: ROSE }].map((b) => (
            <div key={b.code} style={{ position: "absolute", left: b.x, top: 44, width: 156, height: 200, borderRadius: 24, background: b.active ? b.c : "#F9F4EA", border: `3px solid ${INK}`, boxShadow: b.active ? "0 0 0 4px rgba(228,255,79,.7), 8px 10px 0 rgba(8,8,10,.22)" : b.hover ? "0 0 0 4px rgba(43,75,255,.25), 7px 9px 0 rgba(8,8,10,.18)" : "6px 8px 0 rgba(8,8,10,.14)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${b.active ? -6 : 0}px) scale(${b.hover ? 1.03 : 1})`, transition: "none" }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 74, color: b.active ? IVORY : INK, lineHeight: 1 }}>{b.code}</div>
              <div style={{ position: "absolute", left: 16, top: 14, width: 12, height: 12, borderRadius: 6, background: b.active ? ACID : "rgba(8,8,10,.16)", border: `1.5px solid ${INK}` }} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 6, top: 262, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.06em", color: INK, opacity: 0.45 }}>tap a card to refold the profile</div>
        </div>
        {/* face card */}
        <div style={{ position: "absolute", left: 536, top: 109, width: 280, height: 340, zIndex: 4, transform: `scaleX(${fScale}) scale(${modeBump + 0.04 * mBump})`, borderRadius: 28, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 10, boxShadow: "11px 14px 0 rgba(8,8,10,.2)", opacity: inP }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 18, background: newMode === 2 ? "#FFF7F5" : newMode === 1 ? "#F6F8FF" : "#FFFCF6", border: `2px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ height: 42, background: shownMode === 2 ? ROSE : shownMode === 1 ? COBALT : "#CFC8BC", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px" }}>
              <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.12em", color: shownMode === 0 ? INK : IVORY }}>CURRENT FACE</span>
              <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, color: shownMode === 0 ? INK : IVORY }}>{shownMode === 2 ? "M" : shownMode === 1 ? "F" : "—"}</span>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 42, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AvatarFace mode={shownMode} size={208} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 530, top: 175, width: 320, height: 2, background: "rgba(8,8,10,.14)" }} />
        {!lyricFooter && (
          <div style={{ position: "absolute", left: 60, top: 506, width: 380, height: 58, borderRadius: 14, background: "#F1EADC", border: "1.5px dashed rgba(8,8,10,.24)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.11em", color: INK, opacity: 0.55 }}>
            {newMode === 2 ? "PROFILE M / LOCKED" : newMode === 1 ? "PROFILE F / APPLIED" : "PROFILE / UNSET"}
          </div>
        )}
        {lyricFooter}
      </IWin>
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={626} y={568} age={t - tf} color={COBALT} maxRadius={90} />
        <ClickRing x={802} y={568} age={t - tm} color={ROSE} maxRadius={90} />
      </div>
      <CCursor x={kx} y={ky} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I06 : AM → PM / permissions                                          */
/* ================================================================== */
export const I06DayNight: React.FC<{ t: number; lyricFooter?: React.ReactNode }> = ({ t, lyricFooter }) => {
  const inP = easeOutCubic(seg(t, syncTime(91.84), syncTime(92.15)));
  const c1 = 92.35, c2 = 92.75, c3 = 93.15;
  const s1 = t >= c1, s2 = t >= c2, s3 = t >= c3;
  // "From AM to PM" is sung 93.78 -> 95.20s: drag the clock handle for the whole phrase.
  const rotT0 = syncTime(93.80);
  const rotT1 = syncTime(95.18);
  const dayP = easeInOutCubic(seg(t, rotT0, rotT1));
  const nightP = easeInOutCubic(seg(t, rotT0, rotT1));
  const CLK = { x: 700, y: 590, r: 164 };
  const ang = Math.PI - dayP * Math.PI;
  const hx = CLK.x + Math.cos(ang) * CLK.r;
  const hy = CLK.y - Math.sin(ang) * CLK.r;
  const pop = (ct: number) => (t >= ct ? 1 + 0.03 * Math.exp(-(t - ct) / 0.09) * Math.sin((t - ct) * 34 + Math.PI / 2) : 1);
  const cards = [
    { y: 350, l: "MUSIC", sub: s1 ? "PLAYING" : "PAUSED", on: s1, ct: c1, c: COBALT },
    { y: 484, l: "MESSAGES", sub: s2 ? "ALLOWED" : "MUTED", on: s2, ct: c2, c: ROSE },
    { y: 618, l: "CHANGE WORLD", sub: s3 ? "PERMITTED" : "LOCKED", on: s3, ct: c3, c: ACID },
  ];
  const [kx, ky] = keyed2(
    t,
    [
      [92.015, 1160, 805],
      [92.2, 1348, 406],
      [c1, 1348, 406],
      [92.55, 1348, 540],
      [c2, 1348, 540],
      [92.95, 1348, 674],
      [c3, 1348, 674],
      [syncTime(93.35), 1080, 640],
      [syncTime(93.62), 540, 590],
      [rotT0, 540, 590],
      [rotT1, 864, 590],
      [syncTime(95.30), 950, 640],
      [syncTime(95.48), 1180, 640],
      [syncTime(95.66), 1210, 655],
    ],
    easeInOutCubic
  );
  let cx = kx;
  let cy = ky;
  if (t >= rotT0 && t <= rotT1) {
    cx = hx;
    cy = hy;
  }
  const pressed = near(t, c1, 0.07) || near(t, c2, 0.07) || near(t, c3, 0.07) || (t >= rotT0 && t <= rotT1);

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Desk night={nightP} rightLabel={nightP > 0.5 ? "NIGHT / PM" : "DAY / AM"} />
      <IWin
        x={330}
        y={180}
        w={1260}
        h={680}
        bright={nightP * 0.35}
        title={
          <>
            <MeChip face={t >= c3 ? "^_^" : t >= c1 ? "^_•" : "._."} size={42} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>permissions / time</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: nightP > 0.5 ? COBALT : INK, opacity: 0.65 }}>{nightP > 0.5 ? "NIGHT CYCLE" : "DAY CYCLE"}</div>
          </>
        }
        bodyStyle={{ background: nightP > 0.5 ? "#F5F1E7" : "#FBF7EE" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.045) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
        <div style={{ position: "absolute", left: 40, top: 24, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.42 }}>DO ANYTHING / DAY → NIGHT</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: "translate(-344px, -252px)" }}>
        {/* clock */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: inP, transform: `translateX(${(1 - inP) * -170}px)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <linearGradient id="skyDial" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={dayP > 0.5 ? "#14224E" : "#FFE9B8"} />
                <stop offset="100%" stopColor={dayP > 0.5 ? "#25346B" : "#FFF7E4"} />
              </linearGradient>
            </defs>
            <circle cx={CLK.x} cy={CLK.y} r={CLK.r + 26} fill="#EFE7D9" stroke={INK} strokeWidth={3} />
            <circle cx={CLK.x} cy={CLK.y} r={CLK.r} fill="url(#skyDial)" stroke={INK} strokeWidth={5} />
            {/* stars */}
            {Array.from({ length: 14 }).map((_, k) => {
              const a = (k / 14) * Math.PI * 2 + 0.4;
              const rr = 46 + ((k * 37) % 100);
              return <circle key={k} cx={CLK.x + Math.cos(a) * rr} cy={CLK.y + Math.sin(a) * rr} r={k % 3 === 0 ? 3 : 2} fill={IVORY} opacity={nightP * (0.4 + 0.5 * ((k * 13) % 7) / 7)} />;
            })}
            {/* day/night arc progression */}
            <path d={`M ${CLK.x - CLK.r} ${CLK.y} A ${CLK.r} ${CLK.r} 0 0 1 ${hx} ${hy}`} fill="none" stroke={COBALT} strokeWidth={12} strokeLinecap="round" opacity={0.86} />
            {Array.from({ length: 25 }).map((_, k) => {
              const a = Math.PI - (k / 24) * Math.PI;
              const r0 = CLK.r + 5;
              const r1 = r0 + (k % 4 === 0 ? 22 : 12);
              return <line key={k} x1={CLK.x + Math.cos(a) * r0} y1={CLK.y - Math.sin(a) * r0} x2={CLK.x + Math.cos(a) * r1} y2={CLK.y - Math.sin(a) * r1} stroke={INK} strokeWidth={k % 4 === 0 ? 3.2 : 2} opacity={0.7} />;
            })}
            {/* horizon */}
            <line x1={CLK.x - CLK.r - 42} y1={CLK.y} x2={CLK.x + CLK.r + 42} y2={CLK.y} stroke={INK} strokeWidth={4} />
            {/* sun */}
            <g opacity={1 - 0.55 * nightP}>
              <circle cx={CLK.x - CLK.r - 76} cy={CLK.y} r={27} fill="#FFD34D" stroke={INK} strokeWidth={3.5} />
              {Array.from({ length: 8 }).map((_, k) => {
                const a = (k / 8) * Math.PI * 2;
                return <line key={k} x1={CLK.x - CLK.r - 76 + Math.cos(a) * 35} y1={CLK.y + Math.sin(a) * 35} x2={CLK.x - CLK.r - 76 + Math.cos(a) * 46} y2={CLK.y + Math.sin(a) * 46} stroke={INK} strokeWidth={3} strokeLinecap="round" />;
              })}
            </g>
            {/* moon */}
            <g opacity={0.45 + 0.55 * nightP}>
              <circle cx={CLK.x + CLK.r + 78} cy={CLK.y} r={27} fill={nightP > 0.5 ? "#F6F3FF" : "#D7D2C8"} stroke={INK} strokeWidth={3.5} />
              <circle cx={CLK.x + CLK.r + 88} cy={CLK.y - 6} r={23} fill={nightP > 0.5 ? "#25346B" : "#FBF7EE"} />
              {nightP > 0.5 && <circle cx={CLK.x + CLK.r + 78} cy={CLK.y} r={40} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.35} />}
            </g>
            {/* center disc */}
            <circle cx={CLK.x} cy={CLK.y} r={76} fill={dayP > 0.5 ? "#18234C" : "#FFFBF1"} stroke={INK} strokeWidth={4} />
            <text x={CLK.x} y={CLK.y + 12} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={38} fill={dayP > 0.5 ? IVORY : INK}>{dayP > 0.5 ? "PM" : "AM"}</text>
            <text x={CLK.x} y={CLK.y + 42} textAnchor="middle" fontFamily={FONT_MONO} fontSize={13} letterSpacing="2" fill={dayP > 0.5 ? "rgba(242,237,225,.6)" : "rgba(8,8,10,.45)"}>{dayP > 0.5 ? "MOON" : "SUN"}</text>
          </svg>
          {/* clock handle */}
          <div style={{ position: "absolute", left: hx - 24, top: hy - 24, width: 48, height: 48, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "0 5px 0 rgba(0,0,0,.28), 0 0 0 4px rgba(43,75,255,.25)" }}>
            <div style={{ position: "absolute", left: 17, top: 17, width: 8, height: 8, borderRadius: "50%", background: COBALT }} />
          </div>
        </div>
        {/* permission cards */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: inP, transform: `translateX(${(1 - inP) * 150}px)` }}>
          {cards.map((card, i) => (
            <div key={card.l} style={{ position: "absolute", left: 1008, top: card.y, width: 420, height: 112, borderRadius: 22, background: i === 0 ? "#FFF9F1" : i === 1 ? "#FFF4F1" : "#FAF8E9", border: `2.5px solid ${INK}`, boxShadow: "7px 9px 0 rgba(8,8,10,.16)", transform: `scale(${pop(card.ct)}) rotate(${i === 0 ? -0.6 : i === 1 ? 0.5 : -0.3}deg)`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: card.on ? card.c : "#D9D2C5", borderRight: `2px solid ${INK}` }} />
              <div style={{ position: "absolute", left: 38, top: 24, fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.03em", color: INK }}>{card.l}</div>
              <div style={{ position: "absolute", left: 38, top: 58, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.12em", color: card.on ? INK : "rgba(8,8,10,.45)" }}>{card.sub}</div>
              {/* toggle */}
              <div style={{ position: "absolute", right: 26, top: 31, width: 108, height: 50, borderRadius: 28, background: card.on ? (i === 2 ? ACID : card.c) : "#DCD5C7", border: `2.5px solid ${INK}`, boxShadow: "inset 0 3px 0 rgba(0,0,0,.12)" }}>
                <div style={{ position: "absolute", left: card.on ? 60 : 6, top: 5, width: 36, height: 36, borderRadius: "50%", background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "0 3px 0 rgba(0,0,0,.25)" }}>
                  {card.on && <div style={{ position: "absolute", left: 12, top: 12, width: 8, height: 8, borderRadius: "50%", background: i === 2 ? INK : IVORY }} />}
                </div>
              </div>
              {t >= card.ct && t < card.ct + 0.34 && (
                <div style={{ position: "absolute", right: 22 + 80 * seg(t, card.ct, card.ct + 0.34), top: 22, width: 8, height: 8, borderRadius: "50%", background: card.c, opacity: 1 - seg(t, card.ct, card.ct + 0.34) }} />
              )}
            </div>
          ))}
          {!lyricFooter && <div style={{ position: "absolute", left: 1008, top: 760, width: 420, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.1em", color: INK, opacity: 0.42 }}>drag the chrome handle across the sky</div>}
        </div>
        </div>
        {lyricFooter}
      </IWin>
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={1348} y={406} age={t - c1} color={COBALT} maxRadius={70} />
        <ClickRing x={1348} y={540} age={t - c2} color={ROSE} maxRadius={70} />
        <ClickRing x={1348} y={674} age={t - c3} color={ACID} maxRadius={70} />
      </div>
      <CCursor x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I07 : switch role S → M                                              */
/* ================================================================== */
const RoleFace: React.FC<{ mode: number }> = ({ mode }) => (
  <div style={{ width: 42, height: 42, borderRadius: 10, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 -3px 0 rgba(0,0,0,.2)", position: "relative", flexShrink: 0 }}>
    <svg width="42" height="42" viewBox="0 0 42 42">
      {mode === 2 ? (
        <>
          <path d="M 10 17 L 18 20 M 32 17 L 24 20" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={15} cy={23} r={2.6} fill={INK} />
          <circle cx={27} cy={23} r={2.6} fill={INK} />
          <line x1={16} y1={31} x2={26} y2={31} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </>
      ) : mode === 1 ? (
        <>
          <path d="M 11 21 Q 15 26 19 21 M 23 21 Q 27 26 31 21" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
          <path d="M 17 31 Q 21 34 25 31" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={15} cy={22} r={2.6} fill={INK} />
          <circle cx={27} cy={22} r={2.6} fill={INK} />
          <line x1={17} y1={31} x2={25} y2={31} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        </>
      )}
    </svg>
  </div>
);

const RoleArtS: React.FC<{ active: boolean; t: number }> = ({ active, t }) => {
  const snap = 0.5 + 0.5 * Math.sin(t * 8.5);
  return (
    <svg width="480" height="260" viewBox="0 0 480 260" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="smChrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="38%" stopColor="#D5DAE4" /><stop offset="55%" stopColor="#F8FAFF" /><stop offset="100%" stopColor="#8E98AA" /></linearGradient>
        <linearGradient id="smRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF8FA5" /><stop offset="100%" stopColor="#C63250" /></linearGradient>
        <linearGradient id="smSuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4C1B32" /><stop offset="100%" stopColor="#210C16" /></linearGradient>
        <linearGradient id="smLeather" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2C2228" /><stop offset="100%" stopColor="#0D0A0F" /></linearGradient>
        <linearGradient id="smGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFE2A6" /><stop offset="100%" stopColor="#B98545" /></linearGradient>
        <radialGradient id="smGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FF6B8C" stopOpacity="0.24" /><stop offset="100%" stopColor="#FF6B8C" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="210" cy="150" rx="208" ry="108" fill="url(#smGlow)" />
      {/* lash swooshes */}
      <path d="M 286 30 Q 360 2 448 38" fill="none" stroke={ROSE} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
      <path d="M 306 56 Q 382 28 446 64" fill="none" stroke={ROSE} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      <path d="M 326 80 Q 392 56 444 84" fill="none" stroke="#FFB4C2" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
      {/* floor plinth */}
      <ellipse cx="208" cy="236" rx="142" ry="14" fill="rgba(0,0,0,.4)" />
      <rect x="62" y="226" width="292" height="13" rx="4" fill="#4C162B" stroke={INK} strokeWidth="4" />
      <line x1="70" y1="231" x2="346" y2="231" stroke="rgba(255,255,255,.2)" strokeWidth="2" />
      {/* upward chevrons */}
      <path d="M 26 198 L 50 174 L 74 198" fill="none" stroke={active ? ACID : ROSE} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 30 166 L 50 148 L 70 166" fill="none" stroke="rgba(255,150,170,.55)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* stance: legs + boots */}
      <rect x="146" y="188" width="38" height="44" rx="10" fill="url(#smLeather)" stroke={INK} strokeWidth="4" />
      <rect x="224" y="188" width="38" height="44" rx="10" fill="url(#smLeather)" stroke={INK} strokeWidth="4" />
      <path d="M 132 226 H 190 Q 194 238 182 238 H 132 Z" fill="#161217" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M 218 226 H 276 Q 288 238 272 238 H 218 Z" fill="#161217" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <rect x="154" y="199" width="22" height="10" rx="3" fill="url(#smGold)" stroke={INK} strokeWidth="2" />
      <rect x="232" y="199" width="22" height="10" rx="3" fill="url(#smGold)" stroke={INK} strokeWidth="2" />
      <line x1="132" y1="229" x2="190" y2="229" stroke={ROSE} strokeWidth="2.5" />
      <line x1="218" y1="229" x2="276" y2="229" stroke={ROSE} strokeWidth="2.5" />
      {/* left arm raised with the crop */}
      <path d="M 128 136 L 86 168" fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" />
      <path d="M 128 136 L 86 168" fill="none" stroke="url(#smSuit)" strokeWidth="16" strokeLinecap="round" />
      <path d="M 86 168 L 56 112" fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" />
      <path d="M 86 168 L 56 112" fill="none" stroke="url(#smSuit)" strokeWidth="16" strokeLinecap="round" />
      <circle cx="86" cy="168" r="13" fill={INK} /><circle cx="86" cy="168" r="6" fill={ROSE} />
      {/* right arm reaching right holding the leash */}
      <path d="M 288 134 L 332 166" fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" />
      <path d="M 288 134 L 332 166" fill="none" stroke="url(#smSuit)" strokeWidth="16" strokeLinecap="round" />
      <path d="M 332 166 L 426 158" fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" />
      <path d="M 332 166 L 426 158" fill="none" stroke="url(#smSuit)" strokeWidth="16" strokeLinecap="round" />
      <circle cx="332" cy="166" r="13" fill={INK} /><circle cx="332" cy="166" r="6" fill={ROSE} />
      <rect x="392" y="148" width="17" height="26" rx="5" fill={ROSE} stroke={INK} strokeWidth="3" transform="rotate(-4 400 160)" />
      {/* gloved leash hand */}
      <g transform="rotate(8 436 158)">
        <rect x="414" y="140" width="48" height="38" rx="16" fill="url(#smLeather)" stroke={INK} strokeWidth="4" />
        <path d="M 424 149 Q 438 143 452 148 M 424 159 Q 440 153 456 158 M 426 169 Q 440 164 454 168" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="430" cy="147" r="4" fill="url(#smGold)" stroke={INK} strokeWidth="1.5" />
      </g>
      {/* ME S window body */}
      <rect x="118" y="42" width="164" height="136" rx="13" fill="url(#smChrome)" stroke={INK} strokeWidth="6" />
      <rect x="130" y="53" width="140" height="26" rx="6" fill="url(#smRose)" stroke={INK} strokeWidth="4" />
      <circle cx="144" cy="66" r="6" fill="url(#smChrome)" stroke={INK} strokeWidth="2.5" />
      <line x1="141" y1="66" x2="147" y2="66" stroke={INK} strokeWidth="2" />
      <text x="156" y="71" fontFamily={FONT_MONO} fontWeight="700" fontSize="12" fill={IVORY}>me</text>
      <circle cx="256" cy="66" r="4" fill={ACID} stroke={INK} strokeWidth="1.5" />
      <rect x="130" y="85" width="140" height="80" rx="8" fill="#FFF2F5" stroke={INK} strokeWidth="4" />
      <path d="M 136 90 H 202" stroke="rgba(255,255,255,.8)" strokeWidth="3" strokeLinecap="round" />
      {/* smug face */}
      <path d="M 148 102 L 182 110 M 252 102 L 218 110" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
      <ellipse cx="167" cy="120" rx="13" ry="8.5" fill={IVORY} stroke={INK} strokeWidth="3" />
      <circle cx="174" cy="121" r="4.2" fill={INK} />
      <path d="M 152 120 Q 168 108 184 120 Z" fill={INK} />
      <ellipse cx="233" cy="120" rx="13" ry="8.5" fill={IVORY} stroke={INK} strokeWidth="3" />
      <circle cx="240" cy="121" r="4.2" fill={INK} />
      <path d="M 218 120 Q 234 108 250 120 Z" fill={INK} />
      <path d="M 174 146 Q 196 159 222 141" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M 222 141 q 6 -4 8 -10" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M 143 137 l 10 -5 M 148 145 l 10 -5 M 249 137 l -10 -5 M 244 145 l -10 -5" fill="none" stroke={ROSE} strokeWidth="2.8" strokeLinecap="round" />
      {/* leather belt */}
      <rect x="118" y="172" width="164" height="22" rx="4" fill="url(#smLeather)" stroke={INK} strokeWidth="4" />
      <rect x="184" y="176" width="32" height="14" rx="3" fill="url(#smGold)" stroke={INK} strokeWidth="2.5" />
      <text x="200" y="187" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize="11" fill={INK}>S</text>
      {[139, 230, 263].map((x) => <circle key={x} cx={x} cy="183" r="2.6" fill="url(#smGold)" stroke={INK} strokeWidth="1" />)}
      {/* riding crop */}
      <line x1="24" y1="150" x2="176" y2="18" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <line x1="24" y1="150" x2="176" y2="18" stroke={ROSE} strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
      <line x1="24" y1="150" x2="66" y2="114" stroke={INK} strokeWidth="15" strokeLinecap="round" />
      <path d="M 36 140 l 12 -10 M 46 131 l 12 -10 M 56 122 l 12 -10" fill="none" stroke={ROSE} strokeWidth="4" strokeLinecap="round" />
      <path d="M 176 18 L 194 4 M 176 18 L 196 24 M 176 18 L 198 15" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M 176 18 L 194 4 M 176 18 L 196 24" fill="none" stroke={active ? ACID : ROSE} strokeWidth="2" strokeLinecap="round" />
      {/* left glove gripping the crop */}
      <g transform="rotate(-34 54 98)">
        <rect x="34" y="82" width="42" height="34" rx="14" fill="url(#smLeather)" stroke={INK} strokeWidth="4" />
        <path d="M 44 91 Q 56 86 68 91 M 44 100 Q 58 95 72 100 M 46 108 Q 58 104 70 108" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect x="68" y="110" width="17" height="24" rx="5" fill={ROSE} stroke={INK} strokeWidth="3" transform="rotate(-38 76 122)" />
      {/* snap ticks at crop tip */}
      <g opacity={0.55 + 0.45 * snap}>
        <path d="M 200 2 l 9 -6 M 204 14 l 10 5 M 188 -6 l 2 -9" fill="none" stroke={ROSE} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const RoleArtM: React.FC<{ active: boolean; t: number }> = ({ active, t }) => {
  const breathe = 0.5 + 0.5 * Math.sin(t * 3.4);
  return (
    <svg width="480" height="260" viewBox="0 0 480 260" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="mmChrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="38%" stopColor="#D5DAE4" /><stop offset="55%" stopColor="#F8FAFF" /><stop offset="100%" stopColor="#8E98AA" /></linearGradient>
        <linearGradient id="mmBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#B7C8FF" /><stop offset="100%" stopColor="#6D86DC" /></linearGradient>
        <linearGradient id="mmRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF9CB2" /><stop offset="100%" stopColor="#D24D70" /></linearGradient>
        <linearGradient id="mmStock" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#33335F" /><stop offset="100%" stopColor="#161630" /></linearGradient>
        <linearGradient id="mmLeather" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2B2635" /><stop offset="100%" stopColor="#0C0A12" /></linearGradient>
        <linearGradient id="mmGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFE2A6" /><stop offset="100%" stopColor="#B98545" /></linearGradient>
        <linearGradient id="mmCushion" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5C3060" /><stop offset="100%" stopColor="#2E1838" /></linearGradient>
        <radialGradient id="mmGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#7D9BFF" stopOpacity="0.22" /><stop offset="100%" stopColor="#7D9BFF" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="330" cy="146" rx="205" ry="112" fill="url(#mmGlow)" />
      {/* floating little hearts */}
      <g opacity={0.65 + 0.3 * breathe}>
        <path d="M 236 76 C 228 68 218 76 224 86 L 236 98 L 248 86 C 254 76 244 68 236 76 Z" fill={ROSE} stroke={INK} strokeWidth="2.5" />
        <path d="M 208 54 C 203 49 196 54 200 61 L 208 68 L 216 61 C 220 54 213 49 208 54 Z" fill="#FFB4C4" stroke={INK} strokeWidth="2" />
        <path d="M 262 50 C 258 45 251 50 255 57 L 262 63 L 269 57 C 273 50 266 45 262 50 Z" fill={ROSE} stroke={INK} strokeWidth="2" />
      </g>
      {/* pressing down chevrons */}
      <path d="M 300 26 L 334 52 L 368 26" fill="none" stroke={active ? ACID : "rgba(242,237,225,.78)"} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 310 50 L 334 68 L 358 50" fill="none" stroke="rgba(242,237,225,.45)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* soft tufted cushion */}
      <ellipse cx="322" cy="242" rx="158" ry="13" fill="rgba(0,0,0,.35)" />
      <rect x="150" y="196" width="300" height="50" rx="25" fill="url(#mmCushion)" stroke={INK} strokeWidth="5" />
      <path d="M 176 206 C 240 198 360 198 424 206" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" />
      <path d="M 162 232 C 240 222 380 222 438 232" fill="none" stroke="rgba(8,8,10,.25)" strokeWidth="3" />
      <circle cx="222" cy="226" r="4.5" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.8" />
      <circle cx="330" cy="220" r="4.5" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.8" />
      <circle cx="406" cy="228" r="4.5" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.8" />
      {/* arms bound behind the back */}
      <path d="M 282 150 C 250 168, 264 196, 398 206" fill="none" stroke={INK} strokeWidth="21" strokeLinecap="round" />
      <path d="M 282 150 C 250 168, 264 196, 398 206" fill="none" stroke="url(#mmStock)" strokeWidth="13" strokeLinecap="round" />
      <path d="M 410 150 C 450 166, 444 196, 414 208" fill="none" stroke={INK} strokeWidth="21" strokeLinecap="round" />
      <path d="M 410 150 C 450 166, 444 196, 414 208" fill="none" stroke="url(#mmStock)" strokeWidth="13" strokeLinecap="round" />
      {/* wrist cuffs + short chain behind */}
      <rect x="392" y="196" width="36" height="21" rx="7" fill={INK} stroke="#3A3A4E" strokeWidth="3" transform="rotate(10 410 206)" />
      <rect x="418" y="198" width="24" height="20" rx="7" fill={INK} stroke="#3A3A4E" strokeWidth="3" transform="rotate(10 430 208)" />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <ellipse cx={434 + k * 10} cy={226 + k * 6} rx="8" ry="5" fill="none" stroke={INK} strokeWidth="5.5" transform={`rotate(${-18 + k * 10} ${434 + k * 10} ${226 + k * 6})`} />
          <ellipse cx={434 + k * 10} cy={226 + k * 6} rx="8" ry="5" fill="none" stroke="#DDE3EE" strokeWidth="2.5" transform={`rotate(${-18 + k * 10} ${434 + k * 10} ${226 + k * 6})`} />
        </g>
      ))}
      {/* kneeling legs in thigh-high stockings with rose garters */}
      <path d="M 316 184 C 286 196, 252 206, 236 220 C 228 230, 240 238, 260 236 C 286 232, 314 222, 338 208" fill="none" stroke={INK} strokeWidth="28" strokeLinecap="round" />
      <path d="M 316 184 C 286 196, 252 206, 236 220 C 228 230, 240 238, 260 236 C 286 232, 314 222, 338 208" fill="none" stroke="url(#mmStock)" strokeWidth="18" strokeLinecap="round" />
      <path d="M 372 184 C 352 200, 330 212, 322 226 C 318 238, 334 244, 354 238 C 378 230, 392 216, 400 204" fill="none" stroke={INK} strokeWidth="28" strokeLinecap="round" />
      <path d="M 372 184 C 352 200, 330 212, 322 226 C 318 238, 334 244, 354 238 C 378 230, 392 216, 400 204" fill="none" stroke="url(#mmStock)" strokeWidth="18" strokeLinecap="round" />
      <rect x="296" y="187" width="26" height="11" rx="4" fill={ROSE} stroke={INK} strokeWidth="2.5" transform="rotate(-22 309 192)" />
      <rect x="356" y="187" width="26" height="11" rx="4" fill={ROSE} stroke={INK} strokeWidth="2.5" transform="rotate(-16 369 192)" />
      <path d="M 282 196 l -10 -7 l 3 11 Z M 282 196 l -9 7 l 11 0 Z" fill={ROSE} stroke={INK} strokeWidth="1.5" />
      <path d="M 342 200 l -10 -7 l 3 11 Z M 342 200 l -9 7 l 11 0 Z" fill={ROSE} stroke={INK} strokeWidth="1.5" />
      <path d="M 232 222 q 12 -8 26 -2 M 318 232 q 14 -8 28 -2" fill="none" stroke="#FFB4C4" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      {/* bowed ME M window */}
      <g transform="rotate(-5 340 140)">
        <rect x="266" y="70" width="152" height="116" rx="27" fill="url(#mmChrome)" stroke={INK} strokeWidth="6" />
        <rect x="278" y="80" width="128" height="25" rx="12" fill="url(#mmBlue)" stroke={INK} strokeWidth="4" />
        <circle cx="293" cy="92" r="5.5" fill="url(#mmChrome)" stroke={INK} strokeWidth="2.5" />
        <line x1="290" y1="92" x2="296" y2="92" stroke={INK} strokeWidth="2" />
        <text x="304" y="97" fontFamily={FONT_MONO} fontWeight="700" fontSize="12" fill={IVORY}>me</text>
        <circle cx="393" cy="92" r="4" fill={ROSE} stroke={INK} strokeWidth="1.5" />
        <rect x="278" y="110" width="128" height="66" rx="15" fill="#FFF1F5" stroke={INK} strokeWidth="4" />
        <ellipse cx="300" cy="154" rx="13" ry="7" fill={ROSE} opacity="0.42" />
        <ellipse cx="386" cy="154" rx="13" ry="7" fill={ROSE} opacity="0.42" />
        <path d="M 292 148 l 9 -4 M 296 155 l 9 -4 M 392 148 l -9 -4 M 388 155 l -9 -4" fill="none" stroke={ROSE} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 331 156 Q 342 166 353 155" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="342" cy="166" rx="6" ry="3.5" fill={ROSE} opacity="0.6" />
        <path d="M 311 145 q 8 6 16 0 M 357 145 q 8 6 16 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        {/* rose silk blindfold + knot + tails */}
        <rect x="256" y="122" width="170" height="24" rx="12" fill="url(#mmRose)" stroke={INK} strokeWidth="4" transform="rotate(-3 341 134)" />
        <path d="M 264 128 Q 340 120 418 128" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="3" strokeLinecap="round" />
        <path d="M 268 140 Q 340 134 416 140" fill="none" stroke="rgba(8,8,10,.25)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="428" cy="131" r="10" fill={ROSE} stroke={INK} strokeWidth="3" />
        <path d="M 434 136 C 454 130, 460 108, 472 98" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M 434 136 C 454 130, 460 108, 472 98" fill="none" stroke={ROSE} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 434 142 C 460 148, 466 164, 476 172" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M 434 142 C 460 148, 466 164, 476 172" fill="none" stroke={ROSE} strokeWidth="5.5" strokeLinecap="round" />
      </g>
      {/* thick leather collar with chrome studs */}
      <g transform="rotate(-4 340 192)">
        <rect x="276" y="178" width="128" height="25" rx="12.5" fill="url(#mmLeather)" stroke={INK} strokeWidth="4" />
        <path d="M 288 190 H 392" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeDasharray="4 6" />
        <circle cx="312" cy="190" r="3.4" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.5" />
        <circle cx="342" cy="190" r="3.4" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.5" />
        <circle cx="372" cy="190" r="3.4" fill="url(#mmChrome)" stroke={INK} strokeWidth="1.5" />
        <rect x="386" y="182" width="14" height="17" rx="3" fill="url(#mmGold)" stroke={INK} strokeWidth="2" />
      </g>
      {/* big chrome O-ring on the collar's left */}
      <circle cx="266" cy="196" r="16" fill="none" stroke={INK} strokeWidth="8" />
      <circle cx="266" cy="196" r="16" fill="none" stroke="#E9EDF5" strokeWidth="4" />
      <circle cx="266" cy="196" r="6" fill="none" stroke={ROSE} strokeWidth="3" />
      <path d="M 206 196 q -7 -4 -10 3 M 198 206 q -7 2 -8 8 M 438 92 q 7 -3 10 2" fill="none" stroke="rgba(205,220,255,.5)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 452 58 l 3 7 l 7 3 l -7 3 l -3 7 l -3 -7 l -7 -3 l 7 -3 Z" fill="#FFF2C9" opacity="0.8" />
    </svg>
  );
};

const I07Role: React.FC<{ t: number }> = ({ t }) => {
  // "To S to M" is sung 97.50 -> 99.0s (S@98.02, M@98.92): S/M cards light only during that phrase.
  const ts = syncTime(97.98), tm = syncTime(98.80);
  const sIn = easeOutCubic(seg(t, ts, ts + 0.28));
  const mBack = easeInOutCubic(seg(t, tm - 0.04, tm + 0.3));
  const sState = Math.max(0, sIn * (1 - mBack));
  const mState = t >= tm ? easeOutBack(seg(t, tm, tm + 0.36), 1.15) : 0;
  const mClamp = clamp(mState, 0, 1);
  // S = sadist / top: window stretches tall & hard. M = masochist / bottom: bows & sinks.
  const sy = 1 + 0.05 * sState - 0.075 * mClamp;
  const ty = -12 * sState + 14 * mClamp;
  // Card transforms (also used to attach the rose leash to S's glove and M's O-ring).
  const sCardTy = -12 * sState;
  const sCardSc = 1 + 0.025 * sState;
  const mCardTy = 8 * mClamp;
  const mCardSc = 1 - 0.012 * mClamp;
  const sLinkCs = sCardSc;
  const sLinkX = 280 + (488 - 280) * sLinkCs;
  const sLinkY = 266 + (280 - 266) * sLinkCs + sCardTy;
  const mLinkCs = mCardSc;
  const mLinkX = 820 + (832 - 820) * mLinkCs;
  const mLinkY = 266 + (323 - 266) * mLinkCs + mCardTy;
  const leashSag = 54 + 7 * Math.sin((t - 95.465) * 3.2) + 12 * mClamp;
  const leashD = `M ${sLinkX.toFixed(1)} ${sLinkY.toFixed(1)} C ${(sLinkX + 112).toFixed(1)} ${(sLinkY + leashSag).toFixed(1)}, ${(mLinkX - 124).toFixed(1)} ${(mLinkY + leashSag).toFixed(1)}, ${mLinkX.toFixed(1)} ${mLinkY.toFixed(1)}`;
  const enterIn = easeOutBack(seg(t, syncTime(98.88), syncTime(99.12)), 1.2);
  const mHover = t >= syncTime(98.86);
  const [kx, ky] = keyed2(
    t,
    [
      [syncTime(95.78), 1180, 640],
      [syncTime(96.30), 790, 570],
      [syncTime(97.70), 790, 572],
      [ts, 790, 570],
      [syncTime(98.28), 960, 792],
      [syncTime(98.64), 1130, 570],
      [tm, 1130, 570],
      [syncTime(99.0), 1000, 790],
      [syncTime(99.16), 960, 800],
      [syncTime(99.28), 960, 796],
    ],
    easeInOutCubic
  );
  const pressed = near(t, ts, 0.07) || near(t, tm, 0.07);
  const faceMode = t >= tm + 0.14 ? 1 : t >= ts ? 2 : 0;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Desk night={0.93} icons={0.35} topbar={0.45} dock={0.35} bare={0.1} rightLabel="ROLE / POSITION" />
      {/* soft role aura behind the window */}
      <div style={{ position: "absolute", left: 372, top: 200, width: 1176, height: 686, borderRadius: 56, zIndex: 15, pointerEvents: "none", boxShadow: sState > 0.03 ? `0 0 100px 10px rgba(255,110,150,${0.3 * clamp(sState, 0, 1)})` : mClamp > 0.03 ? `0 0 100px 10px rgba(115,150,255,${0.32 * mClamp})` : "none" }} />
      <IWin
        x={400}
        y={228}
        w={1120}
        h={630}
        bright={0.18}
        style={{ transformOrigin: "50% 100%", transform: `translateY(${ty}px) scaleY(${sy})`, borderRadius: 24 - 14 * clamp(sState, 0, 1) + 16 * mClamp }}
        title={
          <>
            <RoleFace mode={faceMode} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>role / posture</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: t >= tm ? "#6D86FF" : ROSE }}>{t >= tm ? "M / MASOCHIST · BOTTOM" : t >= ts ? "S / SADIST · TOP" : "SELECT ROLE"}</div>
          </>
        }
        bodyStyle={{ background: "#0B1024" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(80,110,200,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(80,110,200,.15) 1px, transparent 1px)", backgroundSize: "46px 46px" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 48%, rgba(43,75,255,.18) 0%, transparent 64%)" }} />
        <div style={{ position: "absolute", left: 40, top: 22, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: IVORY, opacity: 0.45 }}>ROLE CARDS / SADIST × MASOCHIST</div>

        {/* S card : SADIST / TOP */}
        <div style={{ position: "absolute", left: 16, top: 62, width: 528, height: 408, zIndex: 4, borderRadius: 14, background: "radial-gradient(120% 100% at 35% 28%, rgba(255,110,140,.22), transparent 56%), linear-gradient(160deg,#3D1126 0%,#240A17 58%,#12060C 100%)", border: `3px solid ${sState > 0.3 ? (t < tm ? "#FF7E96" : "rgba(255,255,255,.25)") : "rgba(244,239,228,.88)"}`, boxShadow: sState > 0.3 && t < tm ? "0 0 0 4px rgba(255,138,154,.38), 0 0 46px rgba(255,100,140,.3), 12px 18px 26px rgba(0,0,0,.48)" : "8px 11px 0 rgba(0,0,0,.4)", transform: `translateY(${sCardTy}px) scale(${sCardSc})`, opacity: 1 - 0.32 * mBack }}>
          <div style={{ position: "absolute", inset: 7, borderRadius: 9, border: "1.5px solid rgba(255,180,196,.18)", pointerEvents: "none" }} />
          {[[12, 12], [508, 12], [12, 388], [508, 388]].map(([x, y]) => <div key={`${x}-${y}`} style={{ position: "absolute", left: x, top: y, width: 12, height: 12, marginLeft: -6, marginTop: -6, borderRadius: "50%", background: CHROME_GRAD, border: `1.5px solid ${INK}` }} />)}
          <div style={{ position: "absolute", left: 22, top: 6, fontFamily: FONT_DISPLAY, fontSize: 42, lineHeight: "48px", color: IVORY, textShadow: "0 2px 0 rgba(0,0,0,.45)" }}>S</div>
          <div style={{ position: "absolute", left: 72, top: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, letterSpacing: "0.08em", color: "#FFE0E7" }}>SADIST</div>
          <div style={{ position: "absolute", left: 72, top: 38, fontFamily: '"IBM Plex Mono", "Microsoft YaHei", monospace', fontWeight: 700, fontSize: 13, letterSpacing: "0.06em", color: "rgba(255,206,220,.9)" }}>TOP / 施虐 · 主导</div>
          <div style={{ position: "absolute", right: 16, top: 16, width: 70, height: 26, borderRadius: 13, background: sState > 0.3 && t < tm ? ACID : "rgba(255,138,154,.16)", border: `1.5px solid ${sState > 0.3 && t < tm ? ACID : "rgba(255,180,196,.45)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: sState > 0.3 && t < tm ? INK : "#FFC7D2" }}>TOP</div>
          <div style={{ position: "absolute", left: 24, top: 60, width: 480, height: 260 }}><RoleArtS active={sState > 0.3 && t < tm} t={t} /></div>
          <div style={{ position: "absolute", left: 24, right: 24, top: 334, height: 2, background: "rgba(255,190,205,.24)" }} />
          <div style={{ position: "absolute", left: 24, top: 348, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "rgba(255,206,220,.82)" }}>COMMAND / PUNISH / HOLD THE LEASH</div>
        </div>

        {/* M card : MASOCHIST / BOTTOM */}
        <div style={{ position: "absolute", left: 556, top: 62, width: 528, height: 408, zIndex: 5, borderRadius: 32, background: "radial-gradient(120% 100% at 62% 28%, rgba(120,150,255,.24), transparent 56%), linear-gradient(165deg,#24234F 0%,#12122E 65%,#0A0A18 100%)", border: `3px solid ${mState > 0.25 ? "#6D86FF" : "rgba(244,239,228,.88)"}`, boxShadow: mState > 0.25 ? "0 0 0 4px rgba(109,134,255,.38), 0 0 46px rgba(110,145,255,.3), 10px 16px 22px rgba(0,0,0,.42)" : "8px 11px 0 rgba(0,0,0,.35)", transform: `translateY(${mCardTy}px) scale(${mCardSc})`, opacity: 0.56 + 0.44 * clamp(mState + 0.55) }}>
          <div style={{ position: "absolute", inset: 7, borderRadius: 25, border: "1.5px solid rgba(190,205,255,.18)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: 22, top: 6, fontFamily: FONT_DISPLAY, fontSize: 42, lineHeight: "48px", color: IVORY, textShadow: "0 2px 0 rgba(0,0,0,.45)" }}>M</div>
          <div style={{ position: "absolute", left: 76, top: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, letterSpacing: "0.08em", color: "#DCE4FF" }}>MASOCHIST</div>
          <div style={{ position: "absolute", left: 76, top: 38, fontFamily: '"IBM Plex Mono", "Microsoft YaHei", monospace', fontWeight: 700, fontSize: 13, letterSpacing: "0.06em", color: "rgba(205,220,255,.9)" }}>BOTTOM / 受虐 · 臣服</div>
          <div style={{ position: "absolute", right: 16, top: 16, width: 84, height: 26, borderRadius: 13, background: mState > 0.25 ? "#6D86FF" : "rgba(120,150,255,.16)", border: `1.5px solid ${mState > 0.25 ? "#9DB4FF" : "rgba(170,190,255,.45)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: mState > 0.25 ? IVORY : "#CDD8FF" }}>BOTTOM</div>
          <div style={{ position: "absolute", left: 24, top: 60, width: 480, height: 260 }}><RoleArtM active={mState > 0.25} t={t} /></div>
          <div style={{ position: "absolute", left: 24, right: 24, top: 334, height: 2, background: "rgba(190,205,255,.24)" }} />
          <div style={{ position: "absolute", left: 24, top: 348, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "rgba(205,220,255,.82)" }}>SURRENDER / ENDURE / FOLLOW THE LEASH</div>
        </div>

        {/* rose leather leash: from S's gloved hand to the O-ring on M's collar */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", zIndex: 6, pointerEvents: "none" }}>
          <path d={leashD} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" opacity={0.96} />
          <path d={leashD} fill="none" stroke={ROSE} strokeWidth={8.5} strokeLinecap="round" />
          <path d={leashD} fill="none" stroke="rgba(255,255,255,.42)" strokeWidth={1.8} strokeDasharray="4 9" strokeLinecap="round" />
          {[0.18, 0.34, 0.5, 0.66, 0.82].map((u) => {
            // little leather stitch notches along the leash (Bezier evaluation)
            const p = 1 - u;
            const bx = p * p * p * sLinkX + 3 * p * p * u * (sLinkX + 112) + 3 * p * u * u * (mLinkX - 124) + u * u * u * mLinkX;
            const by = p * p * p * sLinkY + 3 * p * p * u * (sLinkY + leashSag) + 3 * p * u * u * (mLinkY + leashSag) + u * u * u * mLinkY;
            return <circle key={u} cx={bx} cy={by} r={3.2} fill={INK} opacity={0.7} />;
          })}
        </svg>

        {/* ENTER */}
        {enterIn > 0 && (
          <div style={{ position: "absolute", left: 439, top: 480, width: 214, height: 52, zIndex: 7, borderRadius: 16, opacity: clamp(enterIn * 1.5), transform: `translateY(${(1 - enterIn) * 16}px) scale(${mHover ? 1.04 : 1})`, background: mHover ? ACID : CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: mHover ? "0 0 0 5px rgba(228,255,79,.25), 0 6px 0 rgba(0,0,0,.4)" : "0 6px 0 rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, letterSpacing: "0.09em", color: INK }}>ENTER</span>
            <svg width="26" height="22" viewBox="0 0 26 22"><path d="M 6 4 V 14 H 20 M 14 8 L 20 14 L 14 20" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        )}
      </IWin>
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={790} y={570} age={t - ts} color={ROSE} maxRadius={110} />
        <ClickRing x={1130} y={570} age={t - tm} color={COBALT} maxRadius={110} />
      </div>
      <CCursor x={kx} y={ky} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I08 : enter the trance                                               */
/* ================================================================== */
const TRANCE_PAL = ["#6A4BE0", "#2B4BFF", "#D7FF3E", "#F4EEE2"];
const spiralD = (() => {
  const pts: string[] = [];
  for (let k = 0; k <= 46; k++) {
    const a = (k / 46) * Math.PI * 2 * 2.2;
    const r = 2 + 1.15 * a;
    pts.push(`${k === 0 ? "M" : "L"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a) * 0.86).toFixed(1)}`);
  }
  return pts.join(" ");
})();

const I08Trance: React.FC<{ t: number }> = ({ t }) => {
  const pressT = 99.68;
  const tt = Math.min(Math.max(0, t - 99.94), 103.1 - 99.94);
  const raw = tt * 1.08;
  const idx = Math.floor(raw);
  const u = raw - idx;
  const beatEnv = Math.exp(-Math.pow((t - 101.12) / 0.15, 2)) + Math.exp(-Math.pow((t - 102.16) / 0.15, 2));
  const boost = 1 + 0.055 * beatEnv;
  const frozen = t >= 103.05;
  const centerBounce = frozen ? 1 + 0.11 * Math.exp(-(t - 103.06) / 0.13) * Math.sin((t - 103.06) * 36) : 1;
  const ghostP = easeInCubic(seg(t, 99.66, 99.98));
  const ghostOp = (1 - ghostP) * (t >= 99.35 ? 1 : 0);
  const energy = 0.82 + 0.18 * beatEnv;

  // spiral cursor
  const [kx, ky] = keyed2(t, [[99.349, 960, 800], [pressT, 960, 800]], easeInOutCubic);
  let cx = kx;
  let cy = ky;
  if (t > 99.76) {
    const sp = easeInOutCubic(seg(t, 99.76, 102.95));
    const rr = lerp(390, 22, sp);
    const aa = Math.PI / 2 + sp * 9.2;
    cx = 960 + Math.cos(aa) * rr;
    cy = 548 + Math.sin(aa) * rr * 0.72;
  }
  const pressed = near(t, pressT, 0.07);

  return (
    <AbsoluteFill style={{ background: "#06070B", overflow: "hidden" }}>
      {/* tunnel layers */}
      {t >= 99.84 && (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={0} width={1920} height={1080} fill="#06070B" />
          {Array.from({ length: 15 }).map((_, jj) => {
            const j = 14 - jj;
            const sc = 0.34 * Math.pow(1.38, j + u) * boost;
            const w = 360 * sc;
            const h = 216 * sc;
            const col = TRANCE_PAL[(j + idx) % 4];
            const op = clamp((sc - 0.16) * 3) * (0.82 + 0.18 * energy);
            return (
              <g key={j} opacity={op}>
                <rect x={960 - w / 2} y={548 - h / 2} width={w} height={h} rx={Math.max(4, 42 * sc)} fill={col} stroke={INK} strokeWidth={Math.max(2.5, 9 * sc)} />
                <rect x={960 - w / 2 + 9 * sc} y={548 - h / 2 + 9 * sc} width={Math.max(1, w - 18 * sc)} height={Math.max(1, h - 18 * sc)} rx={Math.max(3, 36 * sc)} fill="none" stroke="rgba(255,255,255,.28)" strokeWidth={Math.max(1, 2.2 * sc)} />
              </g>
            );
          })}
          {/* radial glow at center */}
          <radialGradient id="coreGlow"><stop offset="0%" stopColor="rgba(255,255,255,.95)" /><stop offset="48%" stopColor="rgba(160,190,255,.45)" /><stop offset="100%" stopColor="rgba(0,0,0,0)" /></radialGradient>
          <circle cx={960} cy={548} r={118 * boost} fill="url(#coreGlow)" opacity={0.8} />
        </svg>
      )}
      {/* ghost role page collapsing */}
      {ghostOp > 0 && (
        <div style={{ position: "absolute", left: 960 - 520, top: 440, width: 1040, height: 720, borderRadius: 26, background: "#FBF7EE", border: `3px solid ${INK}`, boxShadow: "12px 16px 0 rgba(0,0,0,.4)", opacity: ghostOp, transform: `scale(${1 - 0.9 * ghostP}) rotate(${ghostP * 6}deg)`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10, overflow: "hidden" }}>
          <div style={{ width: 300, height: 100, borderRadius: 20, background: ACID, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 28, color: INK, letterSpacing: "0.08em" }}>ENTER</div>
        </div>
      )}
      {/* center ME window with spiral eyes */}
      {t >= 99.86 && (
        <div style={{ position: "absolute", left: 960 - 112, top: 548 - 72 - 36, width: 224, height: 144, borderRadius: 20, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 7, boxShadow: `0 0 0 4px rgba(255,255,255,${0.2 * energy}), 0 12px 0 rgba(0,0,0,.4)`, transform: `scale(${centerBounce * (0.7 + 0.3 * easeOutBack(seg(t, 99.9, 100.25), 1.2))})`, zIndex: 15 }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 12, background: "#F8F1E6", border: `2px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ height: 30, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", display: "flex", alignItems: "center", padding: "0 10px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, color: INK }}>me</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
              {[0, 1].map((k) => (
                <div key={k} style={{ width: 58, height: 58, transform: `rotate(${(t - 100) * (k === 0 ? 330 : -280)}deg)` }}>
                  <svg width="58" height="58" viewBox="-32 -30 64 60"><path d={spiralD} fill="none" stroke={k === 0 ? COBALT : ROSE} strokeWidth={4.6} strokeLinecap="round" /></svg>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={960} y={800} age={t - pressT} color={ACID} maxRadius={150} />
      </div>
      <CCursor x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I09 : vibrations on a 16 × 9 dot matrix                              */
/* ================================================================== */
const V_COLS = 16;
const V_ROWS = 9;
const V_X0 = 430;
const V_DX = 70;
const V_Y0 = 360;
const V_DY = 58;
const V_CX = 955;
const V_CY = 592;

const I09Vibrations: React.FC<{ t: number }> = ({ t }) => {
  const pressT = 103.95;
  const [kx, ky] = keyed2(
    t,
    [
      [103.489, 300, 592],
      [103.78, 955, 592],
      [pressT, 955, 592],
      [104.3, 955, 592],
      [104.55, 955, 592],
      [104.95, 760, 592],
      [105.35, 1160, 592],
      [105.75, 800, 592],
      [106.15, 1220, 592],
      [106.32, 1000, 592],
      [106.65, 960, 592],
      [107.1, 955, 592],
    ],
    easeInOutCubic
  );
  const active = t >= pressT;
  const srcX = active ? kx : V_CX;
  const srcY = active ? ky : V_CY;
  const dragEnv = easeInOutCubic(seg(t, 104.45, 104.7)) * (1 - easeInOutCubic(seg(t, 106.3, 106.55)));
  const conv = easeInCubic(seg(t, 106.52, 107.2));
  const flash = dragEnv * (0.85 + 0.15 * Math.sin(t * 12));
  const releaseP = 1 - seg(t, 106.28, 106.5);
  const pressed = near(t, pressT, 0.07) || dragEnv > 0.3;
  const tp = Math.max(0, t - pressT);
  const R1 = (tp * 540) % 840;
  const R2 = (R1 + 190) % 840;
  const tagKick = t >= pressT ? 1 + 0.09 * Math.exp(-(t - pressT) / 0.2) * Math.abs(Math.cos((t - pressT) * 24)) + 0.06 * dragEnv * Math.abs(Math.sin((t - pressT) * 12)) : 1;

  const dots: React.ReactNode[] = [];
  if (t >= 103.489) {
    for (let r = 0; r < V_ROWS; r++) {
      for (let c = 0; c < V_COLS; c++) {
        const ox = V_X0 + c * V_DX;
        const oy = V_Y0 + r * V_DY;
        const d = Math.hypot(ox - srcX, oy - srcY);
        let h = 0;
        if (active) {
          const front = tp * 540;
          h += Math.exp(-Math.pow((d - front) / 92, 2)) * Math.exp(-front / 1200) * 88 * Math.cos((d - front) * 0.085);
          h += dragEnv * 56 * Math.exp(-d / 500) * Math.sin(d * 0.055 - (t - 104.5) * 13.2);
          h += Math.exp(-d / 120) * Math.exp(-tp / 0.18) * 38 * Math.cos(tp * 28);
        }
        h *= (1 - 0.9 * conv);
        const hot = clamp(Math.abs(h) / 68, 0, 1);
        const dx = lerp(ox, V_CX, conv * 0.97);
        const dy = lerp(oy - h, V_CY, conv * 0.97);
        const rr = 13.2 * (1 + 0.34 * hot) * (1 - 0.82 * conv);
        const fill = hot > 0.62 ? ACID : hot > 0.3 ? "#BFD2FF" : IVORY;
        dots.push(<circle key={`${r}-${c}`} cx={dx} cy={dy} r={Math.max(0.6, rr)} fill={fill} opacity={0.52 + 0.48 * hot} />);
      }
    }
  }
  return (
    <AbsoluteFill style={{ background: "#05060A", overflow: "hidden" }}>
      {/* deep violet-blue swell */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${srcX}px ${srcY}px, rgba(104,72,214,.78) 0%, rgba(46,32,116,.5) 34%, rgba(9,9,28,.25) 62%, rgba(5,6,10,0) 82%)`, opacity: flash }} />
      <div style={{ position: "absolute", left: 52, top: 46, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: IVORY, opacity: 0.34 }}>VIBRATION ARRAY / 16 × 9</div>
      {/* ME tag */}
      <div style={{ position: "absolute", left: 960 - 102, top: 168, width: 204, height: 62, borderRadius: 20, background: "#151924", border: "2px solid rgba(242,237,225,.55)", boxShadow: "0 0 28px rgba(140,160,255,.18)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${tagKick})`, zIndex: 20 }}>
        <MeChip face={t >= 104.9 ? "^_^" : "•_•"} size={38} />
        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: IVORY }}>me</span>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: ACID, opacity: 0.4 + 0.6 * Math.min(1, Math.abs(flash) + (t >= pressT ? 0.4 : 0)) }} />
      </div>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 10 }}>
        {active && releaseP > 0 && (
          <>
            <circle cx={srcX} cy={srcY} r={R1} fill="none" stroke={IVORY} strokeWidth={2.6} opacity={0.42 * (1 - R1 / 840) * releaseP} />
            <circle cx={srcX} cy={srcY} r={R2} fill="none" stroke={COBALT} strokeWidth={2.2} opacity={0.34 * (1 - R2 / 840) * releaseP} />
          </>
        )}
        {dots}
        {/* center gather point */}
        {conv > 0.1 && <circle cx={V_CX} cy={V_CY} r={22 * conv} fill="#020308" stroke="rgba(242,237,225,.25)" strokeWidth={2} />}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 66, textAlign: "center", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.16em", color: IVORY, opacity: 0.3 + 0.3 * dragEnv }}>{dragEnv > 0.25 ? "HOLD / FEEL THE ROWS" : active ? "TOUCH / VIBRATE" : ""}</div>
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={V_CX} y={V_CY} age={t - pressT} color={IVORY} maxRadius={128} />
      </div>
      <CCursor x={kx} y={ky} pressed={pressed} fill={INK} stroke={IVORY} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I10 : finally completion                                             */
/* ================================================================== */
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r];
  const p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r];
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
};

const PopDock: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const pops = [0, 1, 2, 3].map((i) => easeOutBack(seg(t, start + i * 0.085, start + 0.3 + i * 0.085), 1.5));
  const bgP = easeOutCubic(seg(t, start - 0.12, start + 0.12));
  return (
    <div style={{ position: "absolute", left: 698, top: 984, width: 524, height: 82, zIndex: 36, opacity: bgP, transform: `scale(${0.9 + 0.1 * bgP})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(247,243,234,.96)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
      {[
        { x: 48, n: <FolderSm size={56} /> },
        { x: 174, n: <TerminalSm size={56} /> },
        { x: 300, n: <MusicSm size={56} /> },
      ].map((it, i) => (
        <div key={i} style={{ position: "absolute", left: it.x, top: 11, width: 56, height: 56, transform: `translateY(${(1 - Math.min(1.2, pops[i])) * 34}px) scale(${clamp(pops[i], 0, 1.2)})`, opacity: clamp(pops[i] * 2) }}>{it.n}</div>
      ))}
      <div style={{ position: "absolute", left: 426, top: 11, width: 56, height: 56, borderRadius: 14, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK, transform: `translateY(${(1 - Math.min(1.2, pops[3])) * 34}px) scale(${clamp(pops[3], 0, 1.2)})`, opacity: clamp(pops[3] * 2) }}>&gt;_&lt;</div>
    </div>
  );
};

const I10Completion: React.FC<{ t: number }> = ({ t }) => {
  const warmP = easeOutCubic(seg(t, 107.72, 108.42));
  const cy = lerp(592, 538, easeInOutCubic(seg(t, 107.22, 107.62)));
  const radius = lerp(150, 108, easeOutCubic(seg(t, 107.24, 107.72)));
  const fillP = easeInOutCubic(seg(t, 107.76, 108.46));
  const ringFade = 1 - easeInCubic(seg(t, 108.54, 108.88));
  const badgeP = easeOutBack(seg(t, 108.22, 108.62), 1.7);
  const pRaw = easeOutBack(seg(t, 108.3, 108.74), 1.2);
  const p = clamp(pRaw, 0, 1.12);
  const win = { x: lerp(900, 580, p), y: lerp(468, 286, p), w: lerp(120, 760, p), h: lerp(86, 500, p) };
  const labelP = easeOutBack(seg(t, 108.84, 109.3), 1.15);
  const labelX = lerp(960, 1292, labelP);
  const labelY = lerp(538, 282, labelP);
  const badgeGlow = 0.55 + 0.2 * Math.sin((t - 109) * 2.4);

  const [kx, ky] = keyed2(
    t,
    [
      [107.22, 955, 592],
      [107.45, 1014, 566],
      [108.0, 1040, 556],
      [108.55, 1010, 560],
      [109.1, 1008, 558],
      [110.55, 1008, 558],
      [110.85, 1088, 558],
    ],
    easeInOutCubic
  );
  const segs: React.ReactNode[] = [];
  for (let k = 0; k < 12; k++) {
    const span = (Math.PI * 2) / 12;
    const gap = 0.045;
    const a0 = -Math.PI / 2 + k * span + gap / 2;
    const a1 = a0 + span - gap;
    segs.push(<path key={`b${k}`} d={arcPath(960, cy, radius, a0, a1)} fill="none" stroke={warmP > 0.4 ? "rgba(8,8,10,.15)" : "rgba(242,237,225,.2)"} strokeWidth={17} strokeLinecap="round" />);
    const lit = clamp(fillP * 12 - k, 0, 1);
    if (lit > 0.01) segs.push(<path key={`f${k}`} d={arcPath(960, cy, radius, a0, a0 + (a1 - a0) * lit)} fill="none" stroke={k % 2 === 0 ? COBALT : RED} strokeWidth={17} strokeLinecap="round" />);
  }
  return (
    <AbsoluteFill style={{ background: "#05060A", overflow: "hidden" }}>
      {/* warm desk returns */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, opacity: warmP }}>
        <Desk icons={0} dock={0} topbar={1} rightLabel="COMPLETION / 100%" />
      </div>
      {/* soft completion glow */}
      <div style={{ position: "absolute", left: 960 - 360, top: cy - 360, width: 720, height: 720, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,240,200,.55) 0%, rgba(255,240,200,.16) 42%, rgba(255,240,200,0) 70%)", opacity: 0.5 + 0.5 * warmP, zIndex: 4 }} />
      {/* ring */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 8, opacity: ringFade, transform: `scale(${1 + 0.16 * (1 - ringFade)})`, transformOrigin: `960px ${cy}px` }}>
        {warmP < 0.45 && <circle cx={960} cy={cy} r={radius} fill="none" stroke="rgba(242,237,225,.14)" strokeWidth={17} />}
        {segs}
        <circle cx={960} cy={cy} r={radius + 26} fill="none" stroke={COBALT} strokeWidth={2} opacity={0.3 * fillP} />
        {Array.from({ length: 24 }).map((_, k) => {
          const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
          const r0 = radius + 32;
          return <line key={k} x1={960 + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={960 + Math.cos(a) * (r0 + (k % 4 === 0 ? 12 : 6))} y2={cy + Math.sin(a) * (r0 + (k % 4 === 0 ? 12 : 6))} stroke={warmP > 0.4 ? INK : IVORY} strokeWidth={2} opacity={0.32 * fillP} />;
        })}
        {/* black core */}
        {badgeP < 1 && <circle cx={960} cy={cy} r={22 * (1 - 0.1 * clamp(badgeP, 0, 1))} fill="#020308" />}
      </svg>
      {/* badge */}
      {t >= 108.2 && (
        <div style={{ position: "absolute", left: 960 - 42, top: cy - 42, width: 84, height: 84, borderRadius: "50%", background: CHROME_GRAD, border: `4px solid ${INK}`, boxShadow: `0 8px 0 rgba(8,8,10,.3), 0 0 0 ${10 + 5 * badgeGlow}px rgba(43,75,255,${0.18 * badgeGlow}), 0 0 ${30 + 20 * badgeGlow}px rgba(255,255,255,.35)`, transform: `scale(${badgeP})`, zIndex: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="48" height="42" viewBox="0 0 48 42"><path d="M 6 22 L 18 34 L 42 6" fill="none" stroke={COBALT} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      )}
      {/* ME window pops around the badge */}
      {t >= 108.3 && (
        <IWin
          x={win.x}
          y={win.y}
          w={win.w}
          h={win.h}
          bright={0.45 + 0.55 * clamp(pRaw)}
          title={
            <>
              <MeChip face="^_^" size={44} />
              <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
              <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
              <div style={{ width: 30, height: 30, borderRadius: 9, background: COBALT, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="18" height="16" viewBox="0 0 18 16"><path d="M 2 8 L 7 13 L 16 2" fill="none" stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>complete</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: COBALT }}>ALL HELD / 100%</div>
            </>
          }
          bodyStyle={{ background: "#FFFBF2" }}
        >
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.04) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
          <svg width="100%" height="100%" viewBox="0 0 732 414" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
            {[86, 130, 174, 218, 262, 306].map((r, k) => <circle key={k} cx={366} cy={236} r={r} fill="none" stroke={k % 2 === 0 ? "rgba(43,75,255,.13)" : "rgba(255,138,154,.2)"} strokeWidth={2} strokeDasharray={k % 2 === 0 ? "6 9" : undefined} />)}
          </svg>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(255,245,214,.55) 0%, rgba(255,245,214,0) 56%)" }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", width: 12, height: 12, borderRadius: 6, background: i % 2 === 0 ? COBALT : ROSE, left: 366 + Math.cos((i / 4) * Math.PI * 2 + 0.6) * 262 - 6, top: 236 + Math.sin((i / 4) * Math.PI * 2 + 0.6) * 262 - 6, opacity: fillP > 0.85 ? 0.9 : 0.25 }} />
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 14 }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: i < Math.round(fillP * 12) ? (i % 2 === 0 ? COBALT : RED) : "rgba(8,8,10,.13)" }} />)}
          </div>
        </IWin>
      )}
      {/* COMPLETION 100% sticker flies to window top-right */}
      {t >= 108.84 && (
        <div style={{ position: "absolute", left: labelX - 124, top: labelY - 23, width: 248, height: 46, zIndex: 50, opacity: clamp(labelP * 2.4), transform: `scale(${0.55 + 0.45 * clamp(labelP, 0, 1.08)}) rotate(${lerp(-8, 1.5, clamp(labelP, 0, 1))}deg)`, borderRadius: 14, background: INK, border: `2px solid ${IVORY}`, boxShadow: "0 0 0 3px rgba(8,8,10,.22), 0 8px 0 rgba(8,8,10,.2)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: ACID, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="14" height="12" viewBox="0 0 14 12"><path d="M 2 6 L 6 10 L 12 2" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.09em", color: IVORY }}>COMPLETION 100%</span>
        </div>
      )}
      <PopDock t={t} start={108.46} />
      <CCursor x={kx} y={ky} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I11 : you have left                                                  */
/* ================================================================== */
const MiniMemento: React.FC<{ kind: "heart" | "eggplant" | "tomato" | "cat" | "halo"; droop?: number }> = ({ kind, droop = 0 }) => {
  const common = { width: 56, height: 56, viewBox: "0 0 64 64" } as const;
  if (kind === "heart") {
    return (
      <svg {...common}>
        <path d="M 32 55 C 10 40 6 24 17 15 C 24 9 30 13 32 19 C 34 13 40 9 47 15 C 58 24 54 40 32 55 Z" fill="#FF8A9A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 21 21 C 24 17 28 17 30 21" fill="none" stroke="rgba(255,255,255,.72)" strokeWidth={3} strokeLinecap="round" />
        <path d="M 32 55 C 24 48 21 38 23 29 C 27 38 31 44 39 49 Z" fill="#E45F77" opacity={0.55} />
      </svg>
    );
  }
  if (kind === "eggplant") {
    return (
      <svg {...common}>
        <g transform="rotate(-16 32 34)">
          <path d="M 32 9 C 44 10 50 24 48 36 C 46 52 37 60 28 58 C 18 56 12 44 15 30 C 18 17 24 10 32 9 Z" fill="#8A5CC9" stroke={INK} strokeWidth={3} />
          <path d="M 38 12 C 46 20 48 34 45 44 C 43 52 37 57 30 58 C 37 47 39 28 36 14 Z" fill="#5F388F" opacity={0.8} />
          <path d="M 24 13 L 18 7 L 30 9 L 42 6 L 39 14 Z" fill="#5A9B58" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M 23 24 C 25 19 29 16 34 15" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      </svg>
    );
  }
  if (kind === "tomato") {
    return (
      <svg {...common}>
        <circle cx={32} cy={36} r={21} fill="#F25C43" stroke={INK} strokeWidth={3} />
        <path d="M 32 15 C 44 15 53 24 53 37 C 53 49 43 57 32 57 C 40 48 42 28 35 17 Z" fill="#C73727" opacity={0.8} />
        <path d="M 32 16 L 23 10 L 29 17 L 41 10 L 36 18 Z" fill="#5A9B58" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M 22 28 C 24 24 28 22 31 21" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={3.4} strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "cat") {
    return (
      <svg {...common}>
        <g transform={`rotate(${droop * 46} 17 26)`}>
          <path d="M 10 32 L 7 12 L 24 22 Z" fill="#D9B484" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 12 27 L 11 18 L 19 23 Z" fill="#F0B9AE" />
        </g>
        <g transform={`rotate(${-droop * 46} 47 26)`}>
          <path d="M 54 32 L 57 12 L 40 22 Z" fill="#D9B484" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 52 27 L 53 18 L 45 23 Z" fill="#F0B9AE" />
        </g>
        <path d="M 12 38 C 12 24 21 18 32 18 C 43 18 52 24 52 38 C 52 51 43 57 32 57 C 21 57 12 51 12 38 Z" fill="#E3C092" stroke={INK} strokeWidth={3} />
        <path d="M 32 20 V 28 M 24 22 L 26 28 M 40 22 L 38 28" stroke="#7A5333" strokeWidth={3.2} strokeLinecap="round" />
        {droop > 0.3 ? (
          <>
            <path d="M 20 38 Q 24 41 28 38 M 36 38 Q 40 41 44 38" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={23} cy={38} r={3.2} fill={INK} />
            <circle cx={41} cy={38} r={3.2} fill={INK} />
            <circle cx={22} cy={37} r={1.1} fill={IVORY} />
            <circle cx={40} cy={37} r={1.1} fill={IVORY} />
          </>
        )}
        <path d="M 29 44 L 35 44 L 32 47 Z" fill={ROSE} stroke={INK} strokeWidth={1.6} />
        <path d="M 32 47 Q 28 51 25 49 M 32 47 Q 36 51 39 49" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx={32} cy={32} r={17} fill="none" stroke={COBALT} strokeWidth={4.5} />
      <circle cx={32} cy={32} r={22} fill="none" stroke={ROSE} strokeWidth={1.6} strokeDasharray="3 5" />
      {Array.from({ length: 8 }).map((_, k) => {
        const a = (k / 8) * Math.PI * 2;
        return <line key={k} x1={32 + Math.cos(a) * 24} y1={32 + Math.sin(a) * 24} x2={32 + Math.cos(a) * 29} y2={32 + Math.sin(a) * 29} stroke={COBALT} strokeWidth={2.4} strokeLinecap="round" />;
      })}
      <circle cx={32} cy={32} r={4.5} fill={ACID} stroke={INK} strokeWidth={2} />
    </svg>
  );
};

const TinyCheckBadge: React.FC<{ s?: number }> = ({ s = 74 }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: `0 5px 0 rgba(8,8,10,.22), 0 0 0 8px rgba(43,75,255,.12)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={s * 0.56} height={s * 0.48} viewBox="0 0 48 42"><path d="M 6 22 L 18 34 L 42 6" fill="none" stroke={COBALT} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

const CompletionSlotBadge: React.FC = () => (
  <div style={{ width: 214, height: 40, borderRadius: 12, background: INK, border: `2px solid ${IVORY}`, boxShadow: "0 4px 0 rgba(8,8,10,.2)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
    <div style={{ width: 21, height: 21, borderRadius: 11, background: ACID, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="13" height="11" viewBox="0 0 14 12"><path d="M 2 6 L 6 10 L 12 2" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
    <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.06em", color: IVORY }}>COMPLETION 100%</span>
  </div>
);

const TRAY = { x: 500, y: 864, w: 920, h: 100 };
const SLOTS = [
  { x: 527, w: 116, kind: "heart" as const },
  { x: 651, w: 116, kind: "eggplant" as const },
  { x: 775, w: 116, kind: "tomato" as const },
  { x: 899, w: 116, kind: "cat" as const },
  { x: 1023, w: 116, kind: "halo" as const },
  { x: 1147, w: 246, kind: "badge" as const },
];
// Five "you have left" lines (cue72-76) -> five memento drops.
// Authored times below map through syncTime() to actual audio times ≈111.55/112.70/113.55/114.40/115.20.
const DROPS = [111.45, 112.56, 113.42, 114.28, 115.09];

const I11Leaving: React.FC<{ t: number }> = ({ t }) => {
  const decay = DROPS.reduce((a, d) => a + seg(t, d, d + 0.4), 0) / DROPS.length;
  const jolts = DROPS.map((d) => {
    const tau = t - d;
    return tau >= 0 ? 5.2 * Math.exp(-tau / 0.11) * Math.sin(tau * 48) : 0;
  });
  const trayJ = jolts.reduce((a, b) => a + b, 0) * 0.35;
  const face = t < DROPS[0] ? "^_^" : t < DROPS[1] ? "o_o" : t < DROPS[2] ? "^_^" : t < DROPS[3] ? "o_o" : t < DROPS[4] ? "^_^" : "._.";
  const hoverOp = 0.62 * (1 - easeOutCubic(seg(t, 111.0, 111.58)));
  const dropCount = DROPS.filter((d) => t >= d).length;

  const [kx, ky] = keyed2(
    t,
    [
      [110.9, 1088, 558],
      [110.97, 1088, 558],
      [111.32, 1380, 552],
      [111.8, 1995, 472],
      [112.4, 2150, 470],
    ],
    easeInOutCubic
  );
  const cursorOp = 1 - seg(t, 111.66, 111.82);

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, filter: `grayscale(${0.42 * decay}) brightness(${1 - 0.05 * decay})` }}>
        <Desk rightLabel="AFTER COMPLETION" />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "rgba(66,74,90,.16)", opacity: decay, zIndex: 6, pointerEvents: "none" }} />
      {/* ME window */}
      <IWin
        x={580}
        y={250}
        w={760}
        h={500}
        z={22}
        bright={0.36 - 0.22 * decay}
        title={
          <>
            <MeChip face={face} size={44} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ width: 30, height: 30, borderRadius: 9, background: COBALT, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.65 + 0.35 * (1 - decay) }}>
              <svg width="18" height="16" viewBox="0 0 18 16"><path d="M 2 8 L 7 13 L 16 2" fill="none" stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>complete</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: INK, opacity: 0.5 }}>HELD / {5 - dropCount} OF 5</div>
          </>
        }
        bodyStyle={{ background: "#FFFBF2" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.04) 1px, transparent 1px)", backgroundSize: "42px 42px", opacity: 1 - 0.4 * decay }} />
        <svg width="100%" height="100%" viewBox="0 0 732 414" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          {[90, 136, 182, 228, 274].map((r, k) => <circle key={k} cx={366} cy={226} r={r} fill="none" stroke={k % 2 === 0 ? `rgba(43,75,255,${0.13 - 0.04 * decay})` : `rgba(255,138,154,${0.2 - 0.08 * decay})`} strokeWidth={2} strokeDasharray={k % 2 === 0 ? "6 9" : undefined} />)}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.7 + 0.3 * (1 - decay) }}>
          <TinyCheckBadge s={84} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: INK, opacity: 0.32 + 0.15 * decay }}>{t < 111.0 ? "ALL TOGETHER / ALL HELD" : dropCount === 0 ? "YOU ARE STILL HERE" : dropCount < 5 ? "HOLDING WHAT IS LEFT" : "STILL HOLDING"}</div>
      </IWin>
      {/* hover outline fades as YOU leaves */}
      {hoverOp > 0 && (
        <div style={{ position: "absolute", left: 570, top: 240, width: 780, height: 520, borderRadius: 30, border: `4px solid ${COBALT}`, boxShadow: "0 0 0 6px rgba(43,75,255,.18)", opacity: hoverOp, zIndex: 24, pointerEvents: "none" }} />
      )}
      {/* memento tray */}
      <div style={{ position: "absolute", left: TRAY.x, top: TRAY.y + trayJ, width: TRAY.w, height: TRAY.h, zIndex: 35 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "linear-gradient(180deg,#F7F2E8,#E9E1D2)", border: `2.5px solid ${INK}`, boxShadow: `6px 8px 0 rgba(8,8,10,${0.2 - 0.05 * decay}), 0 0 0 ${4 * decay}px rgba(120,128,140,.12)`, opacity: 1 - 0.08 * decay }} />
        <div style={{ position: "absolute", left: 28, top: 7, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: INK, opacity: 0.38 }}>KEPT FOR YOU / MEMENTO TRAY</div>
        {SLOTS.slice(0, 5).map((slot, i) => {
          const d = DROPS[i];
          const applied = t >= d;
          const j = jolts[i];
          const ft = t - d - 0.08;
          const localX = slot.x - TRAY.x;
          const isHalo = slot.kind === "halo";
          const falls = !isHalo;
          const yOff = falls && ft > 0 ? 1300 * ft * ft : 0;
          const rot = falls && ft > 0 ? (i % 2 === 0 ? -1 : 1) * ft * 120 : 0;
          const iconOp = falls && ft > 0 ? clamp(1 - seg(ft, 0.34, 0.52)) : 1;
          const droop = slot.kind === "cat" ? easeOutCubic(seg(t, d - 0.27, d)) : 0;
          // halo special
          const shrink = isHalo && t >= d ? seg(t, d, d + 0.22) : 0;
          const suck = isHalo && t >= d + 0.2 ? seg(t, d + 0.2, d + 0.44) : 0;
          const haloScale = isHalo ? (1 - 0.82 * shrink) * (1 - 0.2 * suck) : 1;
          const haloOp = isHalo ? 1 - seg(suck, 0.35, 1) : 1;
          const haloY = 10 * suck;
          const empty = falls ? applied : t >= d + 0.4;
          return (
            <div key={i} style={{ position: "absolute", left: localX, top: 26, width: slot.w, height: 64, borderRadius: 14, background: "#E9E1D3", border: "1.5px solid rgba(8,8,10,.26)", boxShadow: "inset 0 3px 0 rgba(0,0,0,.07)", transform: `translateY(${j}px)` }}>
              {empty && (
                <div style={{ position: "absolute", inset: 7, borderRadius: 9, border: "2px dashed rgba(8,8,10,.24)", background: "rgba(255,255,255,.18)" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 7, display: "flex", flexDirection: "column", alignItems: "center", gap: 1, color: "#A82E52", fontFamily: FONT_MONO, fontWeight: 700 }}>
                    <span style={{ fontSize: 13, letterSpacing: "0.12em", opacity: 0.86 }}>LEFT</span>
                    <span style={{ fontFamily: "'Microsoft YaHei', 'Noto Sans SC', sans-serif", fontSize: 9, letterSpacing: "0.08em", opacity: 0.68 }}>离开</span>
                  </div>
                </div>
              )}
              {!(falls && ft > 0.52) && haloOp > 0 && (
                <div style={{ position: "absolute", left: slot.w / 2 - 28, top: 4, width: 56, height: 56, display: "flex", alignItems: "center", justifyContent: "center", filter: applied ? (isHalo ? "grayscale(0.75)" : "grayscale(1)") : undefined, opacity: iconOp * haloOp, transform: isHalo ? `translateY(${haloY}px) scale(${haloScale})` : `translateY(${yOff}px) rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
                  {slot.kind !== "badge" && <MiniMemento kind={slot.kind} droop={droop} />}
                </div>
              )}
              {slot.kind === "cat" && t >= d + 0.08 && t < d + 0.4 && (
                <div style={{ position: "absolute", left: slot.w / 2 + 22, top: 24, opacity: 1 - seg(t, d + 0.08, d + 0.4), transform: `rotate(${16 * Math.sin((t - d - 0.08) * 28)}deg)` }}>
                  <svg width="40" height="30" viewBox="0 0 40 30"><path d="M 4 22 C 14 6 28 6 36 20" fill="none" stroke="#9C9488" strokeWidth={6} strokeLinecap="round" /></svg>
                </div>
              )}
            </div>
          );
        })}
        {/* completion badge slot */}
        <div style={{ position: "absolute", left: SLOTS[5].x - TRAY.x, top: 26, width: SLOTS[5].w, height: 64, borderRadius: 14, background: "#F1EADC", border: `2px solid ${INK}`, boxShadow: "inset 0 3px 0 rgba(0,0,0,.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CompletionSlotBadge />
        </div>
      </div>
      <CCursor x={kx} y={ky} opacity={cursorOp} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* I12 : isolation                                                      */
/* ================================================================== */
const I12Isolation: React.FC<{ t: number }> = ({ t }) => {
  const conv = easeInOutCubic(seg(t, 115.82, 116.38));
  const rise = easeOutCubic(seg(t, 115.79, 116.14));
  const iso = easeOutCubic(seg(t, 116.22, 116.64));
  const leftOp = 1 - seg(t, 115.96, 116.36);
  const swW = 56 + 470 * rise;
  const swH = 270 * rise;
  const badgeX = 1268;
  return (
    <AbsoluteFill style={{ background: "#030407", overflow: "hidden" }}>
      {/* everything from the previous shot gets pulled into the centre */}
      {leftOp > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: leftOp, transform: `scale(${1 - 0.84 * conv})`, transformOrigin: "960px 540px", filter: `grayscale(${0.4 + 0.4 * conv}) brightness(${1 - 0.35 * conv})` }}>
          <Desk rightLabel="AFTER COMPLETION" />
          <IWin
            x={580}
            y={250}
            w={760}
            h={500}
            bright={0.2}
            title={
              <>
                <MeChip face="._." size={44} />
                <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
                <div style={{ width: 30, height: 30, borderRadius: 9, background: "#8F98A6", border: `2px solid ${INK}` }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>complete</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: INK, opacity: 0.5 }}>HELD / 1 OF 5</div>
              </>
            }
            bodyStyle={{ background: "#F4F0E8" }}
          >
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.04) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <TinyCheckBadge s={84} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: INK, opacity: 0.42 }}>STILL HOLDING</div>
          </IWin>
          {/* tray */}
          <div style={{ position: "absolute", left: TRAY.x, top: TRAY.y, width: TRAY.w, height: TRAY.h, zIndex: 35 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "linear-gradient(180deg,#EDE7DC,#DCD5C8)", border: `2.5px solid ${INK}`, boxShadow: "6px 8px 0 rgba(8,8,10,.2)" }} />
            {SLOTS.slice(0, 4).map((slot, i) => (
              <div key={i} style={{ position: "absolute", left: slot.x - TRAY.x, top: 26, width: slot.w, height: 64, borderRadius: 14, background: "#DDD7CC", border: "1.5px solid rgba(8,8,10,.24)", boxShadow: "inset 0 3px 0 rgba(0,0,0,.07)" }}>
                <div style={{ position: "absolute", inset: 7, borderRadius: 9, border: "2px dashed rgba(8,8,10,.22)" }} />
              </div>
            ))}
            <div style={{ position: "absolute", left: SLOTS[4].x - TRAY.x, top: 26, width: SLOTS[4].w, height: 64, borderRadius: 14, background: "#F1EADC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CompletionSlotBadge />
            </div>
          </div>
        </div>
      )}
      {/* black rectangle swallows the last badge */}
      {t >= 115.79 && rise > 0 && t < 116.4 && (
        <div style={{ position: "absolute", left: badgeX - swW / 2, top: 954 - swH, width: swW, height: swH, background: "#030407", border: "2px solid #030407", borderRadius: 4, zIndex: 60, opacity: 1 - seg(t, 116.24, 116.38), transform: `scale(${1 - 0.84 * conv})`, transformOrigin: `${960 - (badgeX - swW / 2)}px ${540 - (954 - swH)}px`, boxShadow: "0 0 0 4px rgba(3,4,7,.25)" }} />
      )}
      {/* isolated ME window in the dark */}
      {t >= 116.22 && (
        <div style={{ position: "absolute", left: 700, top: 370, width: 520, height: 340, zIndex: 40, opacity: iso, transform: `scale(${0.93 + 0.07 * iso})`, borderRadius: 23, background: "linear-gradient(180deg,#4A5364 0%,#2D3544 34%,#171C25 78%,#0D1016 100%)", border: "3px solid #05070B", padding: 9, boxShadow: "inset 0 2px 0 rgba(205,220,250,.20), inset 0 -2px 0 rgba(0,0,0,.4), 0 2px 0 rgba(160,175,205,.12), 0 18px 40px rgba(0,0,0,.55)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 15, background: "#0A0D14", border: "2px solid #03050A", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 54, boxSizing: "border-box", background: "linear-gradient(180deg,#2B3342,#1B202B)", borderBottom: "2px solid #03050A", display: "flex", alignItems: "center", padding: "0 16px", gap: 12, zIndex: 6 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(180deg,#8D97A8,#566071)", border: "2px solid #05070C", boxShadow: "inset 0 -3px 0 rgba(0,0,0,.28)", position: "relative", flexShrink: 0 }}>
                <svg width="38" height="38" viewBox="0 0 38 38"><circle cx={13} cy={17} r={2.7} fill="#10141C" /><circle cx={25} cy={17} r={2.7} fill="#10141C" /><line x1={14} y1={27} x2={24} y2={27} stroke="#10141C" strokeWidth={2.6} strokeLinecap="round" /></svg>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: "#AEB9C9", letterSpacing: "0.03em" }}>me</div>
              <div style={{ width: 1.5, height: 26, background: "rgba(170,185,210,.22)" }} />
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.1em", color: "#63708A" }}>ISOLATED</div>
              <div style={{ flex: 1 }} />
              <div style={{ width: 10, height: 10, borderRadius: 5, background: "#4C5669", border: "1.5px solid #06080D" }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 54, bottom: 0, overflow: "hidden", background: "#0A0D14" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(140,165,210,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(140,165,210,.055) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
              <svg width="100%" height="100%" viewBox="0 0 500 282" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
                <defs><radialGradient id="isoGlow"><stop offset="0%" stopColor="rgba(100,125,180,.20)" /><stop offset="60%" stopColor="rgba(60,80,120,.06)" /><stop offset="100%" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>
                <ellipse cx={250} cy={140} rx={210} ry={150} fill="url(#isoGlow)" />
                {[44, 76, 108, 140].map((r, k) => <circle key={k} cx={250} cy={138} r={r} fill="none" stroke="rgba(150,175,220,.15)" strokeWidth={1.6} strokeDasharray={k % 2 === 0 ? "4 8" : undefined} />)}
                <circle cx={250} cy={138} r={22} fill="rgba(150,175,220,.09)" stroke="rgba(160,185,230,.22)" strokeWidth={1.6} />
                <path d="M 241 138 L 248 145 L 260 131" fill="none" stroke="rgba(170,195,240,.30)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.18em", color: "#586480", opacity: 0.8 }}>NO ACTIVE SESSION</div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* placeholders: later shots are filled in below */
const IPlaceholder: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: FONT_MONO, color: IVORY, fontSize: 24 }}>{label}</div>
  </AbsoluteFill>
);

export const ActI: React.FC = () => {
  useMeosFonts("act-i-fonts");
  const frame = useCurrentFrame();
  const t = ACT_I_START + frame / FPS;
  let body: React.ReactNode;
  if (t < I4) body = <CarouselI t={t} />;
  else if (t < I5) body = <I04God t={t} />;
  else if (t < I6) body = <I05Gender t={t} />;
  else if (t < I7) body = <I06DayNight t={t} />;
  else if (t < I8) body = <I07Role t={t} />;
  else if (t < I9) body = <I08Trance t={t} />;
  else if (t < I10) body = <I09Vibrations t={t} />;
  else if (t < I11) body = <I10Completion t={t} />;
  else if (t < I12) body = <I11Leaving t={t} />;
  else body = <I12Isolation t={t} />;
  return (
    <>
      <style>{fontFaceCss()}</style>
      {body}
    </>
  );
};
