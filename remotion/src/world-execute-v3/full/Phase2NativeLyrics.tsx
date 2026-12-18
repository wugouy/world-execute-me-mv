import React from "react";
import { FONT_DISPLAY, FONT_MONO, IVORY, COBALT, ACID, clamp, seg, easeOutCubic } from "../semantic/shared";
import { SAMPLE_CUES, SampleCue } from "./phase2SampleCues.generated";

/**
 * Phase 2 native lyric layer, prototype for the N+S direction.
 *
 * Layout rule: EN tokens live in their own flex row; the active underline is a
 * border-bottom INSIDE each token span (with paddingBottom). The CN line is a
 * separate block below with marginTop, so a Latin underline can never reach or
 * cover the Chinese line. No absolute text overlays are used for footers/rails.
 */
const CN_FONT = "'Microsoft YaHei', 'Microsoft YaHei UI', 'PingFang SC', 'Noto Sans SC', sans-serif";

const findCue = (T: number, lo: number, hi: number): SampleCue | undefined =>
  SAMPLE_CUES.find((c) => c.id >= lo && c.id <= hi && T >= c.actualStart && T < c.actualEnd);

export const BilingualNativeLine: React.FC<{
  cue: SampleCue;
  T: number;
  sizeEn: number;
  sizeCn: number;
  accent: string;
  pendingColor: string;
  cnColor: string;
  gap?: number;
  tokenGap?: number;
}> = ({ cue, T, sizeEn, sizeCn, accent, pendingColor, cnColor, gap = 4, tokenGap = 7 }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* EN row: underline belongs to this row's border-box and cannot touch CN below */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-end",
          flexWrap: "nowrap",
          gap: tokenGap,
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: sizeEn,
          lineHeight: 1,
          letterSpacing: "-0.015em",
          whiteSpace: "nowrap",
        }}
      >
        {cue.words.map((w, i) => {
          const passed = T >= w.t;
          const active = passed && T - w.t < 0.45;
          return (
            <span
              key={`${i}-${w.w}`}
              style={{
                display: "inline-block",
                color: passed ? accent : pendingColor,
                borderBottom: `3px solid ${active ? accent : "transparent"}`,
                paddingBottom: 3,
                whiteSpace: "nowrap",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
      {/* CN second line: separate block, starts after the EN row + gap */}
      <div
        style={{
          marginTop: gap,
          fontFamily: CN_FONT,
          fontWeight: 700,
          fontSize: sizeCn,
          lineHeight: 1.15,
          color: cnColor,
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
        }}
      >
        {cue.cn}
      </div>
    </div>
  );
};

/** Scheme S fallback: ME.OS system lyric daemon rail for full-bleed / no-slot shots (I04). */
export const SystemLyricRail: React.FC<{ T: number; start: number }> = ({ T, start }) => {
  const cue = findCue(T, 55, 57);
  if (!cue) return null;
  const enter = easeOutCubic(seg(T, start, start + 0.22));
  const prog = clamp((cue.id - 2) / 128);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 78,
        zIndex: 200,
        boxSizing: "border-box",
        background: "linear-gradient(180deg, #101524 0%, #090C16 100%)",
        borderBottom: "2px solid rgba(244,210,140,.72)",
        boxShadow: "0 8px 26px rgba(0,0,0,.38)",
        display: "flex",
        alignItems: "center",
        padding: "0 26px",
        opacity: enter,
        transform: `translateY(${(1 - enter) * -16}px)`,
      }}
    >
      {/* left: OS identity */}
      <div style={{ width: 300, display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div style={{ width: 24, height: 24, borderRadius: 7, background: IVORY, color: "#0A0D18", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 11, fontWeight: 700 }}>
          M
        </div>
        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.12em", color: IVORY }}>ME.OS</div>
        <div style={{ width: 1, height: 20, background: "rgba(244,239,228,.22)" }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: "0.05em", color: "rgba(244,239,228,.52)" }}>lyric daemon</div>
      </div>
      {/* center: the actual bilingual line (flex layout, safe underline) */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <BilingualNativeLine
          cue={cue}
          T={T}
          sizeEn={26}
          sizeCn={15}
          accent="#F4D28C"
          pendingColor="rgba(244,239,228,.46)"
          cnColor="#E8DFC6"
          gap={4}
          tokenGap={7}
        />
      </div>
      {/* right: daemon status */}
      <div style={{ width: 300, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, flexShrink: 0 }}>
        <span style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: "rgba(244,239,228,.62)" }}>
          LYRIC DAEMON · {String(cue.id).padStart(3, "0")} / 129
        </span>
        <span style={{ width: 9, height: 9, borderRadius: 5, background: ACID, border: "1px solid rgba(8,8,10,.8)" }} />
      </div>
      {/* progress hairline */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${prog * 100}%`, background: `linear-gradient(90deg, rgba(244,210,140,.35), ${"#F4D28C"})` }} />
    </div>
  );
};

/** Scheme N: I05 native paper footer, typeset into the window's own bottom margin. */
export const I05NativeFooter: React.FC<{ T: number }> = ({ T }) => {
  const cue = findCue(T, 58, 59);
  if (!cue) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 34,
        right: 34,
        bottom: 8,
        height: 64,
        zIndex: 20,
        boxSizing: "border-box",
        borderTop: "2px solid rgba(8,8,10,.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ position: "absolute", left: 10, top: 8, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.13em", color: "rgba(8,8,10,.4)" }}>
        PROFILE / CONFIG LOG
      </div>
      <BilingualNativeLine
        cue={cue}
        T={T}
        sizeEn={30}
        sizeCn={16}
        accent="#D93E5F"
        pendingColor="rgba(8,8,10,.40)"
        cnColor="#B62B49"
        gap={3}
        tokenGap={7}
      />
    </div>
  );
};

/** Scheme N: I06 native paper footer, replaces the micro prompt instead of covering controls. */
export const I06NativeFooter: React.FC<{ T: number }> = ({ T }) => {
  const cue = findCue(T, 60, 61);
  if (!cue) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 36,
        bottom: 10,
        height: 64,
        zIndex: 20,
        boxSizing: "border-box",
        borderTop: "2px solid rgba(8,8,10,.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ position: "absolute", left: 10, top: 8, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 11, letterSpacing: "0.13em", color: "rgba(8,8,10,.4)" }}>
        PERMISSIONS / CYCLE LOG
      </div>
      <BilingualNativeLine
        cue={cue}
        T={T}
        sizeEn={30}
        sizeCn={16}
        accent={COBALT}
        pendingColor="rgba(8,8,10,.40)"
        cnColor="#263A9F"
        gap={3}
        tokenGap={7}
      />
    </div>
  );
};
