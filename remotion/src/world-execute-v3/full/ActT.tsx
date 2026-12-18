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
  keyed,
  keyed2,
  lerp,
  seg,
  useMeosFonts,
} from "../semantic/shared";

const FPS = 60;
export const ACT_T_START = 16.0;
export const ACT_T_END = 29.709;
export const ACT_T_FRAMES = Math.round(ACT_T_END * 60) - Math.round(ACT_T_START * 60); // 823

const TWIN = { x: 500, y: 270, w: 920, h: 600 };
const CMD = "world.execute(me);";
const CHAR_TIMES = [16.3, 16.4, 16.5, 16.61, 16.71, 16.84, 16.96, 17.04, 17.14, 17.23, 17.32, 17.42, 17.51, 17.63, 17.72, 17.82, 17.9, 17.97];
const ENTER_CLICK = 18.52;
const POKE_TITLE = 25.06;
const POKE_SIDE = 25.72;
const POKE_FINAL = 29.61;

const ICON_SIZE = 56;
const FolderMini: React.FC<{ size?: number }> = ({ size = ICON_SIZE }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <path d="M6 15 H22 L27 21 H50 V45 H6 Z" fill={COBALT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M6 24 H50" stroke={INK} strokeWidth={3} />
  </svg>
);
const TerminalMini: React.FC<{ size?: number }> = ({ size = ICON_SIZE }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={9} width={44} height={38} rx={8} fill={INK} />
    <path d="M15 22 L23 28 L15 34" fill="none" stroke={ACID} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    <line x1={28} y1={35} x2={40} y2={35} stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);
const MusicMini: React.FC<{ size?: number }> = ({ size = ICON_SIZE }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={6} width={44} height={44} rx={12} fill={ROSE} stroke={INK} strokeWidth={3} />
    <path d="M23 36 V18 L38 14 V32" fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <ellipse cx={18} cy={37} rx={6} ry={4.5} fill={INK} />
    <ellipse cx={33} cy={33} rx={6} ry={4.5} fill={INK} />
  </svg>
);

/** Live face inside the ME window title bar; eyes follow YOU. */
const LiveFace: React.FC<{
  x: number;
  y: number;
  size: number;
  awake: number;
  eyeOpen: number;
  smile: number;
  look: [number, number];
}> = ({ x, y, size, awake, eyeOpen, smile, look }) => {
  const r = size * 0.075;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: CHROME_GRAD, border: `2px solid ${INK}`, boxShadow: "inset 0 -3px 0 rgba(0,0,0,.22), 0 4px 0 rgba(0,0,0,.24)", overflow: "hidden" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {[0, 1].map((k) => {
          const cx = size * (k === 0 ? 0.33 : 0.67) + look[0] * size * 0.045;
          const cy = size * 0.43 + look[1] * size * 0.04;
          return <ellipse key={k} cx={cx} cy={cy} rx={r} ry={r * Math.max(0.07, eyeOpen)} fill={INK} opacity={0.2 + 0.8 * awake} />;
        })}
        {smile > 0.08 ? (
          <path d={`M ${size * 0.31} ${size * 0.62} Q ${size * 0.5} ${size * (0.62 + 0.17 * smile)} ${size * 0.69} ${size * 0.62}`} fill="none" stroke={INK} strokeWidth={size * 0.055} strokeLinecap="round" opacity={0.25 + 0.75 * awake} />
        ) : (
          <line x1={size * 0.37} y1={size * 0.67} x2={size * 0.63} y2={size * 0.67} stroke={INK} strokeWidth={size * 0.055} strokeLinecap="round" opacity={0.25 + 0.75 * awake} />
        )}
      </svg>
    </div>
  );
};

