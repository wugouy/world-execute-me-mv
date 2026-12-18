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
  RED,
  ROSE,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  fontFaceCss,
  lerp,
  seg,
  useMeosFonts,
} from "../semantic/shared";
import { ColdWindow, DarkGrid } from "./ActJ1";

const FPS = 60;
export const ACT_J05_START = 139.0;
export const ACT_J05_END = 147.0;
export const ACT_J05_FRAMES = Math.round(ACT_J05_END * 60) - Math.round(ACT_J05_START * 60); // 480

const BG = "#040508";
const RED_LOCK = "#FF3F3F";
const SCAN_START = 139.22;
const SCAN_END = 141.55;
const SCAN_TOP = 88;
const SCAN_BOTTOM = 1100;
const STEP_TIMES = [140.3, 141.1, 141.9, 142.7];

const DESK_GHOSTS = [
  { x: 300, y: 272, label: "DOC", kind: "doc" },
  { x: 1578, y: 244, label: "FILES", kind: "folder" },
  { x: 326, y: 544, label: "HEART", kind: "heart" },
  { x: 1560, y: 576, label: "TERMINAL", kind: "terminal" },
  { x: 500, y: 726, label: "MUSIC", kind: "music" },
  { x: 1432, y: 706, label: "SIM", kind: "chip" },
];

const GhostIcon: React.FC<{ kind: string }> = ({ kind }) => {
  const c = "#8C93A6";
  if (kind === "doc") return <svg width="84" height="84" viewBox="0 0 84 84"><path d="M 22 12 H 52 L 66 26 V 72 H 22 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /><path d="M 52 12 V 26 H 66 M 31 42 H 56 M 31 53 H 50" fill="none" stroke={c} strokeWidth={3.2} /></svg>;
  if (kind === "folder") return <svg width="84" height="84" viewBox="0 0 84 84"><path d="M 12 24 H 34 L 42 33 H 72 V 66 H 12 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /><path d="M 12 36 H 72" stroke={c} strokeWidth={3.5} /></svg>;
  if (kind === "heart") return <svg width="84" height="84" viewBox="0 0 84 84"><path d="M 42 68 C 14 50 10 34 20 24 C 29 16 38 23 42 31 C 46 23 55 16 64 24 C 74 34 70 50 42 68 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></svg>;
  if (kind === "terminal") return <svg width="84" height="84" viewBox="0 0 84 84"><rect x={10} y={16} width={64} height={52} rx={9} fill="none" stroke={c} strokeWidth={3.5} /><path d="M 24 32 L 36 42 L 24 52 M 42 54 H 58" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (kind === "music") return <svg width="84" height="84" viewBox="0 0 84 84"><rect x={12} y={12} width={60} height={60} rx={16} fill="none" stroke={c} strokeWidth={3.5} /><path d="M 36 54 V 28 L 58 22 V 46" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /><ellipse cx={29} cy={55} rx={9} ry={7} fill="none" stroke={c} strokeWidth={3.5} /><ellipse cx={51} cy={47} rx={9} ry={7} fill="none" stroke={c} strokeWidth={3.5} /></svg>;
  return <svg width="84" height="84" viewBox="0 0 84 84"><rect x={22} y={22} width={40} height={40} rx={6} fill="none" stroke={c} strokeWidth={3.5} /><path d="M 32 10 V 22 M 52 10 V 22 M 32 62 V 74 M 52 62 V 74 M 10 32 H 22 M 10 52 H 22 M 62 32 H 74 M 62 52 H 74" stroke={c} strokeWidth={3.5} strokeLinecap="round" /></svg>;
};

