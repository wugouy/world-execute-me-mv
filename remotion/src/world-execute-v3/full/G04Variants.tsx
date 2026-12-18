import React from "react";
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
  RED,
  ROSE,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  keyed2,
  lerp,
  seg,
} from "../semantic/shared";

/* ================================================================== */
/* G04 variants : window storm → LIMIT (A = tile/capacity, C = press)  */
/* ================================================================== */

const MW = 220;
const MH = 200;
const WCOUNT = 128;
const LATE_COUNT = 64;
const C_TOTAL = WCOUNT + LATE_COUNT; // 192 : still growing right up to the LIMIT click
const T_CLICK = 43.46;
const TILE_START = 43.5;
const TILE_DUR = 0.3;
const A_STAMP_T = 44.18;
const REJ_TIMES = [43.88, 43.99, 44.09];
const REJ_POS = [
  { x: 1330, y: 358 },
  { x: 566, y: 742 },
  { x: 1492, y: 790 },
];
// Explosive doubling: 2 → 4 → 8 → 16 → 32 → 64 → 128 within ~0.52s (all 128 born by 41.22s).
const SPIKE = [40.768, 40.834, 40.9, 40.962, 41.026, 41.09, 41.16];
const SPAN = [0.0, 0.028, 0.036, 0.04, 0.044, 0.05, 0.06];
const WAVE_FACES = ["•_•", "•‿•", ">_<", "^_^", "._.", "•_•", "•‿•"];
const ACCENTS = [COBALT, "#D7A100", "#5A9B58", ROSE, COBALT, "#7B4BC9"];

const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const birthOf = (i: number) => {
  if (i === 0) return 40.706;
  const b = Math.floor(Math.log2(i));
  const base = Math.pow(2, b);
  return SPIKE[b] + ((i - base) / base) * SPAN[b];
};

/* A grid : 16 × 8 = 128 capacity, centre slot reserved for the original ME window */
const GT = { cols: 16, rows: 8, gx: 68, gy: 102, gw: 1784, gh: 914, gap: 8 };
const G_CELL_W = (GT.gw - (GT.cols - 1) * GT.gap) / GT.cols;
const G_CELL_H = (GT.gh - (GT.rows - 1) * GT.gap) / GT.rows;
const G_TILE_W = G_CELL_W;
const G_TILE_H = G_TILE_W * (MH / MW);
const gridY = (row: number) => GT.gy + row * (G_CELL_H + GT.gap) + (G_CELL_H - G_TILE_H) / 2;
const gridX = (col: number) => GT.gx + col * (G_CELL_W + GT.gap);
const CENTER_SLOT = 3 * GT.cols + 7;
const SLOT_ORDER = [CENTER_SLOT, ...Array.from({ length: WCOUNT }, (_, k) => k).filter((k) => k !== CENTER_SLOT)];

type WinDef = {
  i: number;
  bt: number;
  cx: number;
  cy: number;
  cw: number;
  rot: number;
  face: string;
  accent: string;
  phase: number;
  delay: number;
  gx: number;
  gy: number;
  z: number;
  gz: number;
};

const WINS: WinDef[] = (() => {
  const rnd = mulberry32(0x5eed2026);
  const out: WinDef[] = [];
  for (let i = 0; i < WCOUNT; i++) {
    const slot = SLOT_ORDER[i];
    const col = slot % GT.cols;
    const row = Math.floor(slot / GT.cols);
    const phase = rnd() * Math.PI * 2;
    if (i === 0) {
      out.push({
        i,
        bt: birthOf(i),
        cx: 560,
        cy: 150,
        cw: 760,
        rot: -1.4,
        face: "•_•",
        accent: ROSE,
        phase,
        delay: 0,
        gx: gridX(col),
        gy: gridY(row),
        z: 150,
        gz: 10 + row * 16 + col,
      });
      continue;
    }
    const cw = 168 + rnd() * 320;
    const ch = cw * (MH / MW);
    const maxX = Math.max(80, 1920 - cw * 0.5);
    const maxY = Math.max(60, 1080 - ch * 0.55);
    const cx = -cw * 0.25 + rnd() * maxX;
    const cy = -ch * 0.2 + rnd() * maxY;
    const rot = -8 + rnd() * 16;
    const delay = rnd() * 0.055;
    out.push({
      i,
      bt: birthOf(i),
      cx,
      cy,
      cw,
      rot,
      face: WAVE_FACES[Math.floor(rnd() * WAVE_FACES.length)] || "•_•",
      accent: ACCENTS[Math.floor(rnd() * ACCENTS.length)] || COBALT,
      phase,
      delay,
      gx: gridX(col),
      gy: gridY(row),
      z: 10 + i,
      gz: 10 + row * 16 + col,
    });
  }
  return out;
})();

type PopEvent = {
  slot: number;
  t: number;
  cx: number;
  cy: number;
  cw: number;
  rot: number;
  face: string;
  accent: string;
  phase: number;
  z: number;
};

/* Pop events recycle 64 late slots. The rate starts at 96 popups/s the instant the first 128 are born
   and accelerates exponentially to 480 popups/s at 43.45s — growth never pauses or slows. */
