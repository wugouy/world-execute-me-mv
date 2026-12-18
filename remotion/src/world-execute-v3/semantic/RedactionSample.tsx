import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  DARK_RED,
  FONT_MONO,
  FONT_UI,
  INK,
  IVORY,
  MUTED,
  RED,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  fontFaceCss,
  keyed,
  seg,
  useMeosFonts,
} from "./shared";

const FPS = 60;
const DURATION_S = 8.0;

const BEATS = [0.55, 1.55, 2.55, 3.55, 4.55, 5.55];
const ROW_CENTERS = [170, 244, 318, 392, 466, 540];
const CLAIMS = [
  "if me == your world",
  "if you == my proof",
  "if love <= limit",
  "if name != null",
  "if heart.inUse()",
  "if world.execute(me)",
];

const TAPE = { x: 800, y: 88, w: 380, h: 578 };
const PRESS = { x: 250, w: 1420, h: 56 };
const WIN = { x: 600, y: 666, w: 720, h: 310 };
const BIN = { x: 128, y: 806, w: 286, h: 212 };

const pressTopAt = (t: number) => {
  const keys: [number, number][] = [[0, 88]];
  let prev = 88;
  for (let i = 0; i < BEATS.length; i++) {
    const target = ROW_CENTERS[i] - PRESS.h / 2;
    keys.push([BEATS[i] - 0.32, prev]);
    keys.push([BEATS[i], target]);
    keys.push([BEATS[i] + 0.2, target]);
    prev = target;
  }
  keys.push([5.82, prev]);
  keys.push([6.12, ROW_CENTERS[5] + 54]);
  keys.push([6.3, ROW_CENTERS[5] + 54]);
  keys.push([6.82, 92]);
  return keyed(t, keys);
};

const PaperBall: React.FC<{ size?: number; seed?: number }> = ({ size = 34, seed = 0 }) => {
  const pts = React.useMemo(() => {
    const arr: string[] = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + seed * 0.37;
      const r = 0.72 + 0.28 * Math.abs(Math.sin(i * 2.13 + seed * 1.3));
      arr.push(`${(Math.cos(a) * r * size * 0.5).toFixed(2)},${(Math.sin(a) * r * size * 0.5).toFixed(2)}`);
    }
    return arr.join(" ");
  }, [size, seed]);
  return (
    <svg width={size * 1.4} height={size * 1.4} viewBox={`${-size * 0.7} ${-size * 0.7} ${size * 1.4} ${size * 1.4}`} style={{ overflow: "visible" }}>
      <polygon points={pts} fill="#E9E2D3" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M ${-size * 0.26} ${-size * 0.04} l ${size * 0.2} ${-size * 0.14} l ${size * 0.18} ${size * 0.16}`} fill="none" stroke={INK} strokeWidth={1.7} opacity={0.72} />
      <path d={`M ${-size * 0.12} ${size * 0.2} l ${size * 0.22} ${-size * 0.05}`} fill="none" stroke={INK} strokeWidth={1.7} opacity={0.55} />
      <path d={`M ${size * 0.05} ${-size * 0.32} l ${size * 0.08} ${size * 0.22}`} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.55} />
    </svg>
  );
};

const BallInFlight: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const age = t - BEATS[i];
  const dur = 0.82;
  if (age < 0 || age > dur) return null;
  const p = clamp(age / dur);
  const e = p; // ballistic-ish arc
  const sx = TAPE.x + TAPE.w / 2 + (i % 2 === 0 ? 46 : -56);
  const sy = ROW_CENTERS[i] + 2;
  const ex = BIN.x + 120 + (i % 3) * 44 - 22;
  const ey = BIN.y + 42;
  const cx = sx - 270;
  const cy = sy - 20;
  const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * ex;
  const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ey;
  const rot = e * 560 + i * 55;
  const sc = 1 + 0.14 * Math.sin(p * Math.PI);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, zIndex: 22 }}>
      <PaperBall seed={i + 2} />
    </div>
  );
};

const PileBall: React.FC<{ i: number; count: number }> = ({ i, count }) => {
  if (count <= i) return null;
  const positions = [
    [78, 96, -24],
    [126, 82, 38],
    [178, 96, -8],
    [214, 116, 54],
    [100, 120, 18],
    [158, 124, -34],
  ];
  const [x, y, r] = positions[i % positions.length];
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg)` }}>
      <PaperBall seed={i + 2} />
    </div>
  );
};

