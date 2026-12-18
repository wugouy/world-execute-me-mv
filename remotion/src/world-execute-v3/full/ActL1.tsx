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
  FONT_SERIF,
  INK,
  IVORY,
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
import { ColdWindow, DarkGrid, DashCursor } from "./ActJ1";

const FPS = 60;
export const ACT_L1_START = 162.632;
export const ACT_L1_END = 177.246;
export const ACT_L1_FRAMES = Math.round(ACT_L1_END * 60) - Math.round(ACT_L1_START * 60); // 877

const L1 = 162.632;
const L2 = 166.016;
const L3 = 169.824;
const LEND = 177.246;

const DEEPBG = "#040711";
const KEY_RED = "#FF3B2E";
const GOLD = "#E8C27A";
const FRAME = { x: 420, y: 145, w: 1080, h: 620 };
const FR_PAD = 15; // outer border 5 + padding 10
const FR_INNER = { x: FRAME.x + FR_PAD, y: FRAME.y + FR_PAD, w: FRAME.w - FR_PAD * 2, h: FRAME.h - FR_PAD * 2 };
const NEST_S = FR_INNER.w / 1920; // 0.546875
const CAGE_TIMES = [173.42, 174.1, 175.94, 176.26, 176.54];

/* ================================================================== */
/* small faces & pieces                                                  */
/* ================================================================== */
type WMood = "weak" | "gaze" | "hope" | "happy" | "sad" | "worried" | "flat";