const EV_T0 = 41.23;
const EV_K = Math.log(5) / (43.45 - EV_T0);
const EV_R0 = 96;
const EV_A = EV_R0 / EV_K;
const POP_EVENTS: PopEvent[] = (() => {
  const rnd = mulberry32(0xc0de2026);
  const out: PopEvent[] = [];
  for (let e = 0; e < 1600; e++) {
    const te = EV_T0 + Math.log(1 + (e + 1) / EV_A) / EV_K;
    if (te >= T_CLICK - 0.006) break;
    const slot = e % LATE_COUNT;
    const phase = rnd() * Math.PI * 2;
    const cw = 150 + rnd() * 330;
    const ch = cw * (MH / MW);
    const maxX = Math.max(80, 1920 - cw * 0.5);
    const maxY = Math.max(60, 1080 - ch * 0.55);
    const cx = -cw * 0.25 + rnd() * maxX;
    const cy = -ch * 0.2 + rnd() * maxY;
    const rot = -8 + rnd() * 16;
    const face = WAVE_FACES[Math.floor(rnd() * WAVE_FACES.length)] || "•_•";
    const accent = ACCENTS[Math.floor(rnd() * ACCENTS.length)] || COBALT;
    const z = 139 + Math.floor(rnd() * 29);
    out.push({ slot, t: te, cx, cy, cw, rot, face, accent, phase, z });
  }
  return out;
})();
const evCountAt = (t: number) => {
  if (t < EV_T0) return 0;
  return Math.min(POP_EVENTS.length, Math.floor(EV_A * (Math.exp(EV_K * (t - EV_T0)) - 1)));
};

const MiniMeWindow: React.FC<{ face: string; accent: string; primary?: boolean }> = ({ face, accent, primary }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: CHROME_GRAD, border: `4px solid ${INK}`, padding: 7, boxSizing: "border-box", overflow: "hidden", boxShadow: "8px 10px 0 rgba(0,0,0,.34)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 11, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: primary ? "linear-gradient(180deg,#FF91A7,#D9435E)" : "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 8px", gap: 7 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, background: CHROME_GRAD, border: `2px solid ${INK}`, flexShrink: 0 }} />
        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, color: INK, letterSpacing: "-0.02em" }}>me</span>
        <span style={{ flex: 1 }} />
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: accent, border: `1.5px solid ${INK}` }} />
      </div>
      <div style={{ position: "absolute", inset: 0, top: 40, background: "#F8F2E6" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.06) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <MeChip face={face} size={64} />
        </div>
        <div style={{ position: "absolute", left: 10, right: 10, bottom: 10, height: 6, borderRadius: 3, background: "rgba(8,8,10,.16)" }}>
          <div style={{ width: primary ? "76%" : "42%", height: "100%", borderRadius: 3, background: accent }} />
        </div>
      </div>
    </div>
  </div>
);

const useCursor = (t: number, variant: "A" | "C" = "A") => {
  const [kx, ky] = keyed2(
    t,
    variant === "C"
      ? [
          [42.2, 1480, 930],
          [42.55, 1390, 690],
          [42.95, 1130, 290],
          [43.24, 975, 106],
          [T_CLICK, 960, 72],
          [43.74, 960, 72],
          [44.02, 1450, 880],
          [44.452, 1500, 920],
        ]
      : [
          [42.2, 1480, 930],
          [42.55, 1390, 690],
          [42.95, 1130, 290],
          [43.24, 975, 106],
          [T_CLICK, 960, 72],
          [43.74, 960, 72],
          [44.06, 1160, 690],
          [44.452, 1200, 720],
        ],
    easeInOutCubic
  );
  const op = seg(t, 42.15, 42.38);
  const pressed = Math.abs(t - T_CLICK) < 0.09;
  return { kx, ky, op, pressed };
};

const CursorOverlay: React.FC<{ t: number; variant?: "A" | "C" }> = ({ t, variant = "A" }) => {
  const c = useCursor(t, variant);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 400, pointerEvents: "none", opacity: c.op }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ClickRing x={960} y={72} age={t - T_CLICK} color={RED} maxRadius={128} />
      </svg>
      <CursorLayer x={c.kx} y={c.ky} scale={1.08} fill={IVORY} stroke={INK} pressed={c.pressed} />
    </div>
  );
};

