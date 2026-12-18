import React from "react";
import {Composition, registerRoot} from "remotion";
import {RedactionSample} from "./RedactionSample";
import {LoveStudySample} from "./LoveStudySample";
import {LoveLoopSample} from "./LoveLoopSample";

const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="MeosRedactionSample"
        component={RedactionSample}
        durationInFrames={480}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="MeosLoveStudySample"
        component={LoveStudySample}
        durationInFrames={693}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="MeosLoveLoopSample"
        component={LoveLoopSample}
        durationInFrames={1278}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(Root);
