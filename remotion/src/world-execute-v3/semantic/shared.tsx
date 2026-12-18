import React from "react";
import {
  continueRender,
  delayRender,
  staticFile,
} from "remotion";

export const INK = "#08080A";
export const INK2 = "#121216";
export const IVORY = "#F2EDE1";
export const PAPER = "#F4EFE4";
export const RED = "#FF3B30";
export const DARK_RED = "#7A120C";
export const ROSE = "#FF8A9A";
export const COBALT = "#2B4BFF";
export const ACID = "#E4FF4F";
export const MUTED = "#87837B";

export const CHROME_GRAD =
  "linear-gradient(135deg, #FFFFFF 0%, #E8EBF2 16%, #C9CED8 30%, #8C93A0 46%, #F8FAFF 54%, #B8BEC9 72%, #7A818E 100%)";

export const FONT_DISPLAY = "'Archivo Black', sans-serif";
export const FONT_UI = "'Space Grotesk', sans-serif";
export const FONT_MONO = "'IBM Plex Mono', monospace";
export const FONT_SERIF = "'Instrument Serif', serif";

export const fontFaceCss = () => {
  const u = (f: string) => staticFile(`world-execute-v3/fonts/${f}`);
  return `
    @font-face { font-family: "Archivo Black"; src: url("${u("ArchivoBlack-Regular.ttf")}") format("truetype"); font-weight: 400; font-style: normal; }
    @font-face { font-family: "Space Grotesk"; src: url("${u("SpaceGrotesk.ttf")}") format("truetype"); font-weight: 300 700; font-style: normal; }
    @font-face { font-family: "IBM Plex Mono"; src: url("${u("IBMPlexMono-Regular.ttf")}") format("truetype"); font-weight: 400; font-style: normal; }
    @font-face { font-family: "IBM Plex Mono"; src: url("${u("IBMPlexMono-Bold.ttf")}") format("truetype"); font-weight: 700; font-style: normal; }
    @font-face { font-family: "Instrument Serif"; src: url("${u("InstrumentSerif-Regular.ttf")}") format("truetype"); font-weight: 400; font-style: normal; }
    @font-face { font-family: "Instrument Serif"; src: url("${u("InstrumentSerif-Italic.ttf")}") format("truetype"); font-weight: 400; font-style: italic; }
  `;
};

export const useMeosFonts = (label = "meos-fonts") => {
  const [handle] = React.useState(() => delayRender(label));
  React.useEffect(() => {
    const loads: Promise<unknown>[] = [
      (document as any).fonts.load('400 32px "Archivo Black"'),
      (document as any).fonts.load('400 32px "Space Grotesk"'),
      (document as any).fonts.load('600 32px "Space Grotesk"'),
      (document as any).fonts.load('700 32px "Space Grotesk"'),
      (document as any).fonts.load('400 24px "IBM Plex Mono"'),
      (document as any).fonts.load('700 24px "IBM Plex Mono"'),
      (document as any).fonts.load('400 32px "Instrument Serif"'),
      (document as any).fonts.load('italic 400 32px "Instrument Serif"'),
    ];
    Promise.all(loads)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (t: number, a: number, b: number) =>
  clamp((t - a) / Math.max(1e-6, b - a));
export const easeInQuad = (t: number) => t * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
export const easeOutBack = (t: number, s = 1.70158) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

/** Piecewise keyframe interpolation with smooth (easeInOutCubic) segments. */
export type Key = [number, number];
export const keyed = (t: number, keys: Key[], ease: (v: number) => number = easeInOutCubic) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, va] = keys[i];
    const [tb, vb] = keys[i + 1];
    if (t <= tb) return lerp(va, vb, ease(seg(t, ta, tb)));
  }
  return keys[keys.length - 1][1];
};
export const keyed2 = (
  t: number,
  keys: [number, number, number][],
  ease: (v: number) => number = easeInOutCubic
): [number, number] => {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, xa, ya] = keys[i];
    const [tb, xb, yb] = keys[i + 1];
    if (t <= tb) {
      const p = ease(seg(t, ta, tb));
      return [lerp(xa, xb, p), lerp(ya, yb, p)];
    }
  }
  const last = keys[keys.length - 1];
  return [last[1], last[2]];
};

