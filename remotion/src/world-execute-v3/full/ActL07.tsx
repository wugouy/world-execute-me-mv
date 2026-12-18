import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  CursorLayer,
  FONT_DISPLAY,
  FONT_MONO,
  INK,
  IVORY,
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
  MeChip,
} from "../semantic/shared";

const FPS = 60;
export const ACT_L07_START = 188.483;
export const ACT_L07_END = 191.356;
export const ACT_L07_FRAMES = Math.round(ACT_L07_END * 60) - Math.round(ACT_L07_START * 60); // 172

const BG = "#080911";
const PINK = "#FF92A6";
const ROSE_LINE = "#FF7E96";

const heartParam = (th: number) => ({
  x: 16 * Math.pow(Math.sin(th), 3),
  y: 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th),
});

const N_PTS = 260;
const CYCLE = 188.483;
const T_OPEN = 188.66;
const T_OPEN_END = 189.3;
const T_WRAP = 189.85;
const T_WRAP_END = 190.62;
const T_TIGHT = 190.62;
const T_TIGHT_END = 191.12;

const WarmMeWindow: React.FC<{ t: number; scale: number; radius: number; opacity: number; face: string }> = ({ t, scale, radius, opacity, face }) => {
  const W = 520;
  const H = 300;
  return (
    <div style={{ position: "absolute", left: 960 - W / 2, top: 525 - H / 2, width: W, height: H, zIndex: 20, opacity, transform: `scale(${scale})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxSizing: "border-box", boxShadow: "inset 0 2px 0 rgba(255,255,255,.7), 0 12px 0 rgba(0,0,0,.42), 0 0 42px rgba(255,120,150,.14)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: radius, background: "#F8F2E6", border: `2px solid ${INK}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 50, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 15px", gap: 11 }}>
            <MeChip face={face} size={34} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK }}>me</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: "#8B8377" }}>PULSE / LOCKED</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 50, bottom: 0 }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.045) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
            <div style={{ position: "absolute", left: 22, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: "#81796D" }}>PULSE / LOCKED</div>
            <svg width="440" height="110" viewBox="0 0 440 110" style={{ position: "absolute", left: 28, top: 82 }}>
              <polyline points="0,60 60,60 78,60 88,40 98,88 110,28 122,60 170,60 190,60 200,42 212,86 224,30 238,62 290,60 330,60 342,44 352,82 362,36 374,60 420,60 440,60" fill="none" stroke={ROSE_LINE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={238} cy={34} r={7} fill={ROSE_LINE} opacity={0.6 + 0.4 * Math.sin(t * 6)} />
              <polyline points="290,60 330,60 342,44 352,82 362,36 374,60 420,60" fill="none" stroke="rgba(255,150,170,.25)" strokeWidth={8} strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", right: 24, bottom: 18, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, color: "#8C8175" }}>{face}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ActL07: React.FC = () => {
  useMeosFonts("act-l07-fonts");
  const frame = useCurrentFrame();
  const t = ACT_L07_START + frame / FPS;

  const openP = easeInOutCubic(seg(t, T_OPEN, T_OPEN_END));
  const wrapP = easeInOutCubic(seg(t, T_WRAP, T_WRAP_END));
  const extraP = easeInOutCubic(seg(t, T_TIGHT, T_TIGHT_END));
  const tickP = easeOutCubic(seg(t, 190.36, 190.95));
  const winIn = easeOutCubic(seg(t, 189.22, 189.72));
  const winScale = lerp(0.84, 1, clamp(easeOutBack(seg(t, 189.22, 189.72), 1.25), 0, 1.05)) * (1 - 0.045 * wrapP - 0.025 * extraP);
  const winRad = lerp(26, 12, clamp(wrapP * 0.7 + extraP * 0.3));
  const winFace = t >= 191.02 ? "^_^" : "•‿•";
  const paperWash = (1 - seg(t, CYCLE, CYCLE + 0.22)) * 0.42;

  const pts: { x: number; y: number }[] = [];
  const tight = lerp(1, 0.955, wrapP) * lerp(1, 0.965, extraP);
  const startSX = 22;
  const startSY = 19.5;
  const loopSX = 31 * tight;
  const loopSY = 27.5 * tight;
  for (let i = 0; i <= N_PTS; i++) {
    const u = i / N_PTS;
    const th = u * Math.PI * 2;
    const h = heartParam(th);
    // closed heart at start
    const hx0 = 960 + h.x * startSX;
    const hy0 = 470 - h.y * startSY;
    // opened ribbon
    const rx = 260 + 1400 * u;
    const env = Math.pow(Math.sin(Math.PI * u), 0.72);
    const ry = 530 + 148 * env * Math.sin(u * 6 * Math.PI - 0.55) + 14 * Math.sin(t * 2.2 + u * 9);
    const oP = openP;
    const ax = lerp(hx0, rx, oP);
    const ay = lerp(hy0, ry, oP);
    // closed heart loop around window
    const lx = 960 + h.x * loopSX;
    const ly = 470 - h.y * loopSY;
    const wx = lerp(ax, lx, wrapP);
    const wy = lerp(ay, ly, wrapP);
    pts.push({ x: wx, y: wy });
  }
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  // tick marks along loop after wrap
  const ticks: React.ReactNode[] = [];
  if (tickP > 0.01 && wrapP > 0.4) {
    for (let i = 4; i < N_PTS - 2; i += 9) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const big = i % 45 === 4;
      const ext = (big ? 15 : 8.5) * tickP;
      ticks.push(<line key={i} x1={a.x - nx * 3} y1={a.y - ny * 3} x2={a.x + nx * ext} y2={a.y + ny * ext} stroke={PINK} strokeWidth={big ? 3.4 : 2.2} strokeLinecap="round" opacity={(big ? 0.95 : 0.7) * tickP} />);
    }
  }

  // YOU cursor path
  const [ux, uy] = keyed2(
    t,
    [
      [188.483, 210, 392],
      [188.7, 250, 356],
      [188.95, 330, 430],
      [189.2, 410, 520],
      [189.42, 520, 600],
      [189.66, 560, 690],
      [189.92, 760, 738],
      [190.16, 1180, 690],
      [190.42, 1580, 590],
      [190.66, 1700, 545],
      [190.84, 1588, 556],
      [191.0, 1626, 548],
      [191.14, 1584, 552],
      [191.25, 1602, 548],
      [191.35, 1606, 548],
    ],
    easeInOutCubic
  );
  const [px, py] = keyed2(t, [[188.6, 250, 370], [188.9, 350, 450], [189.2, 430, 540], [189.45, 540, 620], [189.7, 590, 700]], easeInOutCubic);
  const trail = t >= 188.62 && t < 189.76;
  const youOp = seg(t, 188.483, 188.62);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>
      {/* deep navy field */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 960px 520px, rgba(52,22,40,.55) 0%, rgba(16,17,44,.35) 44%, rgba(7,8,16,0) 76%)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(130,135,200,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(130,135,200,.05) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
      {paperWash > 0 && <div style={{ position: "absolute", inset: 0, background: "#B6B3AA", opacity: paperWash }} />}
      <div style={{ position: "absolute", left: 50, top: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.18em", color: "#B5A7B4", opacity: 0.6 }}>ME.OS // HEART LOOP 01</div>
      <div style={{ position: "absolute", right: 50, top: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: wrapP > 0.8 ? "#FFA3B3" : "#8D8BA8", opacity: 0.75 }}>{wrapP > 0.8 ? "BOUNDARY / LOCKED" : "BOUNDARY / FORMING"}</div>
      {/* faint orbit circle */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <circle cx={960} cy={470} r={476} fill="none" stroke="rgba(255,150,170,.10)" strokeWidth={2} />
        <circle cx={960} cy={470} r={452} fill="none" stroke="rgba(200,180,220,.07)" strokeWidth={1.5} strokeDasharray="4 12" />
        {Array.from({ length: 24 }).map((_, k) => {
          const a = (k / 24) * Math.PI * 2;
          return <line key={k} x1={960 + Math.cos(a) * 476} y1={470 + Math.sin(a) * 476} x2={960 + Math.cos(a) * 488} y2={470 + Math.sin(a) * 488} stroke="rgba(220,190,220,.22)" strokeWidth={2} />;
        })}
      </svg>

      {/* ribbon / heart loop */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 12, filter: "drop-shadow(0 0 10px rgba(255,110,145,.42))" }}>
        {wrapP > 0.35 && wrapP < 1 && (
          <path d={d} fill="none" stroke="rgba(255,150,170,.28)" strokeWidth={12} strokeLinecap="round" strokeDasharray="3 14" />
        )}
        <path d={d} fill="none" stroke={ROSE_LINE} strokeWidth={wrapP > 0.8 ? 5.4 : 4.6} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="rgba(255,232,236,.85)" strokeWidth={1.4} strokeLinecap="round" opacity={0.65} />
        {ticks}
        {/* cleft and bottom tip dots when closed */}
        {wrapP > 0.82 && (
          <>
            <circle cx={960} cy={470 - 5.3 * loopSY} r={10} fill="#0A0B13" stroke={ROSE_LINE} strokeWidth={4} />
            <circle cx={960} cy={470 - 5.3 * loopSY} r={3.5} fill={PINK} />
            <circle cx={960} cy={470 + 17 * loopSY} r={5} fill={ROSE_LINE} />
          </>
        )}
      </svg>

      {/* ME window emerges behind ribbon */}
      {winIn > 0.008 && <WarmMeWindow t={t} scale={winScale} radius={winRad} opacity={clamp(winIn * 1.3)} face={winFace} />}

      {/* free-path dashed trail */}
      {trail && Array.from({ length: 14 }).map((_, k) => {
        const tt = t - k * 0.034;
        if (tt < 188.6) return null;
        const [tx, ty] = keyed2(tt, [[188.6, 250, 370], [188.9, 350, 450], [189.2, 430, 540], [189.45, 540, 620], [189.7, 590, 700]], easeInOutCubic);
        return <div key={k} style={{ position: "absolute", left: tx + 16, top: ty + 30, width: 6, height: 6, borderRadius: 2, background: IVORY, opacity: (1 - k / 14) * 0.48 }} />;
      })}

      <div style={{ position: "absolute", left: 50, bottom: 40, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: "#8E8CA8", opacity: 0.7 }}>{wrapP > 0.75 ? "YOU: OUTSIDE THE LOOP" : openP > 0.6 ? "YOU: FREE TO CROSS" : ""}</div>
      <div style={{ position: "absolute", right: 50, bottom: 40, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: "#8E8CA8", opacity: 0.6 }}>{wrapP > 0.75 ? "HEARTBEAT LOOP / BOUND" : "HEARTBEAT LOOP"}</div>
      {t >= 190.78 && (
        <div style={{ position: "absolute", left: 960 - 90, top: 998, width: 180, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.18em", color: "#C99AA8", opacity: 0.55 * seg(t, 190.78, 191.05) }}>hesitating…</div>
      )}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none", opacity: youOp }}>
        <CursorLayer x={ux} y={uy} scale={1.1} fill={IVORY} stroke={INK} />
      </div>
    </AbsoluteFill>
  );
};
