import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  DARK_RED,
  FONT_DISPLAY,
  FONT_MONO,
  INK,
  IVORY,
  RED,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  fontFaceCss,
  seg,
  useMeosFonts,
} from "../semantic/shared";

const FPS = 60;
const HITS = [0.55, 1.42, 2.29, 3.16, 4.03, 4.9];
const FINAL = 5.62;
const ROW_CENTERS = [250, 344, 438, 532, 626, 720];
const SHEET = { x: 424, y: 118, w: 1072, h: 672 };
const PRESS = { x: 104, w: 1712, h: 108 };
const WIN = { x: 700, y: 832, w: 520, h: 202 };
const BIN = { x: 52, y: 812, w: 320, h: 228 };
const TARGETS = ROW_CENTERS.map((c) => c - PRESS.h / 2);
const FINAL_TARGET = 716;
const CLAIMS = [
  "if me == your world",
  "if you == my proof",
  "if love <= limit",
  "if name != null",
  "if heart.inUse()",
  "if world.execute(me)",
];

/* deterministic pseudo-random */
const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const PRESS_KEYS: { t: number; y: number; e: (p: number) => number }[] = [];
PRESS_KEYS.push({ t: 0, y: -230, e: easeInOutCubic });
for (let i = 0; i < HITS.length; i++) {
  PRESS_KEYS.push({ t: Math.max(0.04, HITS[i] - 0.13), y: TARGETS[i] - 42, e: easeInOutCubic });
  PRESS_KEYS.push({ t: HITS[i], y: TARGETS[i], e: easeInCubic });
  PRESS_KEYS.push({ t: HITS[i] + 0.18, y: TARGETS[i] - 16, e: easeOutCubic });
}
PRESS_KEYS.push({ t: FINAL - 0.17, y: FINAL_TARGET - 68, e: easeInOutCubic });
PRESS_KEYS.push({ t: FINAL, y: FINAL_TARGET, e: easeInCubic });
PRESS_KEYS.push({ t: FINAL + 0.18, y: FINAL_TARGET, e: easeInOutCubic });
PRESS_KEYS.push({ t: FINAL + 0.72, y: -170, e: easeInCubic });

const pressYAt = (t: number) => {
  for (let i = 0; i < PRESS_KEYS.length - 1; i++) {
    const a = PRESS_KEYS[i];
    const b = PRESS_KEYS[i + 1];
    if (t <= b.t) {
      const p = clamp((t - a.t) / Math.max(1e-5, b.t - a.t));
      return a.y + (b.y - a.y) * b.e(p);
    }
  }
  return PRESS_KEYS[PRESS_KEYS.length - 1].y;
};

const SHOCKS: [number, number][] = [...HITS.map((h, i) => [h, i === 5 ? 11 : 8] as [number, number]), [FINAL, 32]];
const shakeAt = (t: number) => {
  let x = 0;
  let y = 0;
  let r = 0;
  SHOCKS.forEach(([h, amp], k) => {
    const dt = t - h;
    if (dt >= 0 && dt < 0.42) {
      const e = amp * Math.exp(-dt / 0.072);
      x += e * Math.sin(dt * 98 + k * 1.7);
      y += e * 0.7 * Math.cos(dt * 84 + k * 0.9);
      r += e * 0.0019 * Math.sin(dt * 66 + k * 0.6);
    }
  });
  return { x, y, r };
};

const impactEnv = (t: number) => {
  let e = 0;
  for (const h of HITS) {
    const dt = t - h;
    if (dt >= 0 && dt < 0.5) e += Math.exp(-dt / 0.115);
  }
  return e;
};
const finalEnv = (t: number) => {
  const dt = t - FINAL;
  return dt >= 0 && dt < 0.8 ? Math.exp(-dt / 0.19) : 0;
};