const TopLabels: React.FC<{ t: number; count: number; full: boolean; rejectPulse: number; mode?: "A" | "C" }> = ({ t, count, full, rejectPulse, mode = "A" }) => {
  const cnt =
    mode === "C"
      ? t >= 44.12
        ? "ALL → 1 · ONE SLOT"
        : t >= T_CLICK
        ? "ALL WINDOWS → 1 SLOT"
        : `WINDOWS ${String(count).padStart(3, "0")} / ∞`
      : t >= T_CLICK
      ? "WINDOWS FULL · 128 / 128"
      : `WINDOWS ${String(count).padStart(3, "0")} / ∞`;
  return (
    <>
      <div style={{ position: "absolute", left: 56, top: 8, zIndex: 345, padding: "5px 12px", borderRadius: 9, background: "rgba(7,11,24,.78)", border: "1.5px solid rgba(244,239,228,.25)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: "rgba(244,239,228,.7)" }}>ME.OS // WINDOW STORM</div>
      <div style={{ position: "absolute", right: 56, top: 8, zIndex: 345, padding: "5px 12px", borderRadius: 9, background: "rgba(7,11,24,.78)", border: `1.5px solid ${full ? "rgba(255,138,154,.6)" : "rgba(184,255,61,.45)"}`, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", color: full ? ROSE : ACID, transform: `scale(${1 + 0.08 * rejectPulse})`, boxShadow: full ? "0 0 18px rgba(255,90,120,.25)" : "none" }}>{cnt}</div>
    </>
  );
};

const Latch: React.FC<{ t: number; sub?: string }> = ({ t, sub = "∞" }) => {
  const inn = easeOutBack(seg(t, 42.16, 42.46), 1.25);
  const hit = t >= T_CLICK;
  return (
    <div style={{ position: "absolute", left: 888, top: 52, width: 144, height: 40, zIndex: 360, opacity: clamp(inn * 2), transform: `scale(${inn * (hit ? 0.94 : 1)})`, borderRadius: 12, background: hit ? "#7A1020" : RED, border: `3px solid ${INK}`, boxShadow: hit ? "0 4px 0 rgba(0,0,0,.45)" : "0 6px 0 rgba(0,0,0,.42), 0 0 26px rgba(255,70,90,.55)", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
      <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: "rgba(244,239,228,.8)" }}>{sub}</span>
      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 21, letterSpacing: "0.08em", color: IVORY }}>LIMIT</span>
    </div>
  );
};

/* ---------------- Variant A : burst → LIMIT frame + 16×8 tiling → full rejection ---------------- */
export const G04A: React.FC<{ t: number }> = ({ t }) => {
  const frameIn = easeOutCubic(seg(t, T_CLICK, T_CLICK + 0.2));
  let count = 0;
  for (let i = 0; i < WCOUNT; i++) if (WINS[i].bt <= t) count++;
  const rejectPulse = REJ_TIMES.reduce((a, r) => a + (t >= r ? Math.exp(-(t - r) / 0.11) : 0), 0);
  const hitShake = t >= T_CLICK ? 6 * Math.exp(-(t - T_CLICK) / 0.12) * Math.sin((t - T_CLICK) * 62) : 0;
  const rejShake = REJ_TIMES.reduce((a, r) => a + (t >= r ? 2.2 * Math.exp(-(t - r) / 0.08) * Math.sin((t - r) * 58) : 0), 0);
  const shake = hitShake + rejShake;
  const sealP = easeOutBack(seg(t, A_STAMP_T, A_STAMP_T + 0.2), 1.5);
  const sealOp = seg(t, A_STAMP_T, A_STAMP_T + 0.06);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 30, background: "radial-gradient(circle at 50% 46%, #15224C 0%, #0A1027 52%, #04060E 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake.toFixed(2)}px)`, backgroundImage: "linear-gradient(rgba(100,140,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(100,140,255,.09) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />

      {/* the storm of ME windows. All of them are the same window. */}
      {WINS.map((w) => {
        const age = t - w.bt;
        if (age < 0) return null;
        const pop = easeOutBack(clamp(age / 0.2, 0, 1), 1.45);
        const small = age < 0.22 ? 0.16 + 0.84 * pop : 1;
        const jx = t < T_CLICK ? Math.sin(t * 2.5 + w.phase) * 4.2 : 0;
        const jy = t < T_CLICK ? Math.cos(t * 2.15 + w.phase * 1.3) * 3.2 : 0;
        const tp = easeInOutCubic(clamp((t - (TILE_START + w.delay)) / TILE_DUR, 0, 1));
        const cx = lerp(w.cx + jx, w.gx, tp);
        const cy = lerp(w.cy + jy, w.gy, tp);
        const cw = lerp(w.cw, G_TILE_W, tp);
        const ch = cw * (MH / MW);
        const rot = lerp(w.rot, 0, tp);
        const z = Math.round(lerp(w.z, w.gz, tp));
        return (
          <div key={w.i} style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "50% 50%", transform: `translate(${(cx + cw / 2 - MW / 2).toFixed(2)}px, ${(cy + ch / 2 - MH / 2).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${(cw / MW * small).toFixed(4)})`, zIndex: z, opacity: clamp(age / 0.06, 0, 1) }}>
            <MiniMeWindow face={w.face} accent={w.accent} primary={w.i === 0} />
          </div>
        );
      })}

      {/* LIMIT frame slams in from all four sides */}
      {frameIn > 0 && (
        <>
          <div style={{ position: "absolute", left: 42, top: 38, width: 1836, height: 54, zIndex: 300, transform: `translateY(${lerp(-170, 0, frameIn).toFixed(1)}px)`, borderRadius: 11, background: "linear-gradient(180deg,#FAF6EE 0%,#D6DBE4 55%,#8C96A8 100%)", border: `3px solid ${INK}`, boxShadow: "0 8px 0 rgba(0,0,0,.42)", display: "flex", alignItems: "center", padding: "0 20px" }}>
            <div style={{ display: "flex", gap: 7, marginRight: 16 }}>{[ROSE, "#E7B13C", ACID].map((c, k) => <span key={k} style={{ width: 12, height: 12, borderRadius: "50%", background: c, border: `1.5px solid ${INK}` }} />)}</div>
            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.12em", color: INK }}>WINDOW MANAGER // LIMIT</span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.1em", color: "#7A1020" }}>MAX 128 / 128 · 100%</span>
          </div>
          <div style={{ position: "absolute", left: 42, top: 1024, width: 1836, height: 18, zIndex: 300, transform: `translateY(${lerp(180, 0, frameIn).toFixed(1)}px)`, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${COBALT} 14px 28px)`, border: `2px solid ${INK}`, borderRadius: 5 }} />
          <div style={{ position: "absolute", left: 42, top: 92, width: 18, height: 932, zIndex: 300, transform: `translateX(${lerp(-140, 0, frameIn).toFixed(1)}px)`, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${COBALT} 14px 28px)`, border: `2px solid ${INK}`, borderRadius: 5 }} />
          <div style={{ position: "absolute", right: 42, top: 92, width: 18, height: 932, zIndex: 300, transform: `translateX(${lerp(140, 0, frameIn).toFixed(1)}px)`, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${ROSE} 14px 28px)`, border: `2px solid ${INK}`, borderRadius: 5 }} />
          {/* header latch plate detail */}
          <div style={{ position: "absolute", left: 880, top: 100, zIndex: 305, width: 160, height: 10, borderRadius: 5, background: "rgba(8,8,10,.15)", opacity: frameIn }} />
        </>
      )}

      <TopLabels t={t} count={count} full={t >= T_CLICK} rejectPulse={rejectPulse} />
      <Latch t={t} />

      {/* rejected attempts: new windows try to pop in a 100% full desktop */}
      {REJ_TIMES.map((rt, k) => {
        const age = t - rt;
        if (age < 0 || age > 0.3) return null;
        const pos = REJ_POS[k];
        const grow = easeOutBack(clamp(age / 0.1, 0, 1), 1.7);
        const hitAge = age - 0.1;
        const sq = hitAge > 0 ? easeInCubic(clamp(hitAge / 0.1, 0, 1)) : 0;
        const fade = 1 - clamp((age - 0.19) / 0.1, 0, 1);
        const sx = 260 / MW * (0.25 + 0.75 * grow) * (1 + 0.22 * sq);
        const sy = (260 * (MH / MW)) / MH * (0.25 + 0.75 * grow) * (1 - 0.93 * sq);
        const jit = hitAge > 0 && hitAge < 0.07 ? 9 * Math.sin(hitAge * 120) * (1 - hitAge / 0.07) : 0;
        return (
          <React.Fragment key={rt}>
            <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "50% 50%", zIndex: 260, opacity: fade, transform: `translate(${(pos.x - MW / 2 + jit).toFixed(1)}px, ${(pos.y - MH / 2).toFixed(1)}px) rotate(${(k === 1 ? -5 : 4) * (1 - sq)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`, filter: `drop-shadow(0 0 12px rgba(255,70,100,.55))` }}>
              <MiniMeWindow face=">_<" accent={RED} />
            </div>
            {age >= 0.08 && age < 0.3 && (
              <>
                <div style={{ position: "absolute", left: pos.x - (46 + 50 * clamp(age / 0.22, 0, 1)), top: pos.y - (46 + 50 * clamp(age / 0.22, 0, 1)), width: (46 + 50 * clamp(age / 0.22, 0, 1)) * 2, height: (46 + 50 * clamp(age / 0.22, 0, 1)) * 2, borderRadius: "50%", border: `3px solid ${RED}`, opacity: 1 - clamp(age / 0.3, 0, 1), zIndex: 261 }} />
                <div style={{ position: "absolute", left: pos.x - 20, top: pos.y - 20, width: 40, height: 40, borderRadius: "50%", background: RED, border: `3px solid ${INK}`, color: IVORY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 25, zIndex: 262, opacity: 1 - clamp((age - 0.22) / 0.08, 0, 1), transform: `scale(${clamp(age / 0.16, 0, 1)})` }}>×</div>
              </>
            )}
          </React.Fragment>
        );
      })}

      {/* red LIMIT seal */}
      {sealOp > 0 && (
        <div style={{ position: "absolute", left: 960 - 296, top: 540 - 88, width: 592, height: 176, zIndex: 350, opacity: sealOp, transformOrigin: "50% 50%", transform: `rotate(-4deg) scale(${lerp(2.0, 1, clamp(sealP, 0, 1))})`, background: RED, border: `4px solid ${INK}`, borderRadius: 16, boxShadow: "0 12px 0 rgba(0,0,0,.42), 0 0 0 6px rgba(255,138,154,.22)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.26em", color: "rgba(244,239,228,.82)" }}>WINDOW CAPACITY 100%</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 72, lineHeight: "70px", letterSpacing: "0.07em", color: IVORY, textShadow: "0 3px 0 rgba(0,0,0,.28)" }}>LIMIT</div>
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.18em", color: "rgba(255,226,226,.9)" }}>128 / 128 · NO NEXT WINDOW</div>
        </div>
      )}

      <CursorOverlay t={t} />
    </div>
  );
};

/* ---------------- Variant C : burst → four-sided press crushing them into a sandwich ---------------- */
// C press closes down to a single standard ME window slot (760×690), then snaps 3.5% tighter.
const CRUSH_LEFT = 580;
const CRUSH_RIGHT = 1340;
const CRUSH_TOP = 195;
const CRUSH_BOTTOM = 885;
const TRIAL_T = 43.97;

const IMPACTS = [43.6, 44.08, 44.12];

export const G04C: React.FC<{ t: number }> = ({ t }) => {
  let baseBorn = 0;
  for (let i = 0; i < WCOUNT; i++) if (WINS[i].bt <= t) baseBorn++;
  const evM = evCountAt(t);
  const count = baseBorn + evM;

  // 43.46–43.60 quick slam to 40% · 43.60–43.94 grinding push · 43.94–44.08 hard slam to ONE slot
  // 44.12–44.21 final snap closes 3.5% tighter over the last surviving slot.
  const s0 = easeOutCubic(seg(t, T_CLICK, 43.6));
  const s1 = easeInOutCubic(seg(t, 43.6, 43.94));
  const s2 = easeInCubic(seg(t, 43.94, 44.08));
  const snap = easeInCubic(seg(t, 44.12, 44.21));
  const jaw = 0.4 * s0 + 0.4 * s1 + 0.2 * s2 + 0.04 * snap;
  const jt = clamp(jaw, 0, 1);
  const jc = easeInOutCubic(jt);
  const openL = CRUSH_LEFT * jaw;
  const openR = 1920 - (1920 - CRUSH_RIGHT) * jaw;
  const openT = CRUSH_TOP * jaw;
  const openB = 1080 - (1080 - CRUSH_BOTTOM) * jaw;

  const shakeAt = (t0: number, amp: number, freq: number) => (t >= t0 ? amp * Math.exp(-(t - t0) / 0.11) * Math.sin((t - t0) * freq) : 0);
  const trembleAmp = t >= T_CLICK && t < 44.24 ? (0.8 + 1.9 * clamp(jaw, 0, 1)) * (1 - clamp((t - 44.06) / 0.1, 0, 1)) : 0;
  const sxShake = shakeAt(T_CLICK, 6, 58) + shakeAt(43.6, 8, 62) + shakeAt(44.08, 11, 68) + shakeAt(44.12, 11, 76) + trembleAmp * Math.sin(t * 115);
  const syShake = 0.55 * (shakeAt(43.6, 8, 62) + shakeAt(44.08, 11, 68) + shakeAt(44.12, 11, 76)) + 0.6 * trembleAmp * Math.cos(t * 92 + 1);

  const flashPulse = IMPACTS.reduce((a, t0) => a + (t >= t0 ? Math.exp(-(t - t0) / 0.055) : 0), 0);
  const flashOp = clamp(0.17 * flashPulse, 0, 0.3);
  const rejPulse = t >= 44.08 ? Math.exp(-(t - 44.08) / 0.1) : 0;
  const locked = t >= 44.12;
  const plateOp = seg(t, 43.86, 44.06);
  const loadPct = Math.min(100, Math.round(clamp(jc + snap * 0.06, 0, 1) * 100));

  const trialAge = t - TRIAL_T;
  const trialAlive = trialAge >= 0 && trialAge < 0.37;
  const trialGrow = easeOutBack(clamp(trialAge / 0.1, 0, 1), 1.6);
  const trialCrush = easeInCubic(clamp((trialAge - 0.14) / 0.09, 0, 1));
  const trialSlide = easeInCubic(clamp((trialAge - 0.21) / 0.09, 0, 1));
  const trialFade = 1 - clamp((trialAge - 0.27) / 0.07, 0, 1);

  const renderCopy = (w: WinDef) => {
    const age = t - w.bt;
    if (age < 0) return null;

    if (w.i === 0) {
      // original rose ME window slides into the one-and-only slot and sits at 660×600 on top;
      // at the final snap it takes an elastic jolt (no breaking, no cracks — pure deformation)
      const fx = lerp(w.cx, 630, jc);
      const fy = lerp(w.cy, 240, jc);
      const fw = lerp(w.cw, 660, jc);
      const fh = fw * (MH / MW);
      const frot = lerp(w.rot, 0, jc);
      const pop = easeOutBack(clamp(age / 0.16, 0, 1), 1.6);
      const small = age < 0.18 ? 0.12 + 0.88 * pop : 1;
      const jig = t >= 44.12 ? Math.exp(-(t - 44.12) / 0.1) : 0;
      const jigX = 1 + 0.05 * jig * Math.sin((t - 44.12) * 76);
      const jigY = 1 - 0.04 * jig * Math.sin((t - 44.12) * 76);
      const bs = (fw / MW) * small;
      return (
        <div key={w.i} style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "50% 50%", transform: `translate(${(fx + fw / 2 - MW / 2).toFixed(2)}px, ${(fy + fh / 2 - MH / 2).toFixed(2)}px) rotate(${frot.toFixed(2)}deg) scale(${(bs * jigX).toFixed(4)}, ${(bs * jigY).toFixed(4)})`, zIndex: 175, opacity: clamp(age / 0.06, 0, 1) }}>
          <MiniMeWindow face={w.face} accent={w.accent} primary />
        </div>
      );
    }

    const pop = easeOutBack(clamp(age / 0.16, 0, 1), 1.65);
    const bornPulse = age < 0.2 ? 1 - age / 0.2 : 0;
    const churn = age > 0.26 && t < T_CLICK ? Math.max(0, Math.sin(t * 5.6 + w.phase * 7.7) - 0.78) / 0.22 : 0;
    const small = (age < 0.18 ? 0.12 + 0.88 * pop : 1) * (1 + 0.065 * churn);
    const jitterAmp = 4.2 + 2.4 * clamp((t - 41.2) / 2.2, 0, 1);
    const jx = t < T_CLICK ? Math.sin(t * 2.7 + w.phase) * jitterAmp : 0;
    const jy = t < T_CLICK ? Math.cos(t * 2.25 + w.phase * 1.3) * jitterAmp * 0.76 : 0;
    const c0x = w.cx + w.cw / 2 + jx;
    const c0y = w.cy + w.cw * (MH / MW) / 2 + jy;

    let cx = 960 + (c0x - 960) * lerp(1, 0.36, jc);
    let cy = 540 + (c0y - 540) * lerp(1, 0.62, jc);
    cx = lerp(cx, clamp(cx, 650, 1270), jc);
    cy = lerp(cy, clamp(cy, 270, 810), jc);

    const vibr = t < 44.06 ? 1 : Math.max(0, 1 - (t - 44.06) / 0.1);
    const tension = jc * vibr;
    const residual = jc > 0.72 ? ((jc - 0.72) / 0.28) * 4 * Math.sin(w.phase * 2.6 + t * 3.4) : 0;
    cx += residual * 0.5 + Math.sin(t * 47 + w.phase * 5) * 2.8 * tension;
    cy += residual * 0.35 + Math.cos(t * 53 + w.phase * 4) * 2.3 * tension;

    // PHYSICAL DEFORMATION (no breaking): bulge sideways, then flatten and buckle/skew like soft rubber
    const seed = ((w.i * 37) % 17) / 17;
    const bulge = 0.16 * Math.sin(Math.PI * clamp((jc - 0.12) / 0.58, 0, 1));
    const sizeK = (lerp(1, 0.56, jc) + bulge * (0.75 + 0.5 * seed)) * (1 + 0.07 * Math.sin(w.phase * 3 + jc * 6) * clamp((jc - 0.7) / 0.3, 0, 1));
    const cw = w.cw * sizeK;
    const lateFlatten = 1 - 0.5 * easeInCubic(clamp((jc - 0.5) / 0.5, 0, 1));
    const squashY = (1 - 0.42 * easeInCubic(clamp((jc - 0.6) / 0.4, 0, 1))) * lateFlatten;
    const spread = 1 + 0.38 * easeInOutCubic(clamp((jc - 0.35) / 0.65, 0, 1)) * (0.45 + 0.55 * seed);
    const rot = w.rot * lerp(1, 0.28, jc) + 5 * Math.sin(w.phase * 2.4 + jc * 4.2) * jc;
    const skewX = lerp(0, (seed - 0.5) * 2 * 16, easeInCubic(clamp((jc - 0.25) / 0.75, 0, 1))) + 3.5 * Math.sin(t * 31 + w.phase) * tension;
    const skewY = lerp(0, (seed - 0.5) * 2 * 3.2, jc) + 1.5 * Math.sin(t * 37 + w.phase * 1.7) * tension;
    const z = Math.round(lerp(w.z, 12 + (w.i % 127), jc));
    const dim = lerp(1, 0.6, easeInCubic(clamp((jc - 0.72) / 0.28, 0, 1)));
    const wobX = 1 + 0.04 * Math.sin(t * 42 + w.phase * 3) * tension;
    const wobY = 1 + 0.04 * Math.cos(t * 39 + w.phase * 2.2) * tension;
    const sx = (cw / MW) * small * spread * wobX;
    const sy = (cw / MW) * small * squashY * wobY;
    return (
      <div key={w.i} style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "50% 50%", transform: `translate(${(cx - MW / 2).toFixed(2)}px, ${(cy - MH / 2).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, zIndex: z, opacity: clamp(age / 0.06, 0, 1), filter: `brightness(${(dim + 0.25 * bornPulse).toFixed(3)})` }}>
        <MiniMeWindow face={w.face} accent={w.accent} />
      </div>
    );
  };

  // 64 recycled late slots: each slot always shows its newest pop event. Near the end they re-pop every ~0.13s.
  const poolNodes: React.ReactNode[] = [];
  for (let j = 0; j < LATE_COUNT; j++) {
    if (evM - 1 < j) continue;
    const ei = j + LATE_COUNT * Math.floor((evM - 1 - j) / LATE_COUNT);
    const ev = POP_EVENTS[ei];
    if (!ev) continue;
    const pseudo: WinDef = { i: WCOUNT + j, bt: ev.t, cx: ev.cx, cy: ev.cy, cw: ev.cw, rot: ev.rot, face: ev.face, accent: ev.accent, phase: ev.phase, delay: 0, gx: 0, gy: 0, z: ev.z, gz: 10 };
    poolNodes.push(renderCopy(pseudo));
  }

  { /* trial window: squashes into a pancake, wobbles, slips down and vanishes — no breaking */ }

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 30, background: "radial-gradient(circle at 50% 46%, #17214A 0%, #0A0F24 52%, #04060E 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(100,140,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(100,140,255,.09) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />

      <div style={{ position: "absolute", inset: 0, transform: `translate(${sxShake.toFixed(2)}px, ${syShake.toFixed(2)}px)` }}>

        {WINS.map((w) => renderCopy(w))}
        {poolNodes}

        {/* the last extra window tries to steal the only slot: squashed flat (physical deformation only), then slips away */}
        {trialAlive && (
          <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "50% 50%", zIndex: 260, opacity: trialFade, transform: `translate(${(960 - MW / 2 - 56 * trialSlide).toFixed(1)}px, ${(540 - MH / 2 + 205 * trialSlide).toFixed(1)}px) rotate(${lerp(-3, 2, trialCrush).toFixed(2)}deg) skew(${(20 * trialCrush * Math.sin(trialAge * 58) * (1 - 0.5 * trialSlide)).toFixed(2)}deg, 0deg) scale(${((320 / MW) * Math.max(0.02, trialGrow) * (1 + 0.95 * trialCrush - 0.3 * trialSlide)).toFixed(4)}, ${((320 / MW) * Math.max(0.02, trialGrow) * (1 - 0.985 * trialCrush)).toFixed(4)})`, filter: "drop-shadow(0 0 18px rgba(255,70,100,.55))" }}>
            <MiniMeWindow face=">_<" accent={RED} />
          </div>
        )}

        {/* four hydraulic slabs */}
        {jaw > 0.004 && (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: Math.max(0, openT), zIndex: 300, background: "repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0 2px, transparent 2px 8px), linear-gradient(180deg,#8D96A8 0%,#DDE2EA 20%,#F6F8FC 34%,#A8B1C1 62%,#545D6E 100%)", borderBottom: `14px solid ${INK}`, boxShadow: `0 12px 0 rgba(0,0,0,.32), 0 14px 28px rgba(255,70,90,${(0.14 + 0.36 * clamp(jc, 0, 1) + 0.35 * flashPulse).toFixed(2)})`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 18, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${ROSE} 14px 28px)` }} />
              <div style={{ position: "absolute", left: "calc(50% - 60px)", bottom: 24, transform: "translateX(-50%)", display: "flex", alignItems: "baseline", gap: 13, whiteSpace: "nowrap", opacity: clamp((openT - 120) / 60, 0, 1) }}>
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 44, lineHeight: "44px", letterSpacing: "0.06em", color: INK, textShadow: "0 2px 0 rgba(255,255,255,.4)" }}>LIMIT</span>
                <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: "#6B1524" }}>WINDOW PRESS</span>
              </div>
              <div style={{ position: "absolute", left: "calc(50% + 102px)", bottom: 25, opacity: plateOp, transformOrigin: "left center", transform: `rotate(-3deg) scale(${locked ? 1 : 1.06})`, padding: "6px 12px", borderRadius: 10, background: RED, border: `3px solid ${INK}`, boxShadow: "0 5px 0 rgba(0,0,0,.35)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: IVORY, whiteSpace: "nowrap" }}>CAPACITY 100% · 1 SLOT</div>
            </div>

            {/* bottom slab + live hydraulic load gauge */}
            <div style={{ position: "absolute", left: 0, top: Math.max(0, openB), width: 1920, height: Math.max(0, 1080 - openB), zIndex: 300, background: "repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 8px), linear-gradient(180deg,#545D6E 0%,#A8B1C1 30%,#F3F6FB 55%,#C6CDDA 76%,#7F899B 100%)", borderTop: `14px solid ${INK}`, boxShadow: `0 -10px 0 rgba(0,0,0,.3), 0 -14px 28px rgba(255,70,90,${(0.12 + 0.32 * clamp(jc, 0, 1) + 0.32 * flashPulse).toFixed(2)})`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 18, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${COBALT} 14px 28px)` }} />
              <div style={{ position: "absolute", left: "50%", top: 26, width: 560, transform: "translateX(-50%)", opacity: clamp((1080 - openB - 130) / 45, 0, 1) }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: "rgba(8,8,10,.68)" }}>
                  <span>HYDRAULIC LOAD</span>
                  <span style={{ color: loadPct > 85 ? "#7A1020" : "rgba(8,8,10,.68)", fontSize: 14 }}>{String(loadPct).padStart(3, "0")}%</span>
                </div>
                <div style={{ display: "flex", gap: 3, marginTop: 7 }}>
                  {Array.from({ length: 28 }).map((_, k) => {
                    const on = k / 28 < clamp(jc + snap * 0.06, 0, 1);
                    return <span key={k} style={{ flex: 1, height: 12, borderRadius: 2, background: on ? (k >= 23 ? RED : k >= 16 ? "#FF6B7E" : "#FF9AA8") : "rgba(8,8,10,.16)", border: "1px solid rgba(8,8,10,.38)", boxShadow: on ? "0 0 8px rgba(255,70,90,.45)" : "none" }} />;
                  })}
                </div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 86, display: "flex", justifyContent: "center", gap: 44, opacity: clamp((1080 - openB - 140) / 40, 0, 1) }}>
                {["ALL → 1", "ONE SLOT", "NO NEXT WINDOW"].map((s) => <span key={s} style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.17em", color: "rgba(8,8,10,.64)", textShadow: "0 1px 0 rgba(255,255,255,.35)", whiteSpace: "nowrap" }}>{s}</span>)}
              </div>
            </div>

            <div style={{ position: "absolute", left: 0, top: 0, width: Math.max(0, openL), height: 1080, zIndex: 301, background: "repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 2px, transparent 2px 8px), linear-gradient(90deg,#778193 0%,#C8CFDB 26%,#F3F6FB 48%,#A5AEBD 76%,#5A6374 100%)", borderRight: `14px solid ${INK}`, boxShadow: `10px 0 0 rgba(0,0,0,.28), 14px 0 26px rgba(255,70,90,${(0.1 + 0.3 * clamp(jc, 0, 1) + 0.3 * flashPulse).toFixed(2)})`, overflow: "hidden" }}>
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 18, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${ROSE} 14px 28px)` }} />
              {[0, 1, 2, 3, 4].map((k) => <div key={`a${k}`} style={{ position: "absolute", left: 52, top: 130 + k * 178, width: 44, height: 44, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.25)" }} />)}
              {[0, 1, 2, 3, 4].map((k) => <div key={`b${k}`} style={{ position: "absolute", left: 500, top: 170 + k * 178, width: 44, height: 44, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.25)", opacity: clamp((openL - 540) / 50, 0, 1) }} />)}
              <div style={{ position: "absolute", left: 288, top: 540, transform: "translate(-50%, -50%) rotate(-90deg)", whiteSpace: "nowrap", fontFamily: FONT_DISPLAY, fontSize: 108, letterSpacing: "0.2em", color: "rgba(8,8,10,.10)", opacity: clamp((openL - 250) / 120, 0, 1), pointerEvents: "none" }}>PRESS</div>
              <div style={{ position: "absolute", left: 162, top: 540, transform: "translate(-50%, -50%) rotate(-90deg)", whiteSpace: "nowrap", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.28em", color: "rgba(8,8,10,.55)", opacity: clamp((openL - 100) / 70, 0, 1) }}>CLAMP / DOWN · 4-WAY PRESS</div>
              <div style={{ position: "absolute", left: 434, top: 540, transform: "translate(-50%, -50%) rotate(-90deg)", whiteSpace: "nowrap", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.26em", color: "rgba(107,21,36,.72)", opacity: clamp((openL - 400) / 80, 0, 1) }}>ALL WINDOWS → 1 SLOT</div>
            </div>

            <div style={{ position: "absolute", right: 0, top: 0, width: Math.max(0, 1920 - openR), height: 1080, zIndex: 301, background: "repeating-linear-gradient(270deg, rgba(255,255,255,.07) 0 2px, transparent 2px 8px), linear-gradient(270deg,#778193 0%,#C8CFDB 26%,#F3F6FB 48%,#A5AEBD 76%,#5A6474 100%)", borderLeft: `14px solid ${INK}`, boxShadow: `-10px 0 0 rgba(0,0,0,.28), -14px 0 26px rgba(255,70,90,${(0.1 + 0.3 * clamp(jc, 0, 1) + 0.3 * flashPulse).toFixed(2)})`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18, background: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${COBALT} 14px 28px)` }} />
              {[0, 1, 2, 3, 4].map((k) => <div key={`a${k}`} style={{ position: "absolute", right: 52, top: 130 + k * 178, width: 44, height: 44, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.25)" }} />)}
              {[0, 1, 2, 3, 4].map((k) => <div key={`b${k}`} style={{ position: "absolute", right: 500, top: 170 + k * 178, width: 44, height: 44, borderRadius: "50%", background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.25)", opacity: clamp((1920 - openR - 540) / 50, 0, 1) }} />)}
              <div style={{ position: "absolute", right: 288, top: 540, transform: "translate(50%, -50%) rotate(90deg)", whiteSpace: "nowrap", fontFamily: FONT_DISPLAY, fontSize: 108, letterSpacing: "0.2em", color: "rgba(8,8,10,.10)", opacity: clamp((1920 - openR - 250) / 120, 0, 1), pointerEvents: "none" }}>PRESS</div>
              <div style={{ position: "absolute", right: 162, top: 540, transform: "translate(50%, -50%) rotate(90deg)", whiteSpace: "nowrap", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.28em", color: "rgba(8,8,10,.55)", opacity: clamp((1920 - openR - 100) / 70, 0, 1) }}>LIMIT PRESS · ONE SLOT ONLY</div>
              <div style={{ position: "absolute", right: 434, top: 540, transform: "translate(50%, -50%) rotate(90deg)", whiteSpace: "nowrap", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.26em", color: "rgba(107,21,36,.72)", opacity: clamp((1920 - openR - 400) / 80, 0, 1) }}>ALL → 1 · 0 FREE</div>
            </div>
          </>
        )}

        {/* hydraulic shock rings + impact flashes (pure force, nothing breaks) */}
        {IMPACTS.map((t0, k) => {
          const e = t - t0;
          if (e < 0 || e > 0.28) return null;
          const p = clamp(e / 0.28, 0, 1);
          const hw = 330 + 360 * easeOutCubic(p);
          const hh = 300 + 260 * easeOutCubic(p);
          return <div key={t0} style={{ position: "absolute", left: 960 - hw, top: 540 - hh, width: hw * 2, height: hh * 2, borderRadius: 46, border: `5px solid ${k === 2 ? ROSE : "rgba(255,232,235,.9)"}`, opacity: (1 - p) * 0.78, zIndex: 280, pointerEvents: "none", boxShadow: "0 0 24px rgba(255,80,100,.35)" }} />;
        })}
        {flashOp > 0.003 && <div style={{ position: "absolute", inset: 0, background: "#FFF2EE", opacity: flashOp, zIndex: 290, pointerEvents: "none" }} />}

        <TopLabels t={t} count={count} full={t >= T_CLICK} rejectPulse={rejPulse} mode="C" />
        <Latch t={t} />
      </div>

      <CursorOverlay t={t} variant="C" />
    </div>
  );
};