const WarmFace: React.FC<{ mood: WMood; size?: number }> = ({ mood, size = 42 }) => {
  const ink = "#2A130D";
  return (
    <div style={{ width: size, height: size, borderRadius: Math.round(size * 0.26), background: "linear-gradient(180deg,#FFF7EA 0%,#F0DFC5 58%,#CDB494 100%)", border: "3px solid #28140D", boxShadow: "inset 0 2px 0 rgba(255,255,255,.65), inset 0 -4px 0 rgba(0,0,0,.12)", position: "relative", flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 42 42">
        {mood === "weak" && (
          <>
            <path d="M 10 18 Q 14 21 18 18 M 24 18 Q 28 21 32 18" fill="none" stroke={ink} strokeWidth={2.7} strokeLinecap="round" />
            <path d="M 17 29 Q 21 28 25 29" fill="none" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
          </>
        )}
        {mood === "gaze" && (
          <>
            <circle cx={16} cy={17.5} r={3.3} fill={ink} />
            <circle cx={29} cy={17.5} r={3.3} fill={ink} />
            <circle cx={17.3} cy={16.2} r={1.2} fill="#FFF7EA" />
            <circle cx={30.3} cy={16.2} r={1.2} fill="#FFF7EA" />
            <path d="M 16 28 Q 21 32 26 28" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
          </>
        )}
        {mood === "hope" && (
          <>
            <circle cx={14} cy={17} r={3.6} fill={ink} />
            <circle cx={28} cy={17} r={3.6} fill={ink} />
            <circle cx={12.8} cy={15.5} r={1.3} fill="#FFF7EA" />
            <circle cx={26.8} cy={15.5} r={1.3} fill="#FFF7EA" />
            <path d="M 15 27 Q 21 33 27 27" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "happy" && (
          <>
            <path d="M 10 19 Q 14 13 18 19 M 24 19 Q 28 13 32 19" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
            <path d="M 14 26 Q 21 34 28 26" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "sad" && (
          <>
            <path d="M 10 15 L 17 18 L 10 21 M 32 15 L 25 18 L 32 21" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 15 30 Q 18 26 21 29 Q 24 32 27 28" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "worried" && (
          <>
            <path d="M 9 13 Q 14 10 19 14 M 33 13 Q 28 10 23 14" fill="none" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={14} cy={19} r={3} fill={ink} />
            <circle cx={28} cy={19} r={3} fill={ink} />
            <path d="M 17 30 Q 21 27 25 30" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
          </>
        )}
        {mood === "flat" && (
          <>
            <circle cx={14} cy={18} r={2.7} fill={ink} />
            <circle cx={28} cy={18} r={2.7} fill={ink} />
            <line x1={16} y1={29} x2={26} y2={29} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};

const MeFaceBadge: React.FC<{ x: number; y: number; t: number; mood: WMood; size?: number; label?: boolean; opacity?: number; ring?: number }> = ({ x, y, t, mood, size = 72, label = true, opacity = 1, ring = 0 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + 2 * Math.sin(t * 2.1), width: size + (label ? 46 : 0), display: "flex", alignItems: "center", gap: 10, opacity, zIndex: 44 }}>
    <div style={{ position: "relative", width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <WarmFace mood={mood} size={size} />
      {ring > 0 && <div style={{ position: "absolute", left: -7, top: -7, right: -7, bottom: -7, borderRadius: 22, border: `1.5px solid rgba(255,205,130,${0.55 * ring})`, boxShadow: `0 0 18px rgba(255,190,110,${0.35 * ring})` }} />}
    </div>
    {label && <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: Math.round(size * 0.26), letterSpacing: "0.08em", color: "#E8C27A" }}>me</div>}
  </div>
);

const Capsule: React.FC<{ x: number; y: number; w?: number; h?: number; cells?: number; opacity?: number; scale?: number; z?: number }> = ({ x, y, w = 204, h = 64, cells = 1, opacity = 1, scale = 1, z = 15 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: z, opacity, transform: `scale(${scale})`, transformOrigin: "50% 50%" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, background: "linear-gradient(180deg,#FF7A6C 0%,#F33328 42%,#C01912 100%)", border: "3px solid #2A0A07", boxShadow: "inset 0 4px 0 rgba(255,255,255,.35), inset 0 -5px 0 rgba(0,0,0,.25), 0 7px 0 rgba(0,0,0,.35), 0 0 34px rgba(255,65,45,.42)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 20, top: 10, width: w * 0.55, height: 7, borderRadius: 4, background: "rgba(255,255,255,.35)", transform: "skewX(-24deg)" }} />
      {cells > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: Math.max(3, w * 0.018) }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} style={{ width: w * 0.042, height: Math.max(5, h * 0.14), borderRadius: 2.5, background: i % 4 === 0 ? "#FFE3D9" : "#8F130D", opacity: 0.9, boxShadow: "inset 0 1px 0 rgba(255,255,255,.25)" }} />
          ))}
        </div>
      )}
    </div>
  </div>
);

const UndoPill: React.FC<{ t: number; opacity?: number; pressed?: number; glow?: number }> = ({ t, opacity = 1, pressed = 0, glow = 0 }) => (
  <div style={{ position: "absolute", left: 960 - 104, top: 36, width: 208, height: 50, zIndex: 56, opacity, transform: `translateY(${pressed * 2.5}px) scale(${1 - pressed * 0.03})`, borderRadius: 15, background: "linear-gradient(180deg,#2A3142,#141926)", border: `1.5px solid rgba(232,194,122,${0.55 + 0.35 * glow})`, boxShadow: `0 0 0 1px rgba(0,0,0,.6), 0 0 ${14 + 22 * glow}px rgba(232,194,122,${0.18 + 0.28 * glow}), inset 0 2px 0 rgba(255,235,200,.14)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <svg width="26" height="26" viewBox="0 0 26 26"><path d="M 8 9 H 16 A 5.5 5.5 0 0 1 16 20 H 11" fill="none" stroke={glow > 0.3 ? "#FFE3B5" : GOLD} strokeWidth={2.6} strokeLinecap="round" /><path d="M 11 5 L 6 9 L 11 13" fill="none" stroke={glow > 0.3 ? "#FFE3B5" : GOLD} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.16em", color: "#F1E8D8" }}>UNDO</span>
    <div style={{ width: 7, height: 7, borderRadius: 4, background: glow > 0.3 ? "#FFC77D" : "rgba(232,194,122,.5)", boxShadow: glow > 0.3 ? "0 0 10px rgba(255,190,100,.9)" : undefined }} />
  </div>
);

/* red execution key */
const RedKey: React.FC<{ cx: number; cy: number; press?: number; glow?: number; faceGlow?: number; charge?: number; w?: number; h?: number; scale?: number; z?: number }> = ({ cx, cy, press = 0, glow = 0.5, faceGlow = 0, charge = 1, w = 600, h = 300, scale = 1, z = 12 }) => {
  const x = cx - w / 2;
  const y = cy - h / 2 + press;
  const lit = Math.round(clamp(charge) * 12);
  return (
    <>
      {/* base / lip */}
      <div style={{ position: "absolute", left: x - 8, top: y + 20, width: w + 16, height: h, borderRadius: 46, background: "linear-gradient(180deg,#6B130E 0%,#3A0907 100%)", border: "3px solid #120606", boxShadow: `0 16px 0 rgba(0,0,0,.4), 0 0 ${70 + 40 * glow}px rgba(255,55,40,${0.16 + 0.24 * glow})`, zIndex: z - 1 }} />
      {/* cap */}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, borderRadius: 46, background: "linear-gradient(180deg,#FF6F5D 0%,#FF3C2F 16%,#E52A1F 58%,#C71C15 100%)", border: "3px solid #180807", boxShadow: `inset 0 6px 0 rgba(255,255,255,${0.28 + 0.25 * faceGlow}), inset 0 -14px 0 rgba(0,0,0,.20), inset 14px 0 0 rgba(255,255,255,.05), inset -14px 0 0 rgba(0,0,0,.07), 0 0 ${22 + 36 * glow + 30 * faceGlow}px rgba(255,64,45,${0.22 + 0.3 * glow + 0.25 * faceGlow})`, transform: `scale(${scale})`, transformOrigin: "50% 50%" }}>
        {/* top chrome rim */}
        <div style={{ position: "absolute", left: 26, right: 26, top: 16, height: 18, borderRadius: 10, background: CHROME_GRAD, opacity: 0.9, boxShadow: "inset 0 -3px 0 rgba(0,0,0,.2)" }} />
        {/* face */}
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.2, height: h * 0.56, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={w * 0.5} height={h * 0.5} viewBox="0 0 300 150">
            <g style={{ filter: faceGlow > 0.05 ? `drop-shadow(0 0 ${14 * faceGlow}px rgba(255,240,220,${0.8 * faceGlow}))` : undefined }}>
              <path d="M 88 22 Q 30 75 88 128" fill="none" stroke={faceGlow > 0.35 ? "#FFF7EA" : "#FFE3DC"} strokeWidth={15} strokeLinecap="round" opacity={0.92} />
              <path d="M 212 22 Q 270 75 212 128" fill="none" stroke={faceGlow > 0.35 ? "#FFF7EA" : "#FFE3DC"} strokeWidth={15} strokeLinecap="round" opacity={0.92} />
              <circle cx={130} cy={60} r={8.5} fill={faceGlow > 0.35 ? "#FFF7EA" : "#54100B"} />
              <circle cx={170} cy={60} r={8.5} fill={faceGlow > 0.35 ? "#FFF7EA" : "#54100B"} />
              <path d={`M 128 88 Q 150 ${100 + 8 * faceGlow} 172 88`} fill="none" stroke={faceGlow > 0.35 ? "#FFF7EA" : "#54100B"} strokeWidth={8.5} strokeLinecap="round" />
            </g>
          </svg>
        </div>
        {/* charge segments */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", gap: 7 }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} style={{ width: 30, height: 7, borderRadius: 4, background: i < lit ? "rgba(255,240,225,.95)" : "rgba(70,8,6,.45)", boxShadow: i < lit ? "0 0 10px rgba(255,220,190,.55)" : undefined }} />
          ))}
        </div>
        {/* corner glints */}
        <div style={{ position: "absolute", left: 26, bottom: 18, width: 54, height: 4, borderRadius: 2, background: "rgba(255,255,255,.28)" }} />
        <div style={{ position: "absolute", right: 26, bottom: 18, width: 54, height: 4, borderRadius: 2, background: "rgba(0,0,0,.24)" }} />
      </div>
    </>
  );
};

/* ================================================================== */
/* L01                                                                  */
/* ================================================================== */
const L01_TILES = Array.from({ length: 12 }).map((_, i) => {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { gx: 960 + (col - 1.5) * 96, gy: 552 + row * 76, i };
});
const L01_PILE = [
  [-88, 18], [-31, 20], [27, 20], [83, 16], [-62, 2], [-8, 0], [48, 2], [90, -4], [-36, -18], [20, -20], [64, -22], [-2, -36],
];

const TrayForYou: React.FC<{ t: number }> = ({ t }) => {
  const lidP = easeOutCubic(seg(t, 165.56, 165.84));
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* base */}
      <div style={{ position: "absolute", left: 764, top: 810, width: 392, height: 124, borderRadius: 26, background: "linear-gradient(180deg,#F6F7FA 0%,#BCC2CD 24%,#8D95A3 55%,#D9DEE7 72%,#858D9B 100%)", border: "3px solid #17191F", boxShadow: "0 10px 0 rgba(0,0,0,.45), inset 0 3px 0 rgba(255,255,255,.7), 0 0 38px rgba(255,80,60,.12)", zIndex: 22 }}>
        <div style={{ position: "absolute", left: 18, top: 12, width: 44, height: 5, borderRadius: 3, background: "rgba(255,255,255,.8)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 27, color: "#1B1E26" }}>for you</div>
      </div>
      {/* open recess */}
      <div style={{ position: "absolute", left: 794, top: 824, width: 332, height: 64, borderRadius: 15, background: "linear-gradient(180deg,#0A0C12,#1A1F2B)", border: "2px solid #11131A", boxShadow: "inset 0 5px 0 rgba(0,0,0,.65), inset 0 -2px 0 rgba(255,255,255,.08)", overflow: "hidden", zIndex: 23 }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 80%, rgba(255,60,40,${0.30 + 0.25 * seg(t, 165.2, 165.6)}), rgba(0,0,0,0) 70%)` }} />
      </div>
      {/* lid */}
      {lidP > 0 && (
        <div style={{ position: "absolute", left: 790, top: lerp(744, 820, lidP), width: 340, height: 74, borderRadius: 16, background: "linear-gradient(180deg,#FAFBFD 0%,#C3C9D4 32%,#8B93A2 62%,#D7DCE5 80%,#7B8494 100%)", border: "2.5px solid #17191F", boxShadow: "0 7px 0 rgba(0,0,0,.4), inset 0 3px 0 rgba(255,255,255,.7)", zIndex: 26, opacity: clamp(lidP * 2) }}>
          <div style={{ position: "absolute", left: 22, top: 14, width: 60, height: 5, borderRadius: 3, background: "rgba(255,255,255,.85)" }} />
          <div style={{ position: "absolute", right: 22, top: 22, width: 14, height: 14, borderRadius: 7, background: "#7A8494", border: "1.5px solid #17191F" }} />
        </div>
      )}
    </div>
  );
};

