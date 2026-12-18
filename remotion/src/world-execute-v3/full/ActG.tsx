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
import { G04A, G04C } from "./G04Variants";
import { syncTime } from "./audioSyncMap.generated";

const FPS = 60;
export const ACT_G_START = 29.709;
export const ACT_G_END = 47.672;
export const ACT_G_FRAMES = Math.round(ACT_G_END * 60) - Math.round(ACT_G_START * 60); // 1077

const G1 = 29.709;
const G2 = 33.412;
const G3 = 37.067;
const G4 = 40.706;
const G5 = 44.452;
const GEND = 47.672;

const LAB = { x: 150, y: 140, w: 1620, h: 800 };
const BODY = { x: 162, y: 212, w: 1596, h: 718 };
const CANVAS = { x: 246, y: 222, w: 1490, h: 698 };
const CX = 990;
const CY = 560;
const W4 = { x: 210, y: 185, w: 1220, h: 670, y0: 185 };
const W5 = { x: 330, y: 195, w: 1260, h: 665 };
const BEAM_X = 1580;
const TOOL_X = 204;
const TOOL_Y = [262, 320, 378, 436];
const makeLemniscate = (cx: number, cy: number, a: number, b: number) => {
  const pts: string[] = [];
  for (let k = 0; k <= 180; k++) {
    const u = (k / 180) * Math.PI * 2;
    const d = 1 + Math.sin(u) * Math.sin(u);
    const x = cx + (a * Math.cos(u)) / d;
    const y = cy + (b * Math.sin(u) * Math.cos(u)) / d;
    pts.push(`${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};
const INF_PATH_D = makeLemniscate(960, 962, 760, 166);

/* ------------------------------------------------------------------ */
/* deterministic geometry for G01                                      */
/* ------------------------------------------------------------------ */
const VI = {
  X: 150,
  Y: 70,
  Z: 135,
};
const project = (x: number, y: number, z: number, cx = CX, cy = CY, vs = 1) => ({
  x: cx + (x - y) * VI.X,
  y: cy + ((x + y) * VI.Y - z * VI.Z) * vs,
});
const V8: [number, number, number][] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];
type P3 = [number, number, number];
const TARGET3: P3[] = (() => {
  const arr: P3[] = [];
  EDGES.forEach(([a, b]) => {
    for (let k = 0; k < 4; k++) {
      const tt = (k + 1) / 5;
      arr.push([
        lerp(V8[a][0], V8[b][0], tt),
        lerp(V8[a][1], V8[b][1], tt),
        lerp(V8[a][2], V8[b][2], tt),
      ]);
    }
  });
  arr.push(...V8);
  arr.push([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]);
  return arr; // 60
})();
const SCATTER = TARGET3.map((_, i) => {
  const ang = i * 2.3999632297 + 0.35;
  const rr = 90 + ((i * 89) % 355);
  return { x: CX + Math.cos(ang) * rr * 1.35, y: CY + Math.sin(ang) * rr * 0.64 };
});

/* wave geometry for G03 */
const WAVE_X0 = 370;
const WAVE_X1 = 1559;
const WAVE_AXIS_Y = 612;
const WAVE_AMP = 146;
const WAVE_PERIOD = 440;
const WAVE_PEAKS = [440, 880, 1320];
const waveY = (x: number) => WAVE_AXIS_Y - WAVE_AMP * Math.cos(((x - 440) * 2 * Math.PI) / WAVE_PERIOD);
const wavePath = (() => {
  const pts: string[] = [];
  for (let k = 0; k <= 140; k++) {
    const x = lerp(WAVE_X0, WAVE_X1, k / 140);
    pts.push(`${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${waveY(x).toFixed(1)}`);
  }
  return pts.join(" ");
})();

const near = (t: number, at: number, half = 0.065) => Math.abs(t - at) <= half;

const ToolIcon: React.FC<{ i: number; color: string }> = ({ i, color }) => {
  if (i === 0) {
    return (
      <svg width="34" height="34" viewBox="0 0 34 34">
        {[[8, 10], [24, 8], [13, 24], [26, 23], [5, 20]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={3.2} fill={color} />)}
      </svg>
    );
  }
  if (i === 1) {
    return (
      <svg width="34" height="34" viewBox="0 0 34 34">
        <circle cx={17} cy={17} r={11} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={17} cy={17} r={2.6} fill={color} />
        <line x1={17} y1={17} x2={26} y2={9} stroke={color} strokeWidth={2} />
      </svg>
    );
  }
  if (i === 2) {
    return (
      <svg width="34" height="34" viewBox="0 0 34 34">
        <path d="M3 17 C 7 3, 11 3, 15 17 S 23 31, 27 17 S 31 10, 32 13" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 34 34">
      <path d="M18 3 L7 19 H15 L13 31 L27 13 H18 Z" fill="none" stroke={color} strokeWidth={2.8} strokeLinejoin="round" />
    </svg>
  );
};

const GDesktop: React.FC<{ t: number; cool: number }> = ({ t, cool }) => {
  const MiniFolder = (
    <svg width="58" height="58" viewBox="0 0 56 56">
      <path d="M6 15 H22 L27 21 H50 V45 H6 Z" fill={COOL_COBALT(cool)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M6 24 H50" stroke={INK} strokeWidth={3} />
    </svg>
  );
  const MiniTerm = (
    <svg width="58" height="58" viewBox="0 0 56 56">
      <rect x={6} y={9} width={44} height={38} rx={8} fill={INK} />
      <path d="M15 22 L23 28 L15 34" fill="none" stroke={cool > 0.6 ? "#E8F1FF" : ACID} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={28} y1={35} x2={40} y2={35} stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" />
    </svg>
  );
  const MiniMusic = (
    <svg width="58" height="58" viewBox="0 0 56 56">
      <rect x={6} y={6} width={44} height={44} rx={12} fill={ROSE} stroke={INK} strokeWidth={3} />
      <path d="M23 36 V18 L38 14 V32" fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <ellipse cx={18} cy={37} rx={6} ry={4.5} fill={INK} />
      <ellipse cx={33} cy={33} rx={6} ry={4.5} fill={INK} />
    </svg>
  );
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
      <div style={{ position: "absolute", inset: 0, background: cool > 0 ? "#DCE5EF" : "transparent", opacity: cool * 0.9 }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.56 }} />
      <div style={{ position: "absolute", right: 112, top: 150, width: 600, height: 600, borderRadius: "50%", border: `2px solid ${cool > 0.5 ? "rgba(22,52,90,.22)" : "rgba(43,75,255,.18)"}` }} />
      <div style={{ position: "absolute", right: 162, top: 200, width: 500, height: 500, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.34)" }} />
      <div style={{ position: "absolute", left: 112, bottom: 150, width: 300, height: 300, borderRadius: "50%", border: "2px solid rgba(8,8,10,.11)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
        <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
        <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
        <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>{cool > 0.5 ? "DC / STABLE" : "GEOMETRY SESSION"}</div>
        <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: cool > 0.5 ? "#FFFFFF" : ACID, border: `1.5px solid ${INK}` }} />
      </div>
      {[{ x: 112, y: 170, label: "FILES", node: MiniFolder }, { x: 1728, y: 168, label: "TERMINAL", node: MiniTerm }, { x: 112, y: 748, label: "MUSIC", node: MiniMusic }].map((d) => (
        <div key={d.label} style={{ position: "absolute", left: d.x, top: d.y, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          {d.node}
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.62 }}>{d.label}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 698, top: 984, width: 524, height: 82 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: cool > 0.5 ? "rgba(240,245,252,.94)" : "rgba(248,244,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
        <div style={{ position: "absolute", left: 48, top: 11 }}>{MiniFolder}</div>
        <div style={{ position: "absolute", left: 174, top: 11 }}>{MiniTerm}</div>
        <div style={{ position: "absolute", left: 300, top: 11 }}>{MiniMusic}</div>
        <div style={{ position: "absolute", left: 426, top: 11, width: 56, height: 56, borderRadius: 14, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK }}>&gt;_&lt;</div>
      </div>
      {t <= G1 && <div style={{ position: "absolute", inset: 0, background: "transparent" }} />}
    </div>
  );
};
const COOL_COBALT = (cool: number) => (cool > 0.5 ? "#315C9C" : COBALT);

export const ActG: React.FC<{ g4Variant?: "A" | "C" }> = ({ g4Variant = "C" }) => {
  useMeosFonts("act-g-fonts");
  const frame = useCurrentFrame();
  const t = ACT_G_START + frame / FPS;

  // G05 AC -> DC happens DURING "To AC to DC" (actual audio: 45.96 -> 47.20s).
  const g5TurnStart = syncTime(46.0);
  const g5TurnEnd = syncTime(47.24);
  const g5Latch = syncTime(47.2);
  const g5Ripple = syncTime(47.3);
  const g5KnobSwing = easeInOutCubic(seg(t, g5TurnStart, g5TurnEnd));
  const g5KnobAngle = lerp(-118, 64, t < g5TurnStart ? 0 : g5KnobSwing);
  const g5KnobP = clamp((g5KnobAngle + 118) / 182, 0, 1);
  const coolP = easeInOutCubic(seg(t, syncTime(46.15), syncTime(47.15)));

  /* ---------------- cursor path ---------------- */
  const [kx, ky] = keyed2(
    t,
    [
      [29.709, 712, 440],
      [29.9, 990, 560],
      [30.28, 1010, 635],
      [30.52, 700, 372],
      [30.72, 820, 425],
      [31.04, 1292, 800],
      [31.22, 1292, 800],
      [31.6, 1400, 780],
      [31.78, 1574, 768],
      [31.92, 1574, 768],
      [32.55, 1574, 552],
      [32.82, 1450, 700],
      [33.12, 1360, 660],
      [33.4, 1250, 640],
      [33.62, 202, 328],
      [33.72, 202, 328],
      [34.02, 760, 690],
      [34.5, 1000, 700],
      [34.74, 1171, 530],
      [34.9, 1171, 530],
      [36.05, 1524, 790],
      [36.3, 1380, 800],
      [36.72, 600, 700],
      [37.05, 510, 640],
      [37.42, 300, 282],
      [37.55, 329, 291],
      [37.85, 500, 600],
      [38.35, 440, 456],
      [38.6, 440, 468],
      [38.78, 440, 468],
      [38.94, 880, 456],
      [39.12, 880, 468],
      [39.3, 1320, 456],
      [39.46, 1320, 468],
      [39.62, 880, 456],
      [39.95, 880, 472],
      [40.26, 1360, 520],
      [40.7, 1360, 520],
      [40.94, 640, 590],
      [41.0, 640, 590],
      [44.0, 1180, 590],
      [44.14, 900, 560],
      [syncTime(44.2), 900, 560],
      [syncTime(44.75), 780, 605],
      [syncTime(45.45), 650, 590],
      [syncTime(45.88), 580, 572],
      [syncTime(45.96), 573, 568],
      [syncTime(47.32), 640, 588],
      [syncTime(47.52), 900, 600],
    ],
    easeInOutCubic
  );
  let cx = kx;
  let cy = ky;

  /* ---------------- G01 values ---------------- */
  const click1 = 29.9;
  const scatOut = (i: number) => easeOutBack(seg(t, 29.96 + i * 0.004, 30.34 + i * 0.004), 1.1);
  const selT = easeInOutCubic(seg(t, 30.56, 31.04));
  const selOn = t >= 30.56 && t < 31.42;
  const snapAll = seg(t, 31.05, 31.62);
  const dragP = easeInOutCubic(seg(t, 31.92, 32.5));
  const vs = lerp(1, 1.2, dragP);
  const rulerIn = easeOutCubic(seg(t, 31.36, 31.72));
  const handleY = lerp(778, 552, dragP) + (t >= 32.55 ? 2 * Math.exp(-(t - 32.55) / 0.12) * Math.sin((t - 32.55) * 35) : 0);
  const readout3D = dragP > 0.46;
  const g1Hold = t >= 32.7;

  /* ---------------- G02 values ---------------- */
  const foldP = easeInOutCubic(seg(t, G2, G2 + 0.34));
  const toolClick2 = 33.72;
  const ringP = easeInOutCubic(seg(t, 33.84, 34.34));
  const R2 = 182;
  const C2 = { x: CX, y: 532 };
  const edgeDragP = easeInOutCubic(seg(t, 34.86, 36.06));
  const unwrapT = easeInOutCubic(seg(t, 34.9, 36.08));
  const swept = seg(t, 36.08, 36.42);
  const bandX = 430;
  const bandW = 1100;
  const bandY = 786;
  const ringSpin = (t - 34.34) * 0.65 + 0.25;

  /* ---------------- G03 values ---------------- */
  const playClick = 37.55;
  const drawP = easeInOutCubic(seg(t, 37.62, 38.36));
  const tangentPop = [38.42, 38.72, 39.02];
  const sitAt = [38.6, 38.92, 39.24];
  const tangentsLit = t >= 39.3;
  const allT = seg(t, 39.28, 39.48);
  const sitOffsets = sitAt.map((st, i) => {
    const p = t - st;
    if (p < 0) return 0;
    const press = clamp(1 - p / 0.07);
    const spring = Math.exp(-p / 0.14) * Math.sin(p * 34) * 4;
    return 3.2 * press + spring * (p < 0.6 ? 1 : 0);
  });

  /* ---------------- G04 values : infinite outward copies → external limit ---------------- */
  // The ME window stays 760×470; 540px of drag puts its right edge exactly on the wall at 1580.
  const drag4P = easeInOutCubic(seg(t, 41.3, 43.1));
  const baseDx = 540 * drag4P;
  const dtCol = t - 43.1;
  const recoil = dtCol >= 0 ? -8.5 * Math.exp(-dtCol / 0.16) * Math.sin(dtCol * 40) : 0;
  const collisionBounce = dtCol >= 0 ? Math.exp(-dtCol / 0.3) : 0;
  const pushPulse1 = t >= 43.55 && t < 43.75 ? Math.sin(Math.PI * seg(t, 43.55, 43.75)) : 0;
  const pushPulse2 = t >= 43.82 && t < 44.02 ? Math.sin(Math.PI * seg(t, 43.82, 44.02)) : 0;
  const pushShake = -(pushPulse1 + pushPulse2) * 3.5;
  const bobAmp = clamp(seg(t, 41.1, 41.4), 0, 1) * (1 - seg(t, 42.7, 43.03));
  const loopU = (t - 41.1) * Math.PI * 2 * 1.05;
  const g4BobX = 9 * Math.sin(loopU * 2) * bobAmp;
  const g4BobY = 6 * Math.sin(loopU) * bobAmp;
  const g4WX = 280 + baseDx + recoil + pushShake + g4BobX;
  const g4WY = 300 + g4BobY;
  const g4Shake = dtCol >= 0 ? -3 * Math.exp(-dtCol / 0.2) * Math.sin(dtCol * 48) : 0;
  const limitTag = easeOutBack(seg(t, 43.12, 43.42), 1.5);
  const g4Dragging = t >= 41.0 && t < 44.0;
  const g4LoopIn = easeOutCubic(seg(t, 40.72, 41.0));
  const g4Crash = dtCol >= 0 ? easeOutCubic(clamp(dtCol / 0.32, 0, 1)) : 0;
  const wallIn = easeOutCubic(seg(t, 42.55, 43.04));
  const wallCur = lerp(2010, BEAM_X, wallIn);
  const tFlow = Math.min(t, 43.1);
  const flowU = (tFlow - 40.72) * 0.62;
  const nTicker = Math.floor((tFlow - 40.72) * 90);
  if (g4Dragging) {
    cx = g4WX + 360;
    cy = g4WY + 290;
  } else if (t >= 40.94 && t < 41.0) {
    cx = 640;
    cy = 590;
  }
  /* ruler / ring drag overrides */
  if (t >= 31.78 && t <= 32.55) {
    cx = 1574;
    cy = handleY;
  }
  if (t >= 34.86 && t <= 36.06) {
    cx = lerp(1171, 1524, edgeDragP);
    cy = lerp(530, 790, edgeDragP);
  }
  if (t >= g5TurnStart && t <= syncTime(47.28)) {
    // Pointer stays on the chrome handle and turns the knob through the whole phrase.
    const rad = (g5KnobAngle * Math.PI) / 180;
    cx = 573 + Math.sin(rad) * 56;
    cy = 566 - Math.cos(rad) * 56;
  }

  const pressed =
    near(t, click1, 0.06) ||
    near(t, toolClick2, 0.06) ||
    (t >= 31.78 && t < 32.55) ||
    near(t, 32.56, 0.05) ||
    (t >= 34.86 && t < 36.06) ||
    near(t, playClick, 0.06) ||
    near(t, 38.62, 0.07) ||
    near(t, 38.94, 0.07) ||
    near(t, 39.26, 0.07) ||
    (t >= 41.0 && t < 43.2) ||
    pushPulse1 > 0.4 || pushPulse2 > 0.4 ||
    near(t, g5TurnStart, 0.08) ||
    (t >= g5TurnStart && t <= g5TurnEnd) ||
    near(t, g5Latch, 0.08);

  const activeTool = t < G2 ? 0 : t < G3 ? 1 : 2;
  const stepLabel = t < G2 ? "01 / 05 — SET OF POINTS" : t < G3 ? "02 / 05 — CIRCUMFERENCE" : "03 / 05 — TANGENTS";

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>
      {/* ================= desktop backdrop ================= */}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${t >= G4 && t < G5 ? g4Shake : 0}px)` }}>
        <GDesktop t={t} cool={coolP} />
      </div>

      {/* ================= G01–G03 : big lab window ================= */}
      {t < G4 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: LAB.x + 16, top: LAB.y + 20, width: LAB.w, height: LAB.h, borderRadius: 26, background: "rgba(8,8,10,.22)" }} />
          <div style={{ position: "absolute", left: LAB.x, top: LAB.y, width: LAB.w, height: LAB.h, borderRadius: 22, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 10, boxShadow: "inset 0 2px 0 rgba(255,255,255,.75)" }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
              {/* titlebar */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", zIndex: 4, display: "flex", alignItems: "center", padding: "0 16px", gap: 12 }}>
                <MeChip face={t < G3 ? "._." : ">_<"} size={44} />
                <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                <div style={{ width: 1.5, height: 28, background: "rgba(8,8,10,.22)", marginLeft: 4 }} />
                <div style={{ marginLeft: 6, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>geometry lab</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.48 }}>{stepLabel}</div>
                <div style={{ display: "flex", gap: 7, marginLeft: 12 }}>
                  {[0, 1, 2, 3, 4].map((k) => (
                    <div key={k} style={{ width: 26, height: 8, borderRadius: 4, background: k === activeTool ? (t < G3 ? COBALT : ROSE) : "rgba(8,8,10,.14)" }} />
                  ))}
                </div>
              </div>

              {/* body */}
              <div style={{ position: "absolute", left: 0, top: 64, right: 0, bottom: 0, background: t < G3 ? "#FBF7EE" : "#080B12", overflow: "hidden" }}>
                {/* tool rail */}
                <div style={{ position: "absolute", left: 0, top: 0, width: 74, bottom: 0, background: INK, borderRight: `2px solid ${INK}`, zIndex: 3 }}>
                  {[0, 1, 2, 3].map((i) => {
                    const active = i === activeTool;
                    const hover = i === 1 && t >= 33.56 && t < 33.82;
                    return (
                      <div key={i} style={{ position: "absolute", left: 14, top: 28 + i * 58, width: 46, height: 46, borderRadius: 12, background: active ? COBALT : hover ? "#2D2D3A" : "#181820", border: `2px solid ${active ? IVORY : hover ? COBALT : "rgba(255,255,255,.12)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: active ? "0 4px 0 rgba(0,0,0,.4)" : "none", transform: `scale(${hover && !active ? 1.04 : 1})` }}>
                        <ToolIcon i={i} color={active ? IVORY : "rgba(242,237,225,.58)"} />
                      </div>
                    );
                  })}
                  <div style={{ position: "absolute", left: 22, bottom: 24, width: 30, height: 30, borderRadius: 9, border: "2px solid rgba(242,237,225,.22)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 14, color: "rgba(242,237,225,.4)" }}>G</div>
                </div>

                {/* -------- G01 canvas -------- */}
                {t < G2 && (
                  <div style={{ position: "absolute", left: 74, top: 0, width: 1920, height: 1080, transform: "translate(-239px, -219px)" }}>
                    <div style={{ position: "absolute", left: 250, top: 230, width: 1490, height: 690, backgroundImage: "linear-gradient(rgba(8,8,10,.065) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.065) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
                    <div style={{ position: "absolute", left: 278, top: 238, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.15em", color: INK, opacity: 0.42 }}>POINTS → CUBE / DRAG THE SCALE</div>
                    {/* click origin cross */}
                    <div style={{ position: "absolute", left: CX - 20, top: CY - 20, width: 40, height: 40, opacity: 0.25 }}>
                      <div style={{ position: "absolute", left: 19, top: 0, width: 2, height: 40, background: INK }} />
                      <div style={{ position: "absolute", left: 0, top: 19, width: 40, height: 2, background: INK }} />
                    </div>
                    {/* cube edges */}
                    {snapAll > 0.55 && (
                      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                        {EDGES.map(([a, b], k) => {
                          const pa = project(V8[a][0], V8[a][1], V8[a][2], CX, CY, vs);
                          const pb = project(V8[b][0], V8[b][1], V8[b][2], CX, CY, vs);
                          const ep = easeOutCubic(seg(t, 31.16 + k * 0.012, 31.56 + k * 0.012));
                          return <line key={k} x1={pa.x} y1={pa.y} x2={lerp(pa.x, pb.x, ep)} y2={lerp(pa.y, pb.y, ep)} stroke={INK} strokeWidth={4.2} strokeLinecap="round" opacity={seg(t, 31.1, 31.35)} />;
                        })}
                        {/* subtle cobalt face plane */}
                        {(() => {
                          const a = project(-1, -1, 1, CX, CY, vs), b = project(1, -1, 1, CX, CY, vs), c = project(1, 1, 1, CX, CY, vs), d = project(-1, 1, 1, CX, CY, vs);
                          return <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill={COBALT} opacity={0.08 * seg(t, 31.35, 31.8)} />;
                        })()}
                      </svg>
                    )}
                    {/* 60 points */}
                    {SCATTER.map((sc, i) => {
                      const out = scatOut(i);
                      const target = project(TARGET3[i][0], TARGET3[i][1], TARGET3[i][2], CX, CY, vs);
                      const snap = easeInOutCubic(seg(t, 31.06 + (i % 20) * 0.0055, 31.5 + (i % 20) * 0.0055));
                      const arc = Math.sin(snap * Math.PI) * ((i % 2 === 0 ? 1 : -1) * 36);
                      const x = lerp(lerp(CX, sc.x, out), target.x + arc, snap);
                      const y = lerp(lerp(CY, sc.y, out), target.y - arc * 0.35, snap);
                      const size = lerp(6.5, 7.5, out) * (1 - 0.2 * snap);
                      return <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: snap > 0.82 && i % 7 === 0 ? COBALT : INK, opacity: clamp(out * 4) * (1 - 0.15 * snap), boxShadow: snap > 0.9 && i % 7 === 0 ? "0 0 0 2px rgba(43,75,255,.25)" : "none" }} />;
                    })}
                    {/* selection marquee */}
                    {selOn && (
                      <div style={{ position: "absolute", left: 700, top: 372, width: (1290 - 700) * selT, height: (800 - 372) * selT, border: `2px dashed ${COBALT}`, background: "rgba(43,75,255,.05)", boxSizing: "border-box", pointerEvents: "none", zIndex: 4 }}>
                        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([sx, sy], k) => (
                          <div key={k} style={{ position: "absolute", left: sx === 0 ? -5 : "auto", right: sx === 1 ? -5 : "auto", top: sy === 0 ? -5 : "auto", bottom: sy === 1 ? -5 : "auto", width: 10, height: 10, background: COBALT, border: `1.5px solid ${INK}` }} />
                        ))}
                      </div>
                    )}
                    {/* ruler */}
                    {t >= 31.36 && (
                      <div style={{ position: "absolute", inset: 0, zIndex: 6, opacity: rulerIn, transform: `translateY(${(1 - rulerIn) * 28}px)` }}>
                        <div style={{ position: "absolute", left: 1540, top: 266, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.42 }}>SCALE / 3D</div>
                        <div style={{ position: "absolute", left: 1540, top: 300, width: 64, height: 560, borderRadius: 15, background: "#EFE8DB", border: `2.5px solid ${INK}`, boxShadow: "5px 7px 0 rgba(8,8,10,.16)" }}>
                          <div style={{ position: "absolute", left: 13, top: 22, width: 2, height: 514, background: "rgba(8,8,10,.5)" }} />
                          {Array.from({ length: 25 }).map((_, k) => (
                            <div key={k} style={{ position: "absolute", left: 16, top: 24 + k * 20.8, width: k % 4 === 0 ? 26 : 15, height: 2.4, background: INK, opacity: k % 4 === 0 ? 0.75 : 0.42 }} />
                          ))}
                          {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{ position: "absolute", left: 38, top: 20 + k * 83.2, fontFamily: FONT_MONO, fontSize: 11, color: INK, opacity: 0.48 }}>{6 - k}</div>)}
                        </div>
                        {/* handle */}
                        <div style={{ position: "absolute", left: 1536, top: handleY - 17, width: 76, height: 34, borderRadius: 11, background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: "0 5px 0 rgba(0,0,0,.28)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
                          <div style={{ width: 28, height: 5, borderRadius: 3, background: INK, opacity: 0.55 }} />
                        </div>
                        {/* readout + label */}
                        <div style={{ position: "absolute", left: 1624, top: 312, width: 112 }}>
                          <div style={{ height: 58, borderRadius: 13, background: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 26, letterSpacing: "0.03em", color: readout3D ? ACID : IVORY, boxShadow: "5px 6px 0 rgba(8,8,10,.18)" }}>{readout3D ? "3D" : "1D"}</div>
                          <div style={{ marginTop: 12, padding: "6px 4px", borderRadius: 8, background: readout3D ? COBALT : "rgba(8,8,10,.08)", border: `2px solid ${readout3D ? INK : "rgba(8,8,10,.18)"}`, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.06em", color: readout3D ? IVORY : "rgba(8,8,10,.45)", textAlign: "center" }}>DIMENSION</div>
                          <div style={{ marginTop: 12, fontFamily: FONT_MONO, fontSize: 10.5, letterSpacing: "0.1em", color: INK, opacity: 0.36, lineHeight: 1.7 }}>POINTS 60<br />EDGES 12<br />AXIS 3</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* -------- G02 canvas -------- */}
                {t >= G2 && t < G3 && (
                  <div style={{ position: "absolute", left: 74, top: 0, width: 1920, height: 1080, transform: "translate(-239px, -219px)" }}>
                    <div style={{ position: "absolute", left: 250, top: 230, width: 1490, height: 690, backgroundImage: "linear-gradient(rgba(8,8,10,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
                    <div style={{ position: "absolute", left: 278, top: 238, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.15em", color: INK, opacity: 0.42 }}>CIRCLE → UNROLL / DRAG THE EDGE</div>
                    {/* folding cube remnants */}
                    {foldP < 1 && (
                      <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${1 - 0.86 * foldP})`, opacity: 1 - foldP }}>
                        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
                          {EDGES.map(([a, b], k) => {
                            const pa = project(V8[a][0], V8[a][1], V8[a][2], CX, CY, 1.2);
                            const pb = project(V8[b][0], V8[b][1], V8[b][2], CX, CY, 1.2);
                            return <line key={k} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={INK} strokeWidth={4.2} strokeLinecap="round" />;
                          })}
                        </svg>
                      </div>
                    )}
                    {/* ring */}
                    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <g transform={`rotate(${ringSpin * 24} ${C2.x} ${C2.y})`}>
                        {[0, 1, 2, 3].map((k) => {
                          const ang = (k * Math.PI) / 2;
                          return <line key={k} x1={C2.x} y1={C2.y} x2={C2.x + Math.cos(ang) * R2 * 0.92} y2={C2.y + Math.sin(ang) * R2 * 0.92} stroke="rgba(8,8,10,.24)" strokeWidth={2} strokeDasharray="7 9" opacity={ringP} />;
                        })}
                      </g>
                      <circle cx={C2.x} cy={C2.y} r={R2} fill="none" stroke={COBALT} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ringP} transform={`rotate(-90 ${C2.x} ${C2.y})`} style={{ opacity: ringP > 0 ? 1 : 0 }} />
                      <circle cx={C2.x} cy={C2.y} r={R2 - 26} fill="none" stroke={ROSE} strokeWidth={2.5} strokeDasharray="5 11" opacity={0.75 * ringP} transform={`rotate(${-ringSpin * 34} ${C2.x} ${C2.y})`} />
                      {/* dots on rim */}
                      {Array.from({ length: 32 }).map((_, k) => {
                        const a = ringSpin + (k / 32) * Math.PI * 2;
                        const p = easeOutBack(seg(t, 34.12 + k * 0.004, 34.42 + k * 0.004), 1.2);
                        return <circle key={k} cx={C2.x + Math.cos(a) * R2} cy={C2.y + Math.sin(a) * R2} r={3.2 + (k % 4 === 0 ? 1.6 : 0)} fill={k % 8 === 0 ? COBALT : INK} opacity={ringP * p} />;
                      })}
                      <circle cx={C2.x} cy={C2.y} r={8} fill={INK} opacity={ringP} />
                      <circle cx={C2.x} cy={C2.y} r={24} fill="none" stroke="rgba(8,8,10,.25)" strokeWidth={2} opacity={ringP} />
                    </svg>
                    <div style={{ position: "absolute", left: 800, top: 236, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.42 * ringP }}>r = 1.00 / 360°</div>
                    {/* peel arc + ruler band */}
                    {t >= 34.86 && (
                      <>
                        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                          <path d={`M ${C2.x + Math.cos(-0.82) * R2} ${C2.y + Math.sin(-0.82) * R2} A ${R2} ${R2} 0 0 1 ${C2.x + Math.cos(0.5 + edgeDragP * 1.1) * R2} ${C2.y + Math.sin(0.5 + edgeDragP * 1.1) * R2}`} fill="none" stroke={ROSE} strokeWidth={16} strokeLinecap="round" opacity={0.82 * (1 - 0.55 * edgeDragP)} />
                        </svg>
                        <div style={{ position: "absolute", left: bandX, top: bandY, width: bandW * unwrapT, height: 54, borderRadius: 12, background: INK, border: `2.5px solid ${INK}`, boxShadow: "7px 9px 0 rgba(8,8,10,.22)", overflow: "hidden", opacity: seg(t, 34.88, 35.05) }}>
                          <div style={{ position: "absolute", inset: 0 }}>
                            {Array.from({ length: 56 }).map((_, k) => {
                              const tx = 20 + k * 20;
                              if (tx > bandW * unwrapT - 12) return null;
                              return <div key={k} style={{ position: "absolute", left: tx, top: 6, width: 2, height: k % 5 === 0 ? 26 : 15, background: IVORY, opacity: k % 5 === 0 ? 0.9 : 0.52 }} />;
                            })}
                            {Array.from({ length: 8 }).map((_, k) => {
                              const tx = 16 + k * 140;
                              if (tx > bandW * unwrapT - 40) return null;
                              return <div key={k} style={{ position: "absolute", left: tx, bottom: 4, fontFamily: FONT_MONO, fontSize: 11, color: IVORY, opacity: 0.48 }}>{k * 40}</div>;
                            })}
                          </div>
                          {/* chrome sweep */}
                          {swept > 0 && swept < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-20 + swept * 130}%`, width: 130, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)", transform: "skewX(-24deg)" }} />}
                          {unwrapT > 0.97 && <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 18, background: CHROME_GRAD }} />}
                        </div>
                        <div style={{ position: "absolute", left: 1172, top: 716, padding: "7px 15px", borderRadius: 10, background: COBALT, border: `2px solid ${INK}`, boxShadow: "4px 5px 0 rgba(8,8,10,.2)", opacity: seg(t, 35.98, 36.22), transform: `translateY(${(1 - seg(t, 35.98, 36.22)) * 10}px)`, fontFamily: FONT_DISPLAY, fontSize: 20, letterSpacing: "0.03em", color: IVORY }}>
                          CIRCUMFERENCE
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* -------- G03 canvas -------- */}
                {t >= G3 && (
                  <div style={{ position: "absolute", left: 74, top: 0, width: 1920, height: 1080, transform: "translate(-239px, -219px)", background: "#080B12" }}>
                    <div style={{ position: "absolute", left: 250, top: 230, width: 1490, height: 690, backgroundImage: "linear-gradient(rgba(70,96,190,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(70,96,190,.16) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
                    {/* axes */}
                    <div style={{ position: "absolute", left: 370, top: 612, width: 1190, height: 2, background: "rgba(242,237,225,.34)" }} />
                    <div style={{ position: "absolute", left: 368, top: 300, width: 2, height: 340, background: "rgba(242,237,225,.2)" }} />
                    {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{ position: "absolute", left: 368 + k * 280, top: 596, width: 2, height: 12, background: "rgba(242,237,225,.4)" }} />)}
                    <div style={{ position: "absolute", left: 278, top: 238, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.15em", color: IVORY, opacity: 0.44 }}>SINE → TANGENTS / SIT ON THE PEAKS</div>
                    {/* play button */}
                    <div style={{ position: "absolute", left: 286, top: 266, width: 86, height: 50, borderRadius: 13, background: COBALT, border: `2px solid ${IVORY}`, boxShadow: "0 5px 0 rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${near(t, playClick, 0.06) ? 0.94 : 1})`, opacity: 1 - seg(t, 38.6, 39.0) * 0.35 }}>
                      <div style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", borderLeft: `17px solid ${IVORY}`, marginLeft: 4 }} />
                    </div>
                    <div style={{ position: "absolute", left: 392, top: 286, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.1em", color: "rgba(242,237,225,.42)" }}>f(x)</div>
                    {/* wave */}
                    {drawP > 0 && (
                      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                        <path d={wavePath} fill="none" stroke="rgba(255,138,154,.28)" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} style={{ filter: "blur(4px)" }} />
                        <path d={wavePath} fill="none" stroke={ROSE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} />
                        <path d={wavePath} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} transform="translate(0 -2)" />
                        {Array.from({ length: 61 }).map((_, k) => {
                          if (k / 60 > drawP) return null;
                          const x = lerp(WAVE_X0, WAVE_X1, k / 60);
                          const y = waveY(x);
                          return <circle key={k} cx={x} cy={y} r={2.2} fill="rgba(242,237,225,.45)" />;
                        })}
                      </svg>
                    )}
                    {/* tangent shelves */}
                    {WAVE_PEAKS.map((px, i) => {
                      const pop = easeOutBack(seg(t, tangentPop[i], tangentPop[i] + 0.28), 1.3);
                      if (pop <= 0) return null;
                      const op = i === 0 ? 0.95 : i === 1 ? 0.96 : 0.95;
                      return (
                        <div key={i} style={{ position: "absolute", left: px - 76, top: WAVE_AXIS_Y - WAVE_AMP - 8 + sitOffsets[i], width: 152, height: 16, borderRadius: 7, background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: tangentsLit ? `0 0 0 3px rgba(43,75,255,.85), 0 5px 0 rgba(0,0,0,.5)` : "0 4px 0 rgba(0,0,0,.45)", opacity: clamp(pop * 1.5) * op, transform: `scaleX(${0.45 + 0.55 * pop})` }}>
                          <div style={{ position: "absolute", left: 8, right: 8, top: 5, height: 3, borderRadius: 2, background: "rgba(255,255,255,.68)" }} />
                          {t >= sitAt[i] + 0.02 && <div style={{ position: "absolute", left: 72, top: -6, width: 10, height: 10, borderRadius: "50%", background: RED, border: `2px solid ${IVORY}`, boxShadow: "0 0 0 2px rgba(255,80,80,.3)" }} />}
                        </div>
                      );
                    })}
                    {/* tangents label */}
                    <div style={{ position: "absolute", left: 1380, top: 250, padding: "8px 16px", borderRadius: 11, background: tangentsLit ? ROSE : "rgba(242,237,225,.08)", border: `2px solid ${tangentsLit ? IVORY : "rgba(242,237,225,.22)"}`, fontFamily: FONT_DISPLAY, fontSize: 21, letterSpacing: "0.04em", color: tangentsLit ? INK : "rgba(242,237,225,.4)", boxShadow: tangentsLit ? "5px 6px 0 rgba(0,0,0,.35)" : "none", transform: `scale(${allT > 0 ? 1 + 0.06 * Math.sin(allT * Math.PI) : 1})` }}>TANGENTS</div>
                    <div style={{ position: "absolute", left: 1436, top: 884, fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.12em", color: "rgba(242,237,225,.3)" }}>THREE PEAKS / THREE SHELVES</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

            {/* ================= G04 variants : window storm → LIMIT (A = tile/capacity, C = 4-way press) ================= */}
      {t >= G4 && t < G5 && (g4Variant === "C" ? <G04C t={t} /> : <G04A t={t} />)}

{/* ================= G05 : power panel / AC → DC ================= */}
      {t >= G5 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: W5.x + 16, top: W5.y + 20, width: W5.w, height: W5.h, borderRadius: 26, background: "rgba(8,8,10,.25)" }} />
          <div style={{ position: "absolute", left: W5.x, top: W5.y, width: W5.w, height: W5.h, borderRadius: 22, background: coolP > 0.1 ? "linear-gradient(140deg,#F3F7FC 0%,#B8C4D4 34%,#F4F8FD 50%,#8E9CAF 72%,#DCE5F0 100%)" : CHROME_GRAD, border: `3px solid ${INK}`, padding: 10 }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, background: "#090D15", border: `2px solid ${INK}`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, zIndex: 5 }}>
                <MeChip face={t >= g5Latch ? "^_^" : "._."} size={42} />
                <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                <div style={{ width: 1.5, height: 28, background: "rgba(8,8,10,.22)" }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.09em", color: INK }}>power panel</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: t >= g5Latch ? "#123A63" : INK, opacity: 0.65 }}>{t >= g5Latch ? "DC / STABLE" : t >= g5TurnStart ? "TURNING AC→DC" : "AC / OSCILLATING"}</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 60, bottom: 0, overflow: "hidden", background: "#090D15" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(90,110,160,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(90,110,160,.14) 1px, transparent 1px)", backgroundSize: "46px 46px" }} />
                {/* sliding power panel */}
                {(() => {
                  const pUp = easeOutCubic(seg(t, syncTime(44.18), syncTime(44.65)));
                  const panelTop = lerp(640, 44, pUp);
                  const PX = 24;
                  const PY = panelTop;
                  const knobAngle = g5KnobAngle;
                  const latch = t >= g5Latch;
                  const knobCx = PX + 204;
                  const knobCy = PY + 254;
                  // AC oscillates until the turn begins; amplitude falls continuously as the knob reaches DC.
                  const baseAmp = 76 * (1 - easeInOutCubic(g5KnobP));
                  const ripAge = t - g5Ripple;
                  const ripOn = ripAge >= 0 && ripAge < 0.6;
                  const ripAmp = ripOn ? 32 * Math.exp(-ripAge / 0.15) * Math.sin(ripAge * 44) : 0;
                  const waveRect = { x: PX + 470, y: PY + 56, w: 690, h: 330 };
                  const wY = (rx: number) => {
                    const rel = rx / waveRect.w;
                    const x = rx;
                    const base = baseAmp * Math.sin(x * 0.043 + t * 2.8);
                    const ripple = ripAmp * Math.exp(-Math.pow((rel - 0.62) / 0.11, 2)) * Math.sin(rel * 22 + ripAge * 18);
                    return waveRect.y + waveRect.h / 2 - base - ripple;
                  };
                  let wpath = "";
                  for (let k = 0; k <= 110; k++) {
                    const rx = (k / 110) * waveRect.w;
                    wpath += `${k === 0 ? "M" : "L"} ${(waveRect.x + rx).toFixed(1)} ${wY(rx).toFixed(1)} `;
                  }
                  return (
                    <div style={{ position: "absolute", left: PX, top: PY, width: 1212, height: 460, borderRadius: 24, background: "linear-gradient(180deg,#F4EFE5,#E9E1D2)", border: `8px solid ${INK}`, boxShadow: "12px 14px 0 rgba(0,0,0,.35), inset 0 3px 0 rgba(255,255,255,.8)", overflow: "hidden" }}>
                      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
                      {/* left knob block */}
                      <div style={{ position: "absolute", left: 30, top: 40, width: 360, height: 372, borderRadius: 20, background: "#F9F4EA", border: `2.5px solid ${INK}`, boxShadow: "6px 8px 0 rgba(8,8,10,.16)" }}>
                        <div style={{ position: "absolute", left: 22, top: 16, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: INK, opacity: 0.48 }}>CURRENT SELECT</div>
                        {/* base plate */}
                        <div style={{ position: "absolute", left: 46, top: 66, width: 268, height: 250, borderRadius: 26, background: "linear-gradient(180deg,#F9FBFD,#B6C2D1)", border: `3px solid ${INK}`, boxShadow: "inset 0 3px 0 rgba(255,255,255,.9), 0 8px 0 rgba(8,8,10,.22)" }} />
                        {/* tick labels */}
                        <div style={{ position: "absolute", left: 62, top: 328, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: latch ? "rgba(8,8,10,.25)" : COBALT }}>AC</div>
                        <div style={{ position: "absolute", right: 66, top: 328, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: latch ? COBALT : "rgba(8,8,10,.25)" }}>DC</div>
                        {/* knob */}
                        <div style={{ position: "absolute", left: 0, top: 0, inset: 0 }}>
                          <div style={{ position: "absolute", left: knobCx - PX - 98, top: knobCy - PY - 98, width: 196, height: 196, borderRadius: "50%", background: "radial-gradient(circle at 34% 26%, #FFFFFF 0%, #D7E0EB 24%, #8C99AB 58%, #3B4556 100%)", border: `3px solid ${INK}`, boxShadow: "inset 0 -8px 0 rgba(0,0,0,.24), 0 10px 0 rgba(8,8,10,.28)" }}>
                            <div style={{ position: "absolute", inset: 0, transform: `rotate(${knobAngle}deg)`, transformOrigin: "50% 50%" }}>
                              <div style={{ position: "absolute", left: 88, top: 16, width: 20, height: 104, borderRadius: 10, background: INK, boxShadow: "inset 3px 0 0 rgba(255,255,255,.14), 0 2px 0 rgba(0,0,0,.4)" }} />
                              <div style={{ position: "absolute", left: 88, top: 8, width: 20, height: 16, borderRadius: 5, background: latch ? "#FFFFFF" : ACID, border: `2px solid ${INK}`, boxShadow: latch ? "0 0 16px rgba(255,255,255,.95)" : "0 0 12px rgba(228,255,79,.7)" }} />
                            </div>
                            <div style={{ position: "absolute", left: 88, top: 88, width: 20, height: 20, borderRadius: "50%", background: "#556174", boxShadow: "inset 0 2px 0 rgba(255,255,255,.6)" }} />
                          </div>
                        </div>
                        <div style={{ position: "absolute", right: 20, top: 18, display: "flex", alignItems: "center", gap: 7, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.08em", color: latch ? "#0C2C4F" : "#7A5A00" }}>
                          <span style={{ width: 12, height: 12, borderRadius: 6, background: latch ? "#FFFFFF" : ACID, border: `2px solid ${INK}`, boxShadow: latch ? "0 0 8px #fff" : "none" }} /> {latch ? "LOCKED" : "READY"}
                        </div>
                      </div>
                      {/* right waveform */}
                      <div style={{ position: "absolute", left: waveRect.x - PX, top: waveRect.y - PY - 42, width: waveRect.w, height: waveRect.h + 52 }}>
                        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: INK, opacity: 0.48 }}>OUTPUT WAVEFORM</div>
                        <div style={{ position: "absolute", left: 0, right: 0, top: 44, height: waveRect.h, borderRadius: 18, background: "#0A1020", border: `3px solid ${INK}`, overflow: "hidden", boxShadow: "inset 0 6px 0 rgba(255,255,255,.05), 0 7px 0 rgba(8,8,10,.2)" }}>
                          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(80,110,190,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(80,110,190,.2) 1px, transparent 1px)", backgroundSize: "38px 38px" }} />
                          <div style={{ position: "absolute", left: 20, right: 20, top: "50%", height: 2, background: "rgba(242,237,225,.22)" }} />
                          <svg width={waveRect.w} height={waveRect.h} viewBox={`0 0 ${waveRect.w} ${waveRect.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                            <g transform={`translate(${-waveRect.x}, ${-waveRect.y})`}>
                              <path d={wpath} fill="none" stroke={latch ? "rgba(255,255,255,.4)" : "rgba(228,255,79,.28)"} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "blur(4px)" }} />
                            </g>
                          </svg>
                          <svg width={waveRect.w} height={waveRect.h} viewBox={`0 0 ${waveRect.w} ${waveRect.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                            <g transform={`translate(${-waveRect.x}, ${-waveRect.y})`}>
                              <path d={wpath} fill="none" stroke={latch ? "#F9FBFF" : ACID} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ filter: latch ? "drop-shadow(0 0 8px rgba(255,255,255,.65))" : "drop-shadow(0 0 8px rgba(228,255,79,.55))" }} />
                              <path d={wpath} fill="none" stroke="rgba(255,255,255,.65)" strokeWidth={1.5} strokeLinecap="round" transform="translate(0 -1)" />
                            </g>
                          </svg>
                          <div style={{ position: "absolute", left: 16, top: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.12em", color: latch ? "rgba(255,255,255,.7)" : "rgba(228,255,79,.7)" }}>{latch ? "DC" : "AC"}</div>
                          <div style={{ position: "absolute", right: 18, top: 12, fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.1em", color: "rgba(242,237,225,.36)" }}>{latch ? "0 Hz" : "OSC"}</div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
                {/* bottom micro labels of window */}
                <div style={{ position: "absolute", left: 24, right: 24, bottom: 10, display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.12em", color: "rgba(242,237,225,.28)" }}>
                  <span>POWER / CURRENT SWITCH</span>
                  <span>{t >= g5Latch ? "HOLD STABLE" : t >= g5TurnStart ? "TURNING · AC→DC" : "SWITCH TO DC"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= global cursor + click rings ================= */}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        {(t < G4 || t >= G5) && <CursorLayer x={cx} y={cy} scale={1.08} fill={IVORY} stroke={INK} pressed={pressed} />}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ClickRing x={990} y={560} age={t - click1} color={COBALT} />
          <ClickRing x={202} y={328} age={t - toolClick2} color={COBALT} />
          <ClickRing x={329} y={291} age={t - playClick} color={COBALT} maxRadius={70} />
          <ClickRing x={440} y={465} age={t - sitAt[0]} color={ROSE} maxRadius={36} />
          <ClickRing x={880} y={465} age={t - sitAt[1]} color={ROSE} maxRadius={36} />
          <ClickRing x={1320} y={465} age={t - sitAt[2]} color={ROSE} maxRadius={36} />
          <ClickRing x={BEAM_X} y={530} age={t - 43.1} color={ROSE} maxRadius={96} />
          <ClickRing x={573} y={568} age={t - g5TurnStart} color={IVORY} maxRadius={76} />
          <ClickRing x={573} y={566} age={t - g5Latch} color={COBALT} maxRadius={96} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
