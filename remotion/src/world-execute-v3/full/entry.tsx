import React from "react";
import { AbsoluteFill, Composition, Sequence, registerRoot, useCurrentFrame as useSyncFrame } from "remotion";
import { INK } from "../semantic/shared";
import { ActA, ACT_A_FRAMES } from "./ActA";
import { ActT, ACT_T_FRAMES } from "./ActT";
import { ActG, ACT_G_FRAMES } from "./ActG";
import { ActH, ACT_H_FRAMES, H03Native, H03_NATIVE_FRAMES } from "./ActH";
import { ActI, ACT_I_FRAMES } from "./ActI";
import { Phase2NativeSample, P2_SAMPLE_FRAMES } from "./Phase2NativeSample";
import { ActJ1, ACT_J1_FRAMES } from "./ActJ1";
import { ActJ05, ACT_J05_FRAMES } from "./ActJ05";
import { RedactionSampleV2 } from "../semantic-v2/RedactionSampleV2";
import { ActL1, ACT_L1_FRAMES } from "./ActL1";
import { ActL07, ACT_L07_FRAMES } from "./ActL07";
import { ExecutionSample } from "../sample/ExecutionSample";
import { LoveStudySampleV2 } from "../semantic-v2/LoveStudySampleV2";
import { LoveLoopSampleV2 } from "../semantic-v2/LoveLoopSampleV2";
import { syncTime } from "./audioSyncMap.generated";
import { NativeKeywordOverlay } from "./NativeKeywordOverlay";

/** Build-batch 1: Act A (boot/install) + Act T (terminal/title), frames 0–1782 @60fps = 29.70s */
export const Batch1AT: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={6} durationInFrames={ACT_A_FRAMES}>
      <ActA />
    </Sequence>
    <Sequence from={960} durationInFrames={ACT_T_FRAMES}>
      <ActT />
    </Sequence>
  </AbsoluteFill>
);

/** Build-batch 2: Act G (geometry) + Act H (desire / trap), 29.709–74.045s */
export const Batch2GH: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={ACT_G_FRAMES}>
      <ActG />
    </Sequence>
    <Sequence from={ACT_G_FRAMES} durationInFrames={ACT_H_FRAMES}>
      <ActH />
    </Sequence>
  </AbsoluteFill>
);

const B3_J04_FRAMES = 467;
export const Batch3BJ: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={ACT_J1_FRAMES}>
      <ActJ1 />
    </Sequence>
    <Sequence from={ACT_J1_FRAMES} durationInFrames={B3_J04_FRAMES}>
      <RedactionSampleV2 />
    </Sequence>
    <Sequence from={ACT_J1_FRAMES + B3_J04_FRAMES} durationInFrames={ACT_J05_FRAMES}>
      <ActJ05 />
    </Sequence>
  </AbsoluteFill>
);

/** Batch 4: finish of the film, 147.0–212.333s (65.333s, 3920 frames).
 *  K sample 0–946 (includes fade to black) → ActL1 from its frame 9 (starts at 162.783s, aligned to script);
 *  L04–L06 v2 0–673; L07 new 172f; L08–L09 v2 0–1258. */
const B4_K = 947;
const B4_L1 = 868;
const B4_L1_OFFSET = 9;
const B4_STUDY = 674;
const B4_L07 = ACT_L07_FRAMES;
const B4_LOOP = 1259;
export const Batch4Full: React.FC = () => (
  <AbsoluteFill style={{ background: "#000000" }}>
    <Sequence from={0} durationInFrames={B4_K}>
      <ExecutionSample />
    </Sequence>
    <Sequence from={B4_K} durationInFrames={B4_L1}>
      <ActL1 frameOffset={B4_L1_OFFSET} />
    </Sequence>
    <Sequence from={B4_K + B4_L1} durationInFrames={B4_STUDY}>
      <LoveStudySampleV2 />
    </Sequence>
    <Sequence from={B4_K + B4_L1 + B4_STUDY} durationInFrames={B4_L07}>
      <ActL07 />
    </Sequence>
    <Sequence from={B4_K + B4_L1 + B4_STUDY + B4_L07} durationInFrames={B4_LOOP}>
      <LoveLoopSampleV2 />
    </Sequence>
  </AbsoluteFill>
);

const ActG_A: React.FC = () => <ActG g4Variant="A" />;
const ActG_C: React.FC = () => <ActG g4Variant="C" />;
/** Audio-driven time warp: output frame f -> authored frame g, keeping 60fps motion smooth. */
const AudioSyncShift: React.FC<{ children: React.ReactNode; offset: number; count: number }> = ({ children, offset, count }) => {
  const f = useSyncFrame();
  const actualTime = (offset + f) / 60;
  const authoredFrame = Math.round(syncTime(actualTime) * 60);
  const g = Math.max(0, Math.min(count - 1, authoredFrame - offset));
  return (
    <Sequence from={f - g} durationInFrames={count}>
      {children}
    </Sequence>
  );
};
const SyncBatch1AT: React.FC = () => <AudioSyncShift offset={0} count={1783}><Batch1AT /></AudioSyncShift>;
const SyncBatch2GH: React.FC = () => <AudioSyncShift offset={1783} count={2660}><Batch2GH /></AudioSyncShift>;
const SyncBatch3AI: React.FC = () => <AudioSyncShift offset={4443} count={ACT_I_FRAMES}><ActI /></AudioSyncShift>;
const SyncBatch3BJ: React.FC = () => <AudioSyncShift offset={7100} count={1720}><Batch3BJ /></AudioSyncShift>;
const SyncBatch4Full: React.FC = () => <AudioSyncShift offset={8820} count={3920}><Batch4Full /></AudioSyncShift>;