/** YOU cursor: a 2D vector arrow, its tip sits exactly on (x,y). */
export const Cursor: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  opacity?: number;
  pressed?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  fill = IVORY,
  stroke = INK,
  opacity = 1,
  pressed = false,
}) => (
  <g
    transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale * (pressed ? 0.93 : 1)})`}
    opacity={opacity}
  >
    <path
      d="M 0 0 L 0 46 L 13 34 L 23 56 L 34 51 L 24 30 L 42 28 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

export const CursorLayer: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  opacity?: number;
  pressed?: boolean;
}> = (p) => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
  >
    <Cursor {...p} />
  </svg>
);

/** Chrome ME face chip. */
export const MeChip: React.FC<{
  face?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ face = ">_<", size = 64, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.18,
      background: CHROME_GRAD,
      border: `2px solid ${INK}`,
      boxShadow: `inset 0 -3px 0 rgba(0,0,0,.22), 0 3px 0 rgba(0,0,0,.28)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT_MONO,
      fontWeight: 700,
      fontSize: size * 0.38,
      color: INK,
      lineHeight: 1,
      letterSpacing: "-0.08em",
      overflow: "hidden",
      flexShrink: 0,
      ...style,
    }}
  >
    {face}
  </div>
);

/** Click ring (age in seconds; visible 0..0.28s). */
export const ClickRing: React.FC<{
  x: number;
  y: number;
  age: number;
  color?: string;
  maxRadius?: number;
}> = ({ x, y, age, color = RED, maxRadius = 58 }) => {
  if (age < 0 || age > 0.32) return null;
  const p = clamp(age / 0.3);
  return (
    <circle
      cx={x}
      cy={y}
      r={10 + (maxRadius - 10) * easeOutCubic(p)}
      fill="none"
      stroke={color}
      strokeWidth={4}
      opacity={1 - p}
    />
  );
};

/* --------------------------- Heart geometry --------------------------- */

export type Pt = [number, number];

/**
 * Classic 2D heart curve, parameterized by u in [0,1].
 * u=0 top notch; 0<u<0.5 right side; u=0.5 bottom tip; 0.5<u<1 left side.
 */
export const heartPointAt = (
  u: number,
  cx: number,
  cy: number,
  sx: number,
  sy: number
): Pt => {
  const t = (u % 1) * Math.PI * 2;
  const s = Math.sin(t);
  const x = 16 * s * s * s;
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return [cx + x * sx, cy + y * sy];
};

export const heartPoints = (
  cx: number,
  cy: number,
  sx: number,
  sy: number,
  n = 220
): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    pts.push(heartPointAt(i / n, cx, cy, sx, sy));
  }
  return pts;
};

export const polylinePath = (pts: Pt[], close = false) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" ") +
  (close ? " Z" : "");

/** Sub-polyline between path fractions [u0,u1] on the sampled points. */
export const sliceByFraction = (pts: Pt[], u0: number, u1: number): Pt[] => {
  if (pts.length < 2) return pts;
  const a = clamp(Math.min(u0, u1), 0, 1) * (pts.length - 1);
  const b = clamp(Math.max(u0, u1), 0, 1) * (pts.length - 1);
  const out: Pt[] = [];
  const sampleAt = (f: number): Pt => {
    const i = Math.min(pts.length - 2, Math.floor(f));
    const p = f - i;
    return [lerp(pts[i][0], pts[i + 1][0], p), lerp(pts[i][1], pts[i + 1][1], p)];
  };
  out.push(sampleAt(a));
  for (let i = Math.floor(a) + 1; i < Math.ceil(b) && i < pts.length - 1; i++) out.push(pts[i]);
  out.push(sampleAt(b));
  return out;
};

/** The two closed half polygons of the heart (for the L04 mortise-tenon heart). */
export const heartHalfPolygons = (
  cx: number,
  cy: number,
  sx: number,
  sy: number,
  n = 100
): { right: Pt[]; left: Pt[] } => {
  const right: Pt[] = [];
  const left: Pt[] = [];
  for (let i = 0; i <= n; i++) right.push(heartPointAt(i / n * 0.5, cx, cy, sx, sy));
  for (let i = 0; i <= n; i++) left.push(heartPointAt(0.5 + i / n * 0.5, cx, cy, sx, sy));
  // close each half along its seam (right half: top notch -> bottom tip; left: bottom tip -> top notch)
  const top: Pt = [cx, cy - 5 * sy];
  const bottom: Pt = [cx, cy + 17 * sy];
  return {
    right: [...right, top],
    left: [...left, bottom],
  };
};

/** Draw one half via polygon (with its seam). */
export const heartHalfPath = (half: Pt[]) => polylinePath(half, true);

/** Fixed heart geometry for the LOVE-long sample. */
export const LOOP = {
  cx: 960,
  cy: 452,
  sx: 27.5,
  sy: 26.5,
  points: heartPoints(960, 452, 27.5, 26.5, 260),
};

export const LOOP_KEY = { x: 960, y: 884, w: 292, h: 94 };

/** Clamp a face designation helper for consistent fonts. */
export const face = {
  surprised: "(>_<)",
  worried: "(>_<)",
  soft: "(^_^)",
  flat: "(-_-)",
  squee: "(>.<)",
  tiny: "(._.)",
  down: "(u_u)",
};
