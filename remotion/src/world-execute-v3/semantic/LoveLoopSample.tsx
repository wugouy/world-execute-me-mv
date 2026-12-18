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
  LOOP,
  LOOP_KEY,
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
  keyed,
  keyed2,
  lerp,
  polylinePath,
  seg,
  sliceByFraction,
  useMeosFonts,
} from "./shared";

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
const KEY_X = LOOP_KEY.x;
const KEY_Y = LOOP_KEY.y;
const KEY_W = LOOP_KEY.w;
const KEY_H = LOOP_KEY.h;
const WIN = { x: 738, y: 372, w: 444, h: 292, cx: 960, cy: 518 };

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
  const pts = LOOP.points;
  const env = beatEnv(t);
  const collapseP = easeInCubic(seg(t, T_END + 0.12, T_END + 1.48));
  if (t >= T_END + 1.5) return null;

  // outer transform: heartbeat pulses around center in L08c; collapse into key at L09
  let outerTransform = "translate(960, 520)";
  let loopOpacity = 1;
  let pulseScale = 1;

  if (t < T_B) {
    loopOpacity = 1;
  } else if (t < T_C) {
    loopOpacity = 1;
  } else if (t < T_D) {
    pulseScale = 1 + 0.055 * clamp(env, 0, 1.15);
    loopOpacity = 1;
  } else if (t < T_END) {
    // glow / brightness fades out segment by segment
    const dim = keyed(t, [[T_D, 1], [T_D + 0.8, 0.84], [T_D + 1.8, 0.58], [T_D + 2.7, 0.34], [T_END, 0.28]], easeInOutCubic);
    loopOpacity = dim;
    pulseScale = 1 + 0.014 * clamp(env, 0, 1.1);
  } else {
    loopOpacity = 1 - collapseP;
    pulseScale = 0.02 + 0.98 * (1 - collapseP);
  }

  if (t < T_END) {
    outerTransform = `translate(960, 520) scale(${pulseScale}) translate(-960, -520)`;
  } else {
    outerTransform = `translate(${KEY_X}, ${KEY_Y - 6}) scale(${pulseScale}) translate(${-KEY_X}, ${-(KEY_Y - 6)})`;
  }

  const baseStroke = 5.0 + 1.8 * clamp(env, 0, 1.2);

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 8, overflow: "visible" }}>
      <defs>
        <linearGradient id="loopChrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#B9C0CC" />
          <stop offset="0.55" stopColor="#F8FAFF" />
          <stop offset="1" stopColor="#7D8592" />
        </linearGradient>
      </defs>
      <g transform={outerTransform} opacity={loopOpacity}>
        {/* echo loops in L08c */}
        {t >= T_C && t < T_END && env > 0.015 && (
          <>
            {[1, 2, 3].map((k) => (
              <g key={k} transform={`translate(960,520) scale(${1 + 0.10 * k * clamp(env, 0, 1.1)}) translate(-960,-520)`} opacity={clamp(env, 0, 1) * (0.42 / k)}>
                <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeWidth={6 - k * 0.8} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </>
        )}

        {t < T_B && (
          <>
            {/* L08a: dim complete loop + travelling pulse */}
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeOpacity={0.42} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeOpacity={0.6} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            {(() => {
              const head = ((t - 0.1) * 0.56 + 10) % 1;
              const trail = wrapTrail(pts, head, 0.115);
              const hp = heartPointAt(head, LOOP.cx, LOOP.cy, LOOP.sx, LOOP.sy);
              const hp2 = heartPointAt((head - 0.115 + 1) % 1, LOOP.cx, LOOP.cy, LOOP.sx, LOOP.sy);
              return (
                <>
                  <polyline points={polylinePoints(trail)} fill="none" stroke={ROSE} strokeWidth={10 + 2 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
                  <polyline points={polylinePoints(trail)} fill="none" stroke={IVORY} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
                  <circle cx={hp[0]} cy={hp[1]} r={11 + 4 * clamp(env, 0, 1)} fill={IVORY} stroke={ROSE} strokeWidth={5} />
                  <circle cx={hp2[0]} cy={hp2[1]} r={7} fill={ROSE} opacity={0.75} />
                </>
              );
            })()}
          </>
        )}

        {t >= T_B && t < T_C && (() => {
          const zp = zipAt(t);
          const solid = sliceByFraction(pts, 0, Math.max(0.0001, zp));
          const open = sliceByFraction(pts, Math.min(0.9999, zp), 1);
          const zpnt = heartPointAt(zp, LOOP.cx, LOOP.cy, LOOP.sx, LOOP.sy);
          return (
            <>
              {/* open / unzipped remainder */}
              <polyline points={polylinePoints(open)} fill="none" stroke={IVORY} strokeOpacity={0.3} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={polylinePoints(open)} fill="none" stroke={ROSE} strokeOpacity={0.22} strokeWidth={2} strokeDasharray="4 18" strokeLinecap="round" strokeLinejoin="round" />
              {/* zipped solid part */}
              {zp > 0.001 && (
                <>
                  <polyline points={polylinePoints(solid)} fill="none" stroke={IVORY} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={polylinePoints(solid)} fill="none" stroke={ROSE} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={polylinePoints(solid)} fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 9" opacity={0.9} />
                </>
              )}
              {/* zipper pull travelling around the heart perimeter */}
              {zp < 0.999 && (
                <g transform={`translate(${zpnt[0]},${zpnt[1]}) rotate(${Math.atan2(heartPointAt((zp + 0.01) % 1, 960, 452, 27.5, 26.5)[1] - zpnt[1], heartPointAt((zp + 0.01) % 1, 960, 452, 27.5, 26.5)[0] - zpnt[0]) * 180 / Math.PI})`}>
                  <rect x={-14} y={-11} width={28} height={22} rx={5} fill="#CDD3DD" stroke={INK} strokeWidth={3} />
                  <rect x={-5} y={-4} width={10} height={8} rx={2} fill={INK} />
                  <rect x={-30} y={-3} width={16} height={6} rx={2} fill={ROSE} stroke={INK} strokeWidth={2} />
                </g>
              )}
              {/* teeth click flashes */}
              {ZIP_CROSS.map((z, i) => {
                const dt = t - z.t;
                if (dt < 0 || dt > 0.3) return null;
                const p = dt / 0.3;
                const c = heartPointAt(z.u, 960, 452, 27.5, 26.5);
                return <circle key={i} cx={c[0]} cy={c[1]} r={8 + 38 * easeOutCubic(p)} fill="none" stroke={ROSE} strokeWidth={4} opacity={0.8 * (1 - p)} />;
              })}
            </>
          );
        })()}

        {t >= T_C && (
          <>
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={baseStroke} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints(pts)} fill="none" stroke={ROSE} strokeWidth={2.6 + 1.4 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.96} />
            <polyline points={polylinePoints(pts)} fill="none" stroke={IVORY} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} strokeDasharray="2 11" />
            {t < T_END && (() => {
              const head = t < T_D
                ? ((t - T_C) * 0.68 + 0.18) % 1
                : ((t - T_D) * 0.33 + 0.56) % 1;
              const trail = wrapTrail(pts, head, 0.10);
              const hp = heartPointAt(head, LOOP.cx, LOOP.cy, LOOP.sx, LOOP.sy);
              return (
                <>
                  <polyline points={polylinePoints(trail)} fill="none" stroke={ROSE} strokeWidth={9 + 2.5 * clamp(env, 0, 1)} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
                  <polyline points={polylinePoints(trail)} fill="none" stroke={IVORY} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
                  <circle cx={hp[0]} cy={hp[1]} r={9 + 4 * clamp(env, 0, 1)} fill={IVORY} stroke={ROSE} strokeWidth={4.5} />
                </>
              );
            })()}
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
  if (t >= T_B && t < T_C) base = lerp(1, 0.923, zp);
  else if (t >= T_C && t < T_D) base = 0.923 - 0.048 * clamp(env, 0, 1.2);
  else if (t >= T_D && t < T_END) {
    base = lerp(0.923, 0.86, easeInOutCubic(seg(t, T_D, T_D + 2.6))) - 0.024 * clamp(env, 0, 1.1);
  } else if (t >= T_END) {
    base = 0.86;
  } else {
    base = 1 - 0.012 * Math.sin(env * Math.PI);
  }
  const foldP = easeInCubic(seg(t, T_END + 0.15, T_END + 1.55));
  const sx = base * (1 - 0.8 * foldP);
  const sy = base * (1 - 0.96 * foldP);
  const opacity = t < T_END ? 1 : 1 - seg(t, T_END + 1.38, T_END + 1.62);
  if (t >= T_END + 1.65) return null;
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
        borderRadius: 20,
        background: CHROME_GRAD,
        border: `2px solid ${INK}`,
        padding: 7,
        boxShadow: `11px 13px 0 rgba(0,0,0,.45), 0 0 0 ${4 + 5 * clamp(env, 0, 1)}px rgba(255,138,154,${0.18 + 0.3 * clamp(env, 0, 1)})`,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: 13, background: IVORY, border: `2px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 52, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: "#F7F2E7", display: "flex", alignItems: "center", padding: "0 12px", gap: 9 }}>
          <MeChip face={face} size={36} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: INK }}>me</div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 9, height: 9, borderRadius: 2, border: `2px solid ${INK}`, opacity: k === 0 ? 0.3 : 0.65 }} />
            ))}
          </div>
        </div>
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 18, top: 14, fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.12em", color: INK, opacity: 0.48 }}>
            PULSE / LOCKED
          </div>
          <svg width={400} height={130} viewBox="0 0 400 130" style={{ position: "absolute", left: 14, bottom: 18 }}>
            <polyline points="0,68 46,68 60,68 72,30 86,104 102,52 118,68 162,68 180,68 194,22 208,112 224,48 240,68 284,68 302,68 318,32 332,96 348,56 364,68 400,68" fill="none" stroke={INK} strokeOpacity={0.22} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="0,68 46,68 60,68 72,30 86,104 102,52 118,68 162,68 180,68 194,22 208,112 224,48 240,68 284,68 302,68 318,32 332,96 348,56 364,68 400,68" fill="none" stroke={ROSE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="480" strokeDashoffset={480 * (1 - clamp(0.5 + 0.12 * env + 0.05 * Math.sin(t * 1.2), 0, 1))} opacity={0.85} />
            <circle cx={194} cy={22} r={5} fill={RED} opacity={0.5 + 0.5 * clamp(env, 0, 1)} />
          </svg>
          <div style={{ position: "absolute", right: 18, bottom: 12, fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.42 }}>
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
  const hoverPress = t >= 13.28 && t <= 14.36 ? 3 : 0;
  const realPress = t >= PRESS_AT ? 8 : 0;
  const y = KEY_Y - KEY_H / 2 + 12 + hoverPress + realPress;
  const x = KEY_X - KEY_W / 2;
  const fadeKey = 1 - seg(t, T_END + 1.35, T_END + 1.75);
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
        transform: `scale(${0.86 + 0.14 * enter})`,
        transformOrigin: "50% 50%",
        zIndex: 22,
        borderRadius: 22,
        background: RED,
        border: `3px solid ${INK}`,
        boxShadow: `inset 0 5px 0 rgba(255,255,255,.18), inset 0 -10px 0 ${DARK_RED}, 8px 10px 0 rgba(0,0,0,.5), 0 0 0 ${hover * 9}px rgba(255,138,154,.22)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 12, right: 12, top: 9, height: 11, borderRadius: 6, background: CHROME_GRAD, border: `2px solid ${INK}` }} />
      <div style={{ marginTop: 12, fontFamily: FONT_DISPLAY, fontSize: 27, letterSpacing: "-0.02em", color: IVORY }}>EXECUTION</div>
      <div style={{ position: "absolute", left: 16, bottom: 9, width: 18, height: 18, borderRadius: 5, background: CHROME_GRAD, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 9, color: INK }}>
        {t >= PRESS_AT ? "-_-" : "^_^"}
      </div>
      <div style={{ position: "absolute", right: 16, bottom: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.75 }}>
        {t >= PRESS_AT ? "COMMIT" : "READY"}
      </div>
    </div>
  );
};

