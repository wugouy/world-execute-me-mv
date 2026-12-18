import React from "react";
import { AbsoluteFill } from "remotion";
import { fontFaceCss, FONT_MONO, FONT_UI, INK } from "../semantic/shared";

/**
 * FIT05 native port of the approved one-word object-bound keyword treatments.
 * All coordinates are in the base 1920x1080 design space; rendering with
 * `--scale=2` gives vector-crisp 3840x2160 output.
 *
 * The five LEFT slot labels are no longer here: they are native JSX in ActI's
 * I11Leaving tray (together with the new fifth heart memento + five drops).
 */
const seg = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeIn = (x: number) => x * x * x;
const easeIO = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const easeOutBack = (x: number, s = 1.25) => { const c = Math.max(0, Math.min(1, x)); return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const TRANCE_PAL = ["#6A4BE0", "#2B4BFF", "#D7FF3E", "#F4EEE2"];
const tranceParams = (t: number) => {
  const tt = Math.min(Math.max(0, t - 99.94), 103.1 - 99.94);
  const raw = tt * 1.08;
  const idx = Math.floor(raw);
  const u = raw - idx;
  const be = Math.exp(-Math.pow((t - 101.12) / 0.15, 2)) + Math.exp(-Math.pow((t - 102.16) / 0.15, 2));
  const boost = 1 + 0.055 * be;
  const j = 5 + idx;
  const layer = (jj: number) => {
    const sc = 0.34 * Math.pow(1.38, jj + u) * boost;
    const w = 360 * sc;
    const h = 216 * sc;
    const top = 548 - h / 2;
    return { sc, w, h, top };
  };
  const lj = layer(j);
  const li = layer(j - 1);
  const bandTop = lj.top + 9 * lj.sc;
  const bandBottom = li.top - Math.max(2.5, 9 * li.sc) / 2;
  return { ...lj, bandTop, bandBottom, bh: bandBottom - bandTop, col: TRANCE_PAL[(j + idx) % 4] };
};

export const NativeKeywordOverlay: React.FC<{ t: number }> = ({ t }) => {
  const out: React.ReactNode[] = [];

  /* cue4 PROTECTION — rubber install-check stamp inside the blank installer window */
  if (t >= 3.1 && t <= 3.78) {
    const a = seg(t, 3.14, 3.24) * (1 - seg(t, 3.62, 3.76));
    const s = 0.72 + 0.28 * Math.min(1.05, Math.max(0, easeOutBack(seg(t, 3.16, 3.42))));
    out.push(
      <div key="protection" style={{ position: "absolute", left: 1044 - 380, top: 500 - 150, width: 760, height: 300, transform: `rotate(-8deg) scale(${s})`, opacity: a, color: "rgb(200,52,68)", fontFamily: FONT_UI, fontWeight: 700 }}>
        <div style={{ position: "absolute", inset: 12, borderRadius: 24, border: "10px solid rgb(200,52,68)" }} />
        <div style={{ position: "absolute", inset: 34, borderRadius: 16, border: "3px solid rgba(200,52,68,.8)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 39, textAlign: "center", fontSize: 17, letterSpacing: "0.04em", opacity: 0.86 }}>ME.OS // INSTALL CHECK</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 85, textAlign: "center", fontSize: 86, lineHeight: "88px", letterSpacing: "0.015em" }}>PROTECTION</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 204, textAlign: "center", fontFamily: "'Microsoft YaHei', 'Noto Sans SC', sans-serif", fontSize: 32 }}>保护</div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 74, height: 2, background: "rgba(200,52,68,.45)" }} />
        <div style={{ position: "absolute", left: 80, right: 80, top: 244, height: 2, background: "rgba(200,52,68,.45)" }} />
      </div>
    );
  }

  /* cue5 PIECES — appended to the installer window's native titlebar */
  if (t >= 3.73 && t <= 5.34) {
    const a = seg(t, 3.73, 3.93) * (1 - seg(t, 5.22, 5.34));
    out.push(
      <React.Fragment key="pieces">
        <div style={{ position: "absolute", left: 687, top: 313, width: 2, height: 18, background: `rgba(8,8,10,${0.28 * a})` }} />
        <div style={{ position: "absolute", left: 701, top: 309, fontFamily: FONT_UI, fontWeight: 700, fontSize: 23, lineHeight: "26px", color: `rgba(8,8,10,${0.62 * a})`, whiteSpace: "nowrap" }}>PIECES</div>
      </React.Fragment>
    );
  }

  /* cue28 BLIND — brightness popover readout changes BRIGHT -> BLIND while dragging dim */
  if (t >= 48.18 && t <= 49.55) {
    const a = seg(t, 48.28, 48.46) * (1 - seg(t, 49.38, 49.54));
    if (a > 0) {
      out.push(
        <div key="blind" style={{ position: "absolute", left: 1746, top: 128, width: 104, height: 32, background: "#FBF7EE" }}>
          <div style={{ position: "absolute", right: 8, top: 0, height: 32, display: "flex", alignItems: "center", paddingBottom: 2, fontFamily: FONT_UI, fontWeight: 700, fontSize: 17, color: `rgba(8,8,10,${0.72 * a})` }}>BLIND</div>
        </div>
      );
    }
  }

  /* cue33 DEEPLY — vertical print on the A.D. x B.C. zipper tape */
  if (t >= 57.08 && t <= 58.82) {
    const a = seg(t, 57.08, 57.22) * (1 - seg(t, 58.66, 58.82));
    out.push(
      <div key="deeply" style={{ position: "absolute", left: 1098 - 210, top: 500 - 50, width: 420, height: 100, transform: "rotate(90deg)", transformOrigin: "50% 50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 36, lineHeight: "40px", letterSpacing: "0.015em", color: `rgba(244,239,228,${0.94 * a})`, textShadow: "0 0 2px rgba(8,8,10,.55)" }}>DEEPLY</div>
    );
  }

  /* cue44 STRANGE — capture viewer titlebar state TRAPPED -> STRANGE */
  if (t >= 71.56 && t <= 72.98) {
    const a = seg(t, 71.58, 71.76) * (1 - seg(t, 72.84, 72.98));
    if (a > 0) {
      out.push(
        <div key="strange" style={{ position: "absolute", left: 1458, top: 205, width: 112, height: 38, background: "#F4EFE4" }}>
          <div style={{ position: "absolute", right: 10, top: 0, height: 38, display: "flex", alignItems: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 17, color: `rgba(208,52,64,${a})`, letterSpacing: "0.03em" }}>STRANGE</div>
        </div>
      );
    }
  }

  /* cue65 TRANCE — printed inside a tunnel wall band, riding the ring outward */
  if (t >= 101.258 && t <= 103.22) {
    const a = seg(t, 101.258, 101.38) * (1 - seg(t, 103.04, 103.22));
    const p = tranceParams(t);
    if (a > 0 && p.bh > 0) {
      const tcol = p.col === "#D7FF3E" || p.col === "#F4EEE2" ? "rgb(8,8,10)" : "rgb(250,245,232)";
      const fs = Math.max(12, Math.min(p.bh * 0.64, (p.w * 0.46) / 3.72));
      out.push(
        <div key="trance" style={{ position: "absolute", left: 960 - p.w / 2, top: p.bandTop, width: p.w, height: p.bh, overflow: "hidden", opacity: a }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", color: tcol, fontFamily: FONT_UI, fontWeight: 700, fontSize: fs, lineHeight: `${p.bh}px`, whiteSpace: "nowrap", letterSpacing: "0.01em" }}>TRANCE</div>
        </div>
      );
    }
  }

  /* cue80 ERASE — cleanup window's eraser tool label CLEAN -> ERASE */
  if (t >= 119.51 && t <= 121.52) {
    const a = seg(t, 119.51, 119.71) * (1 - seg(t, 121.36, 121.52));
    if (a > 0) {
      out.push(
        <div key="erase" style={{ position: "absolute", left: 772, top: 626, width: 74, height: 29, background: "#0C1118" }}>
          <div style={{ position: "absolute", left: 6, top: 0, height: 29, display: "flex", alignItems: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 17, letterSpacing: "0.02em", color: `rgba(176,190,212,${0.95 * a})` }}>ERASE</div>
        </div>
      );
    }
  }

  /* cue83 LEAVE — status on the descending heart-grid window MAYBE -> LEAVE */
  if (t >= 122.86 && t <= 124.97) {
    const a = seg(t, 122.86, 123.04) * (1 - seg(t, 124.80, 124.97));
    if (a > 0) {
      const wm = easeIO(seg(t, 122.714, 123.08));
      const wx = lerp(700, 720, wm);
      const wy = lerp(370, 770, wm);
      const ww = lerp(520, 480, wm);
      const tb = lerp(54, 46, wm);
      const right = wx + ww - 28;
      const cy = wy + 14 + tb / 2;
      out.push(
        <div key="leave" style={{ position: "absolute", left: right - 84, top: cy - 14, width: 90, height: 28, background: "#262E3C", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 2, fontFamily: FONT_UI, fontWeight: 700, fontSize: 13, letterSpacing: "0.02em", color: `rgba(187,208,255,${0.92 * a})` }}>LEAVE</div>
      );
    }
  }

  /* cue113 BACK — label on the native top UNDO pill (icon / pill / press feedback untouched) */
  if (t >= 169.82 && t <= 171.87) {
    const a = seg(t, 169.82, 170.0) * (1 - seg(t, 171.70, 171.87));
    if (a > 0) {
      out.push(
        <div key="back" style={{ position: "absolute", left: 934, top: 43, width: 70, height: 38, background: "#1C2332", display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 2, fontFamily: FONT_UI, fontWeight: 700, fontSize: 22, letterSpacing: "0.02em", color: `rgba(241,232,216,${a})` }}>BACK</div>
      );
    }
  }

  /* cues118-119 STUDIED / PROPERLY — continue the app's native mono topbar breadcrumb */
  if (t >= 177.25 && t <= 179.77) {
    const fade = 1 - seg(t, 179.64, 179.77);
    const studied = seg(t, 177.25, 177.42) * fade;
    const properly = seg(t, 178.38, 178.56) * fade;
    out.push(
      <React.Fragment key="study">
        {studied > 0 && <div style={{ position: "absolute", left: 496, top: 59, height: 22, display: "flex", alignItems: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 17, lineHeight: "20px", color: `rgba(8,8,10,${0.56 * studied})`, whiteSpace: "nowrap" }}> / STUDIED</div>}
        {properly > 0 && <div style={{ position: "absolute", left: 600, top: 59, height: 22, display: "flex", alignItems: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 17, lineHeight: "20px", color: `rgba(8,8,10,${0.56 * properly})`, whiteSpace: "nowrap" }}> / PROPERLY</div>}
      </React.Fragment>
    );
  }

  /* cues127-128 TRAPPED — heart-loop window status PULSE/LOCKED -> TRAPPED/LOCKED */
  if (t >= 189.76 && t <= 191.61) {
    const a = seg(t, 189.76, 189.92) * (1 - seg(t, 191.5, 191.61));
    if (a > 0) {
      out.push(
        <div key="trapped" style={{ position: "absolute", left: 735, top: 449, width: 157, height: 26, background: "#FBF7EA" }}>
          <div style={{ position: "absolute", left: 6, top: 0, height: 26, display: "flex", alignItems: "center", fontFamily: FONT_UI, fontWeight: 700, fontSize: 15, letterSpacing: "0.02em", color: `rgba(113,103,96,${a})`, whiteSpace: "nowrap" }}>TRAPPED / LOCKED</div>
        </div>
      );
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 900 }}>
      <style>{fontFaceCss()}</style>
      {out}
    </AbsoluteFill>
  );
};
