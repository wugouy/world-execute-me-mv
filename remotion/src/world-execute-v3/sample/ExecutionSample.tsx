import React, {useEffect, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";

/**
 * ME.OS — world.execute(me);
 * Sample segment: 147.000–163.000 s (16.000 s, 960 frames @ 60 fps)
 *
 * Source timeline (lyrics):
 *  ILLEGAL ARGUMENTS ends at 147.660
 *  EXECUTION x12 at 147.660, 148.600, 149.520, 150.540, 151.520, 152.280,
 *                  153.160, 153.980, 155.200, 156.080, 157.040, 158.000
 *  EIN DOS TROIS NE FEM LIU at 158.900, 159.321, 159.657, 160.244, 160.693, 161.124
 *  final EXECUTION at 161.584–162.632
 *  162.632–163.000 = silent black tail
 */

const FPS = 60;
const ORIGIN = 147.0;
const INK = "#08080A";
const IVORY = "#F2EDE1";
const RED = "#FF3B30";
const CHROME =
  "linear-gradient(135deg,#FFFFFF 0%,#C9CED8 22%,#8C93A0 46%,#F8FAFF 54%,#B8BEC9 75%,#7A818E 100%)";

const tf = (globalSec: number) => Math.round((globalSec - ORIGIN) * FPS);

const SLAB_TIMES = [
  147.66, 148.6, 149.52, 150.54, 151.52, 152.28, 153.16, 153.98, 155.2,
  156.08, 157.04, 158.0,
];
const SLAB_FRAMES = SLAB_TIMES.map(tf);

const NUMERALS = [
  {word: "EIN", time: 158.9, size: 300},
  {word: "DOS", time: 159.321, size: 330},
  {word: "TROIS", time: 159.657, size: 272},
  {word: "NE", time: 160.244, size: 410},
  {word: "FEM", time: 160.693, size: 360},
  {word: "LIU", time: 161.124, size: 350},
].map((n) => ({...n, frame: tf(n.time)}));

const FINAL_IN = tf(161.584);
const MUSIC_END = tf(162.632);
const TAIL_END = 960;
const WALL_OPEN_START = 666;
const WALL_OPEN_DURATION = 42;

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t: number) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const fontFaceCss = () => `
@font-face{font-family:'Archivo Black';src:url("${staticFile(
  "world-execute-v3/fonts/ArchivoBlack-Regular.ttf",
)}") format("truetype");font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:'Space Grotesk';src:url("${staticFile(
  "world-execute-v3/fonts/SpaceGrotesk.ttf",
)}") format("truetype");font-weight:300 700;font-style:normal;font-display:block;}
@font-face{font-family:'IBM Plex Mono';src:url("${staticFile(
  "world-execute-v3/fonts/IBMPlexMono-Regular.ttf",
)}") format("truetype");font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:'IBM Plex Mono';src:url("${staticFile(
  "world-execute-v3/fonts/IBMPlexMono-Bold.ttf",
)}") format("truetype");font-weight:700;font-style:normal;font-display:block;}
@font-face{font-family:'Instrument Serif';src:url("${staticFile(
  "world-execute-v3/fonts/InstrumentSerif-Regular.ttf",
)}") format("truetype");font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:'Instrument Serif';src:url("${staticFile(
  "world-execute-v3/fonts/InstrumentSerif-Italic.ttf",
)}") format("truetype");font-weight:400;font-style:italic;font-display:block;}
`;

const useFonts = () => {
  const [handle] = useState(() => delayRender("meos-fonts"));
  useEffect(() => {
    const loads = [
      document.fonts.load('400 200px "Archivo Black"'),
      document.fonts.load('500 40px "Space Grotesk"'),
      document.fonts.load('700 100px "Space Grotesk"'),
      document.fonts.load('400 24px "IBM Plex Mono"'),
      document.fonts.load('700 24px "IBM Plex Mono"'),
      document.fonts.load('italic 400 100px "Instrument Serif"'),
    ];
    Promise.all(loads)
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch((err) => {
        console.error("Font load failed", err);
        continueRender(handle);
      });
  }, [handle]);
};

