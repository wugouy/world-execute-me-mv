import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  ACID,
  CHROME_GRAD,
  ClickRing,
  COBALT,
  CursorLayer,
  DARK_RED,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_UI,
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

const FPS = 60;
export const ACT_A_START = 0.1;
export const ACT_A_END = 16.0;
export const ACT_A_FRAMES = Math.round((ACT_A_END - ACT_A_START) * 60); // 954

const A1 = 1.74;
const A2 = 3.873;
const A3 = 6.38;
const A4 = 10.091;
const A5 = 13.891;
const WIN = { x: 540, y: 286, w: 840, h: 560 };
const CARD = { x: 632, y: 366, w: 656, h: 416 };
const SIM = { x: 690, y: 558, w: 540, h: 108 };
const CUT = 15.9;

const clickAt = (t: number, center: number, half = 0.075) => Math.abs(t - center) <= half;
const clean = (v: number) => Math.round(v * 100) / 100;

const IconShield: React.FC<{ active?: boolean; size?: number }> = ({ active = false, size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path d="M16 3 L27 7 V15 C27 22 22 27 16 29 C10 27 5 22 5 15 V7 Z" fill={active ? IVORY : "none"} stroke={active ? IVORY : INK} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M11 16 L15 20 L22 11" fill="none" stroke={active ? COBALT : INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FolderIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <path d="M6 15 H22 L27 21 H50 V45 H6 Z" fill={COBALT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M6 24 H50" stroke={INK} strokeWidth={3} />
    <rect x={14} y={31} width={18} height={4} rx={2} fill={IVORY} opacity={0.75} />
  </svg>
);
const TerminalIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={9} width={44} height={38} rx={8} fill={INK} stroke={INK} strokeWidth={3} />
    <path d="M15 22 L23 28 L15 34" fill="none" stroke={ACID} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    <line x1={28} y1={35} x2={40} y2={35} stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);
const MusicIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={6} width={44} height={44} rx={12} fill={ROSE} stroke={INK} strokeWidth={3} />
    <path d="M23 36 V18 L38 14 V32" fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <ellipse cx={18} cy={37} rx={6} ry={4.5} fill={INK} />
    <ellipse cx={33} cy={33} rx={6} ry={4.5} fill={INK} />
  </svg>
);
const MeIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: 13, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: size * 0.34, color: INK, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.18)" }}>
    &gt;_&lt;
  </div>
);

/** animated ME face chip for the installation sequence */
const FaceChip: React.FC<{
  x: number;
  y: number;
  size?: number;
  awake: number; // 0..1
  eyeOpen: number; // 0..1 (1 open)
  smile: number; // 0..1
  look?: [number, number];
}> = ({ x, y, size = 52, awake, eyeOpen, smile, look = [0, 0] }) => {
  const eyeR = size * 0.075;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background: awake > 0.4 ? CHROME_GRAD : "#3A3A44",
        border: `2px solid ${INK}`,
        boxShadow: awake > 0.4 ? "inset 0 -3px 0 rgba(0,0,0,.22), 0 4px 0 rgba(0,0,0,.24)" : "inset 0 0 0 2px rgba(255,255,255,.05)",
        overflow: "hidden",
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {[0, 1].map((k) => {
          const cx = size * (k === 0 ? 0.33 : 0.67) + look[0] * size * 0.04;
          const cy = size * 0.43 + look[1] * size * 0.035;
          return <ellipse key={k} cx={cx} cy={cy} rx={eyeR} ry={eyeR * Math.max(0.08, eyeOpen)} fill={INK} />;
        })}
        {smile > 0.05 ? (
          <path d={`M ${size * 0.31} ${size * 0.63} Q ${size * 0.5} ${size * (0.63 + 0.16 * smile)} ${size * 0.69} ${size * 0.63}`} fill="none" stroke={INK} strokeWidth={size * 0.055} strokeLinecap="round" />
        ) : (
          <line x1={size * 0.36} y1={size * 0.67} x2={size * 0.64} y2={size * 0.67} stroke={INK} strokeWidth={size * 0.055} strokeLinecap="round" />
        )}
      </svg>
      {/* dim power-off dots before awake */}
      {awake < 0.4 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: size * 0.3, color: "#8D8D99" }}>
          <span style={{ letterSpacing: "-0.08em" }}>-_-</span>
        </div>
      )}
    </div>
  );
};

const PowerIcon: React.FC<{ y?: number; on: number }> = ({ y = 602, on }) => (
  <svg width={240} height={240} viewBox="0 0 240 240" style={{ position: "absolute", left: 960 - 120, top: y - 120 }}>
    <circle cx={120} cy={128} r={74} fill="none" stroke={IVORY} strokeWidth={6} strokeLinecap="round" strokeDasharray="386 78" strokeDashoffset={-44} opacity={0.42 + 0.58 * on} />
    <line x1={120} y1={38} x2={120} y2={118} stroke={IVORY} strokeWidth={6} strokeLinecap="round" opacity={0.42 + 0.58 * on} />
    <circle cx={120} cy={128} r={92} fill="none" stroke={IVORY} strokeWidth={1.5} opacity={0.15} />
  </svg>
);