const Ticket: React.FC = () => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "#EFE8DA" }} />
    <div style={{ position: "absolute", left: 12, top: 0, bottom: 0, width: 12, backgroundImage: "radial-gradient(circle, rgba(8,8,10,.24) 2.4px, transparent 2.8px)", backgroundSize: "22px 22px", backgroundPosition: "0 10px" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.035) 1px, transparent 1px)", backgroundSize: "100% 21px" }} />
    <div style={{ position: "absolute", left: 34, right: 18, top: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 10, height: 10, background: RED }} />
        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: RED }}>ILLEGAL ARGUMENTS</span>
      </div>
      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 23, letterSpacing: "0.01em", color: "#080A0E", marginTop: 9 }}>execution queue</div>
      <div style={{ height: 2.5, background: "#080A0E", marginTop: 12 }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 9, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: "#4C515C" }}>
        <span>BATCH 04 / LOCKED</span>
        <span>SLOTS 12</span>
      </div>
      <div style={{ height: 1.5, background: "rgba(8,8,10,.35)", marginTop: 10 }} />
    </div>
    {Array.from({ length: 12 }).map((_, i) => {
      const y = 138 + i * 42;
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: 36, top: y + 7, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: "#5A5F6A" }}>{String(i + 1).padStart(2, "0")}</div>
          <div style={{ position: "absolute", left: 70, top: y + 17, width: 148, height: 2, background: "rgba(8,8,10,.22)" }} />
          <div style={{ position: "absolute", left: 70, top: y + 23, width: i % 3 === 0 ? 92 : i % 3 === 1 ? 120 : 76, height: 2, background: "rgba(8,8,10,.12)" }} />
          <div style={{ position: "absolute", left: 244, top: y, width: 36, height: 36, borderRadius: 4, background: "#E4DCCB", border: "2.5px solid #0B0D12", boxShadow: "inset 0 3px 0 rgba(0,0,0,.08)" }} />
        </React.Fragment>
      );
    })}
    <div style={{ position: "absolute", left: 36, bottom: 8, display: "flex", gap: 3, height: 24, alignItems: "flex-end" }}>
      {[3, 7, 2, 9, 4, 8, 2, 6, 10, 3, 7, 2, 9, 5, 3, 8, 2, 10, 4, 6, 2, 9, 3, 7].map((w, k) => (
        <div key={k} style={{ width: w, height: 24, background: "#0A0C10" }} />
      ))}
    </div>
  </>
);