const StripBurst: React.FC<{ t: number }> = ({ t }) => {
  const arr: React.ReactNode[] = [];

  // strips from the six row impacts
  for (let i = 0; i < HITS.length; i++) {
    const dt = t - HITS[i];
    if (dt < 0 || dt > 0.95) continue;
    for (let j = 0; j < 11; j++) {
      const seed = i * 100 + j * 7 + 1;
      const r1 = rnd(seed);
      const r2 = rnd(seed + 1);
      const r3 = rnd(seed + 2);
      const r4 = rnd(seed + 3);
      const w = 8 + Math.floor(r1 * 13);
      const h = 22 + Math.floor(r2 * 44);
      const sx = SHEET.x + 70 + (j / 10) * (SHEET.w - 140) + (r3 - 0.5) * 26;
      const sy = ROW_CENTERS[i] + (r4 - 0.5) * 20;
      const vx = (r3 - 0.5) * 1150;
      const vy = -420 - r4 * 520;
      const g = 1850;
      const x = sx + vx * dt;
      const y = sy + vy * dt + 0.5 * g * dt * dt;
      const rot = r1 * 360 + (r2 - 0.5) * 980 * dt;
      const op = clamp(1 - (dt - 0.55) / 0.4);
      arr.push(
        <div
          key={`s${i}-${j}`}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: j % 4 === 0 ? RED : j % 4 === 1 ? "#F5EFE3" : "#E5DACA",
            border: "1.5px solid rgba(8,8,10,.85)",
            boxShadow: "2px 3px 0 rgba(0,0,0,.28)",
            transform: `translate(-50%,-50%) rotate(${rot}deg)`,
            opacity: op,
            zIndex: 46,
          }}
        />,
      );
    }
  }

  // big final pearl burst
  const fdt = t - FINAL;
  if (fdt >= 0 && fdt <= 1.45) {
    for (let j = 0; j < 78; j++) {
      const seed = 9100 + j * 11;
      const r1 = rnd(seed);
      const r2 = rnd(seed + 1);
      const r3 = rnd(seed + 2);
      const r4 = rnd(seed + 3);
      const w = 7 + Math.floor(r1 * 18);
      const h = 20 + Math.floor(r2 * 64);
      const sx = SHEET.x + 30 + r1 * (SHEET.w - 60);
      const sy = SHEET.y + 34 + r2 * (SHEET.h - 60);
      const dx = sx - 960;
      const dy = sy - 450;
      const norm = Math.max(60, Math.hypot(dx, dy));
      const sp = 520 + r3 * 1250;
      const x = sx + (dx / norm) * sp * fdt + (r4 - 0.5) * 180 * fdt;
      const y = sy + (dy / norm) * sp * fdt + 1050 * fdt * fdt;
      const rot = r1 * 720 + (r2 - 0.5) * 1250 * fdt;
      const op = clamp(1 - (fdt - 0.88) / 0.55);
      arr.push(
        <div
          key={`f${j}`}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: j % 3 === 0 ? RED : j % 3 === 1 ? "#F6F0E4" : "#E7DCCB",
            border: "1.5px solid rgba(8,8,10,.88)",
            boxShadow: "3px 4px 0 rgba(0,0,0,.32)",
            transform: `translate(-50%,-50%) rotate(${rot}deg)`,
            opacity: op,
            zIndex: 47,
          }}
        />,
      );
    }
  }
  return <>{arr}</>;
};

const PileStrips: React.FC<{ count: number }> = ({ count }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const r1 = rnd(500 + i * 3);
        const r2 = rnd(501 + i * 3);
        const r3 = rnd(502 + i * 3);
        const x = 40 + r1 * 236;
        const y = 74 + r2 * 58;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 9 + Math.floor(r3 * 14),
              height: 24 + Math.floor(r1 * 36),
              background: i % 4 === 0 ? RED : i % 4 === 1 ? "#EFE7DA" : "#DED3C2",
              border: "1.5px solid rgba(8,8,10,.85)",
              transform: `translate(-50%,-50%) rotate(${(r2 - 0.5) * 170}deg)`,
              zIndex: 2 + i,
            }}
          />
        );
      })}
    </>
  );
};

