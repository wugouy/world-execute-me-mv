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
  INK,
  IVORY,
  MeChip,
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
import { syncInverse, syncTime } from "./audioSyncMap.generated";

const FPS = 60;
export const ACT_H_START = 47.672;
export const ACT_H_END = 74.045;
export const ACT_H_FRAMES = Math.round(ACT_H_END * 60) - Math.round(ACT_H_START * 60); // 1583

const H1 = 47.672;
const H2 = 51.363;
const H3 = 59.223;
const H4 = 66.601;
const H5 = 70.084;
const HEND = 74.045;

const near = (t: number, at: number, half = 0.065) => Math.abs(t - at) <= half;

/* ================================================================== */
/* shared desk backdrop + icons                                        */
/* ================================================================== */
const FolderSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <path d="M6 15 H22 L27 21 H50 V45 H6 Z" fill={COBALT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M6 24 H50" stroke={INK} strokeWidth={3} />
  </svg>
);
const TerminalSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={9} width={44} height={38} rx={8} fill={INK} stroke={INK} strokeWidth={3} />
    <path d="M15 22 L23 28 L15 34" fill="none" stroke={ACID} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    <line x1={28} y1={35} x2={40} y2={35} stroke={IVORY} strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);
const MusicSm: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <rect x={6} y={6} width={44} height={44} rx={12} fill={ROSE} stroke={INK} strokeWidth={3} />
    <path d="M23 36 V18 L38 14 V32" fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <ellipse cx={18} cy={37} rx={6} ry={4.5} fill={INK} />
    <ellipse cx={33} cy={33} rx={6} ry={4.5} fill={INK} />
  </svg>
);

const Backdrop: React.FC<{ cool?: number; cobalt?: number; sage?: number; rightLabel?: string; iconHue?: number }> = ({ cool = 0, cobalt = 0, sage = 0, rightLabel = "", iconHue = 0 }) => {
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "#F4EFE4" }} />
      <div style={{ position: "absolute", inset: 0, background: "#DCE5EF", opacity: cool }} />
      <div style={{ position: "absolute", inset: 0, background: "#1F44D6", opacity: cobalt }} />
      <div style={{ position: "absolute", inset: 0, background: "#A7BDB2", opacity: sage }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.56 }} />
      <div style={{ position: "absolute", right: 110, top: 150, width: 600, height: 600, borderRadius: "50%", border: "2px solid rgba(43,75,255,.2)" }} />
      <div style={{ position: "absolute", right: 160, top: 200, width: 500, height: 500, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.34)" }} />
      <div style={{ position: "absolute", left: 112, bottom: 150, width: 300, height: 300, borderRadius: "50%", border: "2px solid rgba(8,8,10,.12)" }} />
      <div style={{ position: "absolute", inset: 0, filter: iconHue ? `hue-rotate(${iconHue}deg) saturate(1.1)` : undefined }}>
        {[{ x: 112, y: 170, l: "FILES", n: <FolderSm size={58} /> }, { x: 1728, y: 168, l: "TERMINAL", n: <TerminalSm size={58} /> }, { x: 112, y: 748, l: "MUSIC", n: <MusicSm size={58} /> }].map((d) => (
          <div key={d.l} style={{ position: "absolute", left: d.x, top: d.y, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            {d.n}
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", color: cool + cobalt + sage > 0.5 ? (cobalt > 0.5 ? IVORY : INK) : INK, opacity: 0.62 }}>{d.l}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 698, top: 984, width: 524, height: 82 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(247,243,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.22), inset 0 2px 0 rgba(255,255,255,.8)" }} />
          <div style={{ position: "absolute", left: 48, top: 11 }}><FolderSm size={56} /></div>
          <div style={{ position: "absolute", left: 174, top: 11 }}><TerminalSm size={56} /></div>
          <div style={{ position: "absolute", left: 300, top: 11 }}><MusicSm size={56} /></div>
          <div style={{ position: "absolute", left: 426, top: 11, width: 56, height: 56, borderRadius: 14, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: INK }}>&gt;_&lt;</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 4px 0 rgba(8,8,10,.1)" }}>
        <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
        <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
        <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, color: INK, opacity: 0.56 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.5 }}>{rightLabel}</div>
        <div style={{ marginLeft: 18, width: 10, height: 10, borderRadius: 5, background: ACID, border: `1.5px solid ${INK}` }} />
      </div>
    </div>
  );
};

