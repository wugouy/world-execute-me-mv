import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fontFaceCss, useMeosFonts } from "../semantic/shared";
import { syncTime } from "./audioSyncMap.generated";
import { I04God, I05Gender, I06DayNight } from "./ActI";
import { SystemLyricRail, I05NativeFooter, I06NativeFooter } from "./Phase2NativeLyrics";

/**
 * Phase 2 native prototype — N main + S fallback, 85.15s..95.783s (638 frames).
 *
 * I04 (cosmos / full-bleed, no natural UI slot): S fallback = ME.OS dark lyric rail.
 * I05 (profile window): N = typography typeset in the window's own paper footer.
 * I06 (permissions window): N = typography typeset in the window's own paper footer.
 *
 * Underline rule: BilingualNativeLine gives EN its own flex row and draws the
 * active underline as a border-bottom on token spans; CN is a separate block
 * below with marginTop. Therefore English underline cannot overlap Chinese.
 */
export const P2_SAMPLE_START = 85.15;
export const P2_SAMPLE_FRAMES = 638; // 10.633s → last frame T=95.7667s

export const Phase2NativeSample: React.FC = () => {
  useMeosFonts("phase2-native-sample-fonts");
  const frame = useCurrentFrame();
  const T = P2_SAMPLE_START + frame / 60; // actual audio time (cue contract)
  const L = syncTime(T); // authored visual time for existing native scene components

  let scene: React.ReactNode;
  if (L < 88.587) {
    scene = <I04God t={L} />;
  } else if (L < 92.015) {
    scene = <I05Gender t={L} lyricFooter={<I05NativeFooter T={T} />} />;
  } else {
    scene = <I06DayNight t={L} lyricFooter={<I06NativeFooter T={T} />} />;
  }

  return (
    <AbsoluteFill style={{ background: "#08080A" }}>
      <style>{fontFaceCss()}</style>
      {scene}
      {/* S fallback only where there is no native surface slot (I04 full-bleed cosmos). */}
      {L < 88.587 && <SystemLyricRail T={T} start={P2_SAMPLE_START} />}
    </AbsoluteFill>
  );
};