export const ActA: React.FC = () => {
  useMeosFonts("act-a-fonts");
  const frame = useCurrentFrame();
  const t = ACT_A_START + frame / FPS;

  /* ---------------- cursor path ---------------- */
  const [keyX, keyY] = keyed2(
    t,
    [
      [0.1, 960, 1120],
      [0.42, 900, 900],
      [0.76, 958, 718],
      [0.95, 960, 640],
      [1.3, 962, 652],
      [1.56, 1040, 620],
      [1.74, 1100, 610],
      [2.02, 1548, 214],
      [2.28, 1550, 134],
      [2.62, 1550, 138],
      [3.12, 1360, 270],
      [3.68, 1470, 900],
      [3.9, 1440, 930],
      [4.35, 480, 930],
      [4.95, 720, 845],
      [5.45, 1210, 800],
      [5.84, 1329, 795],
      [6.2, 1329, 795],
      [6.57, 772, 554],
      [6.86, 772, 554],
      [6.96, 1148, 554],
      [7.14, 1148, 554],
      [7.42, 1000, 660],
      [7.7, 1020, 456],
      [7.98, 1020, 456],
      [8.24, 1020, 544],
      [8.38, 1020, 544],
      [8.46, 899, 600],
      [8.72, 1184, 600],
      [8.8, 887, 660],
      [9.05, 1153, 660],
      [9.32, 990, 800],
      [9.72, 960, 734],
      [10.12, 960, 734],
      [10.5, 990, 838],
      [11.7, 990, 838],
      [12.15, 900, 900],
      [12.7, 920, 900],
      [13.05, 960, 620],
      [13.42, 990, 614],
      [13.9, 990, 614],
      [14.2, 990, 614],
      [14.62, 1200, 840],
      [15.05, 1420, 740],
      [15.55, 1500, 820],
      [15.9, 1500, 820],
    ],
    easeInOutCubic
  );
  let cx = keyX;
  let cy = keyY;
  // slider drag overrides
  if (t >= 8.46 && t <= 8.72) {
    cx = 899 + easeInOutCubic(seg(t, 8.46, 8.72)) * 285;
    cy = 600;
  } else if (t >= 8.8 && t <= 9.05) {
    cx = 887 + easeInOutCubic(seg(t, 8.8, 9.05)) * 266;
    cy = 660;
  } else if (t >= 7.62 && t <= 8.02) {
    cx = 1018;
    cy = 456;
  }
  const isTyping = t >= 7.64 && t <= 7.98;
  const pressed =
    clickAt(t, 0.95, 0.06) ||
    clickAt(t, 2.34, 0.07) ||
    clickAt(t, 5.92, 0.07) ||
    clickAt(t, 6.61, 0.06) ||
    clickAt(t, 6.97, 0.06) ||
    (t >= 8.45 && t <= 8.73) ||
    (t >= 8.79 && t <= 9.06) ||
    clickAt(t, 10.12, 0.08) ||
    clickAt(t, 13.93, 0.08);

  /* ---------------- global timings ---------------- */
  const powerClick = 0.95;
  const powerP = easeOutCubic(seg(t, 0.98, 1.45));
  const litSegs = Math.floor(powerP * 8 + 0.001);
  const topPulse = t >= 1.45 ? clamp((t - 1.45) / 0.28) : -1;
  const reveal = easeInOutCubic(seg(t, 1.47, 1.74));
  const a02In = easeOutCubic(seg(t, 1.72, 1.98));
  const shieldClick = 2.34;
  const shieldOn = t >= shieldClick;
  const protP = easeInOutCubic(seg(t, 2.42, 3.32));
  const protLock = t >= 3.32 ? Math.exp(-(t - 3.32) / 0.16) * Math.sin((t - 3.32) * 22) : 0;
  const protLen = 2 * ((WIN.w + 48) + (WIN.h + 48)) - 8 * 24;
  const perm =
    t >= 3.873
      ? 1
      : 0;
  const a03Time = t >= A2 && t < A3;
  const a04Time = t >= A3 && t < A4;
  const a05Time = t >= A4 && t < A5;
  const a06Time = t >= A5;
  const drop = (start: number, dur = 0.44) => easeOutBack(seg(t, start, start + dur), 1.05);
  const parts = {
    top: drop(3.89),
    main: drop(4.1),
    bottom: drop(4.3),
    chip: drop(4.5),
    dot: drop(4.7),
  };
  const dotClick = 5.92;
  const dotBounce = t >= dotClick ? Math.exp(-(t - dotClick) / 0.1) : 0;
  const winBounceA05 = t >= 11.72 ? Math.exp(-(t - 11.72) / 0.15) : 0;
  const progressP = seg(t, 10.36, 11.72);
  const filledCells = Math.floor(progressP * 12 + 0.0001);
  const wake = easeOutCubic(seg(t, 11.13, 11.32));
  const blink = t >= 11.44 && t < 11.5 ? 0.12 : 1;
  const smileP = easeOutCubic(seg(t, 11.55, 11.86));
  const deskIn = easeInOutCubic(seg(t, 11.76, 12.28));
  const topbarIn = easeOutCubic(seg(t, 11.96, 12.28));
  const dockP = easeOutCubic(seg(t, 12.08, 12.46));
  const simIn = easeOutBack(seg(t, 12.9, 13.28), 1.2);
  const simHover = t >= 13.32 && t < 13.9;
  const simPress = t >= 13.9 && t < 14.08 ? 1 : 0;
  const simLatch = t >= 13.93;
  const livePress = t >= 13.89 && t < 14.05;
  const growP = easeInOutCubic(seg(t, 14.03, 14.42));
  const coverFade = 1 - seg(t, 14.48, 14.72);
  const finalDeskIn = easeOutCubic(seg(t, 14.38, 14.7));
  const finalWinIn = easeOutBack(seg(t, 14.46, 14.82), 1.05);
  const iconP = easeOutBack(seg(t, 14.64, 14.98), 1.1);
  const dockFinalP = easeOutCubic(seg(t, 14.6, 14.92));
  const waitAfter = t >= 15.55 ? 1 : 0;
  const cutBlack = t >= CUT;

  /* A04 form timings */
  const frontFills = {
    left: t >= 6.68,
    right: t >= 7.03,
  };
  const frontDone = t >= 7.14;
  const flipP = seg(t, 7.2, 7.52);
  const flipScale = Math.max(0.03, Math.abs(Math.cos(Math.PI * flipP)));
  const showBack = flipP > 0.5;
  const nameChars = Math.floor(seg(t, 7.66, 7.92) * 2);
  const nameText = "me".slice(0, clamp(nameChars, 0, 2));
  const ownerOn = t >= 7.99;
  const purposeChars = Math.floor(seg(t, 8.1, 8.3) * 6);
  const purposeText = "world?".slice(0, clamp(purposeChars, 0, 6));
  const softVal = lerp(0.14, 0.9, easeInOutCubic(seg(t, 8.46, 8.72)));
  const onlyVal = lerp(0.12, 0.82, easeInOutCubic(seg(t, 8.8, 9.05)));
  const initIn = easeOutCubic(seg(t, 9.05, 9.35));
  const initHover = t >= 9.7;
  const formReveal = flipP >= 0.5;

  /* A05 progress bar */
  const barOut = easeInCubic(seg(t, 11.72, 12.02));

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>

      {/* ================= base paper ================= */}
      <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.065) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.065) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.6 }} />
      <div style={{ position: "absolute", inset: 26, border: `2px solid ${INK}`, opacity: 0.12, pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, transparent 35%, rgba(120,95,70,.12) 100%)" }} />

      {/* ================= installation scene (A02–A06 early) ================= */}
      {t >= 1.55 && t < 14.5 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - seg(t, 14.34, 14.48) }}>
          {/* floating installer toolbar */}
          <div
            style={{
              position: "absolute",
              left: 360,
              top: 92,
              width: 1240,
              height: 78,
              background: PAPER,
              border: `2px solid ${INK}`,
              borderRadius: 20,
              boxShadow: "8px 10px 0 rgba(8,8,10,.18)",
              display: "flex",
              alignItems: "center",
              padding: "0 104px 0 22px",
              opacity: a02In * (1 - seg(t, 11.7, 11.94)),
              transform: `translateY(${(1 - a02In) * -18 - seg(t, 11.7, 11.94) * 24}px)`,
              zIndex: 32,
            }}
          >
            <div style={{ width: 34, height: 34, borderRadius: 10, background: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 17, color: IVORY }}>M</div>
            <div style={{ marginLeft: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.12em", color: INK }}>ME.OS // INSTALL</div>
            <div style={{ marginLeft: 20, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.48 }}>OBJECT CREATION UTILITY</div>
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 18 }}>
              {[0, 1, 2, 3, 4].map((k) => {
                const on = t >= 1.74 + k * 2.5;
                return <div key={k} style={{ width: 24, height: 6, borderRadius: 3, background: on ? INK : "rgba(8,8,10,.16)" }} />;
              })}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: INK, opacity: 0.48 }}>{t < 3.873 ? "1/5 PROTECT" : t < 6.38 ? "2/5 ASSEMBLE" : t < 10.091 ? "3/5 DEFINE" : "4/5 INITIALIZE"}</div>
          </div>

          {/* shield button */}
          <div
            style={{
              position: "absolute",
              left: 1512,
              top: 104 - (t > 2.02 && t < shieldClick ? 2 : 0),
              width: 72,
              height: 56,
              borderRadius: 15,
              background: shieldOn ? COBALT : IVORY,
              border: `3px solid ${shieldOn ? INK : t > 2.02 && t < 2.45 ? COBALT : INK}`,
              boxShadow: shieldOn ? "0 5px 0 rgba(8,8,10,.35), inset 0 3px 0 rgba(255,255,255,.25)" : "0 5px 0 rgba(8,8,10,.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 34,
              opacity: a02In * (1 - seg(t, 11.7, 11.94)),
              transform: `scale(${shieldOn ? 0.96 + 0.04 * easeOutBack(seg(t, 2.34, 2.6), 1.6) : 1})`,
            }}
          >
            <IconShield active={shieldOn} size={32} />
          </div>
          <div style={{ position: "absolute", left: 1530, top: 170, width: 50, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.04em", color: COBALT, opacity: seg(t, 3.32, 3.48) * (1 - seg(t, 11.7, 11.94)), zIndex: 34 }}>PROTECTED</div>

          {/* placeholder frame & corner marks */}
          {t < 4.2 && (
            <>
              <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 20, border: "2px dashed rgba(8,8,10,.28)", background: "rgba(255,253,248,.35)", zIndex: 6, opacity: a02In * (1 - 0.45 * seg(t, A2 + 0.2, A2 + 0.6)) * (1 - seg(t, 3.95, 4.2)) }} />
              {[[WIN.x - 18, WIN.y - 18, 1, 1], [WIN.x + WIN.w + 18, WIN.y - 18, -1, 1], [WIN.x - 18, WIN.y + WIN.h + 18, 1, -1], [WIN.x + WIN.w + 18, WIN.y + WIN.h + 18, -1, -1]].map(([x, y, sx, sy], k) => (
                <div key={k} style={{ position: "absolute", left: x, top: y, width: 30, height: 30, borderLeft: `3px solid ${INK}`, borderTop: `3px solid ${INK}`, transform: `scale(${sx},${sy})`, opacity: 0.45 * a02In * (1 - seg(t, 3.95, 4.2)), zIndex: 9 }} />
              ))}
              <div style={{ position: "absolute", left: 0, right: 0, top: WIN.y + WIN.h + 32, textAlign: "center", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.15em", color: INK, opacity: 0.36 * a02In * (1 - seg(t, 3.95, 4.2)), zIndex: 8 }}>EMPTY FRAME / AWAITING 5 PARTS</div>
            </>
          )}

          {/* protection frame (persists) */}
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
            <rect
              x={WIN.x - 24}
              y={WIN.y - 24}
              width={WIN.w + 48}
              height={WIN.h + 48}
              rx={32}
              fill="none"
              stroke={COBALT}
              strokeWidth={7 + 2.4 * Math.max(0, protLock) + (t >= 3.32 ? 1.4 : 0)}
              strokeLinecap="round"
              strokeDasharray={protP < 1 ? protLen : undefined}
              strokeDashoffset={protP < 1 ? protLen * (1 - protP) : undefined}
              opacity={a02In * (protP > 0 ? 0.95 : 0)}
              style={{ filter: protP > 0.95 ? "none" : "none" }}
            />
            {/* four cobalt corner pins */}
            {protP > 0.96 && [[WIN.x - 24, WIN.y - 24], [WIN.x + WIN.w + 24, WIN.y - 24], [WIN.x - 24, WIN.y + WIN.h + 24], [WIN.x + WIN.w + 24, WIN.y + WIN.h + 24]].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={9} fill={COBALT} stroke={INK} strokeWidth={2.5} />
            ))}
          </svg>

          {/* ---------------- window parts stage ---------------- */}
          {t >= A2 && t < 14.3 && (
            <>
              {/* body main board */}
              <div
                style={{
                  position: "absolute",
                  left: WIN.x + 14,
                  top: WIN.y + 70,
                  width: WIN.w - 28,
                  height: WIN.h - 120,
                  borderRadius: 8,
                  background: "#FBF7EE",
                  border: `2px solid ${INK}`,
                  boxShadow: "inset 0 8px 0 rgba(255,255,255,.45)",
                  zIndex: 12,
                  opacity: clamp(parts.main * 2) * (t >= A2 + 0.24 ? 1 : 0),
                  transform: `translateY(${(1 - parts.main) * -640}px)`,
                  overflow: "hidden",
                }}
              >
                {/* interior in A04–A05 / idle */}
                {t < A3 && (
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.14em", color: INK, opacity: 0.25 }}>
                    {parts.main > 0.8 ? "MAIN BOARD / READY" : ""}
                  </div>
                )}
              </div>

              {/* top chrome bar */}
              <div
                style={{
                  position: "absolute",
                  left: WIN.x,
                  top: WIN.y,
                  width: WIN.w,
                  height: 70,
                  borderRadius: "18px 18px 0 0",
                  background: CHROME_GRAD,
                  border: `3px solid ${INK}`,
                  borderBottom: "none",
                  boxShadow: "inset 0 3px 0 rgba(255,255,255,.8), inset 0 -5px 0 rgba(0,0,0,.18)",
                  zIndex: 16,
                  opacity: t >= A2 + 0.03 ? 1 : 0,
                  transform: `translateY(${(1 - parts.top) * -620}px)`,
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "absolute", left: 96, top: 22, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.06em", color: INK, opacity: 0.58 }}>me</div>
                <div style={{ position: "absolute", right: 22, top: 21, display: "flex", gap: 8 }}>
                  {[0, 1, 2].map((k) => (
                    <div key={k} style={{ width: 17, height: 17, borderRadius: 5, border: `2px solid ${INK}`, opacity: k === 0 ? 0.35 : 0.7 }} />
                  ))}
                </div>
                {/* chrome highlight sweep at A05 wake */}
                {t >= 11.45 && t < 11.85 && (
                  <div style={{ position: "absolute", top: 0, bottom: 0, width: 80, left: `${-15 + seg(t, 11.45, 11.85) * 130}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)", transform: "skewX(-24deg)" }} />
                )}
              </div>

              {/* bottom chrome bar */}
              <div
                style={{
                  position: "absolute",
                  left: WIN.x,
                  top: WIN.y + WIN.h - 50,
                  width: WIN.w,
                  height: 50,
                  borderRadius: "0 0 18px 18px",
                  background: CHROME_GRAD,
                  border: `3px solid ${INK}`,
                  borderTop: "none",
                  zIndex: 16,
                  opacity: t >= A2 + 0.03 ? 1 : 0,
                  transform: `translateY(${(1 - parts.bottom) * 660}px)`,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 86px 0 20px",
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  letterSpacing: "0.12em",
                  color: INK,
                }}
              >
                <div style={{ fontWeight: 700, opacity: 0.68 }}>ME.OS</div>
                <div style={{ flex: 1 }} />
                <div style={{ opacity: 0.5 }}>{t >= 6.38 && t < 10.091 ? "DEFINE OBJECT" : t >= 10.091 && t < 13.891 ? "INITIALIZING" : "READY"}</div>
              </div>

              {/* face chip */}
              {t >= A2 + 0.4 && (
                <div style={{ position: "absolute", inset: 0, zIndex: 18, opacity: clamp(parts.chip * 3), transform: `translateX(${(1 - parts.chip) * -980}px)` }}>
                  <FaceChip
                    x={WIN.x + 22}
                    y={WIN.y + 9}
                    size={52}
                    awake={wake}
                    eyeOpen={wake * (t >= 15 ? 1 : blink)}
                    smile={smileP}
                    look={[0, 0]}
                  />
                </div>
              )}

              {/* round dot button */}
              {t >= A2 + 0.6 && (
                <div
                  style={{
                    position: "absolute",
                    left: WIN.x + WIN.w - 74,
                    top: WIN.y + WIN.h - 72,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: t >= dotClick ? ACID : CHROME_GRAD,
                    border: `2.5px solid ${INK}`,
                    boxShadow: "inset 0 2px 0 rgba(255,255,255,.8), 0 3px 0 rgba(0,0,0,.3)",
                    zIndex: 19,
                    opacity: clamp(parts.dot * 3),
                    transform: `translateX(${(1 - parts.dot) * 860}px) scale(${1 + 0.16 * dotBounce})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ width: 12, height: 12, borderRadius: "50%", background: t >= dotClick ? INK : "rgba(8,8,10,.55)" }} />
                </div>
              )}

              {/* ---- A04 Object Creation card ---- */}
              {t >= A3 && t < A5 + 0.02 && t < 11.74 && (
                <>
                  {t < 10.2 && (
                    <div
                      style={{
                        position: "absolute",
                        left: CARD.x,
                        top: CARD.y,
                        width: CARD.w,
                        height: CARD.h,
                        zIndex: 25,
                        transformOrigin: "50% 50%",
                        transform: `scaleX(${flipScale}) translateY(${t < A3 + 0.3 ? (1 - easeOutBack(seg(t, A3, A3 + 0.32), 1.1)) * 34 : 0}px)`,
                        opacity: seg(t, A3, A3 + 0.16),
                      }}
                    >
                      <div style={{ position: "absolute", left: 10, top: 13, width: CARD.w, height: CARD.h, borderRadius: 22, background: "rgba(8,8,10,.2)" }} />
                      {!showBack ? (
                        <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FBF7EE", border: `3px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                          <div style={{ height: 56, background: COBALT, borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", color: IVORY }}>
                            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, letterSpacing: "0.03em" }}>OBJECT CREATION</span>
                            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.1em", opacity: 0.8 }}>STEP 03</span>
                          </div>
                          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 44, position: "relative" }}>
                            {/* left slot */}
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 180, height: 180, borderRadius: 26, border: `3px dashed ${frontFills.left ? COBALT : "rgba(8,8,10,.34)"}`, background: frontFills.left ? "#EDF0FF" : "rgba(8,8,10,.025)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${frontFills.left ? 0.9 + 0.1 * easeOutBack(seg(t, 6.68, 6.92), 1.5) : 1})` }}>
                                {frontFills.left ? <MeChip face=">_<" size={112} /> : <span style={{ fontFamily: FONT_MONO, fontSize: 46, color: "rgba(8,8,10,.22)" }}>?</span>}
                              </div>
                              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.14em", color: INK, opacity: 0.7 }}>ME</div>
                            </div>
                            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 52, color: INK, paddingBottom: 24 }}>+</div>
                            {/* right slot */}
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 180, height: 180, borderRadius: 26, border: `3px dashed ${frontFills.right ? COBALT : "rgba(8,8,10,.34)"}`, background: frontFills.right ? "#FFF0F2" : "rgba(8,8,10,.025)", position: "relative" }}>
                                {frontFills.right ? (
                                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${easeOutBack(seg(t, 7.03, 7.28), 1.5)})` }}>
                                    <svg width="104" height="118" viewBox="0 0 104 118">
                                      <path d="M 22 8 L 22 96 L 46 76 L 62 112 L 78 104 L 62 68 L 94 62 Z" fill={IVORY} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                                    </svg>
                                  </div>
                                ) : (
                                  <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontSize: 46, color: "rgba(8,8,10,.22)" }}>?</span>
                                )}
                              </div>
                              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.14em", color: INK, opacity: 0.7 }}>YOU</div>
                            </div>
                          </div>
                          <div style={{ height: 76, borderTop: `2px dashed rgba(8,8,10,.25)`, margin: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, color: frontDone ? INK : "rgba(8,8,10,.25)", letterSpacing: "0.02em" }}>
                              {frontDone ? "objects: ME + YOU" : "objects: …"}
                            </div>
                            <div style={{ display: "flex", gap: 6 }}>
                              {[0, 1].map((k) => (
                                <div key={k} style={{ width: 26, height: 9, borderRadius: 4, background: k === 0 ? (frontFills.left ? COBALT : "rgba(8,8,10,.13)") : frontFills.right ? RED : "rgba(8,8,10,.13)" }} />
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FBF7EE", border: `3px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                          <div style={{ height: 54, background: "#14141A", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", color: IVORY }}>
                            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.035em" }}>DATA PARAMETERS</span>
                            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: ROSE }}>NAME / OWNER / PURPOSE</span>
                          </div>
                          {/* rows */}
                          {[
                            { label: "name:", val: nameText, on: nameChars >= 2, cur: true, y: 66 },
                            { label: "owner:", val: ownerOn ? "YOU" : "", on: ownerOn, y: 108 },
                            { label: "purpose:", val: purposeText, on: purposeChars >= 6, y: 150 },
                          ].map((row, idx) => (
                            <div key={idx} style={{ position: "absolute", left: 26, right: 26, top: row.y, height: 40, borderBottom: `1.5px dashed rgba(8,8,10,.24)`, display: "flex", alignItems: "center" }}>
                              <div style={{ width: 132, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: INK, opacity: 0.62 }}>{row.label}</div>
                              <div style={{ flex: 1, height: 32, borderRadius: 7, border: `2px solid ${idx === 0 && t >= 7.6 && t <= 8.04 ? COBALT : "rgba(8,8,10,.25)"}`, background: "#FFFDF8", display: "flex", alignItems: "center", padding: "0 12px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: INK, boxShadow: idx === 0 && t >= 7.6 && t <= 8.04 ? "0 0 0 4px rgba(43,75,255,.32)" : "none" }}>
                                {row.val}
                                {idx === 0 && t >= 7.6 && t <= 8.04 && nameChars < 2 && <span style={{ display: "inline-block", width: 2, height: 22, background: INK, marginLeft: 3 }} />}
                                {idx === 1 && ownerOn && <span style={{ marginLeft: "auto", width: 22, height: 22, borderRadius: 6, background: COBALT, display: "flex", alignItems: "center", justifyContent: "center", color: IVORY, fontSize: 15 }}>✓</span>}
                              </div>
                            </div>
                          ))}
                          {/* sliders */}
                          {[
                            { label: "soft", val: softVal, y: 214, active: t >= 8.42 && t <= 8.74 },
                            { label: "only you", val: onlyVal, y: 274, active: t >= 8.78 && t <= 9.08 },
                          ].map((sl, idx) => {
                            const kx = 834 + sl.val * 380;
                            return (
                              <div key={idx} style={{ position: "absolute", left: 26, right: 26, top: sl.y, height: 50, display: "flex", alignItems: "center" }}>
                                <div style={{ width: 132, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: INK, opacity: 0.62 }}>{sl.label}</div>
                                <div style={{ position: "relative", width: 380, height: 8, borderRadius: 4, background: "#D8D0C1", marginRight: 16 }}>
                                  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${sl.val * 100}%`, borderRadius: 4, background: idx === 0 ? COBALT : RED }} />
                                  <div style={{ position: "absolute", left: sl.val * 380 - 19, top: -15, width: 38, height: 38, borderRadius: 11, background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: `0 4px 0 rgba(0,0,0,.28)${sl.active ? ", 0 0 0 5px rgba(43,75,255,.3)" : ""}`, zIndex: 3 }}>
                                    <div style={{ position: "absolute", left: 14, top: 11, width: 6, height: 10, borderRadius: 2, background: INK, opacity: 0.7 }} />
                                  </div>
                                </div>
                                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: idx === 0 ? COBALT : RED, minWidth: 82 }}>{Math.round(sl.val * 100)}%</div>
                              </div>
                            );
                          })}
                          {/* initialize button */}
                          <div
                            style={{
                              position: "absolute",
                              left: 198,
                              top: 344,
                              width: 260,
                              height: 48,
                              borderRadius: 12,
                              background: initHover ? "#1B1B24" : "#2B2B34",
                              border: `2.5px solid ${initHover ? COBALT : INK}`,
                              boxShadow: initHover ? "0 0 0 5px rgba(43,75,255,.25), 0 5px 0 rgba(0,0,0,.35)" : "0 5px 0 rgba(0,0,0,.28)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontFamily: FONT_MONO,
                              fontWeight: 700,
                              fontSize: 19,
                              letterSpacing: "0.14em",
                              color: initHover ? IVORY : "#B8B6AF",
                              opacity: initIn * (t >= 9.05 ? 1 : 0.35),
                              transform: `translateY(${(1 - initIn) * 10}px)`,
                            }}
                          >
                            INITIALIZE
                            <div style={{ position: "absolute", right: 14, top: 17, width: 12, height: 12, borderRadius: 3, background: initHover ? ACID : "#585862" }} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* ---- A05 progress / wake ---- */}
              {t >= 10.22 && t < 12.08 && (
                <div style={{ position: "absolute", left: 640, top: 430, width: 640, height: 120, zIndex: 27, opacity: 1 - barOut, transform: `translateY(${barOut * 70}px) scaleY(${1 - 0.7 * barOut})`, transformOrigin: "50% 100%" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, letterSpacing: "0.03em", color: INK }}>INITIALIZING ME</div>
                    <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: COBALT }}>{String(Math.min(12, filledCells)).padStart(2, "0")} / 12</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 8 }}>
                    {Array.from({ length: 12 }).map((_, k) => {
                      const on = k < filledCells;
                      const pop = t >= 10.36 + (k / 12) * 1.36 && t < 10.36 + (k / 12) * 1.36 + 0.08 ? 1.16 : 1;
                      return <div key={k} style={{ height: 30, borderRadius: 6, background: on ? (k === 11 ? COBALT : INK) : "rgba(8,8,10,.1)", border: `1.5px solid ${on ? (k === 11 ? COBALT : INK) : "rgba(8,8,10,.18)"}`, transform: `scaleY(${pop})` }} />;
                    })}
                  </div>
                  <div style={{ marginTop: 12, height: 4, borderRadius: 2, background: "#DDD5C6", overflow: "hidden" }}>
                    <div style={{ width: `${progressP * 100}%`, height: "100%", background: COBALT }} />
                  </div>
                  <div style={{ marginTop: 14, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: INK, opacity: 0.5 }}>
                    {filledCells < 8 ? "ALLOCATING OBJECT SLOTS" : filledCells < 12 ? "OBJECT AWAKE — BUILDING WORLD" : "READY"}
                  </div>
                </div>
              )}

              {/* ---- A05 desktop build background / top bar / dock / simulation button ---- */}
              {t >= 11.76 && t < 14.45 && (
                <>
                  {/* desktop sheet falling like a curtain */}
                  <div style={{ position: "absolute", inset: 0, zIndex: 5, transform: `translateY(${(deskIn - 1) * 1084}px)`, background: "#F4EFE4", borderBottom: `3px solid ${INK}`, boxShadow: "0 10px 0 rgba(8,8,10,.16)", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
                    <div style={{ position: "absolute", right: 80, top: 200, width: 520, height: 520, borderRadius: "50%", border: `2px solid rgba(43,75,255,.18)` }} />
                    <div style={{ position: "absolute", right: 120, top: 240, width: 440, height: 440, borderRadius: "50%", border: `2px dashed rgba(255,138,154,.30)` }} />
                  </div>
                  {/* top bar */}
                  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, zIndex: 33, transform: `translateY(${(topbarIn - 1) * 64}px)`, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
                    <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, display: "flex", alignItems: "center", justifyContent: "center", color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12 }}>M</div>
                    <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
                    <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.03em", color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
                    <div style={{ flex: 1 }} />
                    <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>PROTECTED SESSION</div>
                    <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: COBALT }} />
                  </div>
                  {/* dock */}
                  <div style={{ position: "absolute", left: 698, top: 982, width: 524, height: 82, zIndex: 34, opacity: dockP, transform: `translateY(${(1 - dockP) * 90}px)` }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(248,244,234,.92)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
                    {[
                      { Icon: FolderIcon, x: 48 },
                      { Icon: TerminalIcon, x: 174 },
                      { Icon: MusicIcon, x: 300 },
                      { Icon: MeIcon, x: 426 },
                    ].map((item, idx) => {
                      const pp = easeOutBack(seg(t, 12.08 + idx * 0.09, 12.4 + idx * 0.09), 1.2);
                      return (
                        <div key={idx} style={{ position: "absolute", left: item.x, top: 11, transform: `translateY(${(1 - pp) * 34}px) scale(${0.7 + 0.3 * pp})`, opacity: clamp(pp * 2) }}>
                          <item.Icon size={56} />
                        </div>
                      );
                    })}
                  </div>
                  {/* SIMULATION button */}
                  {t >= 12.86 && (
                    <div
                      style={{
                        position: "absolute",
                        left: SIM.x,
                        top: SIM.y + (simPress ? 5 : 0),
                        width: SIM.w,
                        height: SIM.h,
                        zIndex: 36,
                        opacity: clamp(simIn * 1.8),
                        transform: `scale(${0.55 + 0.45 * simIn}) rotate(${Math.sin(t * 40) * 0.25 * (simLatch ? 1 : 0)}deg)`,
                      }}
                    >
                      <div style={{ position: "absolute", left: 10, top: 13, width: SIM.w, height: SIM.h, background: "rgba(8,8,10,.38)", borderRadius: 28 }} />
                      <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 8, boxShadow: simHover ? "0 0 0 8px rgba(43,75,255,.19)" : "none" }}>
                        <div style={{ width: "100%", height: "100%", borderRadius: 20, background: IVORY, border: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 24px 0 30px", boxShadow: "inset 0 3px 0 rgba(255,255,255,.6)" }}>
                          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 36, letterSpacing: "0.02em", color: INK }}>SIMULATION</div>
                          <div style={{ flex: 1 }} />
                          <div style={{ width: 138, height: 58, borderRadius: 32, background: INK, border: `2px solid ${INK}`, position: "relative", boxShadow: "inset 0 4px 0 rgba(255,255,255,.08)" }}>
                            <div style={{ position: "absolute", left: simLatch ? 74 : 8, top: 6, width: 42, height: 42, borderRadius: "50%", background: simLatch ? ACID : (simHover ? "#B9C0CC" : CHROME_GRAD), border: `2px solid ${simLatch ? INK : "#DDE1E8"}`, boxShadow: "0 3px 0 rgba(0,0,0,.35)" }} />
                            <div style={{ position: "absolute", left: 52, top: 22, width: 38, height: 8, borderRadius: 4, background: simLatch ? "rgba(228,255,79,.35)" : "rgba(255,255,255,.13)" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ---------------- expanding cover (A06) ---------------- */}
          {t >= 14.03 && t < 14.76 && (
            <div
              style={{
                position: "absolute",
                left: lerp(WIN.x - 24, 0, growP),
                top: lerp(WIN.y - 24, 0, growP),
                width: lerp(WIN.w + 48, 1920, growP),
                height: lerp(WIN.h + 48, 1080, growP),
                borderRadius: lerp(32, 0, growP),
                background: "#F4EFE4",
                border: growP < 0.98 ? `12px solid ${INK}` : "none",
                boxShadow: "0 28px 0 rgba(0,0,0,.25)",
                zIndex: 48,
                opacity: coverFade,
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
            </div>
          )}
        </div>
      )}

      {/* ================= final desktop after SIMULATION (A06) ================= */}
      {t >= 14.4 && !cutBlack && (
        <div style={{ position: "absolute", inset: 0, zIndex: 44, opacity: coverFade > 0.01 ? 1 : 1 }}>
          {/* wall + wall grid */}
          <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.55 }} />
          <div style={{ position: "absolute", right: 110, top: 160, width: 580, height: 580, borderRadius: "50%", border: "2px solid rgba(43,75,255,.2)", opacity: finalDeskIn }} />
          <div style={{ position: "absolute", right: 160, top: 210, width: 480, height: 480, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.35)", opacity: finalDeskIn }} />
          <div style={{ position: "absolute", left: 110, bottom: 190, width: 260, height: 260, borderRadius: "50%", border: "2px solid rgba(8,8,10,.12)", opacity: finalDeskIn }} />

          {/* top bar */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, zIndex: 5, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
            <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, display: "flex", alignItems: "center", justifyContent: "center", color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12 }}>M</div>
            <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
            <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.03em", color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>ME.OS 1.0 — SIMULATION ACTIVE</div>
            <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: ACID, border: `1.5px solid ${INK}` }} />
          </div>

          {/* desktop icons at edges */}
          {[
            { x: 112, y: 170, label: "FILES", node: <FolderIcon size={68} /> },
            { x: 1728, y: 168, label: "TERMINAL", node: <TerminalIcon size={68} /> },
            { x: 112, y: 748, label: "MUSIC", node: <MusicIcon size={68} /> },
            { x: 1728, y: 748, label: "ME", node: <MeIcon size={68} /> },
          ].map((d, k) => (
            <div key={k} style={{ position: "absolute", left: d.x, top: d.y, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: iconP, transform: `translateX(${(d.x < 960 ? -1 : 1) * (1 - iconP) * 150}px) scale(${0.75 + 0.25 * iconP})`, zIndex: 4 }}>
              {d.node}
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.62 }}>{d.label}</div>
            </div>
          ))}

          {/* final ME window */}
          <div style={{ position: "absolute", left: 580, top: 286, width: 760, height: 500, zIndex: 20, opacity: clamp(finalWinIn * 1.6), transform: `scale(${(0.74 + 0.26 * finalWinIn) * (1 + 0.022 * Math.exp(-Math.max(0, t - 11.72) / 0.15) * 0)})` }}>
            {/* protection frame */}
            <div style={{ position: "absolute", left: -16, top: -16, width: 792, height: 532, borderRadius: 25, border: `4px solid ${COBALT}`, opacity: 0.9 }} />
            <div style={{ position: "absolute", left: 10, top: 13, width: 760, height: 500, borderRadius: 22, background: "rgba(8,8,10,.22)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9 }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 14, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ height: 64, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#F1EADC)", display: "flex", alignItems: "center", padding: "0 16px", gap: 12 }}>
                  <MeChip face="^_^" size={46} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 23, color: INK }}>me</div>
                  <div style={{ flex: 1 }} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.1em", color: COBALT }}>PROTECTED</div>
                  <div style={{ display: "flex", gap: 7 }}>
                    {[0, 1, 2].map((k) => <div key={k} style={{ width: 12, height: 12, borderRadius: 3, border: `2px solid ${INK}`, opacity: k === 0 ? 0.32 : 0.65 }} />)}
                  </div>
                </div>
                <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.045) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
                  <div style={{ position: "relative", width: 470, height: 190 }}>
                    <div style={{ position: "absolute", left: 0, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.15em", color: INK, opacity: 0.45 }}>SYSTEM HOME / READY</div>
                    {/* emblem: chrome ME tile */}
                    <div style={{ position: "absolute", left: 0, top: 52, width: 126, height: 126, borderRadius: 34, background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.2), inset 0 3px 0 rgba(255,255,255,.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: 82, height: 82, borderRadius: 22, background: "#FBF7EE", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 28, color: INK, boxShadow: "inset 0 -4px 0 rgba(8,8,10,.08)" }}>&gt;_&lt;</div>
                    </div>
                    <div style={{ position: "absolute", left: 156, top: 64 }}>
                      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, letterSpacing: "0.01em", color: INK }}>READY TO <span style={{ color: COBALT }}>SIMULATE</span></div>
                      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10 }}>
                        {[0, 1, 2].map((k) => <div key={k} style={{ width: 16, height: 16, borderRadius: 5, background: k === 0 ? COBALT : k === 1 ? ROSE : ACID, border: `2px solid ${INK}` }} />)}
                        <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.12em", color: INK, opacity: 0.55 }}>OBJECTS: ME + YOU</div>
                      </div>
                      <div style={{ marginTop: 14, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.36 }}>WORLD 01 / PROTECTED CHANNEL</div>
                    </div>
                  </div>
                </div>
                <div style={{ height: 46, flexShrink: 0, borderTop: `2px solid ${INK}`, background: "linear-gradient(180deg,#F7F2E7,#EAE2D5)", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.11em", color: INK }}>
                  <span style={{ fontWeight: 700 }}>ME.OS</span>
                  <div style={{ flex: 1 }} />
                  <span style={{ opacity: 0.5 }}>{waitAfter ? "READY" : "SIMULATION ACTIVE"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* final dock */}
          <div style={{ position: "absolute", left: 698, top: 982, width: 524, height: 82, zIndex: 30, opacity: dockFinalP, transform: `translateY(${(1 - dockFinalP) * 64}px)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(248,244,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
            {[
              { Icon: FolderIcon, x: 48 },
              { Icon: TerminalIcon, x: 174 },
              { Icon: MusicIcon, x: 300 },
              { Icon: MeIcon, x: 426 },
            ].map((item, idx) => (
              <div key={idx} style={{ position: "absolute", left: item.x, top: 11 }}>
                <item.Icon size={56} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= A01 black power-on stage (above closed shutters) ================= */}
      {t < 1.74 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 70, opacity: 1 - seg(t, 1.42, 1.6), pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)", backgroundSize: "96px 96px", opacity: 0.45 }} />
          <PowerIcon y={602} on={t >= powerClick ? 1 : 0} />
          {/* power line segments */}
          <div style={{ position: "absolute", left: 956, top: 712, width: 8, height: 360, zIndex: 64 }}>
            {Array.from({ length: 8 }).map((_, k) => {
              const idxFromBottom = k; // 0 bottom
              const on = idxFromBottom < litSegs || (idxFromBottom === 7 && powerP > 0.99);
              const y = 360 - 42 - k * 42;
              return (
                <div key={k} style={{ position: "absolute", left: 0, top: y, width: 8, height: 30, borderRadius: 3, background: on ? CHROME_GRAD : "#30303A", boxShadow: on ? "0 0 0 1px rgba(255,255,255,.15), 0 0 14px rgba(255,255,255,.12)" : "none", transform: `scaleX(${on && idxFromBottom === litSegs - 1 ? 1.5 : 1})` }} />
              );
            })}
            <div style={{ position: "absolute", left: -11, top: -20, width: 30, height: 22, borderRadius: 6, background: CHROME_GRAD, border: `2px solid ${INK}` }} />
            <div style={{ position: "absolute", left: -11, bottom: -22, width: 30, height: 22, borderRadius: 6, background: CHROME_GRAD, border: `2px solid ${INK}` }} />
          </div>
          {topPulse >= 0 && topPulse < 1 && (
            <div style={{ position: "absolute", left: 960 - 40 - 170 * topPulse, top: 678 - 40 - 170 * topPulse, width: 80 + 340 * topPulse, height: 80 + 340 * topPulse, borderRadius: "50%", border: `4px solid ${IVORY}`, opacity: 0.6 * (1 - topPulse), zIndex: 65 }} />
          )}
          {/* power hint */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 46, textAlign: "center", fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.28em", color: IVORY, opacity: 0.34 + 0.2 * (1 - seg(t, 0.95, 1.15)), zIndex: 5 }}>POWER // PRESS TO START</div>
          {/* bit of HUD */}
          <div style={{ position: "absolute", left: 48, top: 42, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.15em", color: IVORY, opacity: 0.28, zIndex: 5 }}>ME.OS / BOOT SEQUENCE</div>
          <div style={{ position: "absolute", right: 48, top: 42, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.15em", color: IVORY, opacity: 0.28, zIndex: 5 }}>0.00 — 16.00 / INSTALL</div>
        </div>
      )}

      {/* ================= black shutters opening A01→A02 ================= */}
      {t < 1.745 && reveal < 1 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 540, background: INK, transform: `translateY(${-reveal * 548}px)`, zIndex: 66, boxShadow: reveal > 0 ? "0 6px 0 rgba(255,255,255,.14)" : "none" }} />
          <div style={{ position: "absolute", left: 0, top: 540, width: 1920, height: 540, background: INK, transform: `translateY(${reveal * 548}px)`, zIndex: 66, boxShadow: reveal > 0 ? "0 -6px 0 rgba(255,255,255,.14)" : "none" }} />
          <div style={{ position: "absolute", left: 0, top: 540 - reveal * 548, width: 1920, height: 4, background: CHROME_GRAD, zIndex: 67, opacity: reveal > 0 ? 0.8 : 0 }} />
        </>
      )}

      {/* ================= global overlays: clicks / cursor / black out ================= */}
      {!cutBlack && (
        <>
          <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
            {isTyping ? (
              <div style={{ position: "absolute", left: cx - 1.5, top: cy - 25, width: 3, height: 50, background: INK, boxShadow: "0 0 0 2px rgba(255,255,255,.35)" }} />
            ) : (
              <CursorLayer x={cx} y={cy} scale={1.08} fill={IVORY} stroke={INK} pressed={pressed} />
            )}
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <ClickRing x={960} y={640} age={t - 0.95} />
              <ClickRing x={1550} y={134} age={t - 2.34} />
              <ClickRing x={1329} y={795} age={t - dotClick} />
              <ClickRing x={772} y={554} age={t - 6.61} />
              <ClickRing x={1148} y={554} age={t - 6.97} />
              <ClickRing x={960} y={734} age={t - 10.12} />
              <ClickRing x={960} y={612} age={t - 13.93} maxRadius={80} />
            </svg>
          </div>
        </>
      )}

      {/* hard cut to black at 15.9 */}
      {cutBlack && <div style={{ position: "absolute", inset: 0, background: INK, zIndex: 120 }} />}
    </AbsoluteFill>
  );
};