const DesktopBackdrop: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.56 }} />
    <div style={{ position: "absolute", right: 112, top: 150, width: 600, height: 600, borderRadius: "50%", border: "2px solid rgba(43,75,255,.18)" }} />
    <div style={{ position: "absolute", right: 162, top: 200, width: 500, height: 500, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.34)" }} />
    <div style={{ position: "absolute", left: 120, bottom: 170, width: 280, height: 280, borderRadius: "50%", border: "2px solid rgba(8,8,10,.11)" }} />
    {/* top bar */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
      <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
      <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
      <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
      <div style={{ flex: 1 }} />
      <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>SIMULATION / WORLD READY</div>
      <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: ACID, border: `1.5px solid ${INK}` }} />
    </div>
    {/* edge icons */}
    {[
      { x: 112, y: 170, label: "FILES", Icon: FolderMini },
      { x: 1728, y: 168, label: "TERMINAL", Icon: TerminalMini },
      { x: 112, y: 748, label: "MUSIC", Icon: MusicMini },
    ].map(({ x, y, label, Icon }) => (
      <div key={label} style={{ position: "absolute", left: x, top: y, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Icon size={66} />
        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: INK, opacity: 0.62 }}>{label}</div>
      </div>
    ))}
    {/* dock */}
    <div style={{ position: "absolute", left: 698, top: 982, width: 524, height: 82 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(248,244,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
      {[FolderMini, TerminalMini, MusicMini].map((Icon, idx) => (
        <div key={idx} style={{ position: "absolute", left: 48 + idx * 126, top: 11 }}>
          <Icon size={56} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 426, top: 11, width: 56, height: 56, borderRadius: 14, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK }}>&gt;_&lt;</div>
    </div>
  </div>
);

const TWindow: React.FC<{ t: number; cursor: [number, number]; bounce: number; tilt: number; faceAwake: number; smile: number; blink: number }> = ({ t, cursor, bounce, tilt, faceAwake, smile, blink }) => {
  const faceCx = TWIN.x + 16 + 24;
  const faceCy = TWIN.y + 12 + 24;
  const dx = clamp((cursor[0] - (TWIN.x + TWIN.w / 2)) / (TWIN.w / 2), -1, 1);
  const dy = clamp((cursor[1] - (TWIN.y + TWIN.h / 2)) / (TWIN.h / 2), -1, 1);
  const look: [number, number] = [dx, dy];
  return (
    <div
      style={{
        position: "absolute",
        left: TWIN.x,
        top: TWIN.y + bounce,
        width: TWIN.w,
        height: TWIN.h,
        zIndex: 24,
        transformOrigin: "50% 50%",
        transform: `rotate(${tilt}deg)`,
      }}
    >
      {/* outer shadow + protection outline */}
      <div style={{ position: "absolute", left: 16, top: 20, width: TWIN.w, height: TWIN.h, borderRadius: 26, background: "rgba(8,8,10,.24)" }} />
      <div style={{ position: "absolute", left: -16, top: -16, width: TWIN.w + 32, height: TWIN.h + 32, borderRadius: 32, border: `4px solid ${COBALT}`, opacity: 0.86 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 10, boxShadow: "inset 0 2px 0 rgba(255,255,255,.75)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 14, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>
          {/* title bar */}
          <div style={{ height: 68, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", display: "flex", alignItems: "center", padding: "0 16px", gap: 12, position: "relative", overflow: "hidden" }}>
            <LiveFace x={16} y={11} size={46} awake={faceAwake} eyeOpen={faceAwake * blink} smile={smile} look={look} />
            <div style={{ marginLeft: 62, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 23, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 30, background: "rgba(8,8,10,.22)", marginLeft: 4 }} />
            <div style={{ padding: "6px 14px", borderRadius: 11, border: `2px solid ${INK}`, background: IVORY, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: INK }}>world</div>
            <div style={{ flex: 1 }} />
            <div style={{ padding: "7px 16px", borderRadius: 10, background: INK, color: IVORY, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, letterSpacing: "0.02em", boxShadow: `0 4px 0 ${COBALT}` }}>execute</div>
            <div style={{ display: "flex", gap: 7, marginLeft: 10 }}>
              {[0, 1, 2].map((k) => <div key={k} style={{ width: 12, height: 12, borderRadius: 3, border: `2px solid ${INK}`, opacity: k === 0 ? 0.3 : 0.65 }} />)}
            </div>
            {/* title-bar chrome sweep when waking */}
            {t >= 21.85 && t < 22.35 && (
              <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${-10 + seg(t, 21.85, 22.35) * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)", transform: "skewX(-22deg)" }} />
            )}
          </div>
          {/* body */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "48px 48px", opacity: 0.8 }} />
            <div style={{ position: "absolute", left: 30, top: 26, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: INK, opacity: 0.42 }}>ME.OS / WORKSPACE 01</div>
            <div style={{ position: "absolute", right: 30, top: 26, display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: INK, opacity: 0.45 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: COBALT }} /> READY
            </div>
            {/* center hint */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 245, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ width: 88, height: 88, borderRadius: 26, border: "2px dashed rgba(8,8,10,.22)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 34, color: INK, opacity: 0.32 }}>+</div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.16em", color: INK, opacity: 0.29 }}>SELECT A FUNCTION TO BEGIN</div>
            </div>
          </div>
          {/* bottom status bar */}
          <div style={{ height: 42, flexShrink: 0, borderTop: `2px solid ${INK}`, background: "linear-gradient(180deg,#F7F2E7,#EAE2D5)", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.11em", color: INK }}>
            <span style={{ fontWeight: 700 }}>ME.OS</span>
            <div style={{ flex: 1 }} />
            <span style={{ opacity: 0.48 }}>objects: ME + YOU</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const BigTitle: React.FC<{ t: number }> = ({ t }) => {
  if (t < 19.56 || t > 23.85) return null;
  const showP = seg(t, 19.58, 19.9);
  const tokens = [
    { text: "world.", x: 408, w: 330, from: 22.04, to: 22.56, tx: TWIN.x + 150, ty: TWIN.y + 30 },
    { text: "execute", x: 820, w: 400, from: 22.50, to: 23.04, tx: TWIN.x + TWIN.w - 196, ty: TWIN.y + 31 },
    { text: "(me);", x: 1268, w: 280, from: 22.98, to: 23.48, tx: TWIN.x + 93, ty: TWIN.y + 34 },
  ];
  return (
    <>
      {tokens.map((tok, k) => {
        const p = easeInOutCubic(seg(t, tok.from, tok.to));
        const scale = lerp(1, 0.085, p);
        const tx = lerp(0, tok.tx - tok.x, p);
        const ty = lerp(0, tok.ty - 86, p);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: tok.x,
              top: 86,
              width: tok.w,
              zIndex: 40,
              transformOrigin: "left top",
              transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${p * -3}deg)`,
              opacity: clamp(showP * 2) * (1 - seg(p, 0.86, 1)),
              fontFamily: FONT_SERIF,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: 132,
              lineHeight: "132px",
              letterSpacing: "-0.035em",
              color: INK,
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            {tok.text}
          </div>
        );
      })}
    </>
  );
};

export const ActT: React.FC = () => {
  useMeosFonts("act-t-fonts");
  const frame = useCurrentFrame();
  const t = ACT_T_START + frame / FPS;

  /* typing */
  const typed = CHAR_TIMES.filter((ct) => t >= ct).length;
  const typedText = CMD.slice(0, typed);
  const lineX = 300;
  const baseY = 620;
  const fontSize = 72;
  const CW = fontSize * 0.602;
  const selected = t >= 18.5 && t < 18.86;
  const enterClick = ENTER_CLICK;
  const morphT = easeInOutCubic(seg(t, 18.82, 19.3));
  const bracketFade = 1 - seg(t, 19.28, 19.52);
  const winT = easeOutCubic(seg(t, 18.84, 19.38));
  const winX = lerp(300, TWIN.x, winT);
  const winY = lerp(546, TWIN.y, winT);
  const winW = lerp(780, TWIN.w, winT);
  const winH = lerp(110, TWIN.h, winT);
  const coverWin = t >= 18.82 && t < 19.4;
  const showFinalWindow = t >= 19.4;
  const showBigTitle = t >= 19.56;
  const faceAwake = easeOutCubic(seg(t, 21.88, 22.2));
  const blink = t >= 22.36 && t < 22.43 ? 0.1 : 1;
  const smile = easeOutCubic(seg(t, 23.02, 23.42));
  const bounce = t >= POKE_TITLE ? Math.exp(-(t - POKE_TITLE) / 0.14) * Math.sin((t - POKE_TITLE) * 27) * 8 : 0;
  const tilt = t >= POKE_SIDE ? Math.exp(-(t - POKE_SIDE) / 0.35) * Math.sin((t - POKE_SIDE) * 16) * -1.25 : 0;
  const desktopIn = seg(t, 18.86, 19.3);
  const winInFinal = easeOutBack(seg(t, 19.38, 19.66), 1.05);
  const finalClickPulse = t >= POKE_FINAL ? Math.exp(-(t - POKE_FINAL) / 0.14) : 0;
  const talkBeat = t >= 19.4 ? easeOutCubic(seg(t, 19.45, 19.72)) : 0;

  /* cursor path */
  const [kx, ky] = keyed2(
    t,
    [
      [16.0, 740, 780],
      [16.16, 318, 650],
      [16.28, 318, 648],
      [16.9, 360, 650],
      [17.9, 1130, 652],
      [18.08, 1548, 760],
      [18.3, 1570, 790],
      [18.52, 1570, 790],
      [19.0, 1600, 800],
      [19.6, 1360, 760],
      [20.6, 1240, 800],
      [21.5, 1210, 890],
      [22.0, 1320, 890],
      [23.3, 850, 860],
      [23.85, 590, 800],
      [24.4, 610, 770],
      [24.9, 680, 430],
      [25.06, 700, 300],
      [25.3, 725, 306],
      [25.55, 570, 500],
      [25.72, 500, 600],
      [25.95, 505, 610],
      [26.3, 760, 650],
      [26.7, 1130, 720],
      [27.02, 1320, 600],
      [27.42, 1180, 430],
      [27.82, 780, 420],
      [28.15, 610, 590],
      [28.5, 760, 760],
      [28.82, 1070, 670],
      [29.05, 1290, 560],
      [29.42, 1280, 558],
      [29.53, 780, 500],
      [29.61, 712, 440],
      [29.7, 712, 440],
    ],
    easeInOutCubic
  );
  const cx = kx;
  const cy = ky;
  const arrowVisible = !(t >= 16.28 && t < 17.98);
  const pressed = Math.abs(t - 16.28) < 0.06 || Math.abs(t - ENTER_CLICK) < 0.07 || Math.abs(t - POKE_TITLE) < 0.06 || Math.abs(t - POKE_SIDE) < 0.06 || Math.abs(t - POKE_FINAL) < 0.06;

  /* selection / input visibility */
  const inputFade = 1 - seg(t, 18.78, 18.92);
  const lineOpacity = t < 19.3 ? clamp(1 - seg(t, 18.76, 18.9)) : 0;
  const selP = seg(t, 18.5, 18.66);
  const enterIn = seg(t, 17.92, 18.1);

  /* token morph positions */
  const tokens = [
    { text: "world.", i0: 0, i1: 6, tx: TWIN.x + 150, ty: TWIN.y + 30, ts: 23, f0: 18.92, f1: 19.3 },
    { text: "execute", i0: 6, i1: 13, tx: TWIN.x + TWIN.w - 196, ty: TWIN.y + 31, ts: 22, f0: 18.82, f1: 19.26 },
    { text: "me", i0: 14, i1: 16, tx: TWIN.x + 93, ty: TWIN.y + 34, ts: 24, f0: 18.78, f1: 19.1 },
  ];
  const morphShow = t >= 18.76 && t < 19.66;

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>

      {/* desktop only after window starts forming */}
      {t >= 18.86 && <div style={{ position: "absolute", inset: 0, zIndex: 0, opacity: desktopIn }}><DesktopBackdrop opacity={1} /></div>}

      {/* ---------------- terminal stage T01 / early T02 ---------------- */}
      {lineOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 10, opacity: lineOpacity }}>
          <div style={{ position: "absolute", left: 52, top: 44, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.16em", color: IVORY, opacity: 0.42 }}>TERMINAL / WORLD SHELL</div>
          <div style={{ position: "absolute", right: 52, top: 44, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.16em", color: IVORY, opacity: 0.42 }}>ME.OS // EXECUTION INPUT</div>
          <div style={{ position: "absolute", left: 38, top: 36, width: 1844, height: 1008, border: "1px solid rgba(255,255,255,.08)" }} />
          {/* input baseline */}
          <div style={{ position: "absolute", left: 230, top: baseY + 6, width: 1460, height: 3, background: "linear-gradient(90deg, rgba(242,237,225,.85), rgba(242,237,225,.28))" }} />
          <div style={{ position: "absolute", left: 230, top: baseY - 46, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 26, color: COBALT }}>&gt;</div>
          {/* selection highlight */}
          {t >= 18.5 && (
            <div style={{ position: "absolute", left: lineX - 14, top: baseY - 74, height: 94, width: (Math.max(1, CMD.length) * CW) + 30, background: COBALT, borderRadius: 7, opacity: selP, boxShadow: "0 8px 0 rgba(43,75,255,.25)", transform: `scaleX(${selP})`, transformOrigin: "left center" }} />
          )}
          {/* typed command */}
          <div style={{ position: "absolute", left: lineX, top: baseY - 78, height: 90, display: "flex", alignItems: "flex-end", fontFamily: FONT_MONO, fontWeight: 700, fontSize, lineHeight: `${fontSize}px`, color: IVORY, letterSpacing: "-0.02em", whiteSpace: "pre" }}>
            {typedText.split("").map((ch, i) => {
              const isParen = ch === "(" || ch === ")";
              return (
                <span key={i} style={{ display: "inline-block", width: CW, color: isParen ? (selected ? IVORY : "#91A7FF") : IVORY, opacity: 1 }}>
                  {ch}
                </span>
              );
            })}
            {!selected && typed < CMD.length && t > 16.24 && (
              <span style={{ display: "inline-block", width: 7, height: 78, background: IVORY, opacity: Math.floor((t - 16.0) / 0.34) % 2 === 0 ? 1 : 0.15 }} />
            )}
          </div>
          {/* key-press waveform ticks */}
          {CHAR_TIMES.map((ct, i) => {
            const dt = t - ct;
            if (dt < 0 || dt > 0.42 || i >= 18) return null;
            const h = 14 + ((i * 37) % 42) + 10 * Math.sin(i * 1.9);
            const op = 1 - dt / 0.42;
            return <div key={i} style={{ position: "absolute", left: lineX + i * CW + CW * 0.35, top: baseY + 18, width: 5, height: h * easeOutBack(clamp(dt / 0.08), 1.2), borderRadius: 3, background: i === 13 || i === 16 ? COBALT : ROSE, opacity: op }} />;
          })}
          {/* input hint */}
          <div style={{ position: "absolute", left: 250, top: baseY + 46, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.16em", color: IVORY, opacity: 0.32 }}>
            {typed < CMD.length ? "TYPE A WORLD-LEVEL COMMAND" : "COMMAND READY // ENTER EXECUTES"}
          </div>
          {/* ENTER key */}
          {enterIn > 0 && (
            <div style={{ position: "absolute", left: 1482, top: 750, width: 196, height: 74, opacity: enterIn, transform: `translateY(${(1 - enterIn) * 24 + (Math.abs(t - ENTER_CLICK) < 0.08 ? 4 : 0)}px) scale(${0.85 + 0.15 * enterIn})`, zIndex: 11 }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 196, height: 74, borderRadius: 16, background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "0 8px 0 rgba(0,0,0,.45), 0 0 0 6px rgba(242,237,225,.06)" }}>
                <div style={{ position: "absolute", inset: 8, borderRadius: 10, background: IVORY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 24, letterSpacing: "0.08em", color: INK }}>ENTER</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- parentheses stretch into cobalt window brackets (behind window) ---------------- */}
      {t >= 18.76 && t < 19.64 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 19, pointerEvents: "none" }}>
          {[
            { sx: lineX + 13 * CW, left: true },
            { sx: lineX + 16 * CW, left: false },
          ].map((b, k) => {
            const m = morphT;
            const x = lerp(b.sx, b.left ? TWIN.x - 40 : TWIN.x + TWIN.w - 10, m);
            const top = lerp(baseY - 46, TWIN.y - 16, m);
            const h = lerp(84, TWIN.h + 32, m);
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: x,
                  top,
                  width: 16,
                  height: h,
                  borderLeft: b.left ? `6px solid ${COBALT}` : undefined,
                  borderRight: b.left ? undefined : `6px solid ${COBALT}`,
                  borderTop: `6px solid ${COBALT}`,
                  borderBottom: `6px solid ${COBALT}`,
                  borderRadius: b.left ? "20px 0 0 20px" : "0 20px 20px 0",
                  opacity: bracketFade * 0.95,
                  transform: `rotate(${(1 - m) * (b.left ? -7 : 7)}deg)`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* ---------------- morph tokens: command → window parts ---------------- */}
      {morphShow && (
        <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
          {tokens.map((tok, k) => {
            const m = easeInOutCubic(seg(t, tok.f0, tok.f1));
            const sx = lineX + tok.i0 * CW;
            const sy = baseY - 74;
            const x = lerp(sx, tok.tx, m);
            const y = lerp(sy, tok.ty, m);
            const fs = lerp(fontSize, tok.ts, m);
            return (
              <div key={k} style={{ position: "absolute", left: x, top: y, fontFamily: FONT_MONO, fontWeight: 700, fontSize: fs, lineHeight: `${fs * 1.1}px`, color: INK, whiteSpace: "pre", opacity: alphaMorph(m) * (1 - seg(t, 19.23, 19.37)) }}>
                {tok.text}
              </div>
            );
          })}
          {/* semicolon and dot remnants fade */}
          <div style={{ position: "absolute", left: lineX + 17 * CW, top: baseY - 74, fontFamily: FONT_MONO, fontWeight: 700, fontSize, color: IVORY, opacity: 1 - seg(t, 18.8, 19.04) }}>;</div>
        </div>
      )}

      {/* ---------------- expanding window cover ---------------- */}
      {coverWin && (
        <div
          style={{
            position: "absolute",
            left: winX,
            top: winY,
            width: winW,
            height: winH,
            borderRadius: lerp(10, 24, winT),
            background: "#FBF7EE",
            border: `${lerp(2, 3, winT)}px solid ${INK}`,
            boxShadow: "10px 14px 0 rgba(8,8,10,.28)",
            zIndex: 20,
            overflow: "hidden",
            opacity: clamp(winT * 5),
          }}
        >
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FCF8F0 0%, #F7F0E4 100%)" }} />
          {winT > 0.55 && (
            <div style={{ position: "absolute", inset: 8, borderRadius: 16, background: "#FBF7EE", border: `2px solid ${INK}`, opacity: seg(winT, 0.55, 0.9) }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)" }} />
              <div style={{ position: "absolute", right: 18, top: 21, display: "flex", gap: 6 }}>
                {[0, 1, 2].map((k) => <div key={k} style={{ width: 11, height: 11, borderRadius: 3, border: `2px solid ${INK}`, opacity: k === 0 ? 0.3 : 0.6 }} />)}
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 56, height: 3, background: COBALT, opacity: 0.6, transform: `scaleX(${seg(t, 18.95, 19.34)})`, transformOrigin: "left center" }} />
            </div>
          )}
        </div>
      )}

      {/* final window + title tokens */}
      {showFinalWindow && (
        <div style={{ opacity: clamp(winInFinal * 2.5), transform: `scale(${0.92 + 0.08 * winInFinal})`, transformOrigin: "50% 55%" }}>
          <TWindow t={t} cursor={[cx, cy]} bounce={bounce} tilt={tilt} faceAwake={faceAwake} smile={smile} blink={blink} />
        </div>
      )}
      {showBigTitle && <BigTitle t={t} />}

      {/* final click ripple on workspace before geometry */}
      {finalClickPulse > 0 && finalClickPulse < 1 && (
        <div style={{ position: "absolute", left: 712 - 90 * finalClickPulse, top: 440 - 90 * finalClickPulse, width: 180 * finalClickPulse + 20, height: 180 * finalClickPulse + 20, borderRadius: "50%", border: `4px solid ${COBALT}`, opacity: 0.7 * (1 - finalClickPulse), zIndex: 35 }} />
      )}

      {/* subtle scanline shimmer in black terminal stage */}
      {t < 18.9 && <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,.022) 0 1px, transparent 1px 4px)", pointerEvents: "none", zIndex: 12 }} />}

      {/* ---------------- cursor + click rings ---------------- */}
      <div style={{ position: "absolute", inset: 0, zIndex: 80, pointerEvents: "none" }}>
        {arrowVisible && <CursorLayer x={cx} y={cy} scale={1.08} fill={IVORY} stroke={INK} pressed={pressed} />}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ClickRing x={318} y={648} age={t - 16.28} color={IVORY} />
          <ClickRing x={1570} y={790} age={t - ENTER_CLICK} color={RED} maxRadius={96} />
          <ClickRing x={700} y={300} age={t - POKE_TITLE} />
          <ClickRing x={500} y={600} age={t - POKE_SIDE} />
          <ClickRing x={712} y={440} age={t - POKE_FINAL} color={COBALT} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const alphaMorph = (m: number) => (m < 0.05 ? m / 0.05 : 1);
