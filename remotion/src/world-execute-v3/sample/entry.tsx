import React from "react";
import {Composition, registerRoot} from "remotion";
import {ExecutionSample} from "./ExecutionSample";

const Root: React.FC = () => {
  return (
    <Composition
      id="MeosExecutionSample"
      component={ExecutionSample}
      durationInFrames={960}
      fps={60}
      width={1920}
      height={1080}
    />
  );
};

registerRoot(Root);
