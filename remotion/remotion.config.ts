/**
 * Standalone Remotion config for the open-source ME.OS project.
 * See remotion/README.md for the recommended preview/render workflow.
 */
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
