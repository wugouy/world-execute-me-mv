import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  ClickRing,
  CursorLayer,
  DARK_RED,
  FONT_DISPLAY,
  FONT_MONO,
  INK,
  IVORY,
  MeChip,
  RED,
  ROSE,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutQuart,
  fontFaceCss,
  heartPointAt,
  heartPoints,
  keyed,
  keyed2,
  lerp,
  polylinePath,
  seg,
  sliceByFraction,
  useMeosFonts,
} from "../semantic/shared";

const FPS = 60;
const T_B = 3.644; // L08b
const T_C = 7.144; // L08c
const T_D = 11.144; // L08d
const T_END = 14.455; // L09 final EXECUTION
const AUDIO_END = 20.974;
const DURATION = 21.3;

const ZIP_START = 4.0;
const ZIP_END = 6.7;
const PRESS_AT = 14.56;
const HCX = 960;
const HCY = 472;
const HSX = 31.5;
const HSY = 28.0;
const HPTS = heartPoints(HCX, HCY, HSX, HSY, 300);
const KEY_X = 960;
const KEY_Y = 920;
const KEY_W = 330;
const KEY_H = 104;
const WIN = { x: 700, y: 360, w: 520, h: 310, cx: 960, cy: 515 };
const PRESS_POINT = { x: 1080, y: 904 };

const zipAt = (t: number) => easeInOutCubic(seg(t, ZIP_START, ZIP_END));