export const RedactionSample: React.FC = () => {
  useMeosFonts("redaction-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const passed = BEATS.filter((b) => t >= b).length;
  const face = passed >= 6 ? "(-_-)" : passed >= 4 ? "(._.)" : "(>_<)";
  const pressed = t >= BEATS[BEATS.length - 1] - 0.02 && t < 6.8;
  const tapeRetract = easeInOutCubic(seg(t, 5.85, 6.4));
  const tapeH = TAPE.h * (1 - tapeRetract);
  const tapeAlpha = 1 - seg(t, 6.25, 6.45);
  const pressY = pressTopAt(t);
  const pressAlpha = 1 - seg(t, 6.62, 6.84);
  const pressPush = easeInCubic(seg(t, 5.76, 6.12));
  const winScaleY = 1 - 0.022 * passed;
  const winScaleX = 1 - 0.008 * passed;
  const binBallCount = BEATS.filter((b) => t >= b + 0.78).length;
  const cutBlack = t >= 7.66;
  const lastImpact = BEATS[5];
  const lastE = t >= lastImpact ? clamp((t - lastImpact) / 0.35) : 0;

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>

      {!cutBlack && (
        <>
          {/* soft blueprint backdrop */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `linear-gradient(#ffffff0a 1px, transparent 1px), linear-gradient(90deg, #ffffff0a 1px, transparent 1px)`,
              backgroundSize: "80px 80px",
              opacity: 0.9,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 88,
              height: 240,
              background: "linear-gradient(#FF3B3000, #FF3B3012 45%, #FF3B3000)",
              opacity: 0.8,
            }}
          />

          {/* left/right framing coordinates */}
          <div style={{ position: "absolute", left: 56, top: 132, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.12em", color: IVORY, opacity: 0.38 }}>
            SYSTEM / REDACTION
          </div>
          <div style={{ position: "absolute", right: 56, top: 132, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.12em", color: IVORY, opacity: 0.38 }}>
            06 CLAIMS / BATCH 0x1F
          </div>

          {/* ---------------- admin bar ---------------- */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1920,
              height: 88,
              background: "#111114",
              borderBottom: `2px solid #2B2B32`,
              boxShadow: "0 8px 0 rgba(0,0,0,.28)",
              display: "flex",
              alignItems: "center",
              zIndex: 20,
            }}
          >
            <div style={{ width: 12, height: 36, background: RED, marginLeft: 48, marginRight: 22 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 24, letterSpacing: "0.115em", color: RED }}>
              ILLEGAL ARGUMENTS
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: IVORY, opacity: 0.5, marginLeft: 28, marginTop: 4, letterSpacing: "0.08em" }}>
              / admin.consume() — batch 03
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginRight: 50 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 4,
                    background: i < passed ? RED : "transparent",
                    border: `2px solid ${i < passed ? RED : "#54545c"}`,
                    transform: `scale(${t >= BEATS[i] && t < BEATS[i] + 0.16 ? 1.25 : 1})`,
                  }}
                />
              ))}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: IVORY, opacity: 0.58, marginRight: 48, letterSpacing: "0.06em" }}>
              LOCKED · READ ONLY
            </div>
          </div>

          {/* ---------------- ME window ---------------- */}
          <div
            style={{
              position: "absolute",
              left: WIN.x,
              top: WIN.y,
              width: WIN.w,
              height: WIN.h,
              transformOrigin: "50% 100%",
              transform: `scale(${winScaleX}, ${winScaleY})`,
              borderRadius: 22,
              background: CHROME_GRAD,
              border: `2px solid ${INK}`,
              padding: 8,
              boxShadow: "12px 14px 0 rgba(0,0,0,.5)",
              zIndex: 5,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 14,
                background: IVORY,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* title bar */}
              <div
                style={{
                  height: 58,
                  flexShrink: 0,
                  borderBottom: `2px solid ${INK}`,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 18px",
                  gap: 12,
                  background: "#F7F2E7",
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 8,
                    background: CHROME_GRAD,
                    border: `2px solid ${INK}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_MONO,
                    fontWeight: 700,
                    fontSize: 18,
                    letterSpacing: "-0.05em",
                    color: INK,
                  }}
                >
                  {face}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.05em", color: RED }}>
                  NOT RESPONDING
                </div>
                <div style={{ display: "flex", gap: 8, marginLeft: 12 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ width: 11, height: 11, borderRadius: 3, border: `2px solid ${INK}`, opacity: i === 0 ? 0.35 : 0.7 }} />
                  ))}
                </div>
              </div>

              {/* body */}
              <div style={{ flex: 1, padding: "22px 28px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 16, letterSpacing: "0.08em", color: INK, opacity: 0.65 }}>
                    CLAIM SLOTS / WINDOW 01
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, letterSpacing: "0.02em", color: INK }}>
                    {String(6 - passed).padStart(2, "0")} <span style={{ opacity: 0.45, fontWeight: 400 }}>/ 06</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const dead = i < passed;
                    return (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: 62,
                          borderRadius: 8,
                          border: `2px solid ${dead ? RED : INK}`,
                          background: dead ? "#F4D7D1" : "#FBF7EE",
                          boxShadow: dead ? "none" : "0 3px 0 rgba(0,0,0,.16)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: FONT_MONO,
                          fontWeight: 700,
                          fontSize: 17,
                          color: dead ? RED : INK,
                          opacity: dead ? 0.86 : 1,
                          transform: dead ? "rotate(-1.4deg)" : "none",
                        }}
                      >
                        {dead ? "×" : String(i + 1).padStart(2, "0")}
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
                  <div style={{ height: 4, flex: 1, background: "#D9D2C3", position: "relative", overflow: "hidden", borderRadius: 2 }}>
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(passed / 6) * 100}%`, background: RED }} />
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.06em", color: INK, opacity: 0.58 }}>
                    {t >= 6.55 ? "PURGED" : pressed ? "REDACTING…" : "AWAITING ADMIN"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ---------------- argument tape ---------------- */}
          {tapeH > 1 && (
            <div
              style={{
                position: "absolute",
                left: TAPE.x,
                top: TAPE.y,
                width: TAPE.w,
                height: tapeH,
                background: "#E9E1D1",
                borderLeft: `2px solid ${INK}`,
                borderRight: `2px solid ${INK}`,
                borderBottom: `2px solid ${INK}`,
                boxShadow: "8px 8px 0 rgba(0,0,0,.35)",
                overflow: "hidden",
                opacity: tapeAlpha,
                zIndex: 8,
              }}
            >
              {/* sprocket holes on both sides */}
              {[0, 1].map((side) => (
                <div
                  key={side}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: side === 0 ? 9 : undefined,
                    right: side === 1 ? 9 : undefined,
                    width: 10,
                    backgroundImage: `repeating-linear-gradient(to bottom, #BEB6A5 0 8px, transparent 8px 28px)`,
                    opacity: 0.9,
                  }}
                />
              ))}
              <div style={{ position: "absolute", left: 36, top: 14, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.55 }}>
                SUBMITTED CLAIMS / 06
              </div>
              <div style={{ position: "absolute", left: 36, right: 32, top: 42, height: 1, background: INK, opacity: 0.35 }} />

              {CLAIMS.map((claim, i) => {
                const cy = ROW_CENTERS[i] - TAPE.y;
                const deadAt = BEATS[i];
                const dead = t >= deadAt;
                const cross = seg(t, deadAt - 0.03, deadAt + 0.09);
                const vanish = seg(t, deadAt + 0.12, deadAt + 0.26);
                return (
                  <React.Fragment key={i}>
                    <div
                      style={{
                        position: "absolute",
                        left: 36,
                        right: 32,
                        top: cy - 18,
                        height: 36,
                        display: "flex",
                        alignItems: "center",
                        opacity: 1 - vanish,
                        transform: `translateX(${dead ? Math.sin(cross * 40) * 2.2 * (1 - cross) : 0}px)`,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 19,
                          letterSpacing: "-0.01em",
                          color: INK,
                          textDecoration: dead ? "line-through" : "none",
                          textDecorationColor: RED,
                          textDecorationThickness: 3,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {claim}
                      </div>
                    </div>
                    {/* permanent redaction bar replaces the struck line */}
                    {dead && cross > 0 && (
                      <div
                        style={{
                          position: "absolute",
                          left: 28,
                          top: cy - 8,
                          height: 16,
                          width: `${Math.min(1, cross) * 104}%`,
                          background: RED,
                          transform: "rotate(-1.35deg)",
                          boxShadow: `0 3px 0 ${DARK_RED}`,
                          opacity: cross < 0.14 ? cross / 0.14 : 1,
                        }}
                      />
                    )}
                    {i < CLAIMS.length - 1 && (
                      <div style={{ position: "absolute", left: 34, right: 30, top: cy + 37, height: 1, borderTop: `1px dashed rgba(8,8,10,.28)` }} />
                    )}
                  </React.Fragment>
                );
              })}

              {/* remaining-stub red tab after last beat, before tape retracts */}
              {passed >= 6 && (
                <div style={{ position: "absolute", left: 36, bottom: 24, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.07em", color: RED, opacity: 0.85 }}>
                  0 CLAIMS REMAIN — VOID
                </div>
              )}
            </div>
          )}

          {/* tape top clamp at admin bar */}
          <div style={{ position: "absolute", left: TAPE.x - 16, top: 82, width: TAPE.w + 32, height: 18, background: CHROME_GRAD, border: `2px solid ${INK}`, borderRadius: 4, zIndex: 12 }} />

          {/* ---------------- bin ---------------- */}
          <div style={{ position: "absolute", left: BIN.x, top: BIN.y, width: BIN.w, height: BIN.h, zIndex: 14 }}>
            {/* back shadow */}
            <div style={{ position: "absolute", left: 8, top: 10, width: BIN.w, height: BIN.h, background: "#000", opacity: 0.45 }} />
            {/* interior */}
            <div style={{ position: "absolute", left: 20, top: 0, width: BIN.w - 40, height: BIN.h - 26, background: "#17171C", border: `3px solid #3A3A42` }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PileBall key={i} i={i} count={binBallCount} />
              ))}
            </div>
            {/* front lip */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: BIN.h - 84,
                bottom: 0,
                background: "#222228",
                border: `3px solid #4B4B55`,
                borderRadius: 6,
                boxShadow: "inset 0 6px 0 rgba(255,255,255,.06), 0 8px 0 rgba(0,0,0,.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.2em", color: IVORY, opacity: 0.78 }}>
                REDACTED
              </div>
              <div style={{ position: "absolute", left: 14, top: 13, width: 42, height: 4, background: RED }} />
              <div style={{ position: "absolute", right: 14, bottom: 12, width: 42, height: 4, background: RED, opacity: 0.7 }} />
            </div>
            <div style={{ position: "absolute", left: 12, top: 6, width: BIN.w - 24, height: 10, background: CHROME_GRAD, border: `2px solid ${INK}`, borderRadius: 3 }} />
            <div style={{ position: "absolute", right: 4, top: 22, fontFamily: FONT_MONO, fontSize: 14, color: IVORY, opacity: 0.6, letterSpacing: "0.05em" }}>
              {String(binBallCount).padStart(2, "0")} × paper
            </div>
          </div>

          {/* ---------------- paper balls in flight ---------------- */}
          {BEATS.map((_, i) => (
            <BallInFlight key={i} i={i} t={t} />
          ))}

          {/* ---------------- redaction press ---------------- */}
          {pressAlpha > 0 && (
            <div
              style={{
                position: "absolute",
                left: PRESS.x,
                top: pressY,
                width: PRESS.w,
                height: PRESS.h,
                opacity: pressAlpha,
                zIndex: 30,
                transform: `rotate(${Math.sin(t * 19) * 0.08 * (pressed ? 1 : 0)}deg)`,
              }}
            >
              {/* hard shadow */}
              <div style={{ position: "absolute", left: 10, top: 12, width: PRESS.w, height: PRESS.h, background: "rgba(0,0,0,.55)", borderRadius: 8 }} />
              {/* red body */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 8,
                  background: RED,
                  border: `3px solid ${INK}`,
                  boxShadow: `inset 0 5px 0 rgba(255,255,255,.22), inset 0 -11px 0 ${DARK_RED}`,
                  display: "flex",
                  alignItems: "center",
                  overflow: "hidden",
                }}
              >
                {/* hazard stripes left */}
                <div
                  style={{
                    width: 210,
                    height: "100%",
                    backgroundImage: `repeating-linear-gradient(135deg, ${INK} 0 12px, transparent 12px 30px)`,
                    opacity: 0.35,
                    borderRight: `2px solid ${INK}`,
                  }}
                />
                <div style={{ marginLeft: 28, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.18em", color: IVORY }}>
                  REDACT
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 26 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.8 }}>
                    AUTO / PASS {String(Math.min(6, passed + 1)).padStart(2, "0")}
                  </div>
                  <div
                    style={{
                      width: 56,
                      height: 30,
                      borderRadius: 15,
                      background: INK,
                      border: `2px solid ${IVORY}`,
                      position: "relative",
                    }}
                  >
                    <div style={{ position: "absolute", top: 5, left: pressed ? 30 : 8, width: 16, height: 16, borderRadius: "50%", background: RED }} />
                  </div>
                </div>
              </div>
              {/* chrome end rollers */}
              <div style={{ position: "absolute", left: -24, top: 4, width: 32, height: PRESS.h - 8, borderRadius: 10, background: CHROME_GRAD, border: `2px solid ${INK}` }} />
              <div style={{ position: "absolute", right: -24, top: 4, width: 32, height: PRESS.h - 8, borderRadius: 10, background: CHROME_GRAD, border: `2px solid ${INK}` }} />
              {/* lower cutting lip */}
              <div style={{ position: "absolute", left: 16, right: 16, bottom: -10, height: 14, background: "#C7CCD6", border: `2px solid ${INK}`, borderRadius: 3, boxShadow: "0 4px 0 rgba(0,0,0,.4)" }} />
            </div>
          )}

          {/* last beat brief screen tick (no white flash) */}
          {lastE > 0 && lastE < 0.9 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                boxSizing: "border-box",
                border: `${Math.round(10 * (1 - lastE))}px solid ${RED}`,
                opacity: 0.75 * (1 - lastE),
                zIndex: 45,
                pointerEvents: "none",
              }}
            />
          )}

          {/* bottom-left coordinate tag */}
          <div style={{ position: "absolute", left: 56, bottom: 34, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: IVORY, opacity: 0.38, display: "flex", gap: 22 }}>
            <span>ME.OS // ADMIN CONSOLE</span>
            <span>{t >= 5.55 ? "CLAIMS PURGED" : `${String(6 - passed).padStart(2, "0")} PENDING`}</span>
          </div>
          <div style={{ position: "absolute", right: 56, bottom: 34, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: IVORY, opacity: 0.38 }}>
            PURGE PROTOCOL 0x04
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