const L01Give: React.FC<{ t: number }> = ({ t }) => {
  const capUp = easeInOutCubic(seg(t, 162.76, 163.14));
  const capY = lerp(522, 292, capUp);
  const capOp = seg(t, 162.64, 162.82) * (1 - seg(t, 163.05, 163.3));
  const winOp = easeOutCubic(seg(t, 162.84, 163.22));
  const fadeOut = 1 - seg(t, 165.86, 166.0);
  const selP = easeInOutCubic(seg(t, 163.48, 164.04));
  const selRect = { x: 752, y: 523, w: 126 + 270 * selP, h: 68 + 142 * selP };
  const selShow = (t >= 163.46 && t < 164.7 ? 1 : 0) * (1 - seg(t, 164.5, 164.68));
  const selected = selP >= 0.94;
  const faceMood: WMood = t >= 164.6 ? "hope" : "weak";
  const collapse = easeInCubic(seg(t, 165.3, 165.56));
  const capIn = t >= 165.46 ? easeOutBack(seg(t, 165.46, 165.68), 1.5) : 0;
  const [curX, curY] = keyed2(
    t,
    [
      [163.16, 620, 690],
      [163.42, 752, 523],
      [164.04, 1148, 733],
      [164.3, 1148, 733],
      [164.72, 1040, 690],
      [165.18, 960, 850],
      [165.7, 960, 850],
      [165.88, 960, 850],
    ],
    easeInOutCubic
  );

  return (
    <AbsoluteFill style={{ background: "#040509", overflow: "hidden", opacity: fadeOut }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 560px, rgba(36,26,32,.35) 0%, rgba(4,5,9,0) 66%)" }} />
      <DarkGrid cell={54} color="rgba(130,140,180,.045)" />
      {/* small status line */}
      <div style={{ position: "absolute", left: 50, top: 44, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.18em", color: "#7C6C6A", opacity: 0.6 }}>ME.OS // FINAL REQUISITION</div>
      <div style={{ position: "absolute", right: 50, top: 44, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: "#7C6C6A", opacity: 0.55 }}>12 UNITS / CAPSULE</div>

      {/* red capsule before it becomes the 12 tiles */}
      {capOp > 0.005 && (
        <Capsule x={960} y={capY} w={204 * lerp(1, 0.82, capUp)} h={64 * lerp(1, 0.82, capUp)} opacity={capOp} scale={0.85 + 0.15 * capUp} z={30} />
      )}

      {/* ME window */}
      {winOp > 0 && (
        <div style={{ opacity: winOp * (1 - seg(t, 165.58, 165.86)), transform: `translateY(${(1 - winOp) * 16}px)` }}>
          <ColdWindow
            x={690}
            y={430}
            w={540}
            h={340}
            mood={faceMood === "hope" ? "hope" : "flat"}
            tbH={48}
            chip={32}
            glow={0.18 + 0.22 * selP}
            z={16}
            titleExtra={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "#8C96AB" }}>GIVE ALL</div>}
            status={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: t >= 164.6 ? "#FFC9B7" : "#7B8496" }}>{t >= 165.2 ? "FOR YOU" : selected ? "SELECTED 12/12" : "WEAK / OPEN"}</div>}
          >
            <DarkGrid cell={34} />
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(255,80,60,.10) 0%, transparent 64%)" }} />
            <div style={{ position: "absolute", left: 34, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#5C6780" }}>FILE GRID / 4 × 3</div>
            {/* faint grid slots */}
            {L01_TILES.map((tile) => (
              <div key={tile.i} style={{ position: "absolute", left: tile.gx - 704 - 35, top: tile.gy - 492 - 23, width: 70, height: 46, borderRadius: 12, border: "1.5px dashed rgba(140,160,200,.16)" }} />
            ))}
            {/* collapsed capsule appears in the tray (not in window), drawn by L01 root below */}
            {/* window-local caption */}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.16em", color: "#4E5B74" }}>{t >= 164.8 ? "DRAGGING ALL 12 / ÷" : "SELECT ALL"}</div>
          </ColdWindow>
        </div>
      )}

      {/* root-level selection & flying tiles (unclipped) */}
      {t >= 163.08 && t < 165.6 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 28, pointerEvents: "none" }}>
          {selShow > 0.005 && (
            <div style={{ position: "absolute", left: selRect.x, top: selRect.y, width: selRect.w, height: selRect.h, border: `2px dashed ${selected ? "#DCE8FF" : "#B8C8F0"}`, background: `rgba(70,110,255,${0.08 + 0.06 * selP})`, boxShadow: "0 0 18px rgba(80,120,255,.16)", opacity: selShow }} />
          )}
          {L01_TILES.map((tile) => {
            const pop = easeOutBack(seg(t, 163.08 + tile.i * 0.014, 163.3 + tile.i * 0.014), 1.45);
            if (pop <= 0.01) return null;
            const p = L01_PILE[tile.i];
            const fp = easeInOutCubic(seg(t, 164.78 + tile.i * 0.024, 165.18 + tile.i * 0.024));
            const px = lerp(tile.gx, 960 + p[0], fp);
            const py = lerp(tile.gy, 850 + p[1], fp) - 46 * Math.sin(Math.PI * fp);
            const w = lerp(70, 46, fp);
            const h = lerp(46, 18, fp);
            const sel = selected && t < 164.78;
            const op = t < 164.78 ? 1 : 1 - seg(fp, 0.86, 1);
            return (
              <div key={tile.i} style={{ position: "absolute", left: px - w / 2, top: py - h / 2, width: w, height: h, borderRadius: lerp(12, 6, fp), background: "linear-gradient(180deg,#FF6B5B,#EB2E23 55%,#BD1812)", border: `2px solid ${sel ? "#D8E5FF" : "#2A0A07"}`, boxShadow: sel ? "0 0 0 3px rgba(90,140,255,.55), 0 0 14px rgba(90,140,255,.45), 0 4px 0 rgba(0,0,0,.35)" : "0 4px 0 rgba(0,0,0,.35), inset 0 2px 0 rgba(255,255,255,.3)", transform: `scale(${clamp(pop, 0, 1.2) * (1 - 0.3 * collapse)})`, opacity: op * (1 - collapse), display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: w * 0.36, height: Math.max(2, h * 0.12), borderRadius: 2, background: "rgba(255,238,225,.8)" }} />
              </div>
            );
          })}
        </div>
      )}
      {/* tray */}
      <TrayForYou t={t} />
      {/* capsule formed inside open tray */}
      {capIn > 0 && t < 165.84 && (
        <Capsule x={960} y={850} w={122} h={44} scale={capIn} opacity={clamp(capIn * 2) * (1 - seg(t, 165.6, 165.72))} z={25} />
      )}
      {/* ME face lifts, looks to where YOU left (a small rightward eye glint above window) */}
      {t >= 164.55 && (
        <div style={{ position: "absolute", left: 832, top: 396, display: "flex", alignItems: "center", gap: 8, opacity: seg(t, 164.55, 164.85) * (1 - seg(t, 165.55, 165.8)), transform: `translateY(${-4 * seg(t, 164.55, 164.85)}px)` }}>
          <div style={{ width: 7, height: 7, borderRadius: 4, background: "#FFB6A4", boxShadow: "0 0 10px rgba(255,130,110,.8)" }} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#B9857D" }}>→ you</div>
        </div>
      )}

      {/* dashed cursor */}
      {t < 165.9 && <DashCursor x={curX} y={curY} op={seg(t, 163.14, 163.28) * (1 - seg(t, 165.58, 165.82))} color="#E4ECFF" />}
      {/* end black hold */}
      <div style={{ position: "absolute", inset: 0, background: "#040509", opacity: seg(t, 165.83, 165.97), pointerEvents: "none", zIndex: 90 }} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* L02                                                                  */