const solveZipTime = (target: number) => {
  let lo = ZIP_START;
  let hi = ZIP_END;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (zipAt(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const ZIP_CROSS = [1, 2, 3, 4, 5, 6].map((k) => ({ u: k / 7, t: solveZipTime(k / 7) }));

const BEATS: [number, number][] = [
  [0.55, 1], [1.35, 0.85], [2.15, 1], [2.95, 0.85], [3.5, 0.55],
  [7.35, 1], [8.1, 1], [8.85, 1], [9.6, 1], [10.35, 1], [10.95, 0.8],
  [11.35, 0.65], [12.15, 0.5], [12.95, 0.34],
];
const beatEnv = (t: number) => {
  let e = 0;
  for (const [b, a] of BEATS) {
    if (t >= b && t < b + 0.7) e += a * Math.exp(-(t - b) / 0.175);
  }
  return e;
};

const wrapTrail = (pts: [number, number][], head: number, len: number) => {
  const h = ((head % 1) + 1) % 1;
  if (h - len >= 0) return sliceByFraction(pts, h - len, h);
  return [...sliceByFraction(pts, h - len + 1, 1), ...sliceByFraction(pts, 0, h)];
};

const LoopSvg: React.FC<{ t: number }> = ({ t }) => {
  const pts = HPTS;
  const env = beatEnv(t);
  const collapseP = easeInCubic(seg(t, T_END + 0.1, T_END + 1.02));
  if (t >= T_END + 1.05) return null;

  let loopOpacity = 1;
  let innerPulse = 1;
  let outerTransform: string;
  if (t < T_D) {
    innerPulse = 1 + 0.082 * clamp(env, 0, 1.15) * (t < T_C ? 0 : 1);
    outerTransform = `translate(960, 520) scale(${innerPulse}) translate(-960, -520)`;
  } else if (t < T_END) {
    innerPulse = 1 + 0.022 * clamp(env, 0, 1.05);
    outerTransform = `translate(960, 520) scale(${innerPulse}) translate(-960, -520)`;
  } else {
    loopOpacity = 1 - collapseP;
    const cs = 0.035 + 0.965 * (1 - collapseP);
    outerTransform = `translate(${KEY_X}, ${KEY_Y - 10}) scale(${cs}) translate(${-KEY_X}, ${-(KEY_Y - 10)})`;
  }

  const baseStroke = 7.0 + 2.4 * clamp(env, 0, 1.2);
  const rightPts = sliceByFraction(pts, 0, 0.5);
  const leftPts = sliceByFraction(pts, 0.5, 1);

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 8, overflow: "visible" }}>
      <defs>
        <linearGradient id="loopChrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#B9C0CC" />
          <stop offset="0.55" stopColor="#F8FAFF" />
          <stop offset="1" stopColor="#7D8592" />
        </linearGradient>
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FF8A9A" stopOpacity="0.18" />
          <stop offset="0.55" stopColor="#FF8A9A" stopOpacity="0.05" />
          <stop offset="1" stopColor="#FF8A9A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={outerTransform} opacity={loopOpacity}>
        {/* inner glow disc */}
        {t >= T_C && t < T_END && clamp(env, 0, 1) > 0.01 && (
          <ellipse cx={960} cy={520} rx={520} ry={480} fill="url(#coreGlow)" opacity={clamp(env, 0, 1) * 1.2} />
        )}

        {/* echo heart pulses */}
        {t >= T_C && t < T_END && env > 0.012 && (
          <>
            {[1, 2, 3].map((k) => (
              <g key={k} transform={`translate(960,520) scale(${1 + 0.15 * k * clamp(env, 0, 1.1)}) translate(-960,-520)`} opacity={clamp(env, 0, 1.15) * (0.56 / k)}>
                <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeWidth={8.5 - k * 1.0} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </>
        )}

        {t < T_B && (
          <>
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeOpacity={0.5} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeOpacity={0.76} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            {(() => {
              const head = ((t - 0.1) * 0.56 + 10) % 1;
              const trail = wrapTrail(pts, head, 0.145);
              const hp = heartPointAt(head, HCX, HCY, HSX, HSY);
              const hp2 = heartPointAt((head - 0.145 + 1) % 1, HCX, HCY, HSX, HSY);
              return (
                <>
                  <polyline points={polylinePoints(trail)} fill="none" stroke={ROSE} strokeWidth={14 + 4 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
                  <polyline points={polylinePoints(trail)} fill="none" stroke={IVORY} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.96} />
                  <circle cx={hp[0]} cy={hp[1]} r={14 + 5 * clamp(env, 0, 1)} fill={IVORY} stroke={ROSE} strokeWidth={6} />
                  <circle cx={hp[0]} cy={hp[1]} r={5} fill={RED} />
                  <circle cx={hp2[0]} cy={hp2[1]} r={8.5} fill={ROSE} opacity={0.8} />
                </>
              );
            })()}
          </>
        )}

        {t >= T_B && t < T_C && (() => {
          const zp = zipAt(t);
          const solid = sliceByFraction(pts, 0, Math.max(0.0001, zp));
          const open = sliceByFraction(pts, Math.min(0.9999, zp), 1);
          const zpnt = heartPointAt(zp, HCX, HCY, HSX, HSY);
          const ahead = heartPointAt((zp + 0.01) % 1, HCX, HCY, HSX, HSY);
          const ang = (Math.atan2(ahead[1] - zpnt[1], ahead[0] - zpnt[0]) * 180) / Math.PI;
          return (
            <>
              <polyline points={polylinePoints(open)} fill="none" stroke={IVORY} strokeOpacity={0.34} strokeWidth={5.2} strokeDasharray="5 17" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={polylinePoints(open)} fill="none" stroke={ROSE} strokeOpacity={0.26} strokeWidth={2.4} strokeDasharray="5 22" strokeLinecap="round" strokeLinejoin="round" />
              {zp > 0.001 && (
                <>
                  <polyline points={polylinePoints(solid)} fill="none" stroke={IVORY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={polylinePoints(solid)} fill="none" stroke={ROSE} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={polylinePoints(solid)} fill="none" stroke={RED} strokeWidth={6.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 11" opacity={0.95} />
                </>
              )}
              {zp < 0.999 && (
                <g transform={`translate(${zpnt[0]},${zpnt[1]}) rotate(${ang})`}>
                  <rect x={-19} y={-15} width={38} height={30} rx={7} fill="#D5DBE5" stroke={INK} strokeWidth={4} />
                  <rect x={-12} y={-10} width={24} height={6} rx={3} fill="rgba(255,255,255,.8)" />
                  <rect x={-7} y={-3} width={14} height={11} rx={3} fill={INK} />
                  <rect x={-42} y={-5} width={22} height={10} rx={3} fill={ROSE} stroke={INK} strokeWidth={2.5} />
                  <rect x={20} y={-5} width={22} height={10} rx={3} fill={ROSE} stroke={INK} strokeWidth={2.5} />
                </g>
              )}
              {ZIP_CROSS.map((z, i) => {
                const dt = t - z.t;
                if (dt < 0 || dt > 0.38) return null;
                const p = dt / 0.38;
                const c = heartPointAt(z.u, HCX, HCY, HSX, HSY);
                return (
                  <g key={i}>
                    <circle cx={c[0]} cy={c[1]} r={12 + 58 * easeOutCubic(p)} fill="none" stroke={ROSE} strokeWidth={5.5} opacity={0.95 * (1 - p)} />
                    <circle cx={c[0]} cy={c[1]} r={6 + 24 * easeOutCubic(p)} fill="none" stroke={IVORY} strokeWidth={2.4} opacity={0.9 * (1 - p)} />
                  </g>
                );
              })}
            </>
          );
        })()}

        {t >= T_C && t < T_END && (() => {
          const fading = t >= T_D;
          const opacityR = fading ? 1 - seg(t, T_D + 1.05, T_D + 2.35) : 1;
          const opacityL = fading ? 1 - seg(t, T_D + 0.1, T_D + 1.45) : 1;
          const head = t < T_D ? ((t - T_C) * 0.68 + 0.18) % 1 : ((t - T_D) * 0.33 + 0.56) % 1;
          const trail = wrapTrail(pts, head, 0.12);
          const hp = heartPointAt(head, HCX, HCY, HSX, HSY);
          const trailOpacity = fading ? Math.max(opacityR, opacityL) : 1;
          return (
            <>
              {!fading ? (
                <>
                  <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={baseStroke} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeWidth={3.4 + 2.0 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.97} />
                  <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} strokeDasharray="2 12" />
                </>
              ) : (
                <>
                  <g opacity={opacityR}>
                    <polyline points={polylinePoints(rightPts)} fill="none" stroke={IVORY} strokeWidth={baseStroke} strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points={polylinePoints(rightPts)} fill="none" stroke={ROSE} strokeWidth={3.4 + 2.0 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points={polylinePoints(rightPts)} fill="none" stroke={IVORY} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} strokeDasharray="2 12" />
                  </g>
                  <g opacity={opacityL}>
                    <polyline points={polylinePoints(leftPts)} fill="none" stroke={IVORY} strokeWidth={baseStroke} strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points={polylinePoints(leftPts)} fill="none" stroke={ROSE} strokeWidth={3.4 + 2.0 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points={polylinePoints(leftPts)} fill="none" stroke={IVORY} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} strokeDasharray="2 12" />
                  </g>
                </>
              )}
              <g opacity={trailOpacity}>
                <polyline points={polylinePoints(trail)} fill="none" stroke={ROSE} strokeWidth={12 + 3 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.94} />
                <polyline points={polylinePoints(trail)} fill="none" stroke={IVORY} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
                <circle cx={hp[0]} cy={hp[1]} r={11 + 5 * clamp(env, 0, 1)} fill={IVORY} stroke={ROSE} strokeWidth={5.5} />
                <circle cx={hp[0]} cy={hp[1]} r={4} fill={RED} />
              </g>
            </>
          );
        })()}

        {t >= T_END && (
          <>
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.65} strokeDasharray="2 12" />
          </>
        )}
      </g>
    </svg>
  );
};

const polylinePoints = (pts: [number, number][]) =>
  pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");

const MeWindow: React.FC<{ t: number; env: number; face: string }> = ({ t, env, face }) => {
  const zp = zipAt(t);
  let base = 1;
  if (t >= T_B && t < T_C) base = lerp(1, 0.94, zp);
  else if (t >= T_C && t < T_D) base = 0.94 - 0.066 * clamp(env, 0, 1.2);
  else if (t >= T_D && t < T_END) {
    base = lerp(0.94, 0.87, easeInOutCubic(seg(t, T_D, T_D + 2.4))) - 0.032 * clamp(env, 0, 1.1);
  } else if (t >= T_END) {
    base = 0.87;
  } else {
    base = 1 - 0.016 * Math.sin(env * Math.PI);
  }
  const foldP = easeInCubic(seg(t, T_END + 0.12, T_END + 1.05));
  const sx = base * (1 - 0.78 * foldP);
  const sy = base * (1 - 0.96 * foldP);
  const opacity = t < T_END ? 1 : 1 - seg(t, T_END + 0.88, T_END + 1.12);
  if (t >= T_END + 1.15) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: WIN.x,
        top: WIN.y,
        width: WIN.w,
        height: WIN.h,
        transformOrigin: "50% 50%",
        transform: `scale(${sx}, ${sy})`,
        opacity,
        zIndex: 20,
        borderRadius: 24,
        background: CHROME_GRAD,
        border: `2px solid ${INK}`,
        padding: 8,
        boxShadow: `14px 16px 0 rgba(0,0,0,.55), 0 0 0 ${5 + 7 * clamp(env, 0, 1)}px rgba(255,138,154,${0.16 + 0.32 * clamp(env, 0, 1)})`,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: 16, background: IVORY, border: `2px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>
        <div style={{ height: 58, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FBF7EF 0%, #F2ECDF 100%)", display: "flex", alignItems: "center", padding: "0 14px", gap: 11 }}>
          <MeChip face={face} size={42} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 23, color: INK }}>me</div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", gap: 7 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 11, height: 11, borderRadius: 3, border: `2px solid ${INK}`, opacity: k === 0 ? 0.3 : 0.65 }} />
            ))}
          </div>
        </div>
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 24, right: 24, top: 0, height: 2, background: "rgba(255,255,255,.65)" }} />
          <div style={{ position: "absolute", left: 24, top: 16, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.15em", color: INK, opacity: 0.48 }}>
            PULSE / LOCKED
          </div>
          <svg width={468} height={154} viewBox="0 0 400 130" preserveAspectRatio="none" style={{ position: "absolute", left: 22, bottom: 22 }}>
            <polyline points="0,68 46,68 60,68 72,30 86,104 102,52 118,68 162,68 180,68 194,22 208,112 224,48 240,68 284,68 302,68 318,32 332,96 348,56 364,68 400,68" fill="none" stroke={INK} strokeOpacity={0.2} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="0,68 46,68 60,68 72,30 86,104 102,52 118,68 162,68 180,68 194,22 208,112 224,48 240,68 284,68 302,68 318,32 332,96 348,56 364,68 400,68" fill="none" stroke={ROSE} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="480" strokeDashoffset={480 * (1 - clamp(0.5 + 0.14 * env + 0.05 * Math.sin(t * 1.2), 0, 1))} opacity={0.92} />
            <circle cx={194} cy={22} r={6.5} fill={RED} opacity={0.5 + 0.5 * clamp(env, 0, 1)} />
          </svg>
          <div style={{ position: "absolute", right: 22, bottom: 15, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.1em", color: INK, opacity: 0.42 }}>
            {face}
          </div>
        </div>
      </div>
    </div>
  );
};

const Key: React.FC<{ t: number; env: number }> = ({ t, env }) => {
  const enter = easeOutBack(seg(t, 6.72, 7.08), 1.1);
  if (t < 6.68) return null;
  const hoverPress = t >= 13.28 && t <= 14.36 ? 4 : 0;
  const realPress = t >= PRESS_AT ? 10 : 0;
  const y = KEY_Y - KEY_H / 2 + 12 + hoverPress + realPress;
  const x = KEY_X - KEY_W / 2;
  const fadeKey = 1 - seg(t, T_END + 0.82, T_END + 1.12);
  if (fadeKey <= 0) return null;
  const hover = t >= 9.2 && t < PRESS_AT ? 1 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: KEY_W,
        height: KEY_H,
        opacity: clamp(enter) * fadeKey,
        transform: `scale(${0.82 + 0.18 * enter})`,
        transformOrigin: "50% 50%",
        zIndex: 22,
        borderRadius: 26,
        background: RED,
        border: `3.5px solid ${INK}`,
        boxShadow: `inset 0 6px 0 rgba(255,255,255,.22), inset 0 -12px 0 ${DARK_RED}, 10px 13px 0 rgba(0,0,0,.55), 0 0 0 ${hover * 12}px rgba(255,138,154,.24)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 14, right: 14, top: 11, height: 13, borderRadius: 7, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 2px 0 rgba(255,255,255,.8)" }} />
      <div style={{ marginTop: 12, fontFamily: FONT_DISPLAY, fontSize: 32, letterSpacing: "-0.025em", color: IVORY, textShadow: `3px 3px 0 ${DARK_RED}` }}>EXECUTION</div>
      <div style={{ position: "absolute", left: 22, bottom: 11, width: 22, height: 22, borderRadius: 6, background: CHROME_GRAD, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, color: INK }}>
        {t >= PRESS_AT ? "-_-" : "^_^"}
      </div>
      <div style={{ position: "absolute", right: 22, bottom: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.11em", color: INK, opacity: 0.8 }}>
        {t >= PRESS_AT ? "COMMIT" : "READY"}
      </div>
    </div>
  );
};

export const LoveLoopSampleV2: React.FC = () => {
  useMeosFonts("love-loop-v2-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const env = beatEnv(t);
  const pressAge = t - PRESS_AT;

  // cursor path: outside the loop during L08a/b, then moves to the red key
  let [cx, cy] = keyed2(
    t,
    [
      [0, 1740, 480],
      [0.55, 1660, 330],
      [1.15, 1790, 540],
      [1.75, 1670, 760],
      [2.35, 1780, 520],
      [2.95, 1690, 310],
      [3.45, 1610, 460],
      [3.644, 1590, 520],
      [4.4, 1570, 420],
      [5.1, 1520, 600],
      [5.9, 1510, 460],
      [6.55, 1500, 680],
      [7.144, 1500, 780],
      [8.0, 1380, 760],
      [9.0, 1180, 850],
      [9.45, 1088, 896],
      [10.2, 1100, 886],
      [11.144, 1084, 898],
      [11.9, 1090, 888],
      [12.6, 1082, 895],
      [13.28, 1080, 896],
      [13.32, 1080, 900],
      [14.32, 1080, 900],
      [14.45, 1080, 896],
      [14.56, 1080, 904],
      [15.2, 1080, 904],
    ],
    easeInOutCubic
  );
  let cOpacity = 1;
  if (t >= 15.3) cOpacity = 1 - seg(t, 15.32, 15.78);
  if (t > 15.2) {
    const last = keyed2(t, [[15.2, 1080, 904], [15.6, 1110, 922], [15.9, 1160, 960]], easeInOutCubic);
    cx = last[0];
    cy = last[1];
  }
  const pressed = t >= PRESS_AT && t < T_END + 0.8;
  const face =
    t < T_B
      ? "(^_^)"
      : t < T_C
      ? zipAt(t) < 0.42
        ? "(._.)"
        : "(>_<)"
      : t < T_D
      ? t < 9.25
        ? "(>_<)"
        : "(._.)"
      : t < T_END
      ? t < 13.65
        ? "(._.)"
        : "(-_-)"
      : "(-_-)";

  // post-press sequence
  const chipStart = T_END + 0.86;
  const chipP = easeInCubic(seg(t, chipStart + 0.06, chipStart + 0.78));
  const stageOpacity = 1 - seg(t, T_END + 1.22, T_END + 1.58);
  const cmd = "world.execute(me);";
  const cmdStart = T_END + 2.02; // ~16.475
  const cmdChars = Math.floor(seg(t, cmdStart, cmdStart + 1.08) * cmd.length * 1.04);
  const cmdText = cmd.slice(0, clamp(cmdChars, 0, cmd.length));
  const cmdVisible = t >= cmdStart ? 1 : 0;
  const cmdOpacity = cmdVisible * seg(t, cmdStart, cmdStart + 0.12) * (1 - seg(t, 19.52, 20.3));
  const showCaret = t >= cmdStart && t < 20.3 && Math.floor((t - cmdStart) / 0.32) % 2 === 0;
  const showChip = t >= chipStart && t < T_END + 1.62;
  const blackTail = t >= AUDIO_END;

  // physical reactions: zipper locks and final key press
  const zipKick = ZIP_CROSS.reduce((acc, z) => {
    const dt = t - z.t;
    return acc + (dt >= 0 && dt < 0.36 ? Math.exp(-dt / 0.07) : 0);
  }, 0);
  const finalZipKick = (() => {
    const dt = t - ZIP_END;
    return dt >= 0 && dt < 0.45 ? Math.exp(-dt / 0.085) : 0;
  })();
  const pressE = (() => {
    const dt = t - PRESS_AT;
    return dt >= 0 && dt < 0.85 ? Math.exp(-dt / 0.135) : 0;
  })();
  const amp = 3.8 * zipKick + 5.5 * finalZipKick + 22 * pressE;
  const shx = amp * Math.sin(t * 150);
  const shy = amp * 0.55 * Math.cos(t * 126);
  const shr = amp * 0.0011 * Math.sin(t * 96);
  const punch = 1 + 0.062 * pressE + 0.012 * zipKick + 0.015 * finalZipKick;
  const pressGlow = pressE * 0.95;

  const phase = t < T_B ? 0 : t < T_C ? 1 : t < T_END ? 2 : 3;
  const cOpacityClamped = clamp(cOpacity);

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>

      {/* deep stage background */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 44%, #1B1019 0%, #0C0A10 42%, #050507 100%)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.038) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.038) 1px, transparent 1px)", backgroundSize: "96px 96px", opacity: 0.65 }} />

      {!blackTail && (
        <>
          {/* instrument rings behind the heart */}
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, opacity: 0.9 * stageOpacity }}>
            <circle cx={960} cy={535} r={628} fill="none" stroke={ROSE} strokeOpacity={0.12} strokeWidth={1.5} />
            <circle cx={960} cy={535} r={690} fill="none" stroke={ROSE} strokeOpacity={0.08} strokeWidth={1.2} strokeDasharray="2 15" />
            {Array.from({ length: 48 }).map((_, k) => {
              const a = (k / 48) * Math.PI * 2;
              const r1 = 628;
              const r2 = k % 4 === 0 ? 644 : 636;
              return <line key={k} x1={960 + Math.cos(a) * r1} y1={535 + Math.sin(a) * r1} x2={960 + Math.cos(a) * r2} y2={535 + Math.sin(a) * r2} stroke={IVORY} strokeOpacity={k % 4 === 0 ? 0.3 : 0.15} strokeWidth={k % 4 === 0 ? 1.8 : 1.2} />;
            })}
            <circle cx={960 + 628} cy={535} r={4.5} fill={RED} />
          </svg>

          {/* top labels + phase meter */}
          <div style={{ position: "absolute", left: 54, top: 42, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.15em", color: IVORY, opacity: 0.42 * stageOpacity, zIndex: 30 }}>
            ME.OS // HEART LOOP 01
          </div>
          <div style={{ position: "absolute", right: 54, top: 36, display: "flex", alignItems: "center", gap: 10, zIndex: 30, opacity: 0.6 * stageOpacity }}>
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{ width: 46, height: 6, borderRadius: 3, background: k <= phase ? (k === 3 ? RED : ROSE) : "rgba(255,255,255,.12)", boxShadow: k === phase ? `0 0 0 ${4 + 4 * clamp(env, 0, 1)}px rgba(255,138,154,.14)` : "none" }} />
            ))}
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: IVORY, marginLeft: 8 }}>
              {["PULSE RUN", "ZIP / LOCK", "CONSTRICT", "COMMIT"][phase]}
            </div>
          </div>
          <div style={{ position: "absolute", left: 54, bottom: 38, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.36 * stageOpacity, zIndex: 30 }}>
            {t < T_B ? "YOU: FREE TO CROSS" : t < T_C ? "YOU: OUTSIDE / ME: INSIDE" : t < T_D ? "BINDING PULSE" : t < T_END ? "SLOW EXHALE" : "FINAL KEY"}
          </div>
          <div style={{ position: "absolute", right: 54, bottom: 38, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.36 * stageOpacity, zIndex: 30 }}>
            {t < T_END ? "HEARTBEAT LOOP" : cmdVisible > 0 ? "COMMAND" : "SHUTDOWN"}
          </div>

          {/* main stage (shakes / punches as one physical unit) */}
          <div style={{ position: "absolute", inset: 0, opacity: stageOpacity, transformOrigin: "50% 54%", transform: `translate(${shx}px, ${shy}px) rotate(${shr}deg) scale(${punch})`, zIndex: 8 }}>
            <LoopSvg t={t} />
            {t < T_END + 1.16 && <MeWindow t={t} env={env} face={face} />}
            {showChip && (
              <div style={{ position: "absolute", left: WIN.cx, top: WIN.cy, transform: `translate(-50%,-50%) scale(${lerp(1.25, 0.08, chipP)})`, opacity: 1 - seg(t, T_END + 1.42, T_END + 1.62), zIndex: 25 }}>
                <MeChip face="(-_-)" size={72} />
              </div>
            )}
            <Key t={t} env={env} />

            {/* press shock rings */}
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 26, overflow: "visible" }}>
              <ClickRing x={PRESS_POINT.x} y={PRESS_POINT.y} age={pressAge} maxRadius={108} color={IVORY} />
              <ClickRing x={PRESS_POINT.x} y={PRESS_POINT.y} age={pressAge - 0.035} maxRadius={84} color={RED} />
              {pressAge >= 0 && pressAge < 0.55 && (
                <>
                  <circle cx={PRESS_POINT.x} cy={PRESS_POINT.y} r={60 + 250 * easeOutCubic(pressAge / 0.55)} fill="none" stroke={ROSE} strokeWidth={7} opacity={0.6 * (1 - pressAge / 0.55)} />
                  <circle cx={PRESS_POINT.x} cy={PRESS_POINT.y} r={50 + 160 * easeOutCubic(pressAge / 0.55)} fill="none" stroke={IVORY} strokeWidth={3} opacity={0.5 * (1 - pressAge / 0.55)} />
                </>
              )}
            </svg>

            {/* YOU cursor */}
            <div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", opacity: cOpacityClamped }}>
              <CursorLayer x={cx} y={cy} scale={1.12} fill={IVORY} stroke={INK} pressed={pressed} />
            </div>
          </div>

          {/* press glow (not a flash; radial pulse from the key) */}
          {pressGlow > 0.01 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 55, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 84%, rgba(255,124,146,.50) 0%, rgba(255,124,146,.16) 35%, rgba(255,124,146,0) 64%)", opacity: pressGlow }} />
          )}

          {/* final tiny command line */}
          {cmdVisible > 0 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, opacity: cmdOpacity }}>
              <div style={{ fontFamily: FONT_MONO, fontWeight: 400, fontSize: 32, letterSpacing: "0.04em", color: IVORY, whiteSpace: "pre", display: "flex", alignItems: "center" }}>
                <span>{cmdText}</span>
                <span style={{ display: "inline-block", width: 15, height: 36, marginLeft: 10, background: showCaret ? "#FF627A" : "transparent" }} />
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