export const LoveLoopSample: React.FC = () => {
  useMeosFonts("love-loop-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const env = beatEnv(t);
  const pressAge = t - PRESS_AT;

  // cursor path (outside the loop during L08a/b, then to key)
  let [cx, cy] = keyed2(
    t,
    [
      [0, 1730, 470],
      [0.55, 1640, 330],
      [1.15, 1770, 540],
      [1.75, 1650, 760],
      [2.35, 1760, 520],
      [2.95, 1680, 320],
      [3.45, 1600, 470],
      [3.644, 1580, 530],
      [4.4, 1560, 420],
      [5.1, 1510, 610],
      [5.9, 1500, 470],
      [6.55, 1470, 690],
      [7.144, 1460, 770],
      [8.0, 1360, 720],
      [9.0, 1160, 820],
      [9.45, 1060, 868],
      [10.2, 1080, 860],
      [11.144, 1052, 872],
      [11.9, 1058, 864],
      [12.6, 1048, 870],
      [13.28, 1046, 872],
      [13.32, 1046, 876],
      [14.32, 1046, 876],
      [14.45, 1046, 872],
      [14.56, 1046, 878],
      [15.4, 1046, 878],
    ],
    easeInOutCubic
  );
  let cOpacity = 1;
  if (t >= 15.8) cOpacity = 1 - seg(t, 15.95, 16.45);
  if (t > 15.8) {
    const last = keyed2(t, [[15.4, 1046, 878], [15.95, 1080, 900], [16.45, 1140, 950]], easeInOutCubic);
    cx = last[0];
    cy = last[1];
  }
  const pressed = t >= PRESS_AT && t < T_END + 0.9;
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
  const foldP = easeInCubic(seg(t, T_END + 0.15, T_END + 1.55));
  const chipP = easeInCubic(seg(t, T_END + 1.38, T_END + 2.08));
  const stageOpacity = 1 - seg(t, T_END + 1.75, T_END + 2.22);
  const cmd = "world.execute(me);";
  const cmdStart = T_END + 2.55; // ~17.0
  const cmdChars = Math.floor(seg(t, cmdStart, cmdStart + 1.1) * cmd.length * 1.05);
  const cmdText = cmd.slice(0, clamp(cmdChars, 0, cmd.length));
  const cmdVisible = t >= cmdStart ? 1 : 0;
  const cmdOpacity = cmdVisible * seg(t, cmdStart, cmdStart + 0.12) * (1 - seg(t, 19.52, 20.34));
  const showCaret = t >= cmdStart && t < 20.34 && Math.floor((t - cmdStart) / 0.34) % 2 === 0;
  const showChip = t >= T_END + 1.36 && t < T_END + 2.1;
  const blackTail = t >= AUDIO_END;
  const keyHover = t >= 9.0 && t < PRESS_AT;

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>

      {/* soft rose vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(255,138,154,.075) 0%, rgba(255,138,154,0) 55%)", opacity: stageOpacity }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)", backgroundSize: "96px 96px", opacity: 0.55 * stageOpacity }} />

      {!blackTail && (
        <>
          {/* stage corner tags */}
          <div style={{ position: "absolute", left: 54, top: 42, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.14em", color: IVORY, opacity: 0.4 * stageOpacity, zIndex: 30 }}>
            ME.OS // HEARTBEAT MONITOR — LOOP 01
          </div>
          <div style={{ position: "absolute", right: 54, top: 42, display: "flex", alignItems: "center", gap: 12, zIndex: 30, opacity: 0.55 * stageOpacity }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: RED, boxShadow: `0 0 0 ${4 + 4 * clamp(env, 0, 1)}px rgba(255,59,48,.18)` }} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.13em", color: IVORY }}>
              {t < T_B ? "PULSE RUN" : t < T_C ? "ZIP / LOCK" : t < T_D ? "CONSTRICT" : t < T_END ? "HOLD" : "COMMIT"}
            </div>
          </div>
          <div style={{ position: "absolute", left: 54, bottom: 38, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: IVORY, opacity: 0.35 * stageOpacity, zIndex: 30 }}>
            {t < T_B ? "YOU: FREE TO CROSS" : t < T_C ? "YOU: OUTSIDE / ME: INSIDE" : t < T_D ? "BINDING PULSE" : t < T_END ? "SLOW EXHALE" : "EXECUTION"}
          </div>
          <div style={{ position: "absolute", right: 54, bottom: 38, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: IVORY, opacity: 0.35 * stageOpacity, zIndex: 30 }}>
            {t < T_END ? `T+${Math.max(0, t - 0).toFixed(2)}` : "FINAL KEY"}
          </div>

          {/* main stage */}
          <div style={{ position: "absolute", inset: 0, opacity: stageOpacity }}>
            <LoopSvg t={t} />
            {t < T_END + 1.65 && <MeWindow t={t} env={env} face={face} />}
            {showChip && (
              <div style={{ position: "absolute", left: WIN.cx, top: WIN.cy, transform: `translate(-50%,-50%) scale(${lerp(1.15, 0.08, chipP)})`, opacity: 1 - seg(t, T_END + 1.86, T_END + 2.08), zIndex: 25 }}>
                <MeChip face="(-_-)" size={66} />
              </div>
            )}
            <Key t={t} env={env} />
            {/* click ring */}
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 26, overflow: "visible" }}>
              <ClickRing x={1046} y={872} age={pressAge} maxRadius={92} color={IVORY} />
              <ClickRing x={1046} y={872} age={pressAge - 0.04} maxRadius={72} color={RED} />
            </svg>
            {/* YOU cursor */}
            <div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", opacity: cOpacity }}>
              <CursorLayer x={cx} y={cy} scale={1.08} fill={IVORY} stroke={INK} pressed={pressed} />
            </div>
          </div>

          {/* final tiny command line */}
          {cmdVisible > 0 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, opacity: cmdOpacity }}>
              <div style={{ fontFamily: FONT_MONO, fontWeight: 400, fontSize: 30, letterSpacing: "0.045em", color: IVORY, whiteSpace: "pre", display: "flex", alignItems: "center" }}>
                <span>{cmdText}</span>
                <span style={{ display: "inline-block", width: 16, height: 34, marginLeft: 8, background: showCaret ? IVORY : "transparent" }} />
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