const Ticket: React.FC<{ t: number }> = ({ t }) => {
  if (t < 6.02) return null;
  const enter = easeOutBack(seg(t, 6.06, 6.58), 1.12);
  const x = 1270 + (1 - enter) * 290;
  const lockAge = t - 7.0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 824,
        width: 388,
        height: 208,
        opacity: seg(t, 6.04, 6.18),
        zIndex: 44,
        transform: `rotate(${(1 - enter) * 7}deg)`,
      }}
    >
      <div style={{ position: "absolute", left: 9, top: 11, width: 388, height: 208, background: "rgba(0,0,0,.5)" }} />
      <div style={{ position: "absolute", inset: 0, background: "#EDE5D6", border: `2px solid ${INK}`, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.5)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 7, background: RED }} />
        <div style={{ position: "absolute", left: 22, top: 16, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, letterSpacing: "0.015em", color: INK }}>
          execution queue
        </div>
        <div style={{ position: "absolute", right: 20, top: 21, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.08em", color: INK, opacity: 0.52 }}>
          12 SLOTS
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: 48, height: 1, borderTop: `1px dashed rgba(8,8,10,.35)` }} />
        <div style={{ position: "absolute", left: 22, top: 62, display: "grid", gridTemplateColumns: "repeat(6, 48px)", gap: "11px 12px" }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const pop = easeOutBack(seg(t, 6.42 + i * 0.045, 6.6 + i * 0.045), 1.5);
            const on = t >= 6.42 + i * 0.045;
            return (
              <div
                key={i}
                style={{
                  width: 48,
                  height: 44,
                  borderRadius: 6,
                  border: `2.5px solid ${on ? RED : INK}`,
                  background: on ? "#F8DCD7" : "transparent",
                  transform: `scale(${0.3 + 0.7 * pop})`,
                  opacity: on ? 1 : 0.22,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_MONO,
                  fontWeight: 700,
                  fontSize: 13,
                  color: RED,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 22, bottom: 9, fontFamily: FONT_MONO, fontSize: 11, letterSpacing: "0.14em", color: INK, opacity: 0.48 }}>
          QUEUED BY ADMIN // {lockAge >= 0 ? "LOCKED" : "PRINTING"}
        </div>
      </div>
      {lockAge >= 0 && (
        <>
          <div style={{ position: "absolute", left: -8, top: -8, width: 28, height: 28, borderLeft: `4px solid ${RED}`, borderTop: `4px solid ${RED}` }} />
          <div style={{ position: "absolute", right: -8, top: -8, width: 28, height: 28, borderRight: `4px solid ${RED}`, borderTop: `4px solid ${RED}` }} />
          <div style={{ position: "absolute", left: -8, bottom: -8, width: 28, height: 28, borderLeft: `4px solid ${RED}`, borderBottom: `4px solid ${RED}` }} />
          <div style={{ position: "absolute", right: -8, bottom: -8, width: 28, height: 28, borderRight: `4px solid ${RED}`, borderBottom: `4px solid ${RED}` }} />
        </>
      )}
    </div>
  );
};