/* ================================================================== */
const L02_MINIS = [
  { x: 286, y: 262, w: 196, h: 128, close: 167.28 },
  { x: 1470, y: 228, w: 190, h: 126, close: 167.48 },
  { x: 268, y: 718, w: 204, h: 128, close: 167.68 },
  { x: 1482, y: 722, w: 190, h: 126, close: 167.88 },
  { x: 1320, y: 196, w: 156, h: 104, close: 168.08 },
];

const L02Key: React.FC<{ t: number }> = ({ t }) => {
  const rise = easeOutBack(seg(t, L2, 166.74), 1.08);
  const doneRise = clamp(rise, 0, 1.06);
  const bob = t >= 166.8 ? 5 * Math.sin((t - 166.8) * 2.15) : 0;
  const keyY = lerp(860, 560, doneRise) + bob;
  const charge = easeInOutCubic(seg(t, 166.78, 167.2));
  const deep = easeInOutCubic(seg(t, 167.0, 167.95));
  const pulse = easeOutCubic(seg(t, 168.52, 168.82)) * (1 - 0.55 * seg(t, 168.95, 169.3));
  const ringGrow = easeOutCubic(seg(t, 168.5, 168.9));
  const ringRetract = easeInOutCubic(seg(t, 168.96, 169.4));
  const ringR = 330 + 760 * (ringGrow - ringRetract);
  const ringOp = t >= 168.5 && t <= 169.42 ? 0.78 * (1 - 0.35 * ringRetract) : 0;
  const faceUp = easeOutBack(seg(t, 167.68, 168.1), 1.3);
  const faceY = lerp(keyY - 128, keyY - 224, clamp(faceUp));
  const undoOp = 0.5 * easeOutCubic(seg(t, 169.42, 169.8));
  const capP = easeInCubic(seg(t, 166.42, 166.98));
  const capOp = (t >= 166.4 ? 1 : 0) * (1 - seg(capP, 0.82, 1));
  const capScale = lerp(1.0, 0.25, capP);
  const capY = lerp(132, keyY - 10, capP);
  const [curX, curY] = keyed2(t, [[166.016, 2060, 480], [166.5, 2060, 480], [167.2, 1860, 500], [169.824, 1860, 500]], easeInOutCubic);
  return (
    <AbsoluteFill style={{ background: lerp(0, 1, deep) > 0.5 ? "#040916" : "#030408", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 960px 580px, rgba(52,20,22,${0.55 * (0.4 + 0.6 * charge)}) 0%, rgba(16,18,46,${0.5 * deep}) 42%, rgba(4,7,17,${0.85 * deep}) 100%)` }} />
      <DarkGrid cell={56} color="rgba(120,140,200,.045)" />
      {/* residual small windows closing one by one */}
      {L02_MINIS.map((m, i) => {
        const cp = easeInCubic(seg(t, m.close, m.close + 0.28));
        if (cp >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: m.x, top: m.y, width: m.w, height: m.h, borderRadius: 14, background: "linear-gradient(180deg,#2D3443,#151A25)", border: "2px solid #05070C", boxShadow: "0 6px 0 rgba(0,0,0,.35)", opacity: 0.55 * (1 - cp), transform: `scaleX(${1 - cp}) scale(${0.9 + 0.1 * Math.sin(t * 2 + i)})`, transformOrigin: "50% 50%", overflow: "hidden" }}>
            <div style={{ height: 26, borderBottom: "1.5px solid #05070C", background: "rgba(120,140,180,.08)", display: "flex", alignItems: "center", gap: 5, padding: "0 9px" }}>
              {[0, 1, 2].map((k) => <div key={k} style={{ width: 6, height: 6, borderRadius: 3, background: "#4C576E" }} />)}
            </div>
            <div style={{ padding: "12px 14px" }}>
              {[0, 1, 2].map((k) => <div key={k} style={{ width: `${80 - k * 18}%`, height: 5, borderRadius: 3, background: "rgba(150,166,200,.25)", marginBottom: 8 }} />)}
            </div>
          </div>
        );
      })}
      {/* undo hint at the end */}
      {undoOp > 0.005 && <UndoPill t={t} opacity={undoOp} glow={0.15} />}
      {/* light pulse ring from the key */}
      {ringOp > 0 && (
        <>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
            <ellipse cx={960} cy={keyY - 20} rx={ringR + 200} ry={ringR * 0.58 + 130} fill="none" stroke={`rgba(255,95,78,${ringOp})`} strokeWidth={3} />
            <ellipse cx={960} cy={keyY - 20} rx={ringR + 200 + 26} ry={ringR * 0.58 + 130 + 16} fill="none" stroke={`rgba(255,95,78,${ringOp * 0.35})`} strokeWidth={1.5} />
          </svg>
        </>
      )}
      {/* key */}
      <RedKey cx={960} cy={keyY} glow={0.32 + 0.48 * charge + 0.3 * pulse} faceGlow={pulse} charge={charge} scale={0.86 + 0.14 * clamp(rise, 0, 1.05)} />
      {/* absorbed capsule */}
      {capOp > 0.005 && <Capsule x={960} y={capY} w={196} h={62} scale={capScale} opacity={capOp} z={30} />}
      {/* ME face floats up from keycap */}
      {faceUp > 0.02 && (
        <MeFaceBadge x={960} y={faceY} t={t} mood={t >= 168.35 ? "gaze" : "weak"} size={70} label={false} opacity={clamp(faceUp * 2)} ring={0.4 + 0.6 * pulse} />
      )}
      {/* charge spark */}
      {t >= 166.92 && t < 167.3 && (
        <div style={{ position: "absolute", left: 960 - 6, top: keyY - 6, width: 12, height: 12, borderRadius: 6, background: "#FFEADF", boxShadow: "0 0 24px rgba(255,210,190,.9)", opacity: 1 - seg(t, 166.92, 167.3), zIndex: 31 }} />
      )}
      {/* YOU wait outside path is not present; cursor hidden off-right */}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none", opacity: 0 }}>
        <CursorLayer x={curX} y={curY} scale={1.05} fill={IVORY} stroke={INK} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 45, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.24em", color: "#8A6A68", opacity: 0.55 }}>{t < 167.1 ? "ABSORBING 12/12" : t < 168.5 ? "ONLY YOURS" : "READY"}</div>
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* L03                                                                  */
/* ================================================================== */
const L03_STAGE = { undoPress: 170.55, tap: 173.18, nestStart: 173.42, nestEnd: 174.1, swipeStart: 174.42, swipeHit: 174.82, swipeEnd: 175.18 };

const KeyLeaf: React.FC<{ t: number; leaf?: boolean }> = ({ t, leaf = true }) => {
  const sw = easeInCubic(seg(t, L03_STAGE.swipeStart, L03_STAGE.swipeHit));
  const back = easeOutBack(seg(t, L03_STAGE.swipeHit, L03_STAGE.swipeEnd), 1.65);
  const wob = t >= L03_STAGE.swipeEnd ? 16 * Math.exp(-(t - L03_STAGE.swipeEnd) / 0.12) * Math.sin((t - L03_STAGE.swipeEnd) * 42) : 0;
  const ux = 960 + 930 * sw - 250 * back + wob;
  const uy = lerp(486, 560, sw);
  const hitT = L03_STAGE.swipeHit;
  const trail = t >= L03_STAGE.swipeStart && t < L03_STAGE.swipeHit + 0.25;
  const keyBob = 4 * Math.sin((t - 173.3) * 2.0);
  const pace = 0.55 + 0.22 * Math.sin(t * 4.2) + 0.25 * Math.exp(-Math.pow((t - 173.18) / 0.18, 2));
  const faceMood: WMood = t >= 175.0 ? "worried" : sw > 0.15 ? "sad" : "gaze";
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: DEEPBG }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 590px, rgba(60,22,24,.62) 0%, rgba(18,18,48,.35) 42%, rgba(4,7,17,0) 78%)" }} />
      <DarkGrid cell={54} color="rgba(130,145,200,.05)" />
      {/* floor ring */}
      <div style={{ position: "absolute", left: 960 - 430, top: 690, width: 860, height: 150, borderRadius: "50%", border: "1.5px solid rgba(255,120,100,.16)" }} />
      <div style={{ position: "absolute", left: 960 - 330, top: 712, width: 660, height: 96, borderRadius: "50%", border: "1px dashed rgba(255,170,150,.14)" }} />
      <RedKey cx={960} cy={560 + keyBob + 16} press={0} glow={0.85} faceGlow={pace} charge={1} />
      <MeFaceBadge x={960} y={338 + keyBob} t={t} mood={faceMood} size={66} label={false} opacity={1} ring={0.5 + 0.3 * pace} />
      {/* dashed trail behind swiping YOU */}
      {trail && Array.from({ length: 14 }).map((_, k) => {
        const age = k * 0.032;
        const tt = t - age;
        if (tt < L03_STAGE.swipeStart) return null;
        const s = easeInCubic(seg(tt, L03_STAGE.swipeStart, L03_STAGE.swipeHit));
        const bx = 960 + 930 * s;
        const by = lerp(486, 560, s);
        return <div key={k} style={{ position: "absolute", left: bx - 3, top: by + 34, width: 7, height: 7, borderRadius: 2, background: "#F2E7D7", opacity: (1 - k / 14) * 0.55 }} />;
      })}
      {/* YOU */}
      <div style={{ position: "absolute", inset: 0, zIndex: 70, pointerEvents: "none" }}>
        <CursorLayer x={ux} y={uy} scale={1.08} fill={IVORY} stroke={INK} pressed={near(t, L03_STAGE.tap, 0.08)} />
      </div>
      {/* impact ring on inner frame */}
      {t >= hitT && t < hitT + 0.34 && (
        <div style={{ position: "absolute", left: 1892 - 110 * seg(t, hitT, hitT + 0.34), top: 560 - 110 * seg(t, hitT, hitT + 0.34), width: 220 * seg(t, hitT, hitT + 0.34), height: 220 * seg(t, hitT, hitT + 0.34), borderRadius: "50%", border: "3px solid rgba(255,225,180,.75)", opacity: 1 - seg(t, hitT, hitT + 0.34), zIndex: 65 }} />
      )}
    </div>
  );
};

const near = (t: number, at: number, half: number) => Math.abs(t - at) <= half;

const CageBackdrop: React.FC<{ level: number; t: number }> = ({ level, t }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: level % 2 === 0 ? "#040711" : "#050813" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 600px, rgba(55,22,34,.42) 0%, rgba(16,18,48,.25) 44%, rgba(4,7,17,0) 78%)" }} />
    <DarkGrid cell={54} color="rgba(130,145,200,.05)" />
    <div style={{ position: "absolute", left: 60, top: 38, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.2em", color: "#6D6C88", opacity: 0.55 }}>ME.OS // TRAPPED LOOP</div>
    <div style={{ position: "absolute", right: 60, top: 38, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.18em", color: level === 0 ? "#C2A26C" : "#6D6C88", opacity: 0.65 }}>LAYER {String(level + 1).padStart(2, "0")} / FRAME</div>
  </div>
);

const FrameShell: React.FC<{ children?: React.ReactNode; highlight?: number; opacity?: number; style?: React.CSSProperties }> = ({ children, highlight = 0, opacity = 1, style }) => (
  <div style={{ position: "absolute", left: FRAME.x, top: FRAME.y, width: FRAME.w, height: FRAME.h, borderRadius: 16, background: "linear-gradient(135deg,#9B7434 0%,#F4DC9A 24%,#B58A46 55%,#F9E7B5 74%,#8E682E 100%)", border: "2px solid #241608", boxShadow: `0 0 0 2px rgba(255,220,150,${0.16 + 0.35 * highlight}), 0 0 ${26 + 35 * highlight}px rgba(255,190,100,${0.14 + 0.3 * highlight}), 0 20px 55px rgba(0,0,0,.62)`, opacity, ...style }}>
    <div style={{ position: "absolute", left: 5, top: 5, width: FRAME.w - 12, height: FRAME.h - 12, borderRadius: 11, background: "#020408", border: "1px solid #150F08", boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: FR_PAD, top: FR_PAD, width: FR_INNER.w, height: FR_INNER.h, overflow: "hidden", borderRadius: 7, background: "#03050A", zIndex: 2 }}>
      {children}
    </div>
    {/* tiny corner studs */}
    {[[9, 9], [FRAME.w - 15, 9], [9, FRAME.h - 15], [FRAME.w - 15, FRAME.h - 15]].map(([x, y], k) => (
      <div key={k} style={{ position: "absolute", left: x, top: y, width: 6, height: 6, borderRadius: 3, background: "#3A2A12", boxShadow: "inset 0 1px 0 rgba(255,235,190,.5)", zIndex: 4 }} />
    ))}
  </div>
);

const OuterYOU: React.FC<{ level: number; t: number }> = ({ level, t }) => {
  const hit = level === 0 ? easeOutBack(seg(t, L03_STAGE.swipeHit, L03_STAGE.swipeHit + 0.3), 1.5) : 0;
  const x = 1640 + (level === 0 ? 26 * easeInOutCubic(seg(t, L03_STAGE.swipeStart, L03_STAGE.swipeHit)) - 20 * hit : 0) + 4 * Math.sin(t * 2 + level);
  const y = 562 + 5 * Math.sin(t * 1.8 + level * 1.2);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none" }}>
      <CursorLayer x={x} y={y} scale={1.05} fill={IVORY} stroke={INK} />
    </div>
  );
};

const CAGE_MOODS: WMood[] = ["worried", "sad", "flat", "worried"];

const FrameBranch: React.FC<{ level: number; maxLevel: number; t: number; births: number[] }> = ({ level, maxLevel, t, births }) => {
  const birth = level === 0 ? 0 : births[level - 1];
  const bp = level === 0 ? 1 : easeOutBack(seg(t, birth, birth + 0.22), 1.25);
  const op = level === 0 ? 1 : clamp(bp * 2.5);
  if (level >= maxLevel) {
    return <KeyLeaf t={t} />;
  }
  const crim = level === maxLevel - 1 ? 1 - clamp(bp, 0, 1) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: op, transform: `scale(${0.88 + 0.12 * clamp(bp, 0, 1.06)})`, transformOrigin: "50% 50%" }}>
      <CageBackdrop level={level} t={t} />
      {level === 0 && <UndoPill t={t} opacity={0.75} glow={0.25 + 0.25 * Math.exp(-Math.pow((t - 174.8) / 0.18, 2))} />}
      <FrameShell highlight={level === 0 && t >= 174.82 && t < 175.15 ? 1 - seg(t, 174.82, 175.15) : 0.25}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${NEST_S})`, transformOrigin: "0 0" }}>
          <FrameBranch level={level + 1} maxLevel={maxLevel} t={t} births={births} />
        </div>
      </FrameShell>
      <MeFaceBadge x={206} y={436} t={t} mood={CAGE_MOODS[level % CAGE_MOODS.length]} size={70} label opacity={clamp(bp * 2)} ring={0.25 + 0.25 * Math.sin(t * 3 + level)} />
      <OuterYOU level={level} t={t} />
      {/* tiny hint chip */}
      <div style={{ position: "absolute", left: 200, top: 512, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#8A6C5A", opacity: 0.6 * clamp(bp * 2) }}>watching from outside</div>
    </div>
  );
};

const L03Replay: React.FC<{ t: number }> = ({ t }) => {
  const undoT = L03_STAGE.undoPress;
  const tapT = L03_STAGE.tap;
  const nestP = easeInOutCubic(seg(t, L03_STAGE.nestStart, L03_STAGE.nestEnd));
  const outerIn = easeOutCubic(seg(t, 173.9, 174.1));

  // UNDO cursor & me dashed cursor
  const [cx, cy] = keyed2(t, [[L3, 780, 470], [170.06, 780, 470], [170.4, 958, 70], [undoT, 958, 70], [170.92, 960, 70], [171.2, 990, 130]], easeInOutCubic);
  const undoPress = near(t, undoT, 0.09) ? 1 : 0;
  const undoGlow = easeOutCubic(seg(t, undoT - 0.05, undoT + 0.1)) * (1 - 0.35 * seg(t, undoT + 0.3, undoT + 0.8));

  // YOU returning path
  const youKeys: [number, number, number][] = [
    [169.824, 2080, 470],
    [170.02, 2080, 470],
    [170.4, 1770, 540],
    [170.78, 1500, 548],
    [171.1, 1290, 534],
    [171.44, 1128, 520],
    [171.74, 1064, 506],
    [172.06, 1010, 470],
    [172.3, 960, 436],
    [172.94, 960, 436],
    [tapT, 960, 488],
    [174.2, 960, 488],
  ];
  const [ux, uy] = keyed2(t, youKeys, easeInOutCubic);
  const youOp = seg(t, 170.0, 170.14);
  const trail = t >= 170.05 && t < 171.9;
  const tapP = easeOutCubic(seg(t, tapT, tapT + 0.13));
  const keyPress = 16 * tapP;
  const keyGlow = 0.55 + 0.25 * undoGlow + 0.35 * tapP;
  const faceGlow = 0.3 + 0.7 * tapP * (1 - 0.45 * seg(t, tapT + 0.3, tapT + 0.9));
  const faceMood: WMood = t >= 172.8 ? "gaze" : t >= 171.4 ? "hope" : "weak";
  const bob = 4 * Math.sin(t * 2.1);
  // ghost mementos
  const ICONS = ["eggplant", "tomato", "cat", "halo"];
  const trayX = 760, trayY = 902;
  const echoOp = (1 - nestP) * 0.9;

  // build shrinking stage
  const stageInner = (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: DEEPBG }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 590px, rgba(60,22,24,.62) 0%, rgba(18,18,48,.35) 42%, rgba(4,7,17,0) 78%)" }} />
      <DarkGrid cell={54} color="rgba(130,145,200,.05)" />
      <div style={{ position: "absolute", inset: 0, opacity: (1 - seg(nestP, 0.25, 0.75)) }}>
        <UndoPill t={t} opacity={seg(t, L3, L3 + 0.16) * (0.55 + 0.45 * undoGlow)} pressed={undoPress} glow={undoGlow} />
        {t < 171.05 && <DashCursor x={cx} y={cy} op={seg(t, L3, L3 + 0.14) * (1 - seg(t, 170.82, 171.05))} color="#F4E8D6" />}
        {/* memento ghost tray */}
        <div style={{ position: "absolute", left: trayX, top: trayY, width: 400, height: 92, border: "1.5px dashed rgba(232,194,122,.42)", borderRadius: 18, background: "rgba(232,194,122,.035)", opacity: echoOp }}>
          <div style={{ position: "absolute", left: 16, top: 8, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.16em", color: "#B79B74", opacity: 0.7 }}>RECOVERED / 4 — SEMI-TRANSPARENT</div>
          {ICONS.map((ic, i) => {
            const rp = easeOutCubic(seg(t, 170.64 + i * 0.09, 171.26 + i * 0.09));
            const yy = lerp(142, 0, rp);
            const x = 68 + i * 88;
            return (
              <div key={ic} style={{ position: "absolute", left: x - 24, top: 38 + yy, width: 48, height: 48, opacity: 0.3 * rp, filter: "grayscale(0.35)" }}>
                {ic === "eggplant" && <svg width="48" height="48" viewBox="0 0 64 64"><g transform="rotate(-16 32 34)"><path d="M 32 9 C 44 10 50 24 48 36 C 46 52 37 60 28 58 C 18 56 12 44 15 30 C 18 17 24 10 32 9 Z" fill="#8A5CC9" stroke={INK} strokeWidth={3} /><path d="M 24 13 L 18 7 L 30 9 L 42 6 L 39 14 Z" fill="#5A9B58" stroke={INK} strokeWidth={2.6} /></g></svg>}
                {ic === "tomato" && <svg width="48" height="48" viewBox="0 0 64 64"><circle cx={32} cy={36} r={21} fill="#F25C43" stroke={INK} strokeWidth={3} /><path d="M 32 16 L 23 10 L 29 17 L 41 10 L 36 18 Z" fill="#5A9B58" stroke={INK} strokeWidth={2.6} /></svg>}
                {ic === "cat" && <svg width="48" height="48" viewBox="0 0 64 64"><path d="M 10 34 L 8 12 L 26 22 Z" fill="#D9B484" stroke={INK} strokeWidth={3} /><path d="M 54 34 L 56 12 L 38 22 Z" fill="#D9B484" stroke={INK} strokeWidth={3} /><path d="M 12 40 C 12 24 21 18 32 18 C 43 18 52 24 52 40 C 52 52 43 58 32 58 C 21 58 12 52 12 40 Z" fill="#E3C092" stroke={INK} strokeWidth={3} /><circle cx={23} cy={38} r={3} fill={INK} /><circle cx={41} cy={38} r={3} fill={INK} /></svg>}
                {ic === "halo" && <svg width="48" height="48" viewBox="0 0 64 64"><circle cx={32} cy={32} r={18} fill="none" stroke={COBALT} strokeWidth={4.5} /><circle cx={32} cy={32} r={5} fill={ACID} stroke={INK} strokeWidth={2} /></svg>}
              </div>
            );
          })}
        </div>
        {/* YOU return trail */}
        {trail && Array.from({ length: 12 }).map((_, k) => {
          const tt = t - k * 0.036;
          if (tt < 170.02) return null;
          const [tx, ty] = keyed2(tt, youKeys, easeInOutCubic);
          if (tx > 1990) return null;
          return <div key={k} style={{ position: "absolute", left: tx - 24, top: ty + 24, width: 7, height: 7, borderRadius: 2, background: "#E8DCC8", opacity: (1 - k / 12) * 0.5 * seg(t, 170.06, 170.2) }} />;
        })}
        {/* ME dashed cursor just after undo pressed? gentle blinking near pill */}
        {t >= 170.95 && t < 171.25 && <div style={{ position: "absolute", left: 1000 + 6 * Math.sin(t * 20), top: 84, width: 8, height: 8, borderRadius: 4, background: "#FFE0A8", opacity: 0.8 * (1 - seg(t, 171.05, 171.25)) }} />}
      </div>
      {/* key */}
      <RedKey cx={960} cy={560 + keyPress + bob} press={0} glow={keyGlow} faceGlow={faceGlow} charge={1} />
      <MeFaceBadge x={960} y={338 + keyPress + bob} t={t} mood={faceMood} size={66} label={false} opacity={0.9 + 0.1 * tapP} ring={0.3 + 0.5 * faceGlow} />
      {/* returning YOU (inside stage, becomes the trapped YOU after shrink) */}
      {t < 174.2 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 70, pointerEvents: "none", opacity: youOp }}>
          <CursorLayer x={ux} y={uy} scale={1.08} fill={IVORY} stroke={INK} pressed={near(t, tapT, 0.08)} />
        </div>
      )}
      {/* tap impact ring */}
      {t >= tapT && t < tapT + 0.42 && (
        <div style={{ position: "absolute", left: 960 - 150 * seg(t, tapT, tapT + 0.42), top: 560 - 150 * seg(t, tapT, tapT + 0.42), width: 300 * seg(t, tapT, tapT + 0.42), height: 300 * seg(t, tapT, tapT + 0.42), borderRadius: "50%", border: "3px solid rgba(255,225,190,.6)", opacity: 1 - seg(t, tapT, tapT + 0.42), zIndex: 68 }} />
      )}
    </div>
  );

  // leaf swipe handled inside KeyLeaf after nest; pre-nest stage:
  if (t < L03_STAGE.nestStart) {
    return (
      <AbsoluteFill style={{ background: DEEPBG, overflow: "hidden" }}>
        <CageBackdrop level={0} t={t} />
        <div style={{ position: "absolute", inset: 0 }}>{stageInner}</div>
      </AbsoluteFill>
    );
  }

  if (t < L03_STAGE.nestEnd) {
    // animate whole stage shrinking into gold frame
    const boxX = lerp(0, FRAME.x, nestP);
    const boxY = lerp(0, FRAME.y, nestP);
    const boxW = lerp(1920, FRAME.w, nestP);
    const boxH = lerp(1080, FRAME.h, nestP);
    const pad = lerp(0, FR_PAD, nestP);
    const s = lerp(1, NEST_S, nestP);
    return (
      <AbsoluteFill style={{ background: DEEPBG, overflow: "hidden" }}>
        <CageBackdrop level={0} t={t} />
        {/* outer decorations fade in */}
        <div style={{ opacity: outerIn }}>
          <MeFaceBadge x={206} y={436} t={t} mood="worried" size={70} label opacity={1} />
          <OuterYOU level={0} t={t} />
          <div style={{ position: "absolute", left: 200, top: 512, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#8A6C5A", opacity: 0.6 }}>watching from outside</div>
        </div>
        {/* shrinking picture with gold border */}
        <div style={{ position: "absolute", left: boxX, top: boxY, width: boxW, height: boxH, borderRadius: lerp(0, 16, nestP), padding: pad, boxSizing: "border-box", background: "linear-gradient(135deg,#9B7434 0%,#F4DC9A 24%,#B58A46 55%,#F9E7B5 74%,#8E682E 100%)", border: `${lerp(0, 2, nestP)}px solid #241608`, boxShadow: `0 0 ${40 * nestP}px rgba(255,190,100,${0.25 * nestP}), 0 20px 55px rgba(0,0,0,${0.5 * nestP})`, zIndex: 20 }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: lerp(0, 9, nestP), background: "#03050A" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>{stageInner}</div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // after nest complete: recursive cage
  const maxLevel = 1 + (t >= CAGE_TIMES[2] ? 1 : 0) + (t >= CAGE_TIMES[3] ? 1 : 0) + (t >= CAGE_TIMES[4] ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: DEEPBG, overflow: "hidden" }}>
      <FrameBranch level={0} maxLevel={maxLevel} t={t} births={[CAGE_TIMES[2], CAGE_TIMES[3], CAGE_TIMES[4]]} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* ActL1 root                                                            */
/* ================================================================== */
export const ActL1: React.FC<{ frameOffset?: number }> = ({ frameOffset = 0 }) => {
  useMeosFonts("act-l1-fonts");
  const frame = useCurrentFrame() + frameOffset;
  const t = ACT_L1_START + frame / FPS;
  let body: React.ReactNode;
  if (t < L2) body = <L01Give t={t} />;
  else if (t < L3) body = <L02Key t={t} />;
  else body = <L03Replay t={t} />;
  return (
    <>
      <style>{fontFaceCss()}</style>
      {body}
    </>
  );
};
