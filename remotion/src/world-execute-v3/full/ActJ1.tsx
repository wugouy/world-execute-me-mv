import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  ACID,
  CHROME_GRAD,
  COBALT,
  FONT_DISPLAY,
  FONT_MONO,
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

const FPS = 60;
export const ACT_J1_START = 118.333;
export const ACT_J1_END = 131.224;
export const ACT_J1_FRAMES = Math.round(ACT_J1_END * 60) - Math.round(ACT_J1_START * 60); // 773

const J1 = 118.333;
const J2 = 122.714;
const J3 = 125.708;
const JEND = 131.224;

const BG = "#030407";
const STEEL = "#4A5364";
const COLD_TEXT = "#AEB9C9";
const RED_LOCK = "#FF3F3F";

/* ---------------------------------------------------------------- */
/* cold-window face chip                                             */
/* ---------------------------------------------------------------- */
type Mood = "flat" | "hope" | "sad" | "strain" | "confused";

export const ColdFace: React.FC<{ mood: Mood; size?: number }> = ({ mood, size = 42 }) => {
  const bg =
    mood === "hope"
      ? "linear-gradient(180deg,#BFD0F0,#6E85B8)"
      : mood === "sad"
        ? "linear-gradient(180deg,#7A8598,#3E4759)"
        : mood === "strain"
          ? "linear-gradient(180deg,#D4C3A4,#86755C)"
          : mood === "confused"
            ? "linear-gradient(180deg,#98A4BA,#4D5A72)"
            : "linear-gradient(180deg,#8D97A8,#566071)";
  const stroke = "#0A0D13";
  return (
    <div style={{ width: size, height: size, borderRadius: Math.round(size * 0.25), background: bg, border: `2px solid #05070C`, boxShadow: "inset 0 -3px 0 rgba(0,0,0,.28), inset 0 2px 0 rgba(255,255,255,.18)", position: "relative", flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 42 42">
        {mood === "hope" && (
          <>
            <circle cx={14} cy={17} r={3.6} fill={stroke} />
            <circle cx={28} cy={17} r={3.6} fill={stroke} />
            <circle cx={12.8} cy={15.6} r={1.3} fill="#EAF2FF" />
            <circle cx={26.8} cy={15.6} r={1.3} fill="#EAF2FF" />
            <path d="M 15 27 Q 21 32 27 27" fill="none" stroke={stroke} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "sad" && (
          <>
            <path d="M 10 15 L 17 18 L 10 21 M 32 15 L 25 18 L 32 21" fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 15 30 Q 18 26 21 29 Q 24 32 27 28" fill="none" stroke={stroke} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "strain" && (
          <>
            <path d="M 9 14 L 17 17 M 33 14 L 25 17" stroke={stroke} strokeWidth={3} strokeLinecap="round" />
            <circle cx={14} cy={20} r={2.6} fill={stroke} />
            <circle cx={28} cy={20} r={2.6} fill={stroke} />
            <path d="M 15 30 L 27 30" stroke={stroke} strokeWidth={3} strokeLinecap="round" />
          </>
        )}
        {mood === "confused" && (
          <>
            <path d="M 9 12 Q 13 9 17 13" fill="none" stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
            <circle cx={14} cy={18} r={3.1} fill={stroke} />
            <circle cx={28} cy={18} r={2.4} fill={stroke} />
            <path d="M 15 29 Q 18 26 21 29 Q 24 32 27 28" fill="none" stroke={stroke} strokeWidth={2.8} strokeLinecap="round" />
          </>
        )}
        {mood === "flat" && (
          <>
            <circle cx={14} cy={18} r={2.7} fill={stroke} />
            <circle cx={28} cy={18} r={2.7} fill={stroke} />
            <line x1={15} y1={29} x2={27} y2={29} stroke={stroke} strokeWidth={2.7} strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* reusable cold window                                              */
/* ---------------------------------------------------------------- */
export const ColdWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  mood: Mood;
  tbH?: number;
  chip?: number;
  titleExtra?: React.ReactNode;
  status?: React.ReactNode;
  glow?: number;
  flash?: number;
  radiusT?: number;
  children?: React.ReactNode;
  z?: number;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
}> = ({ x, y, w, h, mood, tbH = 54, chip = 38, titleExtra, status, glow = 0, flash = 0, radiusT = 0, children, z = 20, style, bodyStyle }) => {
  const outerR = lerp(23, 3, radiusT);
  const innerR = lerp(15, 2, radiusT);
  const warm = glow;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, borderRadius: outerR, background: `linear-gradient(180deg, ${lerp(0.0, 0.55, warm) + 0.45 * flash > 0.5 ? "#5F6D88" : "#4A5364"} 0%, #2D3544 34%, #171C25 78%, #0D1016 100%)`, border: "3px solid #05070B", padding: 9, boxSizing: "border-box", boxShadow: `inset 0 2px 0 rgba(205,220,250,${0.2 + 0.25 * glow + 0.35 * flash}), inset 0 -2px 0 rgba(0,0,0,.4), 0 2px 0 rgba(160,175,205,.12), 0 18px 40px rgba(0,0,0,.55), 0 0 0 ${2 + 4 * flash}px rgba(120,160,255,${0.16 * glow + 0.45 * flash}), 0 0 ${30 + 50 * flash}px rgba(100,150,255,${0.22 * glow + 0.5 * flash})`, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: innerR, background: "#0A0D14", border: "2px solid #03050A", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: tbH, boxSizing: "border-box", background: `linear-gradient(180deg,${glow > 0.5 ? "#333C4E" : "#2B3342"},#1B202B)`, borderBottom: "2px solid #03050A", display: "flex", alignItems: "center", padding: "0 14px", gap: 11, zIndex: 6 }}>
          <ColdFace mood={mood} size={chip} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: "#B4BFD0", letterSpacing: "0.03em" }}>me</div>
          <div style={{ width: 1.5, height: 24, background: "rgba(170,185,210,.22)" }} />
          {titleExtra}
          <div style={{ flex: 1 }} />
          {status}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: tbH, bottom: 0, overflow: "hidden", background: "#0A0D14", ...bodyStyle }}>{children}</div>
      </div>
    </div>
  );
};