export const RedactionSampleV2: React.FC = () => {
  useMeosFonts("redaction-v2-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const passed = HITS.filter((h) => t >= h - 0.005).length;
  const isFinal = t >= FINAL - 0.005;
  const pY = pressYAt(t);
  const sh = shakeAt(t);
  const env = impactEnv(t);
  const fenv = finalEnv(t);
  const flash = t >= FINAL - 0.01 && t < FINAL + 0.145 ? (t < FINAL + 0.055 ? 1 : 1 - (t - FINAL - 0.055) / 0.09) : 0;
  const cutBlack = t >= 7.66;
  const sheetGone = isFinal;
  const face = isFinal ? "(-_-)" : passed >= 3 ? "(._.)" : "(>_<)";
  const windowY = WIN.y - 9 * env + 10 * fenv;
  const windowScale = 1 - 0.018 * Math.min(2, env) - 0.03 * fenv;
  const binPile = isFinal ? 30 : Math.min(26, passed * 3);
  const pressVisible = t < FINAL + 0.78;
  const finalFlashRed = flash;
  const borderHit = HITS.reduce((acc, h) => {
    const dt = t - h;
    if (dt >= 0 && dt < 0.2) return Math.max(acc, 1 - dt / 0.2);
    return acc;
  }, 0);

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>
      {!cutBlack && (
        <>
          {/* background */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)", backgroundSize: "80px 80px", opacity: 0.8 }} />
          <div style={{ position: "absolute", left: -360, top: 500, width: 900, height: 140, background: RED, opacity: 0.055, transform: "rotate(-24deg)" }} />
          <div style={{ position: "absolute", right: -320, top: 120, width: 860, height: 120, background: RED, opacity: 0.05, transform: "rotate(-24deg)" }} />

          <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg)` }}>
            {/* top admin bar */}
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 92, background: "#0E0E12", borderBottom: `2px solid #282830`, boxShadow: "0 10px 0 rgba(0,0,0,.28)", zIndex: 60, display: "flex", alignItems: "center" }}>
              <div style={{ width: 16, height: 44, background: RED, marginLeft: 44, marginRight: 22 }} />
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, letterSpacing: "0.055em", color: RED }}>ILLEGAL ARGUMENTS</div>
              <div style={{ width: 2, height: 34, background: "#3A3A46", margin: "0 24px" }} />
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: "0.08em", color: IVORY, opacity: 0.58 }}>admin.consume() / batch 03 / read-only</div>
              <div style={{ flex: 1 }} />
              <div style={{ display: "flex", gap: 8, marginRight: 30 }}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const on = i < passed;
                  const pop = HITS[i] !== undefined && t >= HITS[i] && t < HITS[i] + 0.14 ? 1.22 : 1;
                  return <div key={i} style={{ width: 28, height: 28, borderRadius: 5, background: on ? RED : "transparent", border: `2.5px solid ${on ? RED : "#676773"}`, transform: `scale(${pop})`, boxShadow: on ? `0 0 0 2px rgba(255,59,48,.16)` : "none" }} />;
                })}
              </div>
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.08em", color: IVORY, opacity: 0.75, marginRight: 42 }}>
                {isFinal ? "CLAIMS PURGED" : `READ ONLY / ${String(6 - passed).padStart(2, "0")} LEFT`}
              </div>
            </div>

            {/* sheet */}
            {!sheetGone && (
              <div
                style={{
                  position: "absolute",
                  left: SHEET.x,
                  top: SHEET.y,
                  width: SHEET.w,
                  height: SHEET.h,
                  background: "linear-gradient(180deg, #F3EDE0 0%, #EDE4D5 100%)",
                  border: `2px solid ${INK}`,
                  boxShadow: "12px 16px 0 rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.55)",
                  zIndex: 12,
                  overflow: "hidden",
                  transform: `translateY(${Math.max(0, env * 3)}px)`,
                }}
              >
                {/* perforation columns */}
                {[0, 1].map((side) => (
                  <div key={side} style={{ position: "absolute", top: 0, bottom: 0, left: side === 0 ? 12 : undefined, right: side === 1 ? 12 : undefined, width: 8, backgroundImage: "repeating-linear-gradient(to bottom, rgba(8,8,10,.42) 0 7px, transparent 7px 26px)" }} />
                ))}
                <div style={{ position: "absolute", left: 42, right: 42, top: 22, height: 32, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: "0.13em", color: INK, opacity: 0.64 }}>SUBMITTED CLAIMS // 06</div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.11em", color: INK, opacity: 0.45 }}>ARGUMENT TAPE / DO NOT DUPLICATE</div>
                </div>
                <div style={{ position: "absolute", left: 42, right: 42, top: 64, height: 2, background: INK, opacity: 0.65 }} />

                {ROW_CENTERS.map((cy, i) => {
                  const dead = t >= HITS[i];
                  const relY = cy - SHEET.y;
                  const cross = dead ? clamp((t - HITS[i]) / 0.07) : 0;
                  return (
                    <React.Fragment key={i}>
                      <div style={{ position: "absolute", left: 44, top: relY - 29, width: 48, height: 38, borderRadius: 4, background: dead ? RED : "transparent", border: `2px solid ${dead ? RED : INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, color: dead ? IVORY : INK, opacity: dead ? 1 : 0.7, transform: dead ? "rotate(-2deg)" : "none" }}>
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      {!dead && (
                        <div style={{ position: "absolute", left: 108, right: 48, top: relY - 27, height: 54, display: "flex", alignItems: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 32, letterSpacing: "-0.025em", color: INK, whiteSpace: "nowrap" }}>
                          <span style={{ color: RED }}>if</span>
                          <span>&nbsp;{CLAIMS[i].slice(3)}</span>
                        </div>
                      )}
                      {dead && (
                        <>
                          <div style={{ position: "absolute", left: 58, right: 40, top: relY - 18, height: 36, background: RED, border: `2px solid ${INK}`, boxShadow: `0 4px 0 ${DARK_RED}`, transform: `rotate(-0.8deg) scaleX(${easeOutCubic(cross)})`, transformOrigin: "left center", zIndex: 4 }}>
                            <div style={{ position: "absolute", left: 8, right: 8, top: 6, height: 3, background: "rgba(255,255,255,.25)" }} />
                            <div style={{ position: "absolute", right: 10, top: 7, width: 12, height: 16, backgroundImage: `repeating-linear-gradient(120deg, ${INK} 0 3px, transparent 3px 7px)`, opacity: 0.55 }} />
                          </div>
                          <div style={{ position: "absolute", left: 76, top: relY - 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.2em", color: IVORY, zIndex: 5, opacity: easeOutCubic(cross) }}>REDACTED</div>
                        </>
                      )}
                      {i < ROW_CENTERS.length - 1 && (
                        <div style={{ position: "absolute", left: 46, right: 44, top: relY + 48, borderTop: "1px dashed rgba(8,8,10,.28)" }} />
                      )}
                    </React.Fragment>
                  );
                })}

              </div>
            )}

            {/* right-side vertical label */}
            <div style={{ position: "absolute", right: 26, top: 132, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.16em", color: IVORY, opacity: 0.36, zIndex: 3, writingMode: "vertical-rl" }}>
              {isFinal ? "CLAIMS PURGED // QUEUE RELEASED" : "REDACTION PROTOCOL 0x04"}
            </div>

            {/* redaction press */}
            {pressVisible && (
              <div style={{ position: "absolute", left: PRESS.x, top: pY, width: PRESS.w, height: PRESS.h, zIndex: 38 }}>
                <div style={{ position: "absolute", left: 12, top: 15, width: PRESS.w, height: PRESS.h, background: "rgba(0,0,0,.6)", borderRadius: 12 }} />
                <div style={{ position: "absolute", inset: 0, background: RED, border: `3px solid ${INK}`, borderRadius: 11, boxShadow: `inset 0 6px 0 rgba(255,255,255,.22), inset 0 -13px 0 ${DARK_RED}, 0 0 0 1px rgba(255,255,255,.06)` }}>
                  {/* top chrome platen */}
                  <div style={{ position: "absolute", left: 22, right: 22, top: 8, height: 15, borderRadius: 5, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 2px 0 rgba(255,255,255,.8)" }} />
                  {/* hazard ends */}
                  {[0, 1].map((side) => (
                    <div key={side} style={{ position: "absolute", top: 27, bottom: 18, left: side === 0 ? 14 : undefined, right: side === 1 ? 14 : undefined, width: 186, borderRadius: 3, backgroundImage: `repeating-linear-gradient(135deg, ${INK} 0 13px, transparent 13px 33px)`, opacity: 0.36, border: `2px solid ${INK}` }} />
                  ))}
                  <div style={{ position: "absolute", left: 224, top: 28, fontFamily: FONT_DISPLAY, fontSize: 43, lineHeight: "52px", letterSpacing: "0.07em", color: IVORY, textShadow: `4px 4px 0 ${DARK_RED}` }}>
                    REDACT
                  </div>
                  <div style={{ position: "absolute", right: 226, top: 34, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.1em", color: IVORY }}>
                    <span style={{ opacity: 0.82 }}>{isFinal ? "FINAL / PURGE" : `PASS ${String(Math.min(6, passed + 1)).padStart(2, "0")} / 06`}</span>
                    <div style={{ width: 76, height: 38, borderRadius: 20, background: INK, border: `2px solid ${IVORY}`, position: "relative" }}>
                      <div style={{ position: "absolute", left: env > 0.12 ? 36 : 8, top: 5, width: 22, height: 22, borderRadius: "50%", background: RED, transition: "none" }} />
                    </div>
                  </div>
                  {/* cutting lip */}
                  <div style={{ position: "absolute", left: 18, right: 18, bottom: -15, height: 20, borderRadius: 4, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "0 5px 0 rgba(0,0,0,.55), inset 0 3px 0 rgba(255,255,255,.8)" }} />
                </div>
                {/* chrome rollers */}
                <div style={{ position: "absolute", left: -27, top: 11, width: 38, height: 86, borderRadius: 9, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 -8px 0 rgba(0,0,0,.25)" }} />
                <div style={{ position: "absolute", right: -27, top: 11, width: 38, height: 86, borderRadius: 9, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 -8px 0 rgba(0,0,0,.25)" }} />
              </div>
            )}

            {/* bin */}
            <div style={{ position: "absolute", left: BIN.x, top: BIN.y, width: BIN.w, height: BIN.h, zIndex: 20 }}>
              <div style={{ position: "absolute", left: 10, top: 12, width: BIN.w, height: BIN.h, background: "rgba(0,0,0,.5)" }} />
              <div style={{ position: "absolute", left: 20, top: 0, width: BIN.w - 40, height: BIN.h - 28, background: "#141419", border: "3px solid #3A3A45", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 16px)" }} />
                <PileStrips count={binPile} />
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: BIN.h - 88, bottom: 0, borderRadius: 7, background: "#202027", border: "3px solid #4B4B58", boxShadow: "inset 0 6px 0 rgba(255,255,255,.07), 0 9px 0 rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, letterSpacing: "0.1em", color: IVORY, opacity: 0.82 }}>REDACTED</div>
                <div style={{ position: "absolute", left: 16, top: 15, width: 48, height: 5, background: RED }} />
                <div style={{ position: "absolute", right: 16, bottom: 15, width: 48, height: 5, background: RED, opacity: 0.7 }} />
              </div>
              <div style={{ position: "absolute", left: 12, top: 7, width: BIN.w - 24, height: 10, background: CHROME_GRAD, border: `2px solid ${INK}`, borderRadius: 3 }} />
              <div style={{ position: "absolute", right: 0, top: 24, fontFamily: FONT_MONO, fontSize: 13, color: IVORY, opacity: 0.55, letterSpacing: "0.06em" }}>
                {String(isFinal ? 6 : passed).padStart(2, "0")} × batch
              </div>
            </div>

            {/* ME window */}
            <div
              style={{
                position: "absolute",
                left: WIN.x,
                top: windowY,
                width: WIN.w,
                height: WIN.h,
                zIndex: 24,
                transformOrigin: "50% 100%",
                transform: `scale(${windowScale}) rotate(${Math.sin(t * 37) * 0.35 * env}deg)`,
                borderRadius: 18,
                background: CHROME_GRAD,
                border: `2px solid ${INK}`,
                padding: 7,
                boxShadow: "10px 12px 0 rgba(0,0,0,.55), 0 0 0 5px rgba(255,59,48,.07)",
              }}
            >
              <div style={{ width: "100%", height: "100%", borderRadius: 12, background: IVORY, border: `2px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>
                <div style={{ height: 46, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: "#F8F3E8", display: "flex", alignItems: "center", padding: "0 12px", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 7, background: CHROME_GRAD, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: INK }}>{face}</div>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, color: INK }}>me</div>
                  <div style={{ flex: 1 }} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.05em", color: RED }}>NOT RESPONDING</div>
                </div>
                <div style={{ flex: 1, padding: "10px 14px 10px", display: "flex", flexDirection: "column", gap: 8, position: "relative" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.55 }}>CLAIM SLOTS</div>
                    <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: INK }}>
                      {String(6 - (isFinal ? 6 : passed)).padStart(2, "0")} <span style={{ opacity: 0.4, fontWeight: 400 }}>/ 06</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[0, 1, 2, 3, 4, 5].map((i) => {
                      const dead = i < (isFinal ? 6 : passed);
                      return (
                        <div key={i} style={{ flex: 1, height: 46, borderRadius: 6, border: `2px solid ${dead ? RED : INK}`, background: dead ? "#F7DAD4" : "#FCF8EF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: dead ? RED : INK, opacity: dead ? 0.92 : 1 }}>
                          {dead ? "×" : String(i + 1).padStart(2, "0")}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: "#D9D0C0", overflow: "hidden", marginTop: "auto" }}>
                    <div style={{ width: `${((isFinal ? 6 : passed) / 6) * 100}%`, height: "100%", background: RED }} />
                  </div>
                  {passed >= 3 && (
                    <svg width={112} height={58} viewBox="0 0 112 58" style={{ position: "absolute", right: 10, top: 4, opacity: isFinal ? 0.66 : 0.42 }}>
                      <polyline points="2,4 22,22 15,34 38,46 32,56" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                      <polyline points="22,22 44,14 50,28 68,24" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
                      {passed >= 5 && <polyline points="68,24 86,10 102,24 110,20" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />}
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* queue ticket */}
            <Ticket t={t} />

            {/* paper shreds */}
            <StripBurst t={t} />
          </div>

          {/* bottom status line */}
          <div style={{ position: "absolute", left: 46, bottom: 22, display: "flex", gap: 26, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.4, zIndex: 70 }}>
            <span>ME.OS // ADMIN CONSOLE</span>
            <span>{isFinal ? "PURGE COMPLETE" : `PURGE IN PROGRESS`}</span>
          </div>
          <div style={{ position: "absolute", right: 46, bottom: 22, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.4, zIndex: 70 }}>
            REDACTION PROTOCOL 0x04
          </div>

          {borderHit > 0 && (
            <div style={{ position: "absolute", inset: 0, border: `${Math.round(7 * borderHit)}px solid ${RED}`, opacity: 0.68 * borderHit, zIndex: 75, pointerEvents: "none" }} />
          )}

          {finalFlashRed > 0 && (
            <div style={{ position: "absolute", inset: 0, background: RED, opacity: finalFlashRed, zIndex: 100, pointerEvents: "none" }} />
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