/* -------------------------------------------------------------------------- */
/*  PRELUDE — end of ILLEGAL ARGUMENTS, scan + empty queue ticket             */
/* -------------------------------------------------------------------------- */

const Prelude: React.FC<{frame: number}> = ({frame}) => {
  const scanP = clamp(frame / 20);
  const scanY = lerp(-10, 1090, easeInCubic(scanP));
  const ticketP = easeOutCubic(clamp((frame - 7) / 20));
  const ticketOpacity = frame < 37 ? 1 : 0;
  const blink = Math.floor(frame / 3) % 2 === 0;

  return (
    <div style={{position: "absolute", inset: 0, zIndex: 10}}>
      <div
        style={{
          position: "absolute",
          left: 54,
          top: 42,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 20,
          letterSpacing: "0.22em",
          color: RED,
          opacity: 0.9,
        }}
      >
        ILLEGAL ARGUMENTS
      </div>
      <div
        style={{
          position: "absolute",
          right: 172,
          top: 42,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 16,
          letterSpacing: "0.16em",
          color: IVORY,
          opacity: 0.5,
        }}
      >
        ME.OS // SESSION 001
      </div>

      {/* the locked `me` window */}
      <div
        style={{
          position: "absolute",
          left: 686,
          top: 286,
          width: 548,
          height: 356,
          borderRadius: 24,
          background: INK,
          padding: 8,
          boxShadow: "0 22px 0 rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 18,
            background: CHROME,
            padding: 4,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 14,
              background: IVORY,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                height: 52,
                background: IVORY,
                borderBottom: "2px solid rgba(8,8,10,0.85)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 14,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 21,
                fontWeight: 700,
                color: INK,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: CHROME,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                &gt;_&lt;
              </span>
              me
              <span
                style={{
                  marginLeft: "auto",
                  marginRight: 14,
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: 16,
                  color: RED,
                  letterSpacing: "0.08em",
                }}
              >
                NOT RESPONDING
              </span>
            </div>
            <div
              style={{
                padding: "40px 36px",
                fontFamily: "'IBM Plex Mono', monospace",
                color: INK,
                fontSize: 22,
                lineHeight: 1.58,
              }}
            >
              <div style={{opacity: 0.45}}>$ world.execute(me);</div>
              <div style={{opacity: blink ? 0.9 : 0.45}}>
                &gt; checking permissions...
              </div>
              <div style={{color: RED}}>&gt; illegal arguments</div>
              <div style={{opacity: 0.45}}>&gt; locking process</div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 18,
                bottom: 16,
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: "0.18em",
                color: "rgba(8,8,10,0.45)",
              }}
            >
              ME.OS — WINDOW 01
            </div>
          </div>
        </div>
      </div>

      {/* red lock brackets around the window */}
      {[
        {left: 666, top: 266, borderLeft: `4px solid ${RED}`, borderTop: `4px solid ${RED}`},
        {left: 1224, top: 266, borderRight: `4px solid ${RED}`, borderTop: `4px solid ${RED}`},
        {left: 666, top: 622, borderLeft: `4px solid ${RED}`, borderBottom: `4px solid ${RED}`},
        {left: 1224, top: 622, borderRight: `4px solid ${RED}`, borderBottom: `4px solid ${RED}`},
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 64,
            height: 64,
            opacity: frame < 36 ? 1 : 0,
            ...b,
          }}
        />
      ))}

      {/* scanning red line */}
      {frame < 24 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: scanY,
            width: 1920,
            height: 3,
            background: RED,
            boxShadow: "0 0 18px rgba(255,59,48,0.65)",
            zIndex: 3,
          }}
        />
      ) : null}

      {/* execution queue ticket, printing out at lower-left */}
      {ticketOpacity > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 74,
            top: 792,
            width: 422,
            height: 186,
            background: IVORY,
            border: `3px solid ${INK}`,
            borderRadius: 10,
            boxShadow: "12px 12px 0 rgba(255,59,48,0.65)",
            padding: "20px 22px",
            boxSizing: "border-box",
            fontFamily: "'IBM Plex Mono', monospace",
            color: INK,
            transform: `translateY(${(1 - ticketP) * 70}px)`,
            opacity: ticketP,
            zIndex: 4,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 14,
            }}
          >
            <span style={{fontSize: 20, fontWeight: 700, letterSpacing: "0.08em"}}>
              execution queue
            </span>
            <span style={{fontSize: 14, color: RED}}>12 PENDING</span>
          </div>
          <div style={{display: "flex", gap: 7, flexWrap: "wrap", width: 350}}>
            {Array.from({length: 12}).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 45,
                  height: 38,
                  border: `2px solid ${INK}`,
                  background: i % 3 === 0 ? "rgba(255,59,48,0.12)" : "transparent",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 4,
                    top: 2,
                    fontSize: 11,
                    opacity: 0.5,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  ENTER key — waiting at the bottom during the twelve EXECUTION lines        */
/* -------------------------------------------------------------------------- */

const EnterKey: React.FC<{frame: number}> = ({frame}) => {
  const hitFrames = SLAB_FRAMES.filter((f) => frame >= f);
  let down = 0;
  if (hitFrames.length > 0) {
    const dt = frame - hitFrames[hitFrames.length - 1];
    if (dt < 9) {
      down = dt < 3 ? dt * 5 : Math.max(0, 15 - (dt - 3) * 2.5);
    }
  }
  const hitFlash = hitFrames.length > 0 && frame - hitFrames[hitFrames.length - 1] < 5;

  return (
    <div
      style={{
        position: "absolute",
        left: 640,
        top: 844,
        width: 640,
        height: 174,
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 196,
          top: -38,
          padding: "7px 16px",
          border: `2px solid rgba(242,237,225,0.64)`,
          background: INK,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: IVORY,
          whiteSpace: "nowrap",
        }}
      >
        me <span style={{color: RED}}>(&gt;_&lt;)</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: down + 16,
          width: 640,
          height: 154,
          borderRadius: 24,
          background: "#4F0B08",
          boxShadow: "0 16px 0 #050505",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: down,
          width: 640,
          height: 154,
          borderRadius: 24,
          background: `linear-gradient(180deg,#FAF7EE 0%,${IVORY} 68%,#D8D1C0 100%)`,
          border: `4px solid ${INK}`,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: hitFlash
            ? `0 0 0 5px rgba(255,59,48,0.7), inset 0 -9px 0 rgba(8,8,10,0.1)`
            : "inset 0 -9px 0 rgba(8,8,10,0.1)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 20,
            width: 62,
            height: 62,
            borderRadius: 14,
            background: CHROME,
            border: `2px solid ${INK}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 24,
            fontWeight: 700,
            color: INK,
          }}
        >
          &gt;_&lt;
        </div>
        <span
          style={{
            fontFamily: "'Archivo Black', sans-serif",
            fontSize: 92,
            letterSpacing: "-0.035em",
            color: INK,
            lineHeight: 1,
            marginLeft: 34,
          }}
        >
          ENTER
        </span>
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 24,
            width: 12,
            height: 12,
            borderRadius: 6,
            background: hitFlash ? RED : "rgba(8,8,10,0.28)",
            boxShadow: hitFlash ? `0 0 16px rgba(255,59,48,0.8)` : "none",
          }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SLAB WALL — the visible count of executions, 12 tiers, then opens center  */
/* -------------------------------------------------------------------------- */

const SlabWall: React.FC<{frame: number}> = ({frame}) => {
  const openP = easeInOutCubic(
    clamp((frame - WALL_OPEN_START) / WALL_OPEN_DURATION),
  );
  return (
    <>
      {SLAB_FRAMES.map((land, i) => {
        const start = land - 7;
        if (frame < start) return null;

        const rowTop = i * 90;
        let drop = 0;
        if (frame < land) {
          const p = (frame - start) / 7;
          drop = -(rowTop + 160) * (1 - easeInCubic(p));
        } else {
          const dt = frame - land;
          if (dt < 11) drop = 6 * Math.sin((dt / 11) * Math.PI);
        }

        let openOffset = 0;
        let zIndex = 100 + i;
        let visible = true;
        const fixedFrameRow = i === 0 || i === 1 || i === 10 || i === 11;
        if (openP > 0) {
          if (i === 0 || i === 1) {
            zIndex = 160;
          } else if (i === 10 || i === 11) {
            zIndex = 160;
          } else if (i >= 2 && i <= 5) {
            // slide upward, behind the top two fixed slabs
            openOffset = -(rowTop - 100) * openP - 40 * openP;
            zIndex = 60 + (5 - i);
          } else {
            // slide downward, behind the bottom two fixed slabs
            openOffset = (1080 - rowTop + 100) * openP + 40 * openP;
            zIndex = 60 + (i - 6);
          }
        } else if (frame >= land) {
          zIndex = 100 + i;
        }

        const top = rowTop + drop + openOffset;
        if (!visible || top > 1240 || top < -340) return null;

        // alternate red / ink, both with giant cropped type
        const isRed = i % 2 === 0;
        const bg = isRed ? RED : "#070709";
        const color = isRed ? "#070709" : IVORY;
        const fontSize = [160, 142, 154, 174, 148, 164, 138, 170, 152, 162, 140, 168][i];
        const alignRight = i % 3 === 1;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top,
              width: 1920,
              height: 90,
              background: bg,
              overflow: "hidden",
              zIndex,
              display: "flex",
              alignItems: "center",
              justifyContent: alignRight ? "flex-end" : "flex-start",
              paddingLeft: alignRight ? 0 : 26,
              paddingRight: alignRight ? 118 : 0,
              boxSizing: "border-box",
              borderTop: isRed ? "1px solid rgba(8,8,10,0.55)" : "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <span
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontWeight: 400,
                fontSize,
                lineHeight: "90px",
                letterSpacing: "-0.035em",
                color,
                whiteSpace: "nowrap",
                transform: "translateY(-2px)",
                display: "block",
                flexShrink: 0,
              }}
            >
              EXECUTION
            </span>
            <span
              style={{
                position: "absolute",
                right: alignRight ? 128 : 24,
                top: alignRight ? 24 : undefined,
                left: alignRight ? undefined : 24,
                bottom: alignRight ? undefined : 16,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: isRed ? "rgba(8,8,10,0.55)" : "rgba(242,237,225,0.55)",
                display: "none",
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
        );
      })}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  NUMERALS — six counter words in the opened center of the slab wall       */
/* -------------------------------------------------------------------------- */

const Numerals: React.FC<{frame: number}> = ({frame}) => {
  let active = -1;
  for (let i = 0; i < NUMERALS.length; i++) {
    if (frame >= NUMERALS[i].frame) active = i;
  }
  if (active < 0) return null;
  const current = NUMERALS[active];
  const nextFrame = active < NUMERALS.length - 1 ? NUMERALS[active + 1].frame : FINAL_IN;
  const dt = frame - current.frame;
  const sincePrev = frame - current.frame;
  const inP = clamp(dt / 11);

  // a tiny push at the end of each beat, when the next word is about to hit
  const isOutro = frame >= nextFrame - 4;
  const scale = lerp(1.28, 1, easeOutBack(inP)) * (isOutro ? 0.98 : 1);
  const opacity = clamp(dt / 2);
  const yShift = lerp(32, 0, easeOutCubic(inP));
  const rotation = active % 2 === 0 ? -2.2 : 1.8;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 180,
        width: 1920,
        height: 720,
        zIndex: 240,
        overflow: "hidden",
      }}
    >
      {/* thin chrome rules that lock the stage */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: 4,
          background: CHROME,
          opacity: 0.75,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: 4,
          background: CHROME,
          opacity: 0.75,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 34,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 17,
          letterSpacing: "0.18em",
          color: "rgba(242,237,225,0.55)",
        }}
      >
        EXECUTION REGISTER
      </div>
      <div
        style={{
          position: "absolute",
          right: 140,
          top: 34,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.16em",
          color: RED,
        }}
      >
        COUNT {String(active + 1).padStart(2, "0")} / 06
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${yShift}px) scale(${scale}) rotate(${rotation}deg)`,
          opacity,
          paddingRight: 70,
          paddingLeft: 70,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontFamily: "'Archivo Black', sans-serif",
            fontSize: current.size,
            lineHeight: 0.78,
            letterSpacing: "-0.045em",
            color: IVORY,
            textShadow: `18px 18px 0 ${RED}, 28px 28px 0 rgba(0,0,0,0.55)`,
            whiteSpace: "nowrap",
            transform: "translateY(-6px)",
          }}
        >
          {current.word}
        </div>
      </div>

      {/* six beat progress cells, larger than the tiny queue meter */}
      <div
        style={{
          position: "absolute",
          left: 698,
          bottom: 84,
          display: "flex",
          gap: 10,
          zIndex: 5,
        }}
      >
        {NUMERALS.map((n, i) => {
          const on = i <= active;
          return (
            <div
              key={n.word}
              style={{
                width: 64,
                height: 12,
                background: on ? RED : "rgba(242,237,225,0.16)",
                outline: on ? "none" : "1px solid rgba(242,237,225,0.34)",
                outlineOffset: -1,
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 32,
          width: "100%",
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 15,
          letterSpacing: "0.16em",
          color: "rgba(242,237,225,0.45)",
        }}
      >
        {active === NUMERALS.length - 1 ? "FINAL SEQUENCE" : "RUNNING"}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  QUEUE METER — 12 cells, fixed over the right edge                         */
/* -------------------------------------------------------------------------- */

const QueueMeter: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= MUSIC_END) return null;

  const filled = SLAB_FRAMES.filter((f) => frame >= f).length;
  const offP = clamp((frame - 902) / 26);
  const emptied = Math.floor(offP * 12);
  const visibleFilled = Math.max(0, filled - emptied);

  return (
    <div
      style={{
        position: "absolute",
        right: 42,
        top: 60,
        width: 48,
        zIndex: 400,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        padding: "10px 0",
        background: "rgba(8,8,10,0.74)",
        border: "1px solid rgba(242,237,225,0.22)",
      }}
    >
      {Array.from({length: 12}).map((_, i) => {
        // fill from top to bottom
        const on = i < visibleFilled;
        return (
          <div
            key={i}
            style={{
              width: 22,
              height: 22,
              border: `1.5px solid ${
                on ? RED : "rgba(242,237,225,0.36)"
              }`,
              background: on
                ? RED
                : i < filled
                  ? "rgba(255,59,48,0.24)"
                  : "transparent",
              boxSizing: "border-box",
            }}
          />
        );
      })}
      <div
        style={{
          marginTop: 5,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 12,
          fontWeight: 700,
          color: IVORY,
          opacity: 0.66,
        }}
      >
        {String(visibleFilled).padStart(2, "0")}/12
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  FINAL KEY — the last EXECUTION, press, red inversion, shutdown            */
/* -------------------------------------------------------------------------- */

const FinalKey: React.FC<{frame: number}> = ({frame}) => {
  const dt = frame - FINAL_IN; // 0 at 161.584
  const entryP = clamp(dt / 8);
  const scale = lerp(1.24, 1, easeOutCubic(entryP));
  const opacity = clamp(dt / 3);
  const rotation = lerp(-2.6, 0, easeOutCubic(entryP));

  // press at local dt 10..; inversion 886..891 local dt 11..16
  const pressP = dt < 9 ? 0 : dt < 11 ? (dt - 9) / 2 : dt < 24 ? 1 : 1;
  const pressed = 20 * easeOutCubic(clamp(pressP));
  const inverted = frame >= 886 && frame <= 891;

  // sink at the very end so the hard cut to black lands mid-collapse
  const sinkP = easeInCubic(clamp((frame - 930) / 8));
  const sinkY = 0 + 440 * sinkP;

  // before press: struggle, after press: resignation
  const face = frame < 886 ? "(>_<)" : "(-_-)";
  const labelColor = inverted ? IVORY : INK;
  const keyBg = inverted ? "#08080A" : RED;
  const borderColor = inverted ? IVORY : INK;
  const baseColor = inverted ? "#5B0F0B" : "#550C09";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 260,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: opacity,
      }}
    >
      {/* small ME label floating over the key */}
      <div
        style={{
          position: "absolute",
          top: 198,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: "0.1em",
          color: inverted ? INK : IVORY,
          opacity: 0.82,
        }}
      >
        me&nbsp;&nbsp;<span style={{color: inverted ? INK : RED}}>{face}</span>
      </div>

      <div
        style={{
          position: "absolute",
          width: 1140,
          height: 372,
          transform: `translateY(${pressed + sinkY + lerp(30, 0, easeOutCubic(entryP))}px) scale(${scale}) rotate(${rotation}deg)`,
        }}
      >
        {/* hard 2D extrusion under the key */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 26,
            width: "100%",
            height: 372,
            borderRadius: 46,
            background: baseColor,
            boxShadow: "0 20px 0 rgba(0,0,0,0.65)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: 372,
            borderRadius: 46,
            background: keyBg,
            border: `5px solid ${borderColor}`,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: inverted
              ? `inset 0 -18px 0 rgba(0,0,0,0.36), 0 0 0 2px rgba(242,237,225,0.2)`
              : `inset 0 -18px 0 rgba(0,0,0,0.18), 0 0 0 2px rgba(0,0,0,0.2)`,
            overflow: "hidden",
          }}
        >
          {/* chrome band across the top of the key */}
          <div
            style={{
              position: "absolute",
              left: 26,
              right: 26,
              top: 24,
              height: 28,
              borderRadius: 14,
              background: CHROME,
              opacity: 0.9,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 38,
              top: 74,
              width: 76,
              height: 76,
              borderRadius: 16,
              background: CHROME,
              border: `2px solid ${INK}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 700,
              fontSize: 28,
              color: INK,
            }}
          >
            {face}
          </div>
          <div
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: 152,
              lineHeight: 1,
              letterSpacing: "-0.045em",
              color: labelColor,
              marginTop: 46,
              marginLeft: 28,
              whiteSpace: "nowrap",
            }}
          >
            EXECUTION
          </div>
          <div
            style={{
              position: "absolute",
              right: 38,
              bottom: 54,
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: "0.14em",
              color: labelColor,
              opacity: 0.58,
            }}
          >
            COMMIT 12/12
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  MAIN COMPOSITION                                                          */
/* -------------------------------------------------------------------------- */

export const ExecutionSample: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();

  // impact shake from the 12 slab landings
  let shakeX = 0;
  let shakeY = 0;
  for (let i = 0; i < SLAB_FRAMES.length; i++) {
    const dt = frame - SLAB_FRAMES[i];
    if (dt >= 0 && dt <= 10) {
      const decay = 1 - dt / 10;
      const amp = i < 8 ? 6 : 10;
      shakeX += Math.sin(dt * 2.1 + i * 1.3) * amp * decay;
      shakeY += Math.cos(dt * 1.7 + i) * amp * 0.52 * decay;
    }
  }
  // final key press jolt (starts 885)
  const pressDt = frame - 885;
  if (pressDt >= 0 && pressDt <= 12) {
    const decay = Math.pow(1 - pressDt / 12, 1.4);
    shakeX += Math.sin(pressDt * 2.4) * 22 * decay;
    shakeY += Math.cos(pressDt * 2) * 12 * decay;
  }

  const inverted = frame >= 886 && frame <= 891;
  const bg = inverted ? RED : INK;
  const isTail = frame >= MUSIC_END;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        overflow: "hidden",
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      <style>{fontFaceCss()}</style>

      {/* background field lines — only outside the inverted frames */}
      {!inverted ? (
        <div
          style={{
            position: "absolute",
            inset: -40,
            backgroundImage:
              "linear-gradient(rgba(242,237,225,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(242,237,225,0.035) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            pointerEvents: "none",
          }}
        />
      ) : null}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {frame < 660 ? <Prelude frame={frame} /> : null}
        {frame < 664 ? <EnterKey frame={frame} /> : null}
        {frame < FINAL_IN ? <SlabWall frame={frame} /> : null}
        {frame >= 714 && frame < FINAL_IN ? <Numerals frame={frame} /> : null}
        {frame >= FINAL_IN && frame < MUSIC_END ? (
          <FinalKey frame={frame} />
        ) : null}
      </div>

      <QueueMeter frame={frame} />

      {/* afterglow at the hard cut: one thin red line that disappears */}
      {isTail && frame < MUSIC_END + 10 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 420,
            height: 3,
            marginLeft: -210,
            marginTop: -1.5,
            background: RED,
            opacity: 1 - clamp((frame - MUSIC_END) / 9),
            zIndex: 500,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