const J05Scan: React.FC<{ t: number }> = ({ t }) => {
  const introP = easeOutCubic(seg(t, 139.0, 139.26));
  const barY = lerp(-110, 0, easeOutBack(seg(t, 139.0, 139.22), 1.02));
  const rec = easeInOutCubic(seg(t, 145.12, 145.95));
  const scanP = clamp((t - SCAN_START) / (SCAN_END - SCAN_START));
  const scanY = lerp(SCAN_TOP, SCAN_BOTTOM, scanP);
  const scanOn = t >= SCAN_START && t <= SCAN_END + 0.14;
  const scanFade = 1 - seg(t, SCAN_END, SCAN_END + 0.14);

  const stepsRaw = STEP_TIMES.reduce((a, tk) => a + easeOutBack(seg(t, tk, tk + 0.16), 1.1), 0);
  const steps = clamp(stepsRaw / 4, 0, 1.05);
  const jolt = STEP_TIMES.reduce((a, tk) => a + (t >= tk ? Math.exp(-(t - tk) / 0.065) * Math.sin((t - tk) * 58) * 3.4 : 0), 0);
  const wx = lerp(700, 740, steps) + jolt * 0.45;
  const wy = lerp(832, 790, steps);
  const ww = lerp(520, 440, steps);
  const wh = lerp(202, 240, steps);
  const bracketIn = easeOutBack(seg(t, 139.98, 140.3), 1.35);
  const off = lerp(50, 14, steps);
  const ringIn = easeOutBack(seg(t, 140.45, 140.82), 1.45);
  const ringP = easeInOutCubic(seg(t, 141.0, 144.25));
  const chipCX = wx + 14 + 14 + 17;
  const chipCY = wy + 14 + 23;
  const ringR = 26;
  const circ = 2 * Math.PI * ringR;

  // ticket print + release
  const printP = easeOutCubic(seg(t, 141.58, 143.32));
  const tearP = seg(t, 143.3, 143.44);
  const slideP = easeInOutCubic(seg(t, 143.46, 144.98));
  const ticketH = 660 * printP;
  const ticketLeft = lerp(158, 1308, slideP);
  const ticketTop = lerp(824 - ticketH, 190, slideP) - 52 * Math.sin(Math.PI * slideP);
  const ticketRot = lerp(-1.6, 1.05, slideP) + (slideP >= 1 ? 0.5 * Math.exp(-(t - 144.98) / 0.16) * Math.sin((t - 144.98) * 24) : 0);
  const cutterOn = t >= 141.52 && t < 143.5;
  const cutterX = 156 + 330 * (0.5 + 0.5 * easeInOutCubic(seg(t, 141.58, 143.32)));
  const cutSnap = t >= 143.32 ? Math.exp(-(t - 143.32) / 0.08) * Math.sin((t - 143.32) * 60) * 5 : 0;

  const faceMood = t >= 143.1 ? "confused" : "flat";
  const lockLabel = steps > 0.95 ? "LOCKED" : steps > 0.2 ? "LOCKING" : "SCANNING";

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(28,34,54,.36) 0%, rgba(4,5,8,0) 68%)" }} />
      <div style={{ opacity: 1 - 0.55 * rec }}>
        <DarkGrid cell={54} color="rgba(120,145,200,.04)" />
      </div>

      {/* admin console bar (recedes at the end) */}
      {rec < 1 && (
        <div style={{ position: "absolute", left: 0, top: barY - 115 * rec, width: 1920, height: 88, zIndex: 30, opacity: 1 - rec, background: "linear-gradient(180deg,#2C3340 0%,#1B202B 42%,#0E1118 100%)", borderBottom: `3px solid #05070C`, boxShadow: "0 10px 0 rgba(0,0,0,.45), inset 0 2px 0 rgba(190,210,245,.16)" }}>
          <div style={{ position: "absolute", left: 44, top: 24, width: 38, height: 38, borderRadius: 8, background: "linear-gradient(180deg,#3E4759,#1A1F2B)", border: "2px solid #05070C", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="22" viewBox="0 0 22 22"><rect x={4} y={10} width={14} height={10} rx={2} fill="#8D9AB2" stroke="#05070C" strokeWidth={1.8} /><path d="M 7 10 V 7 A 4 4 0 0 1 15 7 V 10" fill="none" stroke="#8D9AB2" strokeWidth={2.6} /></svg>
          </div>
          <div style={{ position: "absolute", left: 98, top: 22, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.16em", color: "#D8E1F0" }}>ADMIN CONSOLE</div>
          <div style={{ position: "absolute", left: 98, top: 48, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.22em", color: "#7A879E" }}>ROOT // OVERSEER // AUTHORITY 000</div>
          <div style={{ position: "absolute", left: 380, top: 23, padding: "8px 14px", borderRadius: 6, border: "1.5px solid rgba(255,63,63,.6)", background: "rgba(255,63,63,.10)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: "#FF6B6B" }}>ILLEGAL ARGUMENTS</div>
          <div style={{ position: "absolute", right: 44, top: 24, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.16em", color: scanOn ? "#FF6B6B" : "#8490A6" }}>{scanOn ? "SCANNING / DO NOT RESIST" : "POST-REDACTION PURGE"}</div>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 9, height: 9, borderRadius: 2, background: k < 3 ? RED_LOCK : "#3A4456", border: "1px solid #05070C", boxShadow: k < 3 ? "0 0 8px rgba(255,63,63,.8)" : undefined }} />)}
          </div>
          {/* keyhole lamp */}
          <div style={{ position: "absolute", left: 960 - 40, top: 12, width: 80, height: 62, borderRadius: 11, background: "linear-gradient(180deg,#333C4C,#151A24)", border: "2px solid #05070C", boxShadow: "inset 0 2px 0 rgba(190,210,245,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="44" height="52" viewBox="0 0 50 56" style={{ filter: "drop-shadow(0 0 9px rgba(255,50,50,.8))" }}>
              <circle cx={25} cy={19} r={11} fill="rgba(255,63,63,.92)" stroke="#05070C" strokeWidth={2.4} />
              <path d="M 19 27 L 16 48 H 34 L 31 27 Z" fill="rgba(255,63,63,.92)" stroke="#05070C" strokeWidth={2.4} strokeLinejoin="round" />
              <circle cx={25} cy={19} r={4} fill="#FFE1E1" opacity={0.85} />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 3, background: `rgba(255,63,63,${0.55 + 0.25 * Math.sin(t * 6)})` }} />
        </div>
      )}

      {/* flattened paper tape under the bar */}
      {t < 140.5 && (
        <div style={{ position: "absolute", left: 842, top: 94, width: 238, height: 44, zIndex: 14, opacity: introP * (1 - easeOutCubic(seg(t, 139.62, 140.3))) * 0.9 }}>
          <div style={{ position: "absolute", inset: 0, background: "#D8D2C4", clipPath: "polygon(4% 12%, 16% 0, 28% 12%, 40% 0, 52% 12%, 64% 0, 76% 12%, 88% 0, 98% 12%, 100% 88%, 86% 100%, 74% 86%, 60% 100%, 46% 86%, 32% 100%, 18% 86%, 4% 96%)", border: "1.5px solid #05070C", boxShadow: "0 4px 0 rgba(0,0,0,.4)" }} />
          <div style={{ position: "absolute", left: 28, top: 15, width: 130, height: 4, background: "rgba(8,8,10,.35)" }} />
          <div style={{ position: "absolute", left: 28, top: 24, width: 88, height: 3, background: "rgba(8,8,10,.22)" }} />
          <div style={{ position: "absolute", right: 22, top: 12, width: 42, height: 12, border: "1.5px solid rgba(8,8,10,.4)", transform: "rotate(-3deg)" }} />
        </div>
      )}

      {/* ghost desktop icons + scan residue */}
      {DESK_GHOSTS.map((g, i) => {
        const tp = SCAN_START + ((g.y + 24 - SCAN_TOP) / (SCAN_BOTTOM - SCAN_TOP)) * (SCAN_END - SCAN_START);
        const crossed = t >= tp;
        const iconOp = introP * (1 - easeOutCubic(seg(t, tp, tp + 0.36))) * 0.58;
        const residueOp = (crossed ? seg(t, tp + 0.04, tp + 0.2) : 0) * (1 - rec);
        return (
          <React.Fragment key={i}>
            {iconOp > 0.01 && (
              <div style={{ position: "absolute", left: g.x - 42, top: g.y - 52, width: 84, height: 84, opacity: iconOp, filter: `grayscale(${seg(t, tp, tp + 0.3)})`, zIndex: 8 }}>
                <GhostIcon kind={g.kind} />
              </div>
            )}
            {iconOp > 0.05 && <div style={{ position: "absolute", left: g.x - 44, top: g.y + 40, width: 88, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.14em", color: "#7D8598", opacity: iconOp }}>{g.label}</div>}
            {residueOp > 0.005 && (
              <>
                <div style={{ position: "absolute", left: g.x - 64, top: g.y - 58, width: 128, height: 128, opacity: residueOp, zIndex: 9 }}>
                  {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], k) => (
                    <div key={k} style={{ position: "absolute", left: cx ? "auto" : 0, right: cx ? 0 : "auto", top: cy ? "auto" : 0, bottom: cy ? 0 : "auto", width: 20, height: 20, borderLeft: cx ? "none" : `2.5px solid ${RED_LOCK}`, borderRight: cx ? `2.5px solid ${RED_LOCK}` : "none", borderTop: cy ? "none" : `2.5px solid ${RED_LOCK}`, borderBottom: cy ? `2.5px solid ${RED_LOCK}` : "none", opacity: 0.8 }} />
                  ))}
                  <div style={{ position: "absolute", left: 59, top: 59, width: 10, height: 10, borderRadius: 5, background: "#6D7688", boxShadow: "0 0 8px rgba(140,150,170,.35)" }} />
                  <div style={{ position: "absolute", left: 76, top: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,90,90,.75)" }}>R{i + 1}</div>
                </div>
              </>
            )}
          </React.Fragment>
        );
      })}

      {/* tinted scan zone below the line (subtle) */}
      {scanOn && (
        <>
          <div style={{ position: "absolute", left: 0, top: scanY, width: 1920, height: Math.max(0, 1080 - scanY), background: "linear-gradient(180deg, rgba(255,40,40,.045), rgba(0,0,0,0) 60%)", zIndex: 12, opacity: scanFade, pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: 0, top: scanY - 46, width: 1920, height: 46, background: "linear-gradient(180deg, rgba(255,50,50,0), rgba(255,50,50,.14))", zIndex: 19, opacity: scanFade }} />
          <div style={{ position: "absolute", left: 0, top: scanY - 2, width: 1920, height: 4, background: "#FF3B30", boxShadow: "0 0 22px rgba(255,50,50,.95), 0 0 60px rgba(255,50,50,.45)", zIndex: 20, opacity: scanFade }} />
          <div style={{ position: "absolute", left: 32, top: scanY - 32, zIndex: 21, opacity: scanFade, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.16em", color: "#FF7A7A" }}>SCAN Y {String(Math.round(scanY)).padStart(4, "0")}</div>
        </>
      )}

      {/* recycle bin with full paper balls */}
      {rec < 1 && (
        <div style={{ position: "absolute", left: 52, top: 820 + 230 * rec, width: 300, height: 212, zIndex: 22, opacity: introP * (1 - rec), transform: `translateY(${(1 - introP) * 18}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 300, height: 18, borderRadius: 8, background: CHROME_GRAD, border: "2px solid #05070C", boxShadow: "0 4px 0 rgba(0,0,0,.45)" }} />
          <div style={{ position: "absolute", left: 10, top: 22, width: 280, height: 180, borderRadius: 8, background: "linear-gradient(180deg,#202633,#11151D)", border: "2px solid #05070C", boxShadow: "0 12px 0 rgba(0,0,0,.35), inset 0 0 24px rgba(0,0,0,.5)", overflow: "hidden" }}>
            {/* paper balls heaped at top */}
            {[
              [44, 22, 34], [86, 8, 38], [136, 20, 32], [178, 6, 40], [226, 22, 32], [70, 48, 30], [118, 42, 34], [166, 44, 30], [210, 48, 30], [42, 62, 26],
            ].map(([bx, by, br], k) => {
              const dark = 0.55 + 0.45 * (1 - seg(t, 140.9, 141.4));
              return (
                <div key={k} style={{ position: "absolute", left: bx, top: by, width: br, height: br, borderRadius: "42% 52% 46% 50%", background: `linear-gradient(135deg,#C8C4BA,#8A8A8C)`, border: "1.8px solid #05070C", boxShadow: "inset -3px -4px 0 rgba(0,0,0,.2)", transform: `rotate(${k * 37}deg)`, opacity: dark }}>
                  <div style={{ position: "absolute", left: -4, top: br * 0.42, width: br + 8, height: 1.8, background: "rgba(8,8,10,.35)", transform: `rotate(${-20 + k * 13}deg)` }} />
                </div>
              );
            })}
            <div style={{ position: "absolute", left: 18, bottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 26, height: 3, background: RED_LOCK }} />
              <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.12em", color: "#9C8F90" }}>REDACTED</span>
            </div>
            <div style={{ position: "absolute", right: 14, bottom: 18, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: "#7D8494" }}>06 / 06</div>
          </div>
          <div style={{ position: "absolute", left: 16, top: 2, width: 180, height: 8, background: "#05070C", borderRadius: 4 }} />
        </div>
      )}

      {/* printer slot / cutter */}
      {t >= 141.42 && t < 143.58 && (
        <div style={{ position: "absolute", left: 150 + cutSnap, top: 814, width: 336, height: 24, zIndex: 45 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3C4657,#141922)", border: "2px solid #05070C", borderRadius: 6, boxShadow: "0 6px 0 rgba(0,0,0,.45)" }} />
          <div style={{ position: "absolute", left: (cutterX - 150) - 12, top: -7, width: 24, height: 36, background: "linear-gradient(180deg,#A8B3C8,#4A5568)", border: "2px solid #05070C", borderRadius: 4, boxShadow: "0 0 10px rgba(255,70,70,.25)" }}>
            <div style={{ position: "absolute", left: 9, top: 4, width: 3, height: 26, background: RED_LOCK }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 10, height: 2, background: "rgba(255,255,255,.14)" }} />
        </div>
      )}

      {/* queue ticket */}
      {printP > 0 && (
        <div style={{ position: "absolute", left: ticketLeft, top: ticketTop, width: 320, height: ticketH, zIndex: 40, transform: `rotate(${ticketRot}deg)`, transformOrigin: "50% 10%", filter: "drop-shadow(10px 14px 0 rgba(0,0,0,.35))" }}>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: 320, height: 660, background: "#EFE8DA", border: "2.5px solid #05070C", overflow: "hidden", boxSizing: "border-box" }}>
            <Ticket />
            {/* tear flash */}
            {tearP > 0 && tearP < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 660 - ticketH, height: 4, background: "#FFFFFF", opacity: 0.85 * (1 - tearP), boxShadow: "0 0 18px #FFFFFF" }} />}
          </div>
          {/* zigzag torn bottom */}
          <svg width="320" height="12" viewBox="0 0 320 12" style={{ position: "absolute", left: 0, bottom: -11 }}>
            <path d="M 0 0 L 8 10 L 16 0 L 24 10 L 32 0 L 40 10 L 48 0 L 56 10 L 64 0 L 72 10 L 80 0 L 88 10 L 96 0 L 104 10 L 112 0 L 120 10 L 128 0 L 136 10 L 144 0 L 152 10 L 160 0 L 168 10 L 176 0 L 184 10 L 192 0 L 200 10 L 208 0 L 216 10 L 224 0 L 232 10 L 240 0 L 248 10 L 256 0 L 264 10 L 272 0 L 280 10 L 288 0 L 296 10 L 304 0 L 312 10 L 320 0 L 320 4 L 0 4 Z" fill="#EFE8DA" stroke="#05070C" strokeWidth="2" />
          </svg>
          {/* red stamp chip while locked */}
          {slideP > 0.8 && (
            <div style={{ position: "absolute", left: 216, top: 78, transform: "rotate(-7deg)", opacity: clamp((slideP - 0.8) * 6), border: "2px solid rgba(255,63,63,.7)", borderRadius: 5, padding: "3px 7px", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.12em", color: "#C93434", background: "rgba(255,240,235,.6)" }}>LOCKED</div>
          )}
        </div>
      )}

      {/* ME window, tightened and cooled stepwise */}
      {introP > 0 && (
        <>
          <div style={{ opacity: introP }}>
            <ColdWindow
              x={wx}
              y={wy}
              w={ww}
              h={wh}
              mood={faceMood}
              tbH={46}
              chip={34}
              glow={0.3 * (1 - steps)}
              titleExtra={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: t >= 143.1 ? "#9CA9BE" : "#D5B5A5" }}>{t >= 143.1 ? "PERMISSION CEILING" : "NOT RESPONDING"}</div>}
              status={<div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: t >= 140.3 ? "#FF8A8A" : "#C79B8C" }}>{lockLabel}</div>}
              style={{ filter: `saturate(${1 - 0.42 * steps}) brightness(${1 - 0.2 * steps})` }}
              z={25}
            >
              <DarkGrid cell={32} />
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(100,130,190,.10) 0%, transparent 64%)" }} />
              <svg width="100%" height="100%" viewBox={`0 0 ${ww - 24} ${wh - 24 - 46}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
                {[34, 62, 90, 118].map((r, k) => <circle key={k} cx={(ww - 24) / 2} cy={(wh - 24 - 46) / 2} r={r} fill="none" stroke="rgba(150,175,220,.15)" strokeWidth={1.6} strokeDasharray={k % 2 === 0 ? "4 8" : undefined} />)}
                <circle cx={(ww - 24) / 2} cy={(wh - 24 - 46) / 2} r={20} fill="rgba(140,160,195,.10)" stroke="rgba(160,180,215,.26)" strokeWidth={1.8} />
                {(t >= 143.1) && <text x={(ww - 24) / 2} y={(wh - 24 - 46) / 2 + 8} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={26} fill="#8D9AB0">?</text>}
              </svg>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(120,150,200,.16), rgba(60,80,120,.08))", opacity: steps, mixBlendMode: "screen" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 13, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.16em", color: "#536079" }}>{t >= 143.1 ? "NO OUTBOUND ARGUMENT PATH" : "QUEUEING ARGUMENTS…"}</div>
            </ColdWindow>
          </div>

          {/* red lock brackets */}
          {bracketIn > 0.02 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 55, pointerEvents: "none" }}>
              {[
                { x: wx - off, y: wy - off, sx: 1, sy: 1 },
                { x: wx + ww + off, y: wy - off, sx: -1, sy: 1 },
                { x: wx - off, y: wy + wh + off, sx: 1, sy: -1 },
                { x: wx + ww + off, y: wy + wh + off, sx: -1, sy: -1 },
              ].map((b, k) => {
                const d = clamp(bracketIn, 0, 1.2);
                return (
                  <div key={k} style={{ position: "absolute", left: b.x, top: b.y, width: 0, height: 0, opacity: clamp(d * 2.2), transform: `scale(${clamp(0.6 + 0.4 * d, 0, 1.2)})`, filter: `drop-shadow(0 0 ${7 + 4 * Math.sin(t * 5)}px rgba(255,45,45,.8))` }}>
                    <div style={{ position: "absolute", left: b.sx === 1 ? 0 : -48, top: b.sy === 1 ? 0 : -6, width: 48, height: 6, background: RED_LOCK, borderRadius: 2 }} />
                    <div style={{ position: "absolute", left: b.sx === 1 ? 0 : -6, top: b.sy === 1 ? 0 : -48, width: 6, height: 48, background: RED_LOCK, borderRadius: 2 }} />
                  </div>
                );
              })}
              {STEP_TIMES.map((tk, k) => {
                const dt = t - tk;
                if (dt < 0 || dt > 0.3) return null;
                return <div key={k} style={{ position: "absolute", left: wx - 10 - 60 * dt, top: wy - 10 - 60 * dt, width: ww + 20 + 120 * dt, height: wh + 20 + 120 * dt, border: `2.5px solid rgba(255,70,70,${0.55 * (1 - dt / 0.3)})`, borderRadius: 12 }} />;
              })}
            </div>
          )}

          {/* lock progress ring around face chip */}
          {ringIn > 0.02 && (
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 58, pointerEvents: "none", opacity: clamp(ringIn * 2) }}>
              <defs>
                <radialGradient id="cheekGlow"><stop offset="0%" stopColor="rgba(255,90,90,.30)" /><stop offset="68%" stopColor="rgba(255,60,60,.12)" /><stop offset="100%" stopColor="rgba(255,60,60,0)" /></radialGradient>
              </defs>
              <circle cx={chipCX} cy={chipCY} r={(44 + 7 * Math.sin(t * 5)) * clamp(ringIn, 0, 1.15)} fill="url(#cheekGlow)" />
              <g transform={`translate(${chipCX} ${chipCY}) rotate(-90) scale(${clamp(ringIn, 0, 1.15)})`}>
                <circle r={ringR} fill="none" stroke="rgba(15,20,30,.85)" strokeWidth={7} />
                <circle r={ringR} fill="none" stroke="rgba(160,175,205,.35)" strokeWidth={2} />
                {Array.from({ length: 12 }).map((_, k) => {
                  const a = (k / 12) * Math.PI * 2;
                  return <line key={k} x1={Math.cos(a) * (ringR + 4)} y1={Math.sin(a) * (ringR + 4)} x2={Math.cos(a) * (ringR + 8)} y2={Math.sin(a) * (ringR + 8)} stroke={k / 12 <= ringP ? "#FF7A7A" : "rgba(150,165,190,.35)"} strokeWidth={2} />;
                })}
                <circle r={ringR} fill="none" stroke={RED_LOCK} strokeWidth={5.5} strokeLinecap="round" strokeDasharray={`${circ * ringP} ${circ}`} style={{ filter: `drop-shadow(0 0 ${5 + 5 * ringP}px rgba(255,50,50,.85))` }} />
                {ringP >= 1 && <circle r={ringR} fill="none" stroke="#FF9A9A" strokeWidth={2} opacity={0.7 + 0.3 * Math.sin(t * 7)} />}
              </g>
              {ringP >= 0.999 && (
                <g transform={`translate(${chipCX + 27} ${chipCY + 25})`}>
                  <rect x={-11} y={-11} width={22} height={22} rx={6} fill={RED_LOCK} stroke="#05070C" strokeWidth={1.5} />
                  <svg x={-7} y={-7} width={14} height={14} viewBox="0 0 14 14"><rect x={2} y={6} width={10} height={7} rx={1.5} fill="#06070B" /><path d="M 4 6 V 4 A 3 3 0 0 1 10 4 V 6" fill="none" stroke="#06070B" strokeWidth={2} /></svg>
                </g>
              )}
            </svg>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

export const ActJ05: React.FC = () => {
  useMeosFonts("act-j05-fonts");
  const frame = useCurrentFrame();
  const t = ACT_J05_START + frame / FPS;
  return (
    <>
      <style>{fontFaceCss()}</style>
      <J05Scan t={t} />
    </>
  );
};