const ChromeWin: React.FC<{ x: number; y: number; w: number; h: number; title?: React.ReactNode; bodyStyle?: React.CSSProperties; children?: React.ReactNode; warm?: number; z?: number; style?: React.CSSProperties }> = ({ x, y, w, h, title, bodyStyle, children, warm = 0, z = 20, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, boxSizing: "border-box", borderRadius: 24, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxShadow: "14px 17px 0 rgba(8,8,10,.25)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 15, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 58, boxSizing: "border-box", background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, zIndex: 6 }}>{title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, overflow: "hidden", ...bodyStyle }}>{children}</div>
      {warm > 0 && <div style={{ position: "absolute", inset: 0, borderRadius: 15, boxShadow: `inset 0 0 0 4px rgba(255,176,84,${0.65 * warm}), inset 0 0 50px rgba(255,158,96,${0.3 * warm})`, pointerEvents: "none", zIndex: 8 }} />}
    </div>
  </div>
);

const Cur: React.FC<{ x: number; y: number; pressed?: boolean }> = ({ x, y, pressed }) => (
  <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
    <CursorLayer x={x} y={y} scale={1.08} fill={IVORY} stroke={INK} pressed={pressed} />
  </div>
);

/* ================================================================== */
/* H01  blind my vision / dizzy                                        */
/* ================================================================== */
const spiralPath = (rBase = 5, turns = 2.5, grow = 5.2) => {
  const pts: string[] = [];
  const N = 70;
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * turns * Math.PI * 2;
    const r = rBase + grow * a;
    pts.push(`${k === 0 ? "M" : "L"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
};
const SPIRAL = spiralPath();

const H01: React.FC<{ t: number }> = ({ t }) => {
  const HW = { x: 460, y: 250, w: 1000, h: 560 };
  const cardIn = easeOutBack(seg(t, 47.82, 48.14), 1.2);
  const bslP = easeInOutCubic(seg(t, 48.24, 48.78));
  const bKnobX = lerp(1772, 1512, bslP);
  const dim = 0.76 * easeInOutCubic(seg(t, 48.28, 48.8));
  const curtP = easeInOutCubic(seg(t, 48.86, 49.28));
  const liftP = easeInOutCubic(seg(t, 51.1, 51.38));
  const curtY = -760 + curtP * 760 - liftP * 330;
  const tiltEnv = easeOutCubic(seg(t, 49.22, 49.56)) * (1 - easeInCubic(seg(t, 50.9, 51.02)));
  const tilt = 9.5 * Math.sin((t - 49.22) * 4.9) * tiltEnv;
  const eyesOp = seg(t, 49.38, 49.62) * (1 - seg(t, 51.04, 51.24));
  const wobble = 7.5 * Math.sin((t - 49.22) * 6.2) * tiltEnv;

  const [kx, ky] = keyed2(
    t,
    [
      [47.672, 1500, 232],
      [47.95, 1700, 116],
      [48.2, 1772, 117],
      [48.24, 1772, 117],
      [48.82, 1512, 117],
      [48.98, 1640, 150],
      [49.12, 1504, 232],
      [49.22, 1504, 232],
      [51.02, 1504, 232],
      [51.14, 1480, 238],
      [51.36, 1430, 242],
    ],
    easeInOutCubic
  );
  let cx = kx;
  let cy = ky;
  if (t >= 48.24 && t <= 48.78) {
    cx = bKnobX + 8;
    cy = 117;
  } else if (t >= 49.22 && t <= 51.0) {
    cx = 1504 + 82 * Math.sin((t - 49.22) * 4.9);
    cy = 232;
  }
  const pressed = near(t, 48.2, 0.05) || (t >= 48.24 && t <= 48.78) || (t >= 49.22 && t <= 51.0);

  return (
    <AbsoluteFill style={{ background: "#0E1018", overflow: "hidden" }}>
      {/* first tilt layer: desktop + window */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${HW.x + HW.w / 2}px ${HW.y + HW.h / 2}px`, transform: `rotate(${tilt}deg)` }}>
        <Backdrop cool={0.85} rightLabel="POWER / DC" />
        <ChromeWin
          x={HW.x}
          y={HW.y}
          w={HW.w}
          h={HW.h}
          title={
            <>
              <MeChip face="._." size={42} />
              <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
              <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
              <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>power panel</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: "#123A63" }}>DC / STABLE</div>
            </>
          }
          bodyStyle={{ background: "#090D15" }}
        >
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(80,110,190,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(80,110,190,.16) 1px, transparent 1px)", backgroundSize: "46px 46px" }} />
          <div style={{ position: "absolute", left: 46, top: 64, width: 300, height: 340, borderRadius: 22, background: "linear-gradient(180deg,#F4EFE5,#E8E0D1)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(0,0,0,.35)" }}>
            <div style={{ position: "absolute", left: 22, top: 18, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.48 }}>CURRENT SELECT</div>
            <div style={{ position: "absolute", left: 62, top: 64, width: 176, height: 176, borderRadius: "50%", background: "radial-gradient(circle at 34% 26%,#fff 0%,#D7E0EB 24%,#8C99AB 58%,#3B4556 100%)", border: `3px solid ${INK}`, boxShadow: "inset 0 -7px 0 rgba(0,0,0,.24), 0 8px 0 rgba(8,8,10,.22)" }}>
              <div style={{ position: "absolute", inset: 0, transform: "rotate(64deg)" }}>
                <div style={{ position: "absolute", left: 78, top: 12, width: 20, height: 86, borderRadius: 10, background: INK }} />
                <div style={{ position: "absolute", left: 78, top: 5, width: 20, height: 15, borderRadius: 5, background: "#FFFFFF", border: `2px solid ${INK}` }} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 84, top: 284, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, color: COBALT }}>DC</div>
          </div>
          <div style={{ position: "absolute", left: 390, top: 86, width: 530, height: 290, borderRadius: 20, background: "#0A1020", border: `2.5px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(80,110,190,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(80,110,190,.18) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
            <div style={{ position: "absolute", left: 34, right: 34, top: 148, height: 5, borderRadius: 3, background: "#FFFFFF", boxShadow: "0 0 14px rgba(255,255,255,.55)" }} />
            <div style={{ position: "absolute", left: 18, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: "rgba(255,255,255,.7)" }}>DC</div>
          </div>
        </ChromeWin>
      </div>

      {/* dim layer */}
      <div style={{ position: "absolute", inset: 0, background: "#04050A", opacity: dim, zIndex: 30 }} />

      {/* second tilt layer: floating controls + curtain + ME eyes + status bar */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${HW.x + HW.w / 2}px ${HW.y + HW.h / 2}px`, transform: `rotate(${tilt}deg)`, zIndex: 40 }}>
        {/* curtain */}
        {curtP > 0 && (
          <div style={{ position: "absolute", left: -240, top: curtY, width: 2400, height: 760, background: "#0A0B11", boxShadow: "0 14px 24px rgba(0,0,0,.55)", zIndex: 41 }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 22, background: CHROME_GRAD, borderTop: `2px solid ${INK}`, boxShadow: "inset 0 3px 0 rgba(255,255,255,.6)" }} />
          </div>
        )}
        {/* glowing status bar (kept above curtain and dim) */}
        <div style={{ position: "absolute", left: HW.x + 3, top: HW.y + HW.h - 66, width: HW.w - 6, height: 52, borderRadius: 12, background: "linear-gradient(180deg,#F6F1E6,#DED6C6)", border: `2px solid ${INK}`, boxShadow: `0 0 0 3px rgba(228,255,79,.25), 0 6px 0 rgba(0,0,0,.45), 0 0 26px rgba(242,237,225,.35)`, zIndex: 45, display: "flex", alignItems: "center", padding: "0 20px", transform: `rotate(${wobble}deg)` }}>
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: tiltEnv > 0.1 ? COBALT : INK, opacity: 0.7 }}>{tiltEnv > 0.1 ? "DIZZY / HOLD ON" : "STATUS READY"}</div>
        </div>
        {/* spiral eyes over curtain */}
        {eyesOp > 0 && (
          <>
            <div style={{ position: "absolute", left: 876, top: 424, width: 112, height: 112, opacity: eyesOp, zIndex: 46, transform: `rotate(${(t - 49.4) * 420}deg)` }}>
              <svg width={112} height={112} viewBox="-64 -64 128 128"><path d={SPIRAL} fill="none" stroke={IVORY} strokeWidth={5} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,.5))" }} /></svg>
            </div>
            <div style={{ position: "absolute", left: 1036, top: 424, width: 112, height: 112, opacity: eyesOp, zIndex: 46, transform: `rotate(${-(t - 49.4) * 380}deg) scaleX(-1)` }}>
              <svg width={112} height={112} viewBox="-64 -64 128 128"><path d={SPIRAL} fill="none" stroke={ROSE} strokeWidth={5} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px rgba(255,138,154,.6))" }} /></svg>
            </div>
          </>
        )}
        {/* brightness popover */}
        <div style={{ position: "absolute", left: 1390, top: 84, width: 470, height: 78, opacity: clamp(cardIn * 2), transform: `scale(${0.8 + 0.2 * cardIn})`, transformOrigin: "90% 0%", zIndex: 47, borderRadius: 22, background: "#FBF7EE", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(0,0,0,.35)" }}>
          <div style={{ position: "absolute", left: 22, top: 20, width: 26, height: 26, borderRadius: "50%", border: `3px solid ${INK}` }}>
            <div style={{ position: "absolute", left: 9, top: 2, width: 5, height: 5, borderRadius: "50%", background: INK }} />
            {Array.from({ length: 6 }).map((_, k) => {
              const a = (k / 6) * Math.PI * 2;
              return <div key={k} style={{ position: "absolute", left: 10 + Math.cos(a) * 15, top: 10 + Math.sin(a) * 15, width: 4, height: 4, borderRadius: "50%", background: INK }} />;
            })}
          </div>
          <div style={{ position: "absolute", left: 112, top: 34, width: 344, height: 8, borderRadius: 4, background: "rgba(8,8,10,.16)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, bKnobX - 1508), borderRadius: 4, background: COBALT }} />
          </div>
          <div style={{ position: "absolute", left: bKnobX - 1390 - 17, top: 38 - 16, width: 34, height: 34, borderRadius: 11, background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: "0 4px 0 rgba(0,0,0,.3), 0 0 0 4px rgba(43,75,255,.25)" }} />
          <div style={{ position: "absolute", right: 18, top: 54, fontFamily: FONT_MONO, fontSize: 11, letterSpacing: "0.1em", color: INK, opacity: 0.42 }}>BRIGHT {String(Math.round((1 - bslP) * 100)).padStart(3, " ")}</div>
        </div>
        {/* dizzy knob panel */}
        <div style={{ position: "absolute", left: 1452, top: 180, width: 104, height: 104, opacity: clamp(cardIn * 2), transform: `scale(${0.8 + 0.2 * cardIn})`, zIndex: 47, borderRadius: 24, background: "#FBF7EE", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(0,0,0,.35)" }}>
          <div style={{ position: "absolute", left: 21, top: 21, width: 62, height: 62, borderRadius: "50%", background: "radial-gradient(circle at 35% 28%,#fff 0%,#D6DFEA 26%,#8C99AB 62%,#3B4556 100%)", border: `2.5px solid ${INK}`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.24)" }}>
            <div style={{ position: "absolute", left: 25, top: 5, width: 10, height: 26, borderRadius: 5, background: INK, transformOrigin: "50% 26px", transform: `rotate(${tilt * 7}deg)` }} />
          </div>
        </div>
      </div>

      {/* afterimages of cursor while dizzy */}
      {t >= 49.3 && t < 51.02 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 82, pointerEvents: "none" }}>
          <CursorLayer x={1504 + 82 * Math.sin((t - 49.22) * 4.9 - 0.34)} y={232} scale={1.08} fill="rgba(242,237,225,.22)" stroke="rgba(8,8,10,.25)" />
          <CursorLayer x={1504 + 82 * Math.sin((t - 49.22) * 4.9 - 0.68)} y={232} scale={1.08} fill="rgba(242,237,225,.1)" stroke="rgba(8,8,10,.15)" />
        </div>
      )}

      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={1772} y={117} age={t - 48.2} color={COBALT} maxRadius={46} />
      </div>
      <Cur x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* H02  travel A.D → B.C / unite                                       */
/* ================================================================== */
const MW2 = { x: 230, y: 250, w: 900, h: 600 };
const YW2 = { x: 1180, y: 290, w: 520, h: 520 };
const MERGED = { x: 230, y: 250, w: 1420, h: 640 };

const H02_YEARS = [
  { year: "2026", era: "A.D." },
  { year: "1950", era: "A.D." },
  { year: "1880", era: "A.D." },
  { year: "1492", era: "A.D." },
  { year: "1066", era: "A.D." },
  { year: "476", era: "A.D." },
  { year: "221", era: "B.C." },
  { year: "44", era: "B.C." },
  { year: "51", era: "B.C." },
];

const EraPresent: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#081128 0%,#0F1E44 52%,#1C3363 100%)", overflow: "hidden" }}>
    {Array.from({ length: 28 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 20 + ((i * 83.7) % 820), top: 14 + ((i * 41.3) % 150), width: 2 + (i % 3), height: 2 + (i % 3), borderRadius: "50%", background: i % 5 ? "#DDE7FF" : "#F4D28C", opacity: 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + i)) }} />
    ))}
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(100,140,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(100,140,255,.16) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
    <div style={{ position: "absolute", right: 180, top: 30, width: 58, height: 58, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFF7DD, #D8B36C)", border: `2.5px solid ${INK}`, boxShadow: "0 0 40px rgba(244,210,140,.45)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "linear-gradient(180deg,#111D3C,#080D1D)", borderTop: "2px solid rgba(100,140,255,.4)" }} />
    {[{ x: 28, w: 56, h: 120, c: "#0C1734" }, { x: 96, w: 74, h: 170, c: "#122148" }, { x: 184, w: 50, h: 104, c: "#0D1938" }, { x: 246, w: 90, h: 146, c: "#142554" }, { x: 354, w: 64, h: 92, c: "#0C1734" }, { x: 660, w: 80, h: 132, c: "#112148" }, { x: 750, w: 56, h: 90, c: "#0C1734" }, { x: 820, w: 66, h: 152, c: "#122148" }].map((b, i) => (
      <div key={i} style={{ position: "absolute", left: b.x, bottom: 58, width: b.w, height: b.h, background: b.c, border: "2px solid rgba(100,140,255,.28)", borderRadius: "6px 6px 0 0", backgroundImage: "repeating-linear-gradient(90deg, transparent 0 10px, rgba(184,255,61,.24) 10px 14px, transparent 14px 24px)", backgroundSize: "24px 18px", backgroundPosition: "4px 10px" }} />
    ))}
    <div style={{ position: "absolute", left: 80, top: 70, width: 174, height: 108, borderRadius: 14, background: "#F8F2E6", border: `3px solid ${INK}`, boxShadow: "6px 8px 0 rgba(0,0,0,.38)", padding: "10px 12px" }}>
      <div style={{ display: "flex", gap: 5, marginBottom: 9 }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 9, height: 9, borderRadius: "50%", background: k === 0 ? ROSE : k === 1 ? "#D7B400" : ACID, border: `1px solid ${INK}` }} />)}</div>
      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: COBALT, marginBottom: 7 }}>&gt; me</div>
      {[74, 58, 88].map((w, k) => <div key={k} style={{ height: 6, width: `${w}%`, borderRadius: 3, background: "rgba(8,8,10,.24)", marginBottom: 6 }} />)}
    </div>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.14em", color: "rgba(244,239,228,.66)" }}>A.D. 2026 / PRESENT</div>
  </div>
);

const Gear: React.FC<{ cx: number; cy: number; r: number; teeth: number; col: string; ang: number }> = ({ cx, cy, r, teeth, col, ang }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
    {Array.from({ length: teeth }).map((_, k) => (
      <rect key={k} x={-5} y={-r - 14} width={10} height={18} rx={3} fill={col} stroke={INK} strokeWidth={2.5} transform={`rotate(${(k * 360) / teeth})`} />
    ))}
    <circle r={r} fill="#23140D" stroke={INK} strokeWidth={7} />
    <circle r={r} fill="none" stroke={col} strokeWidth={6} />
    <circle r={r * 0.62} fill="none" stroke={col} strokeWidth={5} />
    <circle r={r * 0.18} fill={col} stroke={INK} strokeWidth={3} />
    {Array.from({ length: 6 }).map((_, k) => <line key={k} x1={0} y1={-r * 0.22} x2={0} y2={-r * 0.6} stroke={col} strokeWidth={6} strokeLinecap="round" transform={`rotate(${k * 60})`} />)}
  </g>
);