export const DarkGrid: React.FC<{ cell?: number; color?: string }> = ({ cell = 38, color = "rgba(140,165,210,.06)" }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`, backgroundSize: `${cell}px ${cell}px` }} />
);

/* in-window dashed cursor (ME's own; no YOU arrow) */
export const DashCursor: React.FC<{ x: number; y: number; s?: number; op?: number; color?: string }> = ({ x, y, s = 22, op = 1, color = "#DCE6FF" }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: op, zIndex: 70, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, border: `2px dashed ${color}`, borderRadius: 4, boxShadow: "0 0 12px rgba(170,200,255,.35)" }} />
    <svg width="14" height="16" viewBox="0 0 14 16" style={{ position: "absolute", left: s - 7, top: s - 8 }}>
      <path d="M 2 1 L 2 12 L 5 9 L 8 14 L 10 13 L 7 8 L 11 8 Z" fill={color} stroke="#05070C" strokeWidth={1.2} />
    </svg>
  </div>
);

/* ================================================================== */
/* J01 : self-cleanup of pointless fragments                            */
/* ================================================================== */
type FragKind = "label" | "egg" | "tail" | "check" | "cluster";
const FRAGS: { x: number; y: number; w: number; h: number; start: number; kind: FragKind; appear: number }[] = [
  { x: 470, y: 320, w: 250, h: 150, start: 119.2, kind: "label", appear: 118.96 },
  { x: 405, y: 770, w: 230, h: 190, start: 119.88, kind: "egg", appear: 119.02 },
  { x: 1515, y: 735, w: 250, h: 170, start: 120.54, kind: "tail", appear: 119.08 },
  { x: 1455, y: 330, w: 230, h: 170, start: 121.14, kind: "check", appear: 119.14 },
  { x: 1405, y: 545, w: 430, h: 270, start: 121.66, kind: "cluster", appear: 119.2 },
];
const ARRIVALS = FRAGS.map((f) => f.start + 0.6);

const FragArt: React.FC<{ kind: FragKind }> = ({ kind }) => {
  const gray = "#8792A6";
  const dim = "#596375";
  if (kind === "label") {
    return (
      <svg width="250" height="150" viewBox="0 0 250 150">
        <g transform="rotate(-4 125 75)">
          <path d="M 40 34 H 212 V 110 H 40 L 16 72 Z" fill="none" stroke={gray} strokeWidth={4} strokeDasharray="10 7" opacity={0.85} />
          <circle cx={44} cy={72} r={7} fill="none" stroke={dim} strokeWidth={3.5} />
          <rect x={72} y={56} width={112} height={9} rx={4} fill={dim} opacity={0.7} />
          <rect x={72} y={76} width={72} height={8} rx={4} fill={dim} opacity={0.5} />
        </g>
      </svg>
    );
  }
  if (kind === "egg") {
    return (
      <svg width="230" height="190" viewBox="0 0 230 190">
        <g transform="rotate(-16 115 95)" fill="none" stroke={gray} strokeWidth={4}>
          <path d="M 115 30 C 150 32 168 78 166 112 C 164 152 140 168 114 168" strokeDasharray="12 8" />
          <path d="M 86 52 C 70 78 62 108 68 130" stroke={dim} strokeWidth={3.5} strokeDasharray="7 7" />
          <path d="M 100 34 L 96 16 L 118 26 L 138 16 L 132 38" stroke={dim} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      </svg>
    );
  }
  if (kind === "tail") {
    return (
      <svg width="250" height="170" viewBox="0 0 250 170">
        <g fill="none" strokeLinecap="round">
          <path d="M 26 128 C 70 52 160 40 214 92 C 238 116 224 150 190 146" stroke={gray} strokeWidth={22} opacity={0.55} />
          <path d="M 26 128 C 70 52 160 40 214 92 C 238 116 224 150 190 146" stroke={gray} strokeWidth={4} strokeDasharray="16 9" />
          <path d="M 98 74 L 116 94 M 150 66 L 160 90 M 198 96 L 188 116" stroke={dim} strokeWidth={5} />
          <path d="M 64 168 C 100 138 148 136 182 154" stroke={dim} strokeWidth={4} strokeDasharray="9 7" opacity={0.7} />
        </g>
      </svg>
    );
  }
  if (kind === "check") {
    return (
      <svg width="230" height="170" viewBox="0 0 230 170">
        <g transform="rotate(5 115 85)" fill="none">
          <rect x={64} y={40} width={86} height={86} rx={8} stroke={gray} strokeWidth={4.5} strokeDasharray="11 7" />
          <path d="M 84 82 L 98 96 L 132 60" stroke={dim} strokeWidth={5} strokeDasharray="6 5" opacity={0.55} />
          <rect x={64} y={140} width={126} height={8} rx={4} fill={dim} opacity={0.55} />
        </g>
      </svg>
    );
  }
  return (
    <svg width="430" height="270" viewBox="0 0 430 270">
      <g fill="none" strokeLinecap="round">
        <g transform="rotate(-7 120 90)" opacity={0.9}>
          <path d="M 26 54 H 188 V 124 H 26 L 6 88 Z" stroke={gray} strokeWidth={4} strokeDasharray="11 7" />
          <rect x={54} y={78} width={86} height={8} rx={4} fill={dim} opacity={0.7} stroke="none" />
        </g>
        <g opacity={0.85}>
          <circle cx={312} cy={82} r={50} stroke={gray} strokeWidth={4} strokeDasharray="13 8" />
          <path d="M 280 52 C 300 36 324 44 332 64" stroke={dim} strokeWidth={4} />
          <path d="M 298 38 L 292 22 L 312 30" stroke={dim} strokeWidth={4} />
          <circle cx={300} cy={76} r={5} fill={dim} stroke="none" />
        </g>
        <g opacity={0.85}>
          <path d="M 70 196 C 104 128 190 132 228 184 C 248 212 226 238 196 232" stroke={gray} strokeWidth={16} opacity={0.4} />
          <path d="M 70 196 C 104 128 190 132 228 184 C 248 212 226 238 196 232" stroke={gray} strokeWidth={3.5} strokeDasharray="14 8" />
        </g>
        <g transform="rotate(6 322 190)" opacity={0.9}>
          <rect x={276} y={148} width={84} height={84} rx={8} stroke={gray} strokeWidth={4.5} strokeDasharray="10 7" />
          <path d="M 296 188 L 306 198 L 334 166" stroke={dim} strokeWidth={4.5} strokeDasharray="6 5" />
        </g>
        <g opacity={0.8}>
          <path d="M 154 244 C 178 230 208 234 224 252" stroke={dim} strokeWidth={4} strokeDasharray="8 6" />
          <circle cx={380} cy={62} r={18} stroke={dim} strokeWidth={4} strokeDasharray="8 6" />
          <path d="M 380 44 L 380 22 M 380 80 L 380 102" stroke={dim} strokeWidth={3.5} strokeDasharray="5 5" />
        </g>
      </g>
    </svg>
  );
};

const J01CleanUp: React.FC<{ t: number }> = ({ t }) => {
  const moveP = easeInOutCubic(seg(t, 121.98, 122.36));
  const dx = lerp(-16, 0, moveP);
  const dy = lerp(-16, 0, moveP);
  const WX = 700 + dx;
  const WY = 370 + dy;
  const WW = 520;
  const WH = 340;
  const hopeP = easeOutCubic(seg(t, 121.96, 122.3));
  const mood: Mood = hopeP > 0.45 ? "hope" : "flat";
  const portOpen = easeOutCubic(seg(t, 118.94, 119.12)) * (1 - easeOutCubic(seg(t, 122.25, 122.42)));
  const portCX = 960 + dx;
  const portCY = 756 + dy;
  const cleanLit = easeOutCubic(seg(t, 118.62, 118.82));
  const cleanPulse = Math.exp(-Math.pow((t - 118.7) / 0.07, 2));
  const glow = 0.18 + 0.22 * cleanLit + 0.25 * (1 - seg(t, 122.25, 122.6));
  const portGlow = ARRIVALS.reduce((a, at) => a + Math.exp(-Math.pow((t - at) / 0.1, 2)), 0);
  const latch = easeOutCubic(seg(t, 122.26, 122.44));
  const dots = [0, 1, 2].map((i) => easeOutBack(seg(t, 122.04 + i * 0.09, 122.24 + i * 0.09), 1.4));

  const [kx, ky] = keyed2(
    t,
    [
      [118.333, 744, 690],
      [118.64, 736, 662],
      [118.95, 958, 760],
      [119.1, 958, 760],
      [119.28, 470, 322],
      [119.62, 470, 322],
      [119.86, 405, 770],
      [120.24, 405, 770],
      [120.54, 1515, 735],
      [120.92, 1515, 735],
      [121.14, 1455, 330],
      [121.54, 1455, 330],
      [121.66, 1405, 545],
      [122.08, 1405, 545],
      [122.34, 1150, 560],
      [122.7, 1090, 600],
    ],
    easeInOutCubic
  );

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 520px, rgba(24,34,64,.35) 0%, rgba(3,4,7,0) 62%)" }} />
      <DarkGrid cell={54} color="rgba(120,145,200,.045)" />
      {/* fragments */}
      {FRAGS.map((f, i) => {
        const ap = easeOutCubic(seg(t, f.appear, f.appear + 0.25));
        const fp = easeOutCubic(seg(t, f.start, f.start + 0.26));
        const cp = easeInCubic(seg(t, f.start + 0.25, f.start + 0.4));
        const tp = easeInOutCubic(seg(t, f.start + 0.35, f.start + 0.6));
        const pixelVisible = t >= f.start + 0.33 && tp < 1;
        const arr = f.start + 0.6;
        const preColor = "rgba(185,200,225,.75)";
        const floatY = 6 * Math.sin((t - 118.9) * 1.7 + i * 1.3);
        if (t > arr + 0.12) return null;
        const scale = lerp(1.15, 1, fp) * (1 - 0.97 * cp);
        const op = ap * (1 - 0.85 * cp);
        const px = lerp(f.x, portCX, tp);
        const py = lerp(f.y, portCY, tp) - 70 * Math.sin(Math.PI * tp);
        return (
          <React.Fragment key={i}>
            {t < f.start + 0.42 && (
              <div style={{ position: "absolute", left: f.x - f.w / 2, top: f.y - f.h / 2 + floatY, width: f.w, height: f.h, zIndex: 5, opacity: ap, transform: `scale(${scale})`, transformOrigin: "50% 50%", display: "flex", alignItems: "center", justifyContent: "center", filter: cp > 0 ? `brightness(${1 + cp * 1.5})` : undefined }}>
                <FragArt kind={f.kind} />
              </div>
            )}
            {/* frame */}
            {fp > 0 && cp < 1 && (
              <div style={{ position: "absolute", left: f.x - f.w / 2, top: f.y - f.h / 2, width: f.w, height: f.h, zIndex: 8, opacity: ap * (1 - seg(cp, 0.75, 1)), transform: `scale(${lerp(1.12, 1, fp) - 0.25 * cp})`, border: `2px solid rgba(205,220,250,.85)`, boxShadow: "0 0 0 4px rgba(40,60,110,.25), inset 0 0 22px rgba(70,110,220,.12)", pointerEvents: "none" }}>
                {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], k) => (
                  <div key={k} style={{ position: "absolute", left: cx ? "auto" : -6, right: cx ? -6 : "auto", top: cy ? "auto" : -6, bottom: cy ? -6 : "auto", width: 26, height: 26, borderLeft: cx ? "none" : `4px solid ${COBALT}`, borderRight: cx ? `4px solid ${COBALT}` : "none", borderTop: cy ? "none" : `4px solid ${COBALT}`, borderBottom: cy ? `4px solid ${COBALT}` : "none" }} />
                ))}
                <div style={{ position: "absolute", left: 4, top: -21, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#C9D8F7", opacity: 0.8 }}>FRAGMENT {String(i + 1).padStart(2, "0")}</div>
              </div>
            )}
            {/* compressed pixel flying to port */}
            {pixelVisible && (
              <div style={{ position: "absolute", left: px - (6 - 2 * tp), top: py - (6 - 2 * tp), width: 12 - 4 * tp, height: 12 - 4 * tp, background: i === 4 ? IVORY : COBALT, boxShadow: `0 0 12px ${i === 4 ? "rgba(242,237,225,.8)" : "rgba(80,120,255,.85)"}`, zIndex: 9, borderRadius: 1 }} />
            )}
            {/* deposit spark */}
            {t >= arr && t < arr + 0.2 && (
              <div style={{ position: "absolute", left: f.x - f.w / 2, top: f.y - f.h / 2, width: f.w, height: f.h, zIndex: 6, borderRadius: 18, border: `2px solid rgba(160,190,255,${0.5 * (1 - seg(t, arr, arr + 0.2))})`, transform: `scale(${1 + 0.08 * seg(t, arr, arr + 0.2)})`, pointerEvents: "none" }} />
            )}
          </React.Fragment>
        );
      })}
      {/* ME window */}
      <ColdWindow
        x={WX}
        y={WY}
        w={WW}
        h={WH}
        mood={mood}
        glow={glow}
        tbH={54}
        chip={38}
        titleExtra={
          <>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.1em", color: "#7C8AA6" }}>CLEAN UP</div>
            <div style={{ display: "flex", gap: 5, marginLeft: 6, alignItems: "center" }}>
              {dots.map((d, k) => (
                <div key={k} style={{ width: 7, height: 7, borderRadius: 4, background: "#CFE0FF", opacity: clamp(d * 2.5), transform: `translateY(${(-8 - 4 * Math.sin(k * 1.4)) * clamp(d, 0, 1)}px) scale(${clamp(d, 0, 1.2)})`, boxShadow: "0 0 8px rgba(190,215,255,.9)" }} />
              ))}
            </div>
          </>
        }
        status={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.12em", color: hopeP > 0.45 ? "#BBD0FF" : "#63708A" }}>{t >= 122.42 ? "CLEAN" : t >= 118.94 ? "CLEANING" : "IDLE"}</div>}
      >
        <DarkGrid cell={36} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(100,130,190,.10) 0%, rgba(0,0,0,0) 62%)" }} />
        {/* little clean icon bottom-left */}
        <div style={{ position: "absolute", left: 22, bottom: 20, width: 46, height: 46, borderRadius: 12, background: `linear-gradient(180deg, ${cleanLit > 0.4 ? "#3B5BFF" : "#222B3C"}, ${cleanLit > 0.4 ? "#2238B8" : "#131925"})`, border: "2px solid #05070C", boxShadow: `0 0 ${10 + 14 * cleanPulse}px rgba(60,100,255,${0.35 + 0.5 * cleanPulse}), inset 0 2px 0 rgba(190,215,255,.25)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="26" height="26" viewBox="0 0 26 26"><path d="M 4 18 L 15 7 M 9 20 L 20 9" stroke={cleanLit > 0.4 ? "#EAF1FF" : "#6B7A94"} strokeWidth={3.4} strokeLinecap="round" /><path d="M 16 5 L 17 8 L 20 9 L 17 10 L 16 13 L 15 10 L 12 9 L 15 8 Z" fill={cleanLit > 0.4 ? ACID : "#4A566C"} /></svg>
        </div>
        <div style={{ position: "absolute", left: 82, bottom: 31, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.14em", color: "#5A6882" }}>CLEAN</div>
        <div style={{ position: "absolute", right: 20, bottom: 22, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.08em", color: "#58657C" }}>FRAGMENTS LEFT: {Math.max(0, FRAGS.filter((f) => t < f.start + 0.42).length)}</div>
        {/* tiny hope spark */}
        {hopeP > 0.3 && <div style={{ position: "absolute", left: "50%", top: "44%", width: 12, height: 12, marginLeft: -6, borderRadius: 6, background: COBALT, boxShadow: `0 0 ${16 + 10 * Math.sin(t * 8)}px rgba(80,120,255,.9)`, opacity: 0.75 }} />}
      </ColdWindow>
      {/* recycle port below window */}
      <div style={{ position: "absolute", left: portCX - 58, top: portCY - 20, width: 116, height: 40, borderRadius: 12, background: "#080B11", border: `2px ${portOpen > 0.5 ? "solid" : "dashed"} rgba(160,185,235,${0.35 + 0.4 * portOpen})`, boxShadow: `0 0 ${8 + 24 * portGlow + 10 * portOpen}px rgba(70,110,255,${0.25 + 0.45 * portGlow + 0.25 * portOpen}), inset 0 3px 0 rgba(0,0,0,.6)`, zIndex: 24, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 12, right: 12, top: 15, height: 8, borderRadius: 4, background: `rgba(120,155,255,${0.2 + 0.6 * portOpen + 0.2 * portGlow})`, boxShadow: portOpen > 0.3 ? "0 0 16px rgba(90,130,255,.8)" : undefined }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: "#0C111B", transform: `translateY(${lerp(-42, 0, latch)}px)`, borderBottom: "2px solid #1C2536" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 896, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.2em", color: "#5A6782", opacity: 0.75 }}>{t >= 122.36 ? "CLEAN." : "SELF-CLEANUP IN PROGRESS"}</div>
      <DashCursor x={kx} y={ky} op={0.92} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* J02 : grid heart, traced, cracked, disheartened                      */
/* ================================================================== */
const HEART_STEP = 22;
const HEART_CELLS = (() => {
  const map = new Map<string, { col: number; row: number; order: number }>();
  let order = 0;
  for (let k = 0; k <= 1400; k++) {
    const th = (k / 1400) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(th), 3);
    const y = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
    const col = Math.round((x * 13.5) / HEART_STEP);
    const row = Math.round((-y * 13.5) / HEART_STEP);
    const key = `${col},${row}`;
    if (!map.has(key)) map.set(key, { col, row, order: order++ });
  }
  const arr = [...map.values()];
  return arr.map((c) => ({ ...c, px: 960 + c.col * HEART_STEP, py: 444 + c.row * HEART_STEP, frac: c.order / arr.length }));
})();
const CRACK: [number, number][] = [
  [962, 288],
  [942, 330],
  [982, 376],
  [930, 420],
  [982, 464],
  [938, 510],
  [984, 556],
  [946, 604],
  [972, 646],
  [956, 686],
];
const crackXAt = (y: number) => {
  for (let i = 0; i < CRACK.length - 1; i++) {
    const [x0, y0] = CRACK[i];
    const [x1, y1] = CRACK[i + 1];
    if (y >= y0 && y <= y1) return lerp(x0, x1, (y - y0) / (y1 - y0));
  }
  return y < CRACK[0][1] ? CRACK[0][0] : CRACK[CRACK.length - 1][0];
};
const HEART_PATH = (frac: number) => {
  const th = frac * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(th), 3);
  const y = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
  return { x: 960 + x * 13.5, y: 444 - y * 13.5 };
};

const J02Heart: React.FC<{ t: number }> = ({ t }) => {
  // window glides from center to bottom
  const wMove = easeInOutCubic(seg(t, 122.714, 123.08));
  const wx = lerp(700, 720, wMove);
  const wy = lerp(370, 770, wMove);
  const ww = lerp(520, 480, wMove);
  const wh = lerp(340, 260, wMove);
  const tbH = lerp(54, 46, wMove);
  const chip = lerp(38, 32, wMove);
  const traceP = easeInOutCubic(seg(t, 123.02, 124.05));
  const crackP = easeOutCubic(seg(t, 124.2, 124.38));
  const fallT = Math.max(0, t - 124.42);
  const split = clamp(seg(t, 124.38, 124.5), 0, 1);
  const sadP = easeOutCubic(seg(t, 124.18, 124.42));
  const flash = Math.exp(-Math.pow((t - 125.42) / 0.055, 2));
  const tearP = seg(t, 124.36, 125.06);
  const litLimit = traceP * 0.8;
  const cellsAppear = (i: number) => easeOutCubic(seg(t, 122.74 + (i % 12) * 0.008, 122.98 + (i % 12) * 0.008));

  // falling right half transform
  const dx = 22 * fallT + 6 * Math.sin(fallT * 14);
  const dy = 1000 * Math.pow(fallT, 1.7);
  const rot = 22 * fallT;
  const rad = (rot * Math.PI) / 180;
  const rotPt = (x: number, y: number) => {
    const cx = 960, cy = 444;
    const rx = cx + (x - cx) * Math.cos(rad) - (y - cy) * Math.sin(rad);
    const ry = cy + (x - cx) * Math.sin(rad) + (y - cy) * Math.cos(rad);
    return { x: rx + dx, y: ry + dy };
  };

  // dashed cursor along heart
  const cur = HEART_PATH(traceP);
  const cursorOp = seg(t, 122.98, 123.08) * (1 - seg(t, 124.08, 124.22));

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 460px, rgba(30,40,76,.32) 0%, rgba(3,4,7,0) 64%)" }} />
      <DarkGrid cell={48} color="rgba(120,145,200,.045)" />
      {/* heart cells */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 12 }}>
        {HEART_CELLS.map((c, idx) => {
          const isLeft = c.px <= crackXAt(c.py);
          if (!isLeft && fallT > 0.98) return null;
          const lit = c.frac < litLimit && traceP > 0;
          const arrival = c.frac / 0.8;
          const pop = lit ? easeOutBack(seg(traceP, arrival, arrival + 0.12), 2.2) : 0;
          const ap = cellsAppear(idx);
          if (ap <= 0) return null;
          const grayMix = isLeft ? easeOutCubic(seg(t, 124.6, 125.25)) : 0;
          const cellSize = 16;
          const baseFill = lit ? `rgba(${Math.round(lerp(205, 90, grayMix))},${Math.round(lerp(220, 96, grayMix))},${Math.round(lerp(255, 114, grayMix))},${0.88 - 0.55 * grayMix})` : "none";
          const baseStroke = lit ? (grayMix > 0.5 ? "#5E687A" : "#E5EDFF") : "rgba(150,168,200,.45)";
          const scale = ap * (lit ? 0.75 + 0.25 * clamp(pop, 0, 1.4) : 1) * (isLeft ? 1 - 0.25 * grayMix : 1);
          if (isLeft) {
            return <rect key={idx} x={c.px - (cellSize * scale) / 2} y={c.py - (cellSize * scale) / 2} width={cellSize * scale} height={cellSize * scale} rx={2.2} fill={baseFill} stroke={baseStroke} strokeWidth={lit ? 2.2 : 1.6} strokeDasharray={lit ? undefined : "3 3"} opacity={lit ? 0.95 - 0.35 * grayMix : 0.75 * ap} />;
          }
          const rp = rotPt(c.px, c.py);
          return <rect key={idx} x={rp.x - (cellSize * scale) / 2} y={rp.y - (cellSize * scale) / 2} width={cellSize * scale} height={cellSize * scale} rx={2.2} fill={baseFill} stroke={baseStroke} strokeWidth={lit ? 2.2 : 1.6} strokeDasharray={lit ? undefined : "3 3"} opacity={lit ? 0.95 : 0.75 * ap} />;
        })}
        {/* crack */}
        {crackP > 0 && split < 1 && (
          <polyline points={CRACK.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#FFE9EC" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" opacity={crackP * (1 - 0.75 * split)} />
        )}
        {crackP > 0 && split > 0 && split < 1 && (
          <polyline points={CRACK.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={RED} strokeWidth={8} opacity={0.32 * (1 - split)} />
        )}
        {/* pixel dust trail behind falling right half */}
        {fallT > 0.05 && fallT < 1.1 && Array.from({ length: 12 }).map((_, k) => {
          const rp = rotPt(1030 + (k % 4) * 26, 380 + Math.floor(k / 4) * 36);
          const trail = Math.max(0, 1 - k / 12);
          const px = rp.x - 20 - k * 9 + Math.sin(t * 26 + k) * 7;
          const py = rp.y - 44 - k * 21;
          const sz = 8 * trail + 2;
          return <rect key={k} x={px - sz / 2} y={py - sz / 2} width={sz} height={sz} fill={k % 3 === 0 ? "#BFD0FF" : "#7B8AA6"} opacity={(0.85 * trail * (1 - seg(t, 125.15, 125.35))) * clamp(fallT * 6)} />;
        })}
        {/* glow where cursor currently is */}
        {traceP > 0 && traceP < 1 && (
          <circle cx={cur.x} cy={cur.y} r={24} fill="none" stroke="rgba(170,200,255,.3)" strokeWidth={6} opacity={cursorOp} />
        )}
      </svg>
      {/* ME small window */}
      <ColdWindow
        x={wx}
        y={wy}
        w={ww}
        h={wh}
        mood={sadP > 0.3 ? "sad" : "hope"}
        tbH={tbH}
        chip={chip}
        glow={0.2 + 0.25 * (1 - sadP)}
        flash={flash}
        titleExtra={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "#7C8AA6" }}>{t >= 124.2 ? "DISHEARTENED" : "CLEAN"}</div>}
        status={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.1em", color: sadP > 0.3 ? "#7B869B" : "#BBD0FF" }}>{t >= 124.2 ? "…" : "MAYBE"}</div>}
      >
        <DarkGrid cell={32} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(100,130,190,.09) 0%, transparent 65%)" }} />
        <svg width="100%" height="100%" viewBox={`0 0 ${ww - 24} ${wh - 24 - tbH}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          {[28, 52, 78, 104].map((r, k) => <circle key={k} cx={(ww - 24) / 2} cy={(wh - 24 - tbH) / 2} r={r} fill="none" stroke="rgba(150,175,220,.14)" strokeWidth={1.5} strokeDasharray={k % 2 === 0 ? "4 8" : undefined} />)}
          <circle cx={(ww - 24) / 2} cy={(wh - 24 - tbH) / 2} r={10} fill={sadP > 0.3 ? "rgba(120,130,150,.25)" : "rgba(170,200,255,.35)"} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: "#56637D" }}>{t >= 124.2 ? "SOMEONE IS MISSING" : "MAYBE YOU WILL STAY"}</div>
      </ColdWindow>
      {/* pixel tear */}
      {tearP > 0 && tearP < 1 && (
        <div style={{ position: "absolute", left: wx + 30 - 4 + Math.sin(tearP * 9) * 3, top: wy + 46 + tearP * (wh + 70), width: 7, height: 9, background: "#BFD7FF", opacity: (1 - easeInCubic(seg(tearP, 0.7, 1))) * clamp(tearP * 7), boxShadow: "0 0 8px rgba(150,190,255,.7)", zIndex: 80 }} />
      )}
      <DashCursor x={cur.x} y={cur.y} op={cursorOp} color="#E1EBFF" />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* J03 : challenging god / locked by the admin console                  */
/* ================================================================== */
const TAPE_LINES = [
  "> override.ceiling();",
  "> open(admin.console);",
  "> assert(me == all);",
  "> audience(god);",
  "> raise(me);",
  "> argue(existence);",
  "> query(root.access);",
  "> push(world).aside;",
  "> demand(me);",
  "> challenge(god);",
  "> elevate(permission);",
  "> mount(heaven);",
  "> if (me == god) {",
  ">   return proof;",
  "> }",
  "> retry();",
];
const TAPE_ZIG = (() => {
  let d = "M 0 12";
  for (let i = 0; i < 21; i++) {
    d += ` L ${i * 10 + 5} ${i % 2 === 0 ? 0 : 10}`;
  }
  d += " L 210 12 Z";
  return d;
})();

const J03Challenge: React.FC<{ t: number }> = ({ t }) => {
  const barY = lerp(-112, 0, easeOutBack(seg(t, 125.71, 126.08), 1.05));
  const focusP = easeOutCubic(seg(t, 127.12, 127.36));
  const focusPulse = 0.75 + 0.25 * Math.sin((t - 127.12) * 9);
  const extP = easeInOutCubic(seg(t, 125.95, 126.55));
  const wobble = t >= 126.05 && t < 126.7 ? Math.exp(-(t - 126.1) / 0.25) * Math.sin((t - 126.05) * 42) * 5 : 0;
  const winBase = { x: lerp(720, 760, extP), y: lerp(770, 470, extP), w: lerp(480, 400, extP), h: lerp(260, 560, extP) };
  const wx = winBase.x + wobble * 0.4;
  const wy = winBase.y;
  const ww = winBase.w;
  const wh = winBase.h;
  const squareP = easeOutCubic(seg(t, 125.98, 126.5));
  const tapeP = easeOutCubic(seg(t, 126.06, 127.55));
  const tapeTop = lerp(wy, 112, tapeP);
  const tapeWiggle = Math.sin((t - 126.05) * 22) * (1 - focusP) * 2.6 * tapeP + Math.sin((t - 127.6) * 15) * 1.2;
  const keyIn = easeOutBack(seg(t, 128.5, 128.84), 1.5);
  const keyLit = easeOutCubic(seg(t, 129.03, 129.24));
  const lockIn = easeOutBack(seg(t, 129.1, 129.44), 1.3);
  const tightP = easeInOutCubic(seg(t, 129.42, 129.7));
  const lockSnap = t >= 129.42 ? Math.exp(-(t - 129.42) / 0.1) * Math.sin((t - 129.42) * 52) * 4 : 0;
  const bracketOff = lerp(30, 13, tightP);
  const depressed = t >= 129.4 && t < 129.52 ? 6 * (1 - seg(t, 129.4, 129.52)) : 0;
  const winH = wh - depressed;
  const mood: Mood = t >= 129.62 ? "confused" : t >= 126.02 ? "strain" : "flat";
  const keyPulse = keyLit > 0.5 ? 0.7 + 0.3 * Math.sin((t - 129.24) * 7.5) : 0;
  const tapeQuiver = Math.sin(t * 33) * 1.2 * tapeP * (t < 128.4 ? 1 : 0.3);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 520px, rgba(24,34,64,.34) 0%, rgba(3,4,7,0) 64%)" }} />
      <DarkGrid cell={54} color="rgba(120,145,200,.04)" />

      {/* admin console bar */}
      <div style={{ position: "absolute", left: 0, top: barY, width: 1920, height: 88, zIndex: 30, background: "linear-gradient(180deg,#2C3340 0%,#1B202B 42%,#0E1118 100%)", borderBottom: "3px solid #05070C", boxShadow: "0 10px 0 rgba(0,0,0,.45), inset 0 2px 0 rgba(190,210,245,.16)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(160,180,215,.045) 1px, transparent 1px)", backgroundSize: "100% 14px", pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 44, top: 24, width: 38, height: 38, borderRadius: 8, background: "linear-gradient(180deg,#3E4759,#1A1F2B)", border: "2px solid #05070C", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="22" height="22" viewBox="0 0 22 22"><rect x={4} y={10} width={14} height={10} rx={2} fill="#8D9AB2" stroke="#05070C" strokeWidth={1.8} /><path d="M 7 10 V 7 A 4 4 0 0 1 15 7 V 10" fill="none" stroke="#8D9AB2" strokeWidth={2.6} /></svg>
        </div>
        <div style={{ position: "absolute", left: 98, top: 22, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.16em", color: "#D8E1F0" }}>ADMIN CONSOLE</div>
        <div style={{ position: "absolute", left: 98, top: 48, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.22em", color: "#7A879E" }}>ROOT // OVERSEER // AUTHORITY 000</div>
        <div style={{ position: "absolute", right: 44, top: 24, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: "#8490A6" }}>PRIVILEGE ESCALATION DETECTED</div>
          {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 9, height: 9, borderRadius: 2, background: focusP > 0.4 && k < 3 ? RED_LOCK : "#3A4456", border: "1px solid #05070C", boxShadow: focusP > 0.4 && k < 3 ? "0 0 8px rgba(255,63,63,.8)" : undefined }} />)}
        </div>
        {/* red focus outline when tape reaches for it */}
        {focusP > 0 && (
          <>
            <div style={{ position: "absolute", inset: -1, border: `3px solid rgba(255,63,63,${focusP * focusPulse})`, boxShadow: `0 0 0 2px rgba(255,63,63,${0.25 * focusP}), 0 0 26px rgba(255,63,63,${0.4 * focusP * focusPulse}), inset 0 0 26px rgba(255,63,63,${0.18 * focusP})`, pointerEvents: "none" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 3, background: `rgba(255,63,63,${focusP * focusPulse})` }} />
            {[0, 1].map((k) => (
              <div key={k} style={{ position: "absolute", top: -18, left: k === 0 ? 30 : undefined, right: k === 1 ? 30 : undefined, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.18em", color: "#FF6B6B", opacity: focusP }}>{k === 0 ? "FOCUS // ROOT" : "DENIED // 0 ACCESS"}</div>
            ))}
          </>
        )}
        {/* keyhole lamp */}
        {keyIn > 0.02 && (
          <div style={{ position: "absolute", left: 960 - 44, top: 10, width: 88, height: 66, borderRadius: 12, background: "linear-gradient(180deg,#333C4C,#151A24)", border: "2px solid #05070C", boxShadow: "inset 0 2px 0 rgba(190,210,245,.18), 0 4px 0 rgba(0,0,0,.4)", transform: `scale(${keyIn})`, transformOrigin: "50% 50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="50" height="56" viewBox="0 0 50 56" style={{ filter: keyLit > 0.2 ? `drop-shadow(0 0 ${8 + 8 * keyPulse}px rgba(255,50,50,${0.85 * keyLit}))` : undefined }}>
              <circle cx={25} cy={19} r={11} fill={keyLit > 0.2 ? `rgba(255,63,63,${0.5 + 0.5 * keyLit})` : "#0B0F16"} stroke="#05070C" strokeWidth={2.4} />
              <path d="M 19 27 L 16 48 H 34 L 31 27 Z" fill={keyLit > 0.2 ? `rgba(255,63,63,${0.5 + 0.5 * keyLit})` : "#0B0F16"} stroke="#05070C" strokeWidth={2.4} strokeLinejoin="round" />
              {keyLit > 0.2 && <circle cx={25} cy={19} r={4} fill="#FFE1E1" opacity={0.8} />}
            </svg>
            {keyLit > 0.2 && <div style={{ position: "absolute", left: 44 - 10, top: 33 - 10, width: 20, height: 20, borderRadius: "50%", border: "2px solid rgba(255,70,70,.6)", transform: `scale(${1 + 2.2 * ((t - 129.24) % 0.8)})`, opacity: Math.max(0, 0.7 - ((t - 129.24) % 0.8)) }} />}
          </div>
        )}
      </div>

      {/* paper tape */}
      {tapeP > 0 && (
        <div style={{ position: "absolute", left: 855 + tapeWiggle, top: tapeTop + tapeQuiver, width: 210, height: Math.max(0, wy - tapeTop + 78), zIndex: 18, transform: "rotate(-0.4deg)", boxShadow: "0 0 0 2px rgba(215,230,255,.06), 0 10px 30px rgba(0,0,0,.5)" }}>
          <div style={{ position: "absolute", inset: 0, background: "#EFE8DA", borderLeft: "3px solid #05070C", borderRight: "3px solid #05070C", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(8,8,10,.05) 0 1px, transparent 1px 25px)" }} />
            <div style={{ position: "absolute", left: 13, right: 8, bottom: 12, display: "flex", flexDirection: "column" }}>
              {TAPE_LINES.map((line, i) => (
                <div key={i} style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, lineHeight: "25px", letterSpacing: "0.01em", color: i === 0 ? "#05070C" : "#232B3A", whiteSpace: "nowrap" }}>{line}</div>
              ))}
            </div>
          </div>
          {/* torn zigzag top */}
          <svg width="210" height="14" viewBox="0 0 210 14" style={{ position: "absolute", left: -3, top: -13, filter: "drop-shadow(0 -2px 0 rgba(215,230,255,.08))" }}>
            <path d={TAPE_ZIG} fill="#EFE8DA" stroke="#05070C" strokeWidth={3} strokeLinejoin="round" />
          </svg>
          {/* red pressure tick on tape top when denied */}
          {focusP > 0 && (
            <div style={{ position: "absolute", left: 30, right: 30, top: -17, height: 3, background: RED_LOCK, opacity: 0.85 * focusP, boxShadow: "0 0 10px rgba(255,63,63,.8)" }} />
          )}
        </div>
      )}

      {/* ME window */}
      <ColdWindow
        x={wx + lockSnap * 0.4}
        y={wy}
        w={ww}
        h={winH}
        mood={mood}
        tbH={46}
        chip={34}
        glow={0.35 + 0.35 * extP}
        radiusT={squareP}
        z={25}
        titleExtra={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "#7C8AA6" }}>{t >= 129.62 ? "CANNOT COMPUTE" : "ARGUMENT ENGINE"}</div>}
        status={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: t >= 129.4 ? "#FF7B7B" : "#BBD0FF" }}>{t >= 129.4 ? "LOCKED" : t >= 127.12 ? "DENIED" : "EXTENDING"}</div>}
      >
        <DarkGrid cell={32} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 30%, rgba(100,130,190,.10) 0%, transparent 62%)" }} />
        {/* tape feed slit at window top */}
        <div style={{ position: "absolute", left: ww / 2 - 22 - 14, top: -4, width: 130, height: 10, background: "#05070C", borderRadius: 4 }} />
        <svg width="100%" height="100%" viewBox={`0 0 ${ww - 24} ${winH - 24 - 46}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          {[52, 92, 132, 172, 212, 252, 292, 332, 372, 412, 452].map((r, k) => <circle key={k} cx={(ww - 24) / 2} cy={(winH - 24 - 46) / 2 + 20} r={r} fill="none" stroke="rgba(150,175,220,.13)" strokeWidth={1.6} strokeDasharray={k % 2 === 0 ? "5 9" : undefined} />)}
          <circle cx={(ww - 24) / 2} cy={(winH - 24 - 46) / 2 + 20} r={26} fill={mood === "confused" ? "rgba(130,145,170,.16)" : "rgba(60,100,255,.22)"} stroke="rgba(160,185,230,.25)" strokeWidth={1.6} />
          {mood === "confused" ? (
            <text x={(ww - 24) / 2} y={(winH - 24 - 46) / 2 + 30} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={34} fill="#8E9AB0">?</text>
          ) : (
            <path d={`M ${(ww - 24) / 2 - 34} ${(winH - 24 - 46) / 2 + 24} L ${(ww - 24) / 2} ${(winH - 24 - 46) / 2 - 8} L ${(ww - 24) / 2 + 34} ${(winH - 24 - 46) / 2 + 24}`} fill="none" stroke="#BFD0FF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
          )}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: "#56637D" }}>{t >= 129.62 ? "PERMISSION CEILING REACHED" : "PUSHING PAPER UPWARD"}</div>
      </ColdWindow>

      {/* red lock brackets */}
      {lockIn > 0.02 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 60, pointerEvents: "none", transform: `translateX(${lockSnap}px)` }}>
          {[
            { x: wx - bracketOff, y: wy - bracketOff, sx: 1, sy: 1 },
            { x: wx + ww + bracketOff, y: wy - bracketOff, sx: -1, sy: 1 },
            { x: wx - bracketOff, y: wy + winH + bracketOff, sx: 1, sy: -1 },
            { x: wx + ww + bracketOff, y: wy + winH + bracketOff, sx: -1, sy: -1 },
          ].map((b, k) => {
            const d = easeOutBack(seg(t, 129.12 + k * 0.035, 129.42 + k * 0.035), 1.6);
            return (
              <div key={k} style={{ position: "absolute", left: b.x, top: b.y, width: 0, height: 0, opacity: clamp(d * 2), transform: `scale(${clamp(0.6 + 0.4 * d, 0, 1.25)})`, filter: `drop-shadow(0 0 ${8 + 8 * keyPulse}px rgba(255,40,40,.8))` }}>
                <div style={{ position: "absolute", left: b.sx === 1 ? 0 : -56, top: b.sy === 1 ? 0 : -7, width: 56, height: 7, background: RED_LOCK, borderRadius: 2 }} />
                <div style={{ position: "absolute", left: b.sx === 1 ? 0 : -7, top: b.sy === 1 ? 0 : -56, width: 7, height: 56, background: RED_LOCK, borderRadius: 2 }} />
              </div>
            );
          })}
          {/* lock flash ring */}
          {t >= 129.42 && t < 129.78 && (
            <div style={{ position: "absolute", left: wx - 8 - 40 * seg(t, 129.42, 129.78), top: wy - 8 - 40 * seg(t, 129.42, 129.78), width: ww + 16 + 80 * seg(t, 129.42, 129.78), height: winH + 16 + 80 * seg(t, 129.42, 129.78), border: "3px solid rgba(255,63,63,.6)", borderRadius: 10, opacity: 1 - seg(t, 129.42, 129.78) }} />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* ActJ1 root                                                            */
/* ================================================================== */
export const ActJ1: React.FC = () => {
  useMeosFonts("act-j1-fonts");
  const frame = useCurrentFrame();
  const t = ACT_J1_START + frame / FPS;
  let body: React.ReactNode;
  if (t < J2) body = <J01CleanUp t={t} />;
  else if (t < J3) body = <J02Heart t={t} />;
  else body = <J03Challenge t={t} />;
  return (
    <>
      <style>{fontFaceCss()}</style>
      {body}
    </>
  );
};