/** Final 4K export wrappers: existing audio-synced batches + vector keyword overlay at actual audio time. */
const makeFinalBatch = (Batch: React.FC, offset: number): React.FC => {
  const C: React.FC = () => {
    const f = useSyncFrame();
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Batch />
        <NativeKeywordOverlay t={(offset + f) / 60} />
      </AbsoluteFill>
    );
  };
  return C;
};
const MeosFinalB1 = makeFinalBatch(SyncBatch1AT, 0);
/** Batch2 final: replace the time-warped H03 stretch (actual frames 3531..3983) with native 60fps H03. */
const MeosFinalB2: React.FC = () => {
  const f = useSyncFrame();
  const inH03 = f >= 1748 && f <= 2200;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {inH03 ? (
        <Sequence from={1748} durationInFrames={H03_NATIVE_FRAMES}><H03Native /></Sequence>
      ) : (
        <SyncBatch2GH />
      )}
      <NativeKeywordOverlay t={(1783 + f) / 60} />
    </AbsoluteFill>
  );
};
const MeosFinalB3I = makeFinalBatch(SyncBatch3AI, 4443);
const MeosFinalB3J = makeFinalBatch(SyncBatch3BJ, 7100);
const MeosFinalB4 = makeFinalBatch(SyncBatch4Full, 8820);

const MeosFinalFull: React.FC = () => {
  const f = useSyncFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={0} durationInFrames={1783}><SyncBatch1AT /></Sequence>
      <Sequence from={1783} durationInFrames={2660}><SyncBatch2GH /></Sequence>
      <Sequence from={3531} durationInFrames={H03_NATIVE_FRAMES}><H03Native /></Sequence>
      <Sequence from={4443} durationInFrames={ACT_I_FRAMES}><SyncBatch3AI /></Sequence>
      <Sequence from={7100} durationInFrames={1720}><SyncBatch3BJ /></Sequence>
      <Sequence from={8820} durationInFrames={3920}><SyncBatch4Full /></Sequence>
      <NativeKeywordOverlay t={f / 60} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="MeosFullBatch1AT" component={Batch1AT} durationInFrames={1783} fps={60} width={1920} height={1080} />
    <Composition id="MeosActA" component={ActA} durationInFrames={ACT_A_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActT" component={ActT} durationInFrames={ACT_T_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActG" component={ActG} durationInFrames={ACT_G_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActG-A" component={ActG_A} durationInFrames={ACT_G_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActG-C" component={ActG_C} durationInFrames={ACT_G_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActH" component={ActH} durationInFrames={ACT_H_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosFullBatch2GH" component={Batch2GH} durationInFrames={2660} fps={60} width={1920} height={1080} />
    <Composition id="H03Native" component={H03Native} durationInFrames={H03_NATIVE_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="MeosActI" component={ActI} durationInFrames={ACT_I_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="Phase2NativeSample" component={Phase2NativeSample} durationInFrames={P2_SAMPLE_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="SyncBatch1AT" component={SyncBatch1AT} durationInFrames={1783} fps={60} width={1920} height={1080} />
    <Composition id="SyncBatch2GH" component={SyncBatch2GH} durationInFrames={2660} fps={60} width={1920} height={1080} />
    <Composition id="SyncBatch3AI" component={SyncBatch3AI} durationInFrames={ACT_I_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="SyncBatch3BJ" component={SyncBatch3BJ} durationInFrames={1720} fps={60} width={1920} height={1080} />
    <Composition id="SyncBatch4Full" component={SyncBatch4Full} durationInFrames={3920} fps={60} width={1920} height={1080} />
    <Composition id="MeosActJ1" component={ActJ1} durationInFrames={ACT_J1_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActJ05" component={ActJ05} durationInFrames={ACT_J05_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosFullBatch3BJ" component={Batch3BJ} durationInFrames={ACT_J1_FRAMES + 467 + ACT_J05_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActL1" component={ActL1} durationInFrames={ACT_L1_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosActL07" component={ActL07} durationInFrames={ACT_L07_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosFullBatch4" component={Batch4Full} durationInFrames={3920} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalFull" component={MeosFinalFull} durationInFrames={12740} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalB1" component={MeosFinalB1} durationInFrames={1783} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalB2" component={MeosFinalB2} durationInFrames={2660} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalB3I" component={MeosFinalB3I} durationInFrames={ACT_I_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalB3J" component={MeosFinalB3J} durationInFrames={1720} fps={60} width={1920} height={1080} />
    <Composition id="MeosFinalB4" component={MeosFinalB4} durationInFrames={3920} fps={60} width={1920} height={1080} />
  </>
);

registerRoot(Root);