const EraClockwork: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 58% 38%, #5A3B24 0%, #2E1C12 62%, #190E0A 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(214,165,90,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(214,165,90,.13) 1px, transparent 1px)", backgroundSize: "46px 46px" }} />
    <svg width="872" height="322" viewBox="0 0 872 322" style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M ${90 + k * 34} 286 C ${58 + k * 36} 222, ${122 + k * 30} 178, ${94 + k * 32} 104`} fill="none" stroke="rgba(244,239,228,.18)" strokeWidth={12} strokeLinecap="round" strokeDasharray="3 22" strokeDashoffset={-(t * 40 + k * 9)} />
      ))}
      <Gear cx={566} cy={166} r={88} teeth={16} col="#D6A55A" ang={t * 32} />
      <Gear cx={688} cy={232} r={54} teeth={12} col="#B98246" ang={-t * 46} />
      <Gear cx={438} cy={242} r={48} teeth={10} col="#E4BC78" ang={t * 52} />
      {/* pendulum */}
      <g transform={`rotate(${18 * Math.sin(t * 3.2)} 250 44)`}>
        <line x1={250} y1={44} x2={250} y2={226} stroke="#D6A55A" strokeWidth={5} strokeLinecap="round" />
        <circle cx={250} cy={232} r={24} fill="#D6A55A" stroke={INK} strokeWidth={4} />
        <circle cx={250} cy={232} r={9} fill="#23140D" />
      </g>
      <circle cx={250} cy={44} r={10} fill="#D6A55A" stroke={INK} strokeWidth={3} />
      <line x1={0} y1={288} x2={872} y2={288} stroke="rgba(214,165,90,.5)" strokeWidth={3} />
      {[54, 330, 748].map((x) => <rect key={x} x={x} y={186} width={26} height={102} rx={8} fill="#3B261B" stroke="rgba(214,165,90,.55)" strokeWidth={2.5} />)}
    </svg>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.14em", color: "rgba(244,239,228,.66)" }}>A.D. 1880 / CLOCKWORK</div>
  </div>
);

const EraAntiquity: React.FC<{ t: number }> = ({ t }) => {
  const sweep = 0.5 + 0.5 * Math.sin(t * 1.35);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1A2038 0%,#4B3943 36%,#B9855B 66%,#DDB988 100%)", overflow: "hidden" }}>
      {Array.from({ length: 22 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 14 + ((i * 47.3) % 840), top: 8 + ((i * 19.7) % 112), width: 2, height: 2, borderRadius: "50%", background: "#FFF1D0", opacity: 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.6 + i)) }} />
      ))}
      <div style={{ position: "absolute", right: 330, top: 96, width: 76, height: 76, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #FFE9B8, #E29C5D)", border: `2.5px solid ${INK}`, boxShadow: "0 0 46px rgba(255,213,150,.55)" }} />
      <svg width="872" height="322" viewBox="0 0 872 322" style={{ position: "absolute", inset: 0 }}>
        {/* dunes + pyramids */}
        <path d="M 0 270 C 120 236, 220 248, 330 268 C 450 236, 560 244, 700 262 C 790 250, 840 252, 872 260 L 872 322 L 0 322 Z" fill="#C79A68" opacity={0.55} />
        <polygon points="26,270 154,152 286,270" fill="#B78555" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <polygon points="154,152 286,270 219,270" fill="#8F6039" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <polygon points="194,270 278,194 360,270" fill="#A9774D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {/* columns */}
        {[592, 630, 668].map((x, k) => (
          <g key={x}>
            <rect x={x} y={112 + k * 14} width={24} height={164 - k * 14} rx={3} fill="#D3AE7D" stroke={INK} strokeWidth={3} />
            <rect x={x - 7} y={102 + k * 14} width={38} height={14} rx={3} fill="#E2C093" stroke={INK} strokeWidth={2.5} />
            <rect x={x - 7} y={268} width={38} height={12} rx={3} fill="#E2C093" stroke={INK} strokeWidth={2.5} />
            {[0, 1, 2].map((j) => <line key={j} x1={x + 7 + j * 5} y1={126 + k * 14} x2={x + 7 + j * 5} y2={262} stroke="rgba(8,8,10,.22)" strokeWidth={1.5} />)}
          </g>
        ))}
        {/* sundial */}
        <g transform="translate(438 254)">
          <ellipse cx={0} cy={10} rx={150} ry={22} fill="rgba(70,40,20,.35)" />
          <rect x={-152} y={0} width={304} height={30} rx={9} fill="#D0AD7E" stroke={INK} strokeWidth={3.5} />
          <path d="M -124 0 A 124 124 0 0 1 124 0 Z" fill="#EAD5AC" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 11 }).map((_, k) => {
            const a = Math.PI + (k / 10) * Math.PI;
            return <line key={k} x1={0} y1={0} x2={Math.cos(a) * 114} y2={Math.sin(a) * 114} stroke={INK} strokeWidth={k === 5 ? 3 : 1.5} opacity={0.62} />;
          })}
          <path d="M 0 0 L 38 -122 L 58 0 Z" fill="#5B3B2B" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <line x1={0} y1={0} x2={Math.cos(Math.PI * 1.12 + sweep * 0.88) * 110} y2={Math.sin(Math.PI * 1.12 + sweep * 0.88) * 110} stroke="#3A2418" strokeWidth={8} strokeLinecap="round" opacity={0.72} />
          <circle cx={0} cy={0} r={9} fill={INK} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 20, top: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 12, letterSpacing: "0.14em", color: "rgba(255,246,228,.78)" }}>B.C. 51 / ANTIQUITY</div>
    </div>
  );
};

const H02: React.FC<{ t: number }> = ({ t }) => {
  // "To A.D to B.C" is actually sung 53.20 -> 54.58s: drag/travel must happen across that phrase.
  const travelT0 = syncTime(53.15);
  const travelT1 = syncTime(54.88);
  const travelP = easeInOutCubic(seg(t, travelT0, travelT1));
  const cobaltP = clamp(1 - Math.abs(travelP - 0.5) * 2.15);
  const sageP = clamp((travelP - 0.76) / 0.24);
  const pageP = easeInOutCubic(seg(t, syncTime(54.25), syncTime(54.82)));
  const tlIn = easeOutCubic(seg(t, syncTime(51.45), syncTime(51.85)));
  const ywIn = easeOutCubic(seg(t, syncTime(54.95), syncTime(55.45)));
  const dragT0 = syncTime(55.58);
  const dragT1 = syncTime(56.38);
  const youDragP = easeInOutCubic(seg(t, dragT0, dragT1));
  const snapT0 = syncTime(56.42);
  const snapT1 = syncTime(56.68);
  const snapP = clamp(easeOutCubic(seg(t, snapT0, snapT1)));
  const snapped = t >= snapT1;
  const snapShake = t >= snapT0 ? 6 * Math.exp(-(t - snapT0) / 0.13) * Math.sin((t - snapT0) * 46) : 0;
  const ywX = snapped ? 1130 : lerp(lerp(1960, 1180, ywIn), 1130, snapP) - (t >= dragT0 && t < dragT1 ? 22 * youDragP : 0);
  const zipP = easeInOutCubic(seg(t, syncTime(56.70), syncTime(57.65)));
  const progP = easeInOutCubic(seg(t, syncTime(57.70), syncTime(58.45)));
  const blush = easeOutBack(seg(t, syncTime(58.30), syncTime(58.65)), 1.5);
  const knobX = lerp(968, 392, travelP);
  const eraPos = travelP * 2;
  // years roll 2026 → 1880 during the first era slide, then 1880 → 51 B.C.
  const reelPos = travelP <= 0.5
    ? (travelP / 0.5) * 2
    : 2 + ((travelP - 0.5) / 0.5) * (H02_YEARS.length - 3);
  const travelPulse = Math.sin(Math.PI * clamp(travelP, 0, 1));
  const bcNow = travelP > 0.79;

  const [kx, ky] = keyed2(
    t,
    [
      [syncTime(51.37), 1500, 232],
      [syncTime(51.8), 968, 758],
      [travelT0, 968, 758],
      [travelT1, 392, 758],
      [syncTime(55.0), 650, 710],
      [syncTime(55.2), 1000, 640],
      [syncTime(55.34), 1400, 590],
      [syncTime(55.42), 1420, 590],
      [dragT1, 1150, 590],
      [syncTime(56.55), 1150, 590],
      [syncTime(56.9), 1130, 640],
      [syncTime(57.15), 1130, 480],
      [syncTime(57.55), 1130, 740],
      [syncTime(57.85), 1110, 640],
      [syncTime(58.1), 1120, 600],
      [syncTime(58.5), 1130, 570],
      [syncTime(58.78), 1130, 570],
    ],
    easeInOutCubic
  );
  let cx = kx;
  let cy = ky;
  if (t >= travelT0 && t <= travelT1) {
    cx = knobX;
    cy = 758;
  } else if (t >= dragT0 && t <= dragT1) {
    cx = lerp(1420, 1130, youDragP);
    cy = 590;
  }
  const pressed = (t >= travelT0 && t <= travelT1) || (t >= dragT0 && t <= dragT1) || near(t, syncTime(56.46), 0.06);

  const youWin = (
    <div style={{ position: "absolute", left: ywX, top: YW2.y, width: YW2.w, height: YW2.h, boxSizing: "border-box", zIndex: 25, borderRadius: 24, background: "linear-gradient(140deg,#FFE6E6 0%,#C9D2E0 30%,#FFFFFF 50%,#B6C2D2 72%,#F5DDE2 100%)", border: `3px solid ${INK}`, padding: 9, boxShadow: "14px 17px 0 rgba(8,8,10,.26)", opacity: clamp(ywIn * 3) }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 15, background: "#F9EDEA", border: `2px solid ${INK}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 58, background: "linear-gradient(180deg,#FFF7F3,#F3DCD8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: ROSE, border: `2px solid ${INK}` }} />
          <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>YOU</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.1em", color: INK, opacity: 0.45 }}>ARROW ONLY</div>
        </div>
        <div style={{ position: "absolute", inset: 0, top: 58, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `translateX(${youDragP * -26}px) scale(${1 + 0.05 * youDragP})` }}>
            <svg width="180" height="206" viewBox="0 0 104 118">
              <path d="M 22 8 L 22 96 L 46 76 L 62 112 L 78 104 L 62 68 L 94 62 Z" fill={IVORY} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Backdrop cool={0} cobalt={cobaltP * 0.9} sage={sageP * 0.86} rightLabel={bcNow ? "ERA / B.C." : "ERA / A.D."} iconHue={travelP * 90} />

      <div style={{ position: "absolute", inset: 0, zIndex: 20, transform: `translateX(${snapShake}px)` }}>
        {!snapped ? (
          <>
            {/* ME window = time machine viewport + year reel + timeline */}
            <ChromeWin
              x={MW2.x}
              y={MW2.y}
              w={MW2.w}
              h={MW2.h}
              title={
                <>
                  <MeChip face={bcNow ? "^_^" : "•_•"} size={42} />
                  <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                  <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>time travel</div>
                  <div style={{ flex: 1 }} />
                  <div style={{ padding: "4px 12px", borderRadius: 8, background: bcNow ? INK : COBALT, color: IVORY, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, letterSpacing: "0.06em" }}>{bcNow ? "B.C." : "A.D."}</div>
                </>
              }
              bodyStyle={{ background: "#FBF7EE" }}
            >
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

              {/* panorama window across three eras */}
              <div style={{ position: "absolute", left: 22, right: 22, top: 18, height: 322, borderRadius: 18, border: `2.5px solid ${INK}`, overflow: "hidden", background: "#0B1430", zIndex: 2, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)" }}>
                {[0, 1, 2].map((i) => {
                  const d = i - eraPos;
                  if (Math.abs(d) > 1.35) return null;
                  return (
                    <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${d * 560}px)`, zIndex: Math.round((1.4 - Math.abs(d)) * 100) }}>
                      {i === 0 ? <EraPresent t={t} /> : i === 1 ? <EraClockwork t={t} /> : <EraAntiquity t={t} />}
                    </div>
                  );
                })}
                {/* speed streaks + flying calendar pages during the jump */}
                {travelPulse > 0.02 && (
                  <div style={{ position: "absolute", inset: 0, zIndex: 200, pointerEvents: "none" }}>
                    {Array.from({ length: 8 }).map((_, k) => {
                      const c = (((t - 51.9) * 1.32 + k * 0.17) % 1 + 1) % 1;
                      const x = 800 - c * 1020 + (k % 3) * 26;
                      const y = 24 + ((k * 53) % 186) + Math.sin(c * Math.PI * 2 + k) * 12;
                      const op = travelPulse * clamp(1 - Math.abs(c - 0.45) * 1.8, 0, 1) * 0.84;
                      return (
                        <div key={k} style={{ position: "absolute", left: x, top: y, width: 46, height: 58, opacity: op, transform: `rotate(${(k % 2 ? 1 : -1) * (16 + c * 170)}deg)`, borderRadius: 6, background: "#F6EBD4", border: `2px solid ${INK}`, boxShadow: "3px 4px 0 rgba(0,0,0,.25)", overflow: "hidden" }}>
                          <div style={{ height: 13, background: k % 2 ? ROSE : COBALT, borderBottom: `1.5px solid ${INK}` }} />
                          <div style={{ padding: "6px 7px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
                            {Array.from({ length: 6 }).map((_, j) => <div key={j} style={{ height: 4, borderRadius: 2, background: "rgba(8,8,10,.28)" }} />)}
                          </div>
                        </div>
                      );
                    })}
                    {Array.from({ length: 7 }).map((_, k) => {
                      const c = (((t * 1.8 + k * 0.21) % 1) + 1) % 1;
                      return <div key={k} style={{ position: "absolute", left: 840 - c * 900, top: 34 + k * 40, width: 80 + (k % 3) * 40, height: 2, background: "rgba(244,239,228,.34)", opacity: travelPulse * 0.8 }} />;
                    })}
                  </div>
                )}
                {/* year odometer reel */}
                <div style={{ position: "absolute", right: 14, top: 12, width: 178, height: 136, zIndex: 300, borderRadius: 14, background: "rgba(7,11,24,.84)", border: "2px solid rgba(244,239,228,.42)", boxShadow: "0 8px 0 rgba(0,0,0,.25)", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 12, top: 8, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.14em", color: "rgba(244,239,228,.55)" }}>YEAR REEL / ROLL BACK</div>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 26, bottom: 6, overflow: "hidden" }}>
                    {H02_YEARS.map((yr, i) => {
                      const off = (i - reelPos) * 32;
                      const dist = Math.abs(off);
                      if (dist > 76) return null;
                      const op = clamp(1 - dist / 74, 0, 1);
                      return (
                        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: `translateY(${off - 11}px)`, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, letterSpacing: "0.04em", color: dist < 16 ? ACID : "rgba(244,239,228,.85)", opacity: 0.2 + 0.8 * op }}>
                          {yr.year}<span style={{ marginLeft: 8, fontSize: 11, color: "rgba(244,239,228,.55)" }}>{yr.era}</span>
                        </div>
                      );
                    })}
                    <div style={{ position: "absolute", left: 12, right: 12, top: "50%", height: 30, marginTop: -15, borderRadius: 8, border: "1.5px solid rgba(184,255,61,.5)" }} />
                  </div>
                </div>
              </div>

              {/* timeline panel: YOU drags the handle from A.D. to B.C. */}
              <div style={{ position: "absolute", left: 42, right: 42, bottom: 18, height: 146, borderRadius: 18, background: "#F9F4EA", border: `2.5px solid ${INK}`, boxShadow: "6px 8px 0 rgba(8,8,10,.14)", opacity: tlIn, transform: `translateY(${(1 - tlIn) * 130}px)`, zIndex: 3 }}>
                <div style={{ position: "absolute", left: 18, top: 12, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.46 }}>TIME LINE / DRAG TO TRAVEL</div>
                <div style={{ position: "absolute", left: 36, top: 72, fontFamily: FONT_DISPLAY, fontSize: 20, color: INK }}>B.C.</div>
                <div style={{ position: "absolute", right: 36, top: 72, fontFamily: FONT_DISPLAY, fontSize: 20, color: INK }}>A.D.</div>
                <div style={{ position: "absolute", left: 106, right: 106, top: 82, height: 8, borderRadius: 4, background: "rgba(8,8,10,.14)" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, borderRadius: 4, background: "linear-gradient(90deg,#E7B48B,#D6A55A 30%,#2B4BFF 68%,#8FAFA2 100%)" }} />
                  {Array.from({ length: 13 }).map((_, k) => <div key={k} style={{ position: "absolute", left: `${(k / 12) * 100}%`, top: 14, width: 2, height: 9, background: INK, opacity: 0.32 }} />)}
                  <div style={{ position: "absolute", left: `${(1 - travelP) * 100}%`, top: 4 - 20, width: 38, height: 38, marginLeft: -19, borderRadius: "50%", background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: "0 4px 0 rgba(0,0,0,.3), 0 0 0 4px rgba(43,75,255,.25)" }}>
                    <div style={{ position: "absolute", left: 13, top: 13, width: 8, height: 8, borderRadius: "50%", background: bcNow ? "#D6A55A" : COBALT }} />
                    <div style={{ position: "absolute", left: 16, top: 2, width: 2.5, height: 6, background: INK }} />
                  </div>
                </div>
                <div style={{ position: "absolute", left: 106, top: 108, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", color: INK, opacity: 0.5 }}>51 B.C.</div>
                <div style={{ position: "absolute", left: "50%", top: 108, transform: "translateX(-50%)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", color: INK, opacity: 0.42 }}>YEAR REEL ↺</div>
                <div style={{ position: "absolute", right: 106, top: 108, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", color: INK, opacity: 0.5 }}>2026</div>
              </div>
            </ChromeWin>
      {t >= syncTime(54.93) && youWin}
          </>
        ) : (
          /* ---------- merged window: modern A.D. × ancient B.C. ---------- */
          <ChromeWin
            x={MERGED.x}
            y={MERGED.y}
            w={MERGED.w}
            h={MERGED.h}
            title={
              <>
                <MeChip face={blush > 0.3 ? "^_^" : "•‿•"} size={42} />
                <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
                <div style={{ width: 26, height: 26, borderRadius: 7, background: "linear-gradient(90deg,#0F1E44 50%,#D6B06A 50%)", border: `2px solid ${INK}` }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: INK }}>you</div>
                <div style={{ marginLeft: 4, padding: "3px 9px", borderRadius: 7, background: "rgba(8,8,10,.06)", border: "1.5px solid rgba(8,8,10,.22)", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.08em", color: INK, opacity: 0.72 }}>A.D. × B.C.</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: COBALT }}>{progP > 0.97 ? "UNITED" : "LINKING"}</div>
              </>
            }
            bodyStyle={{ background: "#FBF7EE", display: "block" }}
          >
            {/* left half: A.D. 2026 / modern ME */}
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 887, background: "#0B1430", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(100,140,255,.17) 1px, transparent 1px), linear-gradient(90deg, rgba(100,140,255,.17) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
              {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 20 + ((i * 71.3) % 820), top: 28 + ((i * 43.7) % 380), width: 2 + (i % 2), height: 2 + (i % 2), borderRadius: "50%", background: i % 4 ? "#DDE7FF" : "#B8FF3D", opacity: 0.35 }} />)}
              <div style={{ position: "absolute", left: 58, top: 62, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: "rgba(244,239,228,.6)" }}>ME / A.D. 2026</div>
              <div style={{ position: "absolute", left: 62, top: 116, width: 198, height: 136, borderRadius: 18, background: "rgba(7,11,24,.55)", border: "2px solid rgba(100,140,255,.45)", boxShadow: "0 8px 0 rgba(0,0,0,.3)", padding: "12px 14px" }}>
                <div style={{ display: "flex", gap: 5, marginBottom: 9 }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 8, height: 8, borderRadius: "50%", background: k === 0 ? ROSE : k === 1 ? "#D7B400" : ACID }} />)}</div>
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, color: ACID, marginBottom: 8 }}>&gt; me</div>
                {[80, 62, 90].map((w, k) => <div key={k} style={{ height: 6, width: `${w}%`, borderRadius: 3, background: "rgba(244,239,228,.28)", marginBottom: 6 }} />)}
              </div>
              <div style={{ position: "absolute", left: 310, top: 140, width: 250, height: 250, borderRadius: "50%", border: "2px dashed rgba(100,140,255,.35)" }} />
              <div style={{ position: "absolute", left: 344, top: 174, width: 182, height: 182, borderRadius: "50%", border: "3px solid rgba(184,255,61,.45)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 54, background: "linear-gradient(180deg,rgba(8,13,29,0),#070B16)", borderTop: "1.5px solid rgba(100,140,255,.28)" }} />
            </div>
            {/* right half: B.C. 51 / ancient YOU */}
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 507, background: "#E4D2AF", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(90,60,25,.11) 1px, transparent 1px), linear-gradient(90deg, rgba(90,60,25,.11) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 72% 28%, rgba(255,239,200,.55), rgba(255,239,200,0) 58%)" }} />
              <div style={{ position: "absolute", right: 44, top: 62, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.14em", color: "rgba(8,8,10,.55)" }}>YOU / B.C. 51</div>
              <div style={{ position: "absolute", right: 322, top: 152, width: 116, height: 116, opacity: 0.8 }}>
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle cx={58} cy={58} r={50} fill="none" stroke={INK} strokeWidth={2.5} />
                  <circle cx={58} cy={58} r={38} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 6" />
                  {Array.from({ length: 12 }).map((_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={58 + Math.cos(a) * 42} y1={58 + Math.sin(a) * 42} x2={58 + Math.cos(a) * 50} y2={58 + Math.sin(a) * 50} stroke={INK} strokeWidth={2} />; })}
                  <line x1={58} y1={58} x2={58 + Math.cos(-0.9) * 34} y2={58 + Math.sin(-0.9) * 34} stroke={ROSE} strokeWidth={4} strokeLinecap="round" />
                  <circle cx={58} cy={58} r={5} fill={INK} />
                </svg>
              </div>
              <div style={{ position: "absolute", right: 108, top: 130, transform: `translateX(${lerp(-30, 0, zipP)}px) rotate(${lerp(-8, 0, zipP)}deg)` }}>
                <svg width="142" height="162" viewBox="0 0 104 118"><path d="M 22 8 L 22 96 L 46 76 L 62 112 L 78 104 L 62 68 L 94 62 Z" fill={IVORY} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 54, background: "linear-gradient(180deg,rgba(90,60,25,0),rgba(90,60,25,.22))", borderTop: "1.5px solid rgba(90,60,25,.28)" }} />
            </div>
            {/* cross-era zipper seam */}
            <div style={{ position: "absolute", left: 880, top: 0, width: 14, height: "100%", background: "rgba(8,8,10,.2)" }} />
            <div style={{ position: "absolute", left: 872, top: 0, width: 28, height: "100%", background: "linear-gradient(90deg, transparent, rgba(244,201,120,.5), transparent)", opacity: zipP, pointerEvents: "none" }} />
            {Array.from({ length: 25 }).map((_, k) => {
              const yy = 16 + k * 20;
              if (yy > 24 + zipP * 486) return null;
              const toothBg = k % 2 === 0 ? CHROME_GRAD : "linear-gradient(180deg,#E8C784,#B58845)";
              return (
                <React.Fragment key={k}>
                  <div style={{ position: "absolute", left: 886 - 14, top: yy, width: 14, height: 13, borderRadius: 4, background: toothBg, border: `1.5px solid ${INK}` }} />
                  <div style={{ position: "absolute", left: 886 + 1, top: yy + 7, width: 14, height: 13, borderRadius: 4, background: toothBg, border: `1.5px solid ${INK}` }} />
                </React.Fragment>
              );
            })}
            {zipP < 0.995 && (
              <div style={{ position: "absolute", left: 862, top: 12 + zipP * 486, width: 50, height: 38, borderRadius: 10, background: CHROME_GRAD, border: `2.5px solid ${INK}`, boxShadow: "0 6px 0 rgba(0,0,0,.35), 0 0 0 4px rgba(43,75,255,.2)", zIndex: 4 }}>
                <div style={{ position: "absolute", left: 19, top: 6, width: 8, height: 13, borderRadius: 3, background: INK, opacity: 0.6 }} />
                <div style={{ position: "absolute", left: 13, top: 26, width: 20, height: 22, borderRadius: 7, border: `3px solid ${INK}`, borderTop: "none" }} />
              </div>
            )}
            {/* progress plate over the seam */}
            {t >= syncTime(57.58) && (
              <div style={{ position: "absolute", left: 420, top: 376, width: 590, opacity: seg(t, syncTime(57.58), syncTime(57.78)), padding: "12px 16px", borderRadius: 16, background: "rgba(8,12,28,.84)", border: "1.5px solid rgba(244,239,228,.24)", boxShadow: "0 8px 0 rgba(0,0,0,.22)", boxSizing: "border-box" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.13em", color: "rgba(244,239,228,.75)" }}>{progP > 0.98 ? "UNITE COMPLETE" : "UNITING / A.D. × B.C."}</div>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, color: ACID }}>{String(Math.round(progP * 100)).padStart(3, "0")}%</div>
                </div>
                <div style={{ height: 30, borderRadius: 15, background: "rgba(244,239,228,.12)", border: "2px solid rgba(244,239,228,.55)", overflow: "hidden" }}>
                  <div style={{ width: `${progP * 100}%`, height: "100%", background: "linear-gradient(90deg,#F4C978 0%,#FF8A9A 55%,#B8FF3D 100%)", boxShadow: "inset 0 3px 0 rgba(255,255,255,.35)" }} />
                </div>
                <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                  {["#F4C978", ROSE, COBALT, ACID].map((c, k) => <div key={k} style={{ width: 34, height: 8, borderRadius: 4, background: c, opacity: 0.8 }} />)}
                </div>
              </div>
            )}
          </ChromeWin>
        )}
      </div>

      {/* page wipe into B.C. */}
      {t >= syncTime(54.25) && t < syncTime(54.90) && (
        <div style={{ position: "absolute", top: -160, left: 2400 - pageP * 4100, width: 1900, height: 1400, transform: "skewX(-14deg)", zIndex: 56, background: "linear-gradient(90deg,#F6E7C6 0%,#D6B06A 28%,#2B4BFF 56%,#A7BDB2 80%,#F6E7C6 100%)", borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, boxShadow: "18px 0 0 rgba(8,8,10,.16)", opacity: 1 - seg(t, syncTime(54.75), syncTime(54.88)) }} />
      )}

      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={1130} y={560} age={t - syncTime(56.46)} color={ROSE} maxRadius={120} />
      </div>
      <Cur x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* H03  STIMULATIONS → SATISFACTION                                    */
/* ================================================================== */
const H03_TILES = [
  { kind: "ball", c: COBALT, soft: "#EDF0FF", label: "01" },
  { kind: "star", c: ROSE, soft: "#FFF0F2", label: "02" },
  { kind: "confetti", c: "#D7C900", soft: "#FCFAD9", label: "03" },
  { kind: "flower", c: "#F08D5B", soft: "#FFF1E8", label: "04" },
  { kind: "bell", c: "#C99A00", soft: "#FFF6D9", label: "05" },
  { kind: "ripple", c: "#4F8FD8", soft: "#EAF3FF", label: "06" },
] as const;
const H03_LIFT = [59.45, 59.6, 59.75, 59.9, 60.05, 60.2];
const H03_CLICKS = [61.15, 61.52, 61.89, 62.26, 62.63, 63.0];
const H03_CX = [622, 960, 1298, 622, 960, 1298];
const H03_CY = [452, 452, 452, 696, 696, 696];

const TileArt: React.FC<{ kind: string; t: number; active: boolean; c: string }> = ({ kind, t, active, c }) => {
  const run = active ? 1.8 : 0.5;
  const tt = t * run;
  if (kind === "ball") {
    const bx = 70 + Math.sin(tt * 3.1) * 42;
    const by = 98 - Math.abs(Math.sin(tt * 4.4)) * 52;
    return (
      <svg width="140" height="122" viewBox="0 0 140 122">
        <ellipse cx={bx} cy={108} rx={lerp(22, 12, Math.abs(Math.sin(tt * 4.4)))} ry={5} fill="rgba(8,8,10,.18)" />
        <circle cx={bx} cy={by} r={21} fill={c} stroke={INK} strokeWidth={3.5} />
        <path d={`M ${bx - 15} ${by - 7} Q ${bx} ${by - 18} ${bx + 15} ${by - 7}`} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={3} strokeLinecap="round" />
        <line x1={bx - 21} y1={by + 4} x2={bx + 21} y2={by + 4} stroke="rgba(8,8,10,.35)" strokeWidth={2} />
      </svg>
    );
  }
  if (kind === "star") {
    const pts = Array.from({ length: 10 }).map((_, k) => {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = k % 2 === 0 ? 46 : 20;
      return `${70 + Math.cos(a) * rr},${66 + Math.sin(a) * rr}`;
    }).join(" ");
    return (
      <svg width="140" height="122" viewBox="0 0 140 122">
        <g transform={`rotate(${(tt * 58) % 360} 70 62)`}><polygon points={pts} fill={c} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /><circle cx={70} cy={62} r={9} fill={IVORY} stroke={INK} strokeWidth={2.5} /></g>
      </svg>
    );
  }
  if (kind === "confetti") {
    return (
      <svg width="140" height="122" viewBox="0 0 140 122">
        {Array.from({ length: 10 }).map((_, k) => {
          const a = (k / 10) * Math.PI * 2 + tt * 0.9;
          const rr = 26 + (k % 3) * 12;
          return <rect key={k} x={lerp(70, 70 + Math.cos(a) * rr, Math.min(1, 0.5 + (active ? 0.8 : 0.35) * Math.abs(Math.sin(tt + k))))} y={62 + Math.sin(a) * rr * 0.7} width={12 + (k % 2) * 5} height={12 + (k % 3) * 3} fill={[c, COBALT, ROSE, COBALT][k % 4]} stroke={INK} strokeWidth={2} transform={`rotate(${tt * 90 + k * 40} 70 62)`} />;
        })}
      </svg>
    );
  }
  if (kind === "flower") {
    const open = 0.72 + 0.28 * Math.sin(tt * 2.2);
    return (
      <svg width="140" height="122" viewBox="0 0 140 122">
        {Array.from({ length: 7 }).map((_, k) => {
          const a = (k / 7) * 360 + (tt * 16) % 360;
          return <ellipse key={k} cx={70} cy={38} rx={13} ry={27} fill={k % 2 ? c : ROSE} stroke={INK} strokeWidth={2.6} transform={`rotate(${a} 70 64) translate(0 ${-24 * (open - 0.55)})`} />;
        })}
        <circle cx={70} cy={64} r={16} fill={IVORY} stroke={INK} strokeWidth={3} />
        <circle cx={70} cy={64} r={6} fill={c} />
      </svg>
    );
  }
  if (kind === "bell") {
    const swing = Math.sin(tt * 5.0) * (active ? 18 : 8);
    return (
      <svg width="140" height="122" viewBox="0 0 140 122">
        <g transform={`rotate(${swing} 70 28)`}>
          <path d="M 70 28 C 46 28 40 50 40 72 C 40 88 32 92 28 98 H 112 C 108 92 100 88 100 72 C 100 50 94 28 70 28 Z" fill={c} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
          <circle cx={70} cy={102} r={9} fill={INK} />
          <rect x={58} y={22} width={24} height={10} rx={5} fill={INK} />
        </g>
        {active && [0, 1, 2].map((k) => <path key={k} d={`M ${22 - k * 8} ${48 - k * 5} Q ${8 - k * 8} ${66} ${20 - k * 8} ${84 + k * 5}`} fill="none" stroke={ROSE} strokeWidth={3} opacity={0.5 + 0.2 * k} />)}
      </svg>
    );
  }
  return (
    <svg width="140" height="122" viewBox="0 0 140 122">
      {[0, 1, 2, 3].map((k) => {
        const rr = 16 + ((((tt * 0.4 + k / 4) % 1) + 1) % 1) * 44;
        return <circle key={k} cx={70} cy={62} r={rr} fill="none" stroke={c} strokeWidth={4} opacity={Math.max(0, 1 - rr / 70)} />;
      })}
      <circle cx={70} cy={62} r={8} fill={INK} />
    </svg>
  );
};

const H03: React.FC<{ t: number; native?: boolean }> = ({ t, native = false }) => {
  // Native mode is rendered directly on the actual-audio clock (no integer-frame warp resampling),
  // so slow-warp stretches stay true 60fps. Triggers are inverse-mapped to the same output times.
  const at = (authored: number) => (native ? syncInverse(authored) : authored);
  const liftTimes = native ? H03_LIFT.map(syncInverse) : H03_LIFT;
  const clickTimes = native ? H03_CLICKS.map(syncInverse) : H03_CLICKS;
  const convP = easeInOutCubic(seg(t, at(63.4), at(64.22)));
  const satIn = easeOutBack(seg(t, at(64.18), at(64.64)), 1.15);
  const pressT = at(65.52);
  const pressedNow = t >= pressT;
  const pressK = easeOutCubic(seg(t, pressT, pressT + 0.16));
  const sweep = seg(t, at(65.56), at(65.98));
  const fadeColors = easeInOutCubic(seg(t, at(65.55), at(66.05)));
  const allLit = t >= clickTimes[5];
  const beat = allLit && t < at(63.42) ? 0.5 + 0.5 * Math.sin((t - at(63.0)) * 36) : 0;
  const [kx, ky] = keyed2(
    t,
    [
      [at(59.223), 1130, 570],
      [at(59.6), 700, 520],
      [at(60.1), 850, 430],
      [at(60.8), 622, 452],
      ...clickTimes.map((ct, i) => [ct, H03_CX[i], H03_CY[i]] as [number, number, number]),
      [at(63.36), 1260, 680],
      [at(63.7), 1000, 600],
      [at(64.4), 900, 560],
      [at(65.2), 980, 585],
      [at(65.52), 990, 585],
      [at(65.9), 980, 590],
      [at(66.55), 1000, 600],
    ],
    easeInOutCubic
  );
  const cx = kx;
  const cy = ky;
  const pressed = near(t, pressT, 0.08) || clickTimes.some((ct) => near(t, ct, 0.07));
  const face = t >= at(65.5) ? ">_<" : allLit ? "-_-" : "•_•";
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Backdrop cool={0.15} rightLabel="STIMULUS / ALL CELLS" />
      <ChromeWin
        x={300}
        y={200}
        w={1320}
        h={690}
        z={20}
        title={
          <>
            <MeChip face={face} size={42} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>stimulus mixer</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: INK, opacity: 0.52 }}>{pressedNow ? "SATISFIED" : allLit ? "6 / 6 ACTIVE" : `${clickTimes.filter((c) => t >= c).length} / 6`}</div>
          </>
        }
        bodyStyle={{ background: `linear-gradient(180deg,#FBF7EE 0%,#FAF2E4 ${100 - fadeColors * 45}%,#FFF9EE 100%)` }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
        <div style={{ position: "absolute", left: 28, top: 18, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.38 }}>TOUCH ALL SIX</div>
        {/* tiles */}
        {H03_TILES.map((tile, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 466 + col * 338; // body local? -> we position relative to body container top-left = (313,271)
          const y = 342 + row * 244;
          // body container origin global: ChromeWin inner x=300+?; we simplify using global overlay below instead
          return null;
        })}
      </ChromeWin>
      {/* root-level tile layer positioned in global coordinates */}
      {t >= at(59.34) && (
        <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none" }}>
          {H03_TILES.map((tile, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = 466 + col * 338;
            const y = 342 + row * 244;
            const lift = easeOutBack(seg(t, liftTimes[i], liftTimes[i] + 0.32), 1.15);
            const active = t >= clickTimes[i];
            const activeAge = t - clickTimes[i];
            const flash = active && activeAge < 0.22 ? 1 - activeAge / 0.22 : 0;
            const cxT = x + 156;
            const cyT = y + 110;
            const dx = 960 - cxT;
            const dy = 590 - cyT;
            const tx = dx * convP;
            const ty = dy * convP;
            const sc = lerp(1, 0.1, convP);
            const rot = (i % 2 === 0 ? 1 : -1) * convP * 12;
            const tileOpacity = seg(t, at(59.3 + i * 0.04), at(59.42 + i * 0.04)) * (1 - seg(convP, 0.82, 1));
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: 312, height: 220, zIndex: 50, borderRadius: 22, opacity: tileOpacity, transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
                {/* blank chrome plate */}
                <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: CHROME_GRAD, border: `3px solid ${INK}`, boxShadow: "7px 9px 0 rgba(8,8,10,.2)", overflow: "hidden", opacity: 1 - clamp((lift - 0.02) * 1.5) }}>
                  <div style={{ position: "absolute", inset: 9, borderRadius: 14, background: "#F1ECDF", border: "2px solid rgba(8,8,10,.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", border: `3px solid rgba(8,8,10,.25)` }} />
                  </div>
                </div>
                {/* lifted card */}
                {lift > 0 && (
                  <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FFFCF7", border: `3px solid ${active ? INK : "rgba(8,8,10,.55)"}`, boxShadow: active ? `0 0 0 4px ${ACID}, 8px 10px 0 rgba(8,8,10,.24)` : "7px 9px 0 rgba(8,8,10,.16)", overflow: "hidden", transform: `translateY(${(1 - lift) * 46}px) scale(${0.88 + 0.12 * lift})`, opacity: clamp(lift * 2.2) }}>
                    <div style={{ height: 34, background: fadeColors > 0.3 ? `rgba(242,237,225,${fadeColors})` : tile.c, borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px" }}>
                      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.1em", color: fadeColors > 0.3 ? "rgba(8,8,10,.35)" : IVORY }}>CELL {tile.label}</div>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: active ? ACID : "rgba(255,255,255,.5)", border: `1.5px solid ${INK}` }} />
                    </div>
                    <div style={{ position: "absolute", left: 0, right: 0, top: 34, bottom: 0, background: `radial-gradient(circle at 50% 55%, ${tile.soft} 0%, #FFFCF7 75%)` }}>
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - fadeColors * 0.65 }}>
                        <TileArt kind={tile.kind} t={t} active={active} c={tile.c} />
                      </div>
                      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: ACID, opacity: 0.35 * flash }} />}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* all-lit pulse border of window */}
      {allLit && !pressedNow && (
        <div style={{ position: "absolute", left: 300 + 10, top: 200 + 10, width: 1320 - 20, height: 690 - 20, borderRadius: 22, border: `4px solid ${ACID}`, opacity: 0.45 + 0.35 * beat, zIndex: 49, pointerEvents: "none" }} />
      )}
      {/* big SATISFACTION button */}
      {satIn > 0 && (
        <div style={{ position: "absolute", left: 440, top: 512 + 6 * pressK, width: 1040, height: 144, zIndex: 55, opacity: clamp(satIn * 1.6), transform: `scale(${0.72 + 0.28 * satIn})`, transformOrigin: "50% 50%" }}>
          <div style={{ position: "absolute", left: 10, top: 14, width: 1040, height: 144, borderRadius: 34, background: "rgba(8,8,10,.26)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxShadow: pressedNow ? "inset 0 4px 0 rgba(0,0,0,.22)" : "inset 0 3px 0 rgba(255,255,255,.7)" }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 25, background: pressedNow ? "#F1EADB" : "#FBF7EE", border: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 28px", overflow: "hidden" }}>
              <div style={{ display: "flex", gap: 8, marginRight: 26 }}>
                {H03_TILES.map((tile, k) => <div key={k} style={{ width: 20, height: 20, borderRadius: 6, background: fadeColors > 0.5 ? "rgba(8,8,10,.12)" : tile.c, border: `2px solid ${INK}`, opacity: 1 - fadeColors * 0.5 }} />)}
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 44, letterSpacing: "0.015em", color: INK, lineHeight: 1 }}>SATISFACTION</div>
              <div style={{ flex: 1 }} />
              <div style={{ width: 62, height: 62, borderRadius: "50%", background: pressedNow ? ACID : COBALT, border: `2.5px solid ${INK}`, boxShadow: "0 5px 0 rgba(0,0,0,.25)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pressedNow ? 0.92 : 1})` }}>
                <svg width="28" height="24" viewBox="0 0 28 24"><path d="M3 12 L10 19 L25 5" fill="none" stroke={pressedNow ? INK : IVORY} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              {sweep > 0 && sweep < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-25 + sweep * 140}%`, width: 150, background: "linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)", transform: "skewX(-22deg)" }} />}
            </div>
          </div>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        {clickTimes.map((ct, i) => <ClickRing key={i} x={H03_CX[i]} y={H03_CY[i]} age={t - ct} color={COBALT} maxRadius={44} />)}
        <ClickRing x={960} y={585} age={t - pressT} color={RED} maxRadius={130} />
      </div>
      <Cur x={cx} y={cy} pressed={pressed} />
    </AbsoluteFill>
  );
};

/** Native 60fps H03 for output frames 3531..3983 (58.850 -> 66.383s), spliced over the warped Batch2. */
export const H03_NATIVE_START = 58.85;
export const H03_NATIVE_FRAMES = 453;
export const H03Native: React.FC = () => {
  const frame = useCurrentFrame();
  return <H03 t={H03_NATIVE_START + frame / 60} native />;
};

/* ================================================================== */
/* H04  happy / RUN                                                    */
/* ================================================================== */
const W4H = { x: 420, y: 220, w: 1080, h: 640 };
const CARD4 = { x: 700, y: 360, w: 520, h: 380 };

const FriendlyCard: React.FC<{ t: number; smileP: number; x: number; y: number }> = ({ t, smileP, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 520, height: 380, borderRadius: 26, background: "#FFFBF3", border: `3px solid ${INK}`, boxShadow: "11px 13px 0 rgba(8,8,10,.2), inset 0 3px 0 rgba(255,255,255,.8)", overflow: "hidden" }}>
    <div style={{ height: 52, borderBottom: `2px solid ${INK}`, background: "#F6EBDD", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px" }}>
      <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.15em", color: INK, opacity: 0.6 }}>FEEDBACK CARD</span>
      <span style={{ display: "flex", gap: 7 }}>{[0, 1, 2].map((k) => <span key={k} style={{ width: 10, height: 10, borderRadius: 5, border: `2px solid ${INK}`, opacity: 0.5 }} />)}</span>
    </div>
    <div style={{ position: "absolute", inset: "52px 0 0 0", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="300" height="240" viewBox="0 0 300 240">
        <circle cx="150" cy="120" r="96" fill="#F9F0E4" stroke={INK} strokeWidth={4} />
        <circle cx="110" cy="100" r="13" fill={INK} />
        <circle cx="190" cy="100" r="13" fill={INK} />
        <path d={`M 92 146 Q 150 ${146 + 12 + 36 * smileP} 208 146`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx="76" cy="140" r="16" fill={ROSE} opacity={0.14 + 0.3 * smileP} />
        <circle cx="224" cy="140" r="16" fill={ROSE} opacity={0.14 + 0.3 * smileP} />
      </svg>
    </div>
    <div style={{ position: "absolute", left: 24, bottom: 16, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.12em", color: INK, opacity: 0.36 }}>CLICK THE FACE</div>
  </div>
);

const WarningCard: React.FC<{ t: number; pressed?: boolean; x: number; y: number }> = ({ t, pressed = false, x, y }) => {
  const pulseBeat = 0.5 + 0.5 * Math.sin((t - 68.6) * 8.2);
  const ring1 = seg(t, 68.55, 69.3);
  const ring2 = seg(t, 69.15, 69.9);
  const pressedK = pressed ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 520, height: 380, borderRadius: 26, background: "#FFFBF3", border: `3px solid ${INK}`, boxShadow: "11px 13px 0 rgba(8,8,10,.24)", overflow: "hidden" }}>
      <div style={{ height: 54, background: "#14141A", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 18px", gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: RED }} />
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 21, letterSpacing: "0.025em", color: IVORY }}>RUN EXECUTION</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.12em", color: "rgba(242,237,225,.45)" }}>CONFIRM</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 10, background: "repeating-linear-gradient(135deg,#FF5A5F 0 14px,#111118 14px 28px)", opacity: 0.85 }} />
      <svg width="150" height="140" viewBox="0 0 150 140" style={{ position: "absolute", left: 185, top: 84 }}>
        <path d="M 75 10 L 142 126 H 8 Z" fill="#FFE9E6" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <line x1="75" y1="48" x2="75" y2="90" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        <circle cx="75" cy="108" r="6.5" fill={RED} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 242, textAlign: "center", fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.13em", color: INK, opacity: 0.48 }}>WORLD COMMAND / IRREVERSIBLE</div>
      {/* red breathing rings behind button */}
      {[ring1, ring2].map((rp, k) => rp > 0 && rp < 1 ? (
        <div key={k} style={{ position: "absolute", left: 260 - 24 - 40 * rp, top: 292 - 8 - 24 * rp, width: 120 + 80 * rp, height: 56 + 48 * rp, borderRadius: 22 + 16 * rp, border: `3px solid ${RED}`, opacity: 0.55 * (1 - rp) }} />
      ) : null)}
      <div style={{ position: "absolute", left: 140, top: 280 + 5 * pressedK, width: 240, height: 64, borderRadius: 16, background: pressed ? "#B5001A" : RED, border: `2.5px solid ${INK}`, boxShadow: pressed ? "inset 0 4px 0 rgba(0,0,0,.25)" : `0 6px 0 rgba(0,0,0,.32), 0 0 0 ${4 + 3 * pulseBeat}px rgba(255,90,95,${0.25 + 0.18 * pulseBeat})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 24, letterSpacing: "0.12em", color: IVORY }}>RUN</div>
    </div>
  );
};

const H04: React.FC<{ t: number }> = ({ t }) => {
  const clickP = 67.15;
  const smileP = easeOutCubic(seg(t, 67.18, 67.56));
  const warmP = easeInOutCubic(seg(t, 67.1, 67.6));
  const flipP = seg(t, 67.82, 68.14);
  const flipScale = Math.max(0.04, Math.abs(Math.cos(Math.PI * flipP)));
  const back = flipP >= 0.5;
  const [kx, ky] = keyed2(
    t,
    [
      [66.601, 1160, 700],
      [66.9, 960, 548],
      [67.15, 960, 548],
      [67.45, 985, 558],
      [67.84, 960, 564],
      [68.25, 1000, 620],
      [68.7, 960, 672],
      [70.08, 960, 672],
    ],
    easeInOutCubic
  );
  const pressed = near(t, clickP, 0.07);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Backdrop cool={0.15} rightLabel="FEEDBACK / RUN" />
      <ChromeWin
        x={W4H.x}
        y={W4H.y}
        w={W4H.w}
        h={W4H.h}
        z={20}
        warm={warmP}
        title={
          <>
            <MeChip face={t >= 67.18 ? "^_^" : "._."} size={42} />
            <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>feedback loop</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: warmP > 0.5 ? "#9B4D00" : INK, opacity: 0.6 }}>{back ? "RUN EXECUTION" : warmP > 0.5 ? "HAPPY" : "WAITING"}</div>
          </>
        }
        bodyStyle={{ background: warmP > 0 ? "#FFF6E6" : "#FBF7EE" }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
        <div style={{ position: "absolute", left: 28, top: 18, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", color: INK, opacity: 0.38 }}>FEEDBACK CARD</div>
        <div style={{ position: "absolute", left: 60, top: 100, width: 260, height: 4, background: "rgba(8,8,10,.22)" }} />
        <div style={{ position: "absolute", right: 60, top: 100, width: 260, height: 4, background: "rgba(8,8,10,.22)" }} />
      </ChromeWin>
      {/* card overlay */}
      {t < 67.82 ? (
        <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${1 + 0.02 * seg(t, clickP, clickP + 0.1) * (1 - seg(t, 67.28, 67.5))})`, transformOrigin: `${CARD4.x + 260}px ${CARD4.y + 190}px` }}>
          <FriendlyCard t={t} smileP={smileP} x={CARD4.x} y={CARD4.y} />
        </div>
      ) : (
        <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scaleX(${flipScale})`, transformOrigin: `${CARD4.x + 260}px 50%` }}>
          <WarningCard t={t} pressed={false} x={CARD4.x} y={CARD4.y} />
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={960} y={548} age={t - clickP} color={COBALT} maxRadius={110} />
      </div>
      <Cur x={kx} y={ky} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* H05  trapped in nested SIMULATION                                   */
/* ================================================================== */
const CAP = { x: 330, y: 180, w: 1260, h: 740 };
const FD_WIN = { x: 580, y: 270, w: 760, h: 500 };
const FD_S = 734 / 1920;

const FullDesktop: React.FC<{ depth: number; t: number; simPop: number }> = ({ depth, t, simPop }) => {
  const childAppear = 70.42 + (4 - depth) * 0.2;
  const showChild = depth > 0 && t >= childAppear;
  const jitter = t >= 72.0 && t < 73.0 ? (1 - easeInOutCubic(seg(t, 72.52, 72.94))) * 7 * Math.sin((t - 72.0) * 15.5 + depth * 1.67) : 0;
  const bounceDX = t < 71.55 ? 72 * easeOutCubic(seg(t, 70.55 + depth * 0.03, 71.55 + depth * 0.03)) : lerp(72, 24, easeInOutCubic(seg(t, 71.55 + depth * 0.03, 71.95 + depth * 0.03)));
  const simChipOn = depth === 0 && simPop > 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: "#F4EFE4", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.055) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.55 }} />
      <div style={{ position: "absolute", right: 112, top: 150, width: 600, height: 600, borderRadius: "50%", border: "2px solid rgba(43,75,255,.18)" }} />
      <div style={{ position: "absolute", right: 162, top: 200, width: 500, height: 500, borderRadius: "50%", border: "2px dashed rgba(255,138,154,.34)" }} />
      <div style={{ position: "absolute", left: 110, top: 168 }}><FolderSm size={60} /></div>
      <div style={{ position: "absolute", right: 124, top: 166 }}><TerminalSm size={60} /></div>
      <div style={{ position: "absolute", left: 110, top: 760 }}><MusicSm size={60} /></div>
      {/* tiny topbar */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 60, background: "#EFE8DB", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 30px" }}>
        <div style={{ width: 24, height: 24, borderRadius: 7, background: INK, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
        <div style={{ marginLeft: 10, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.14em", color: INK }}>ME.OS</div>
        <div style={{ marginLeft: 26, fontFamily: FONT_MONO, fontSize: 14, color: INK, opacity: 0.5 }}>file&nbsp;&nbsp;&nbsp;edit&nbsp;&nbsp;&nbsp;view&nbsp;&nbsp;&nbsp;world</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: INK, opacity: 0.45 }}>SIMULATION / LAYER {4 - depth}</div>
      </div>
      {/* dock */}
      <div style={{ position: "absolute", left: 698, top: 986, width: 524, height: 80, borderRadius: 23, background: "rgba(247,243,234,.94)", border: `2.5px solid ${INK}`, boxShadow: "8px 10px 0 rgba(8,8,10,.2)" }}>
        <div style={{ position: "absolute", left: 48, top: 10 }}><FolderSm size={54} /></div>
        <div style={{ position: "absolute", left: 174, top: 10 }}><TerminalSm size={54} /></div>
        <div style={{ position: "absolute", left: 300, top: 10 }}><MusicSm size={54} /></div>
        <div style={{ position: "absolute", left: 426, top: 10, width: 54, height: 54, borderRadius: 13, background: CHROME_GRAD, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: INK }}>&gt;_&lt;</div>
      </div>
      {/* ME window */}
      <div style={{ position: "absolute", left: FD_WIN.x, top: FD_WIN.y, width: FD_WIN.w, height: FD_WIN.h, borderRadius: 22, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 8, boxShadow: "12px 15px 0 rgba(8,8,10,.24)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
          <div style={{ height: 52, borderBottom: `2px solid ${INK}`, background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", display: "flex", alignItems: "center", padding: "0 14px", gap: 10, position: "relative", zIndex: 4 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: CHROME_GRAD, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, color: INK }}>&gt;_&lt;</div>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, color: INK }}>me</div>
            <div style={{ width: 1.5, height: 24, background: "rgba(8,8,10,.22)" }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", color: INK, opacity: 0.6 }}>world</div>
            <div style={{ flex: 1 }} />
            {simChipOn && <div style={{ padding: "4px 12px", borderRadius: 8, background: RED, border: `2px solid ${INK}`, color: IVORY, fontFamily: FONT_DISPLAY, fontSize: 18, letterSpacing: "0.04em", transform: `scale(${simPop})` }}>SIMULATION</div>}
            <div style={{ display: "flex", gap: 6 }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 10, height: 10, borderRadius: 3, border: `2px solid ${INK}`, opacity: 0.6 }} />)}</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 52, bottom: 0, background: "#FBF7EE" }}>
            {showChild ? (
              <div style={{ position: "absolute", left: 10, top: 8, width: 734, height: 413, borderRadius: 10, background: "#F4EFE4", border: `2px solid ${INK}`, overflow: "hidden", boxShadow: "inset 0 0 0 3px rgba(8,8,10,.08)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "top left", transform: `translateX(${jitter}px) scale(${FD_S})` }}>
                  <FullDesktop depth={depth - 1} t={t} simPop={simPop} />
                </div>
                <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 2px rgba(43,75,255,.35)", pointerEvents: "none" }} />
              </div>
            ) : (
              <div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "repeating-linear-gradient(135deg,#FF5A5F 0 10px,#14141A 10px 20px)", opacity: 0.7 }} />
                <div style={{ position: "absolute", left: 36, top: 42, width: 150, height: 150, borderRadius: 42, background: "#F6EEE0", border: `2px dashed ${COBALT}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 42, color: INK, opacity: 0.5 }}>+</div>
                <div style={{ position: "absolute", left: 220, top: 58, fontFamily: FONT_DISPLAY, fontSize: 42, color: INK }}>SIM <span style={{ color: RED }}>↻</span></div>
                <div style={{ position: "absolute", left: 220, top: 118, fontFamily: FONT_MONO, fontSize: 16, letterSpacing: "0.1em", color: INK, opacity: 0.5 }}>TRAPPED / SAME DESKTOP</div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* nested YOU arrow copy */}
      <div style={{ position: "absolute", left: 1180 + bounceDX, top: 610, transform: "scale(0.9)" }}>
        <svg width="100" height="114" viewBox="0 0 104 118"><path d="M 22 8 L 22 96 L 46 76 L 62 112 L 78 104 L 62 68 L 94 62 Z" fill={IVORY} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

const H05: React.FC<{ t: number }> = ({ t }) => {
  const pressAt = 70.1;
  const nestedOn = t >= 70.42;
  const hitAt = 71.55;
  const wobble = t >= hitAt ? 7.5 * Math.exp(-(t - hitAt) / 0.22) * Math.sin((t - hitAt) * 44) : 0;
  const simPop = easeOutBack(seg(t, 73.0, 73.26), 1.5);
  const tEval = t >= 73.0 ? 73.0 : t;
  const captureFlash = t >= 70.16 && t < 70.42 ? (Math.floor((t - 70.16) / 0.07) % 2 === 0 ? 1 : 0.35) : 0;
  const [kx, ky] = keyed2(
    t,
    [
      [70.084, 960, 672],
      [70.1, 960, 672],
      [70.4, 960, 672],
      [70.62, 1020, 640],
      [71.15, 1400, 640],
      [hitAt, 1586, 640],
      [71.64, 1586, 640],
      [71.78, 1508, 648],
      [72.0, 1508, 648],
      [72.3, 1430, 640],
      [72.62, 1560, 640],
      [72.88, 1470, 648],
      [73.0, 1500, 642],
      [73.9, 1500, 642],
    ],
    easeInOutCubic
  );
  const pressed = near(t, pressAt, 0.07);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {!nestedOn ? (
        <>
          <Backdrop cool={0.15} rightLabel="RUN EXECUTION" />
          <ChromeWin
            x={W4H.x}
            y={W4H.y}
            w={W4H.w}
            h={W4H.h}
            z={20}
            warm={1}
            title={<><MeChip face="^_^" size={42} /><div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div><div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} /><div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>feedback loop</div><div style={{ flex: 1 }} /><div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: RED }}>RUNNING…</div></>}
            bodyStyle={{ background: "#FFF6E6" }}
          >
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.05) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
          </ChromeWin>
          <div style={{ position: "absolute", inset: 0, zIndex: 30 }}>
            <WarningCard t={t} pressed={t >= pressAt} x={CARD4.x} y={CARD4.y} />
          </div>
          {/* capture brackets */}
          {captureFlash > 0 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 60, opacity: captureFlash, pointerEvents: "none" }}>
              {[0, 90, 180, 270].map((rot) => (
                <svg key={rot} width={190} height={190} viewBox="0 0 190 190" style={{ position: "absolute", left: rot === 0 || rot === 270 ? 44 : 1686, top: rot === 0 || rot === 90 ? 44 : 846, transform: `rotate(${rot}deg)` }}>
                  <path d="M 22 168 L 22 22 L 168 22" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="square" />
                  <path d="M 22 168 L 22 22 L 168 22" fill="none" stroke={IVORY} strokeWidth={13} strokeLinecap="square" />
                </svg>
              ))}
              <div style={{ position: "absolute", left: 0, right: 0, top: 74, textAlign: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.28em", color: IVORY, textShadow: `0 0 0 ${INK}, 2px 2px 0 ${INK}, -2px 2px 0 ${INK}, 2px -2px 0 ${INK}, -2px -2px 0 ${INK}` }}>CAPTURE / WORLD SELECTED</div>
            </div>
          )}
        </>
      ) : (
        <>
          <Backdrop cool={0.9} rightLabel={simPop > 0 ? "SIMULATION / FROZEN" : "CAPTURE / NESTED"} />
          <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `translateX(${wobble}px) rotate(${wobble * 0.045}deg)` }}>
            {/* outer CAP window */}
            <div style={{ position: "absolute", left: CAP.x, top: CAP.y, width: CAP.w, height: CAP.h, boxSizing: "border-box", borderRadius: 26, background: CHROME_GRAD, border: `3px solid ${INK}`, padding: 9, boxShadow: "16px 19px 0 rgba(8,8,10,.26)", zIndex: 35 }}>
              <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 15, background: "#FBF7EE", border: `2px solid ${INK}`, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 58, boxSizing: "border-box", background: "linear-gradient(180deg,#FCF8F0,#EFE7D8)", borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, zIndex: 6 }}>
                  <MeChip face=">_<" size={42} />
                  <div style={{ marginLeft: 42, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: INK }}>me</div>
                  <div style={{ width: 1.5, height: 27, background: "rgba(8,8,10,.22)" }} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", color: INK }}>capture viewer</div>
                  <div style={{ flex: 1 }} />
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.12em", color: t >= hitAt ? RED : COBALT }}>{simPop > 0 ? "STILL" : t >= hitAt ? "TRAPPED" : "NESTING…"}</div>
                  {simPop > 0 && <div style={{ marginLeft: 10, padding: "5px 14px", borderRadius: 9, background: RED, border: `2px solid ${INK}`, boxShadow: "4px 5px 0 rgba(8,8,10,.22)", fontFamily: FONT_DISPLAY, fontSize: 20, letterSpacing: "0.04em", color: IVORY, transform: `scale(${simPop})` }}>SIMULATION</div>}
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, background: "#0A0D15", overflow: "hidden" }}>
                  {(() => {
                    const bodyW = CAP.w - 28;
                    const bodyH = CAP.h - 28 - 58;
                    const S0 = Math.min(bodyW / 1920, bodyH / 1080);
                    const contentW = 1920 * S0;
                    const contentH = 1080 * S0;
                    const ox = (bodyW - contentW) / 2;
                    return (
                      <>
                        <div style={{ position: "absolute", left: ox, top: 0, width: contentW, height: contentH, overflow: "hidden" }}>
                          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "top left", transform: `scale(${S0})` }}>
                            <FullDesktop depth={3} t={tEval} simPop={simPop} />
                          </div>
                        </div>
                        {[[6, 6], [bodyW - 52, 6], [6, bodyH - 52], [bodyW - 52, bodyH - 52]].map(([x, y], k) => (
                          <div key={k} style={{ position: "absolute", left: x, top: y, width: 46, height: 46, borderLeft: k % 2 === 0 ? `4px solid ${IVORY}` : undefined, borderRight: k % 2 === 1 ? `4px solid ${IVORY}` : undefined, borderTop: k < 2 ? `4px solid ${IVORY}` : undefined, borderBottom: k >= 2 ? `4px solid ${IVORY}` : undefined, opacity: 0.65 }} />
                        ))}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {/* red pulse ring on press */}
      <div style={{ position: "absolute", inset: 0, zIndex: 90, pointerEvents: "none" }}>
        <ClickRing x={960} y={672} age={t - pressAt} color={RED} maxRadius={140} />
        <ClickRing x={1586} y={640} age={t - hitAt} color={ROSE} maxRadius={76} />
      </div>
      <Cur x={kx} y={ky} pressed={pressed} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* export: switch shots by time                                        */
/* ================================================================== */
export const ActH: React.FC = () => {
  useMeosFonts("act-h-fonts");
  const frame = useCurrentFrame();
  const t = ACT_H_START + frame / FPS;
  return (
    <>
      <style>{fontFaceCss()}</style>
      {t < H2 ? <H01 t={t} /> : t < H3 ? <H02 t={t} /> : t < H4 ? <H03 t={t} /> : t < H5 ? <H04 t={t} /> : <H05 t={t} />}
    </>
  );
};
