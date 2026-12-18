import React from "react";
import {Composition, registerRoot} from "remotion";
import {RedactionSampleV2} from "./RedactionSampleV2";
import {LoveStudySampleV2} from "./LoveStudySampleV2";
import {LoveLoopSampleV2} from "./LoveLoopSampleV2";

const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="MeosRedactionSampleV2"
        component={RedactionSampleV2}
        durationInFrames={480}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="MeosLoveStudySampleV2"
        component={LoveStudySampleV2}
        durationInFrames={693}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="MeosLoveLoopSampleV2"
        component={LoveLoopSampleV2}
        durationInFrames={1278}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(Root);
