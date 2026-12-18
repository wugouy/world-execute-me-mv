import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  COBALT,
  CursorLayer,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_UI,
  INK,
  IVORY,
  MeChip,
  PAPER,
  RED,
  ROSE,
  ClickRing,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  fontFaceCss,
  heartHalfPolygons,
  heartPointAt,
  keyed,
  keyed2,
  lerp,
  polylinePath,
  seg,
  sliceByFraction,
  useMeosFonts,
} from "../semantic/shared";

const FPS = 60;
const T05 = 3.611; // L05 begins (180.857 - 177.246)
const T06 = 7.294; // L06 begins (184.540 - 177.246)
const END_AUDIO = 11.237;
const DURATION = 11.55;

const CURVE = "#EE3D5A";
const INK_SOFT = "rgba(8,8,10,.62)";

const clamp01 = (v: number) => clamp(v, 0, 1);

const FlipCard: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const centers = [480, 720, 960, 1200, 1440];
  const rots = [-8, -4, 0, 4, 8];
  const headers = [COBALT, "#17171C", RED, "#17171C", COBALT];
  const flipAt = [1.64, 1.46, 1.28, 1.10, 0.92][i];
  const dropAt = 0.08 + i * 0.11;
  const dropP = easeOutBack(seg(t, dropAt, dropAt + 0.46), 1.25);
  const yDrop = -540 * (1 - dropP);
  const flipP = seg(t, flipAt - 0.12, flipAt + 0.12);
  const flipScale = Math.max(0.05, Math.abs(Math.cos(Math.PI * flipP)));
  const exitP = easeInCubic(seg(t, 1.82, 2.08));
  const x = centers[i] - 520 * exitP;
  const opacity = clamp(dropP * 3) * (1 - exitP);
  const back = flipP > 0.5;
  const rotate = rots[i] * (1 - exitP) + Math.sin(flipP * Math.PI) * (i % 2 === 0 ? -2.5 : 2.5);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 390 + (i % 2) * 12,
        width: 214,
        height: 282,
        opacity,
        transform: `translate(-50%,-50%) translateY(${yDrop}px) rotate(${rotate}deg) scaleX(${flipScale})`,
        zIndex: 10 + i,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 10,
          top: 13,
          width: "100%",
          height: "100%",
          background: "rgba(8,8,10,.22)",
          borderRadius: 18,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 18,
          background: back ? (i % 2 === 0 ? "#FFE5E9" : "#E8EDFF") : "#FBF7EE",
          border: `3px solid ${INK}`,
          boxShadow: "inset 0 5px 0 rgba(255,255,255,.38)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 38,
            flexShrink: 0,
            borderBottom: `2px solid ${INK}`,
            background: headers[i],
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 13px",
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "0.07em",
            color: IVORY,
          }}
        >
          <span>LOVE</span>
          <span>{String(i + 1).padStart(2, "0")}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", transform: "scale(1.04)" }}>
          <CardArt i={i} back={back} />
        </div>
      </div>
    </div>
  );
};

const CardArt: React.FC<{ i: number; back: boolean }> = ({ i, back }) => {
  const stroke = INK;
  const accent = back ? RED : COBALT;
  if (i === 0) {
    return (
      <svg width="142" height="160" viewBox="-71 -80 142 160">
        <rect x={-48} y={-28} width={74} height={58} rx={12} fill={IVORY} stroke={stroke} strokeWidth={4} />
        <rect x={-22} y={-6} width={74} height={58} rx={12} fill={back ? "#FCE4E5" : "#FBF7EE"} stroke={stroke} strokeWidth={4} />
        <path d="M -16 12 L 4 28 L 26 -8" fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={-46} cy={-28} r={5} fill={accent} />
      </svg>
    );
  }
  if (i === 1) {
    return (
      <svg width="142" height="160" viewBox="-71 -80 142 160">
        <rect x={-12} y={-58} width={24} height={116} rx={7} fill={IVORY} stroke={stroke} strokeWidth={4} />
        {Array.from({ length: 8 }).map((_, k) => (
          <React.Fragment key={k}>
            <rect x={-24} y={-50 + k * 13} width={13} height={7} rx={2} fill={accent} />
            <rect x={11} y={-43 + k * 13} width={13} height={7} rx={2} fill={accent} />
          </React.Fragment>
        ))}
        <rect x={-7} y={-62} width={14} height={18} rx={3} fill="#CBD1DB" stroke={stroke} strokeWidth={3} />
      </svg>
    );
  }
  if (i === 2) {
    const pts = [];
    for (let k = 0; k <= 60; k++) pts.push(heartPointAt(k / 60, 0, 10, 4.8, 4.9));
    return (
      <svg width="142" height="160" viewBox="-71 -80 142 160">
        <path d={polylinePath(pts, true)} fill={back ? "#FCE4E5" : "none"} stroke={accent} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={0} cy={10} r={4} fill={stroke} />
      </svg>
    );
  }
  if (i === 3) {
    return (
      <svg width="142" height="160" viewBox="-71 -80 142 160">
        {[0, 1, 2].map((k) => (
          <React.Fragment key={k}>
            <rect x={-46} y={-48 + k * 40} width={34} height={30} rx={6} fill={IVORY} stroke={stroke} strokeWidth={4} />
            {k < 2 && (
              <path d={`M -40 ${-34 + k * 40} l 9 9 l 16 -19`} fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            )}
            <rect x={4} y={-40 + k * 40} width={42} height={10} rx={5} fill={stroke} opacity={0.24} />
          </React.Fragment>
        ))}
      </svg>
    );
  }
  return (
    <svg width="142" height="160" viewBox="-71 -80 142 160">
      <rect x={-44} y={-26} width={88} height={60} rx={12} fill={IVORY} stroke={stroke} strokeWidth={4} />
      <path d="M -44 4 A 52 46 0 1 1 20 46" fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" />
      <path d="M 8 34 L 24 48 L 4 54 Z" fill={accent} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={-8} cy={4} r={7} fill={stroke} />
    </svg>
  );
};

const MiniHeartCard: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const { right, left } = React.useMemo(() => heartHalfPolygons(0, 8, 5.25, 5.1, 60), []);
  const gap = keyed(t, [[start + 0.10, 108], [start + 0.48, 10], [start + 0.58, 0], [start + 0.66, 0]], easeInOutCubic);
  const snapAge = t - (start + 0.57);
  const pulse = snapAge > 0 && snapAge < 0.36 ? Math.sin((snapAge / 0.36) * Math.PI) : 0;
  const ringP = snapAge > 0 && snapAge < 0.45 ? snapAge / 0.45 : -1;
  return (
    <svg width="240" height="340" viewBox="-120 -170 240 340">
      <g transform={`translate(0,-8) scale(${1 + 0.04 * pulse})`}>
        <g transform={`translate(${gap / 2},0)`}>
          <path d={polylinePath(right, true)} fill="#FBF7EE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={polylinePath(right, true)} fill="none" stroke={ROSE} strokeWidth={1.8} opacity={0.9} />
        </g>
        <g transform={`translate(${-gap / 2},0)`}>
          <path d={polylinePath(left, true)} fill="#FBF7EE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={polylinePath(left, true)} fill="none" stroke={ROSE} strokeWidth={1.8} opacity={0.9} />
        </g>
        {gap < 14 && (
          <>
            <circle cx={0} cy={8 - 5 * 5.1} r={10} fill="#CBD1DB" stroke={INK} strokeWidth={3} />
            <circle cx={0} cy={8 + 17 * 5.1} r={8} fill={RED} stroke={INK} strokeWidth={3} />
          </>
        )}
        {ringP >= 0 && (
          <circle cx={0} cy={8} r={80 + ringP * 110} fill="none" stroke={ROSE} strokeWidth={5} opacity={(1 - ringP) * 0.8} />
        )}
      </g>
      <g transform="translate(0,154)" opacity={seg(t, start + 0.7, start + 0.95)}>
        {[0, 1, 2].map((k) => {
          const on = t >= start + 0.72 + k * 0.12;
          return (
            <g key={k} transform={`translate(${(k - 1) * 34},0)`}>
              <rect x={-11} y={-11} width={22} height={22} rx={5} fill={on ? RED : "none"} stroke={on ? RED : INK} strokeWidth={3} />
              {on && <path d="M -6 0 l 4 5 l 9 -10" fill="none" stroke={IVORY} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

const PulseCard: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const p = easeInOutCubic(seg(t, start + 0.12, start + 0.76));
  const dotX = lerp(-63, 63, p);
  const leftOn = t > start + 0.2;
  const rightOn = t > start + 0.68;
  const node = (x: number, on: boolean) => (
    <g transform={`translate(${x}, -16)`}>
      <rect x={-25} y={-25} width={50} height={50} rx={10} fill={on ? RED : IVORY} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={0} r={7} fill={on ? IVORY : INK} />
      <rect x={-25} y={-25} width={50} height={7} fill="#CBD1DB" opacity={0.9} />
    </g>
  );
  return (
    <svg width="240" height="340" viewBox="-120 -170 240 340">
      <path d="M -70 22 C -38 -8, -20 52, 0 22 S 38 -8, 70 22" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      {node(-68, leftOn)}
      {node(68, rightOn)}
      {/* valley pulse line */}
      <polyline
        points="-70,102 -32,102 -18,72 -2,134 16,84 30,102 70,102"
        fill="none"
        stroke={p > 0.1 ? RED : INK}
        strokeWidth={5}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.1 + 0.9 * p}
        strokeDasharray="1000"
        strokeDashoffset={1000 * (1 - p)}
      />
      <circle cx={dotX} cy={-16} r={9 + 5 * Math.sin(p * Math.PI)} fill={ROSE} stroke={INK} strokeWidth={3} />
      <circle cx={dotX} cy={-16} r={18 + 8 * Math.sin(p * Math.PI)} fill="none" stroke={ROSE} strokeWidth={2.5} opacity={0.6 * Math.sin(p * Math.PI)} />
    </svg>
  );
};

const INSET_BLACK = "#3B3733";

const CheckCard: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const ticks = [start + 0.26, start + 0.44, start + 0.62];
  return (
    <svg width="240" height="340" viewBox="-120 -170 240 340">
      {[0, 1, 2].map((k) => {
        const y = -82 + k * 82;
        const p = easeOutCubic(seg(t, ticks[k] - 0.12, ticks[k] + 0.1));
        return (
          <g key={k}>
            <rect x={-88} y={y - 27} width={116} height={54} rx={10} fill={IVORY} stroke={INK} strokeWidth={3.5} />
            {k === 0 && (
              <>
                <circle cx={-54} cy={y - 5} r={8} fill={INK} />
                <circle cx={-32} cy={y - 5} r={8} fill={INK} />
                <rect x={-58} y={y + 10} width={32} height={5} rx={2.5} fill={INSET_BLACK} />
              </>
            )}
            {k === 1 && (
              <polyline points={`-68,${y + 8} -54,${y + 8} -46,${y - 13} -36,${y + 17} -26,${y - 2} -12,${y + 4} 0,${y + 4}`} fill="none" stroke={RED} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            )}
            {k === 2 && (
              <path d={`M -58 ${y + 4} C -72 ${y - 10}, -46 ${y - 4}, -52 ${y + 8} C -42 ${y + 18}, -24 ${y - 12}, -32 ${y - 4} C -26 ${y + 8}, -22 ${y - 12}, -18 ${y + 2}`} fill="none" stroke={RED} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            )}
            <rect x={36} y={y - 18} width={36} height={36} rx={7} fill={p > 0.7 ? RED : "none"} stroke={p > 0.1 ? RED : INK} strokeWidth={3.5} />
            <path
              d={`M 44 ${y - 1} l 7 8 l 12 -15`}
              fill="none"
              stroke={p > 0.7 ? IVORY : RED}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="36"
              strokeDashoffset={36 * (1 - p)}
            />
          </g>
        );
      })}
    </svg>
  );
};
const AnswerCard: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const starts = [4.48, 4.98, 5.48];
  const x = 874 + i * 342;
  const enterP = easeOutBack(seg(t, starts[i], starts[i] + 0.32), 1.1);
  const y = 520 + (1 - enterP) * 78;
  const opacity = seg(t, starts[i], starts[i] + 0.16);
  const scale = 0.86 + 0.14 * enterP;
  const col = enterP < 0.5 ? "#FBF7EE" : "#FBF8F0";
  const headers = [COBALT, "#FF6276", "#15151A"];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 300,
        height: 570,
        transform: `translate(-50%,-50%) scale(${scale})`,
        opacity,
        zIndex: 20,
      }}
    >
      <div style={{ position: "absolute", left: 12, top: 14, width: 300, height: 570, borderRadius: 22, background: "rgba(8,8,10,.22)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 22,
          background: col,
          border: `3px solid ${INK}`,
          boxShadow: "inset 0 4px 0 rgba(255,255,255,.45)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 56,
            flexShrink: 0,
            borderBottom: `2px solid ${INK}`,
            background: headers[i],
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            fontFamily: FONT_DISPLAY,
            fontSize: 17,
            letterSpacing: "0.035em",
            color: IVORY,
          }}
        >
          <span>ANSWER</span>
          <span style={{ fontSize: 22 }}>{String(i + 1).padStart(2, "0")}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ position: "absolute", right: 6, top: 2, fontFamily: FONT_DISPLAY, fontSize: 124, lineHeight: "124px", color: headers[i], opacity: 0.065, letterSpacing: "-0.04em" }}>
            {String(i + 1).padStart(2, "0")}
          </div>
          {i === 0 && <MiniHeartCard t={t} start={starts[0]} />}
          {i === 1 && <PulseCard t={t} start={starts[1]} />}
          {i === 2 && <CheckCard t={t} start={starts[2]} />}
        </div>
        <div style={{ height: 58, borderTop: `2px dashed rgba(8,8,10,.28)`, margin: "0 18px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.08em", color: INK, opacity: 0.58 }}>LO-O-OVE</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((k) => {
              const done = i === 0 ? t > starts[0] + 1.0 : i === 1 ? t > starts[1] + 0.8 : t > starts[2] + 0.75;
              return <div key={k} style={{ width: 16, height: 16, borderRadius: 4, background: done ? RED : "transparent", border: `2px solid ${done ? RED : INK}`, opacity: done ? 1 : 0.35 }} />;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const L04Stage: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.95) return null;
  const CX = 960;
  const CY = 545;
  const SX = 24.4;
  const SY = 22.6;
  const { right, left } = React.useMemo(() => heartHalfPolygons(CX, CY, SX, SY, 120), []);
  const enter = seg(t, 1.45, 1.7);
  const gap = keyed(t, [[1.45, 520], [2.2, 28], [2.48, 42], [2.8, 0], [3.1, 0]], easeInOutCubic);
  const snapAge = t - 2.8;
  const snapP = clamp(snapAge / 0.42);
  const pulse = snapAge > 0 && snapAge < 0.56 ? Math.sin(clamp(snapAge / 0.56) * Math.PI) : 0;
  const fadeOut = 1 - seg(t, 3.5, 3.78);
  const ringR = snapAge >= 0 && snapAge < 0.52 ? 80 + easeOutCubic(snapP) * 390 : -1;
  const showLatches = gap < 14;
  const notchY = CY - 5 * SY;
  const tipY = CY + 17 * SY;
  const fieldIn = easeOutCubic(seg(t, 1.7, 2.4));

  return (
    <>
      {/* graphic field behind the heart */}
      <div
        style={{
          position: "absolute",
          left: 252,
          top: 286,
          width: 1416,
          height: 594,
          borderRadius: 44,
          background: "linear-gradient(100deg, rgba(43,75,255,.13) 0%, rgba(43,75,255,.04) 46%, rgba(255,138,154,.15) 100%)",
          border: `2px solid rgba(8,8,10,.22)`,
          boxShadow: "10px 12px 0 rgba(8,8,10,.08)",
          opacity: enter * fadeOut * fieldIn,
          transform: `scaleX(${0.82 + 0.18 * fieldIn})`,
          zIndex: 5,
        }}
      />
      <div style={{ position: "absolute", left: 252, right: 252, top: 308, display: "flex", justifyContent: "space-between", opacity: enter * fadeOut * 0.5, zIndex: 5, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: INK }}>
        <span>COBALT HALF / 01</span>
        <span>ROSE HALF / 02</span>
      </div>

      <div style={{ position: "absolute", inset: 0, zIndex: 6, opacity: fadeOut }}>
        {/* five falling study cards */}
        {[0, 1, 2, 3, 4].map((i) => (
          <FlipCard key={i} i={i} t={t} />
        ))}
      </div>

      {/* heart halves entering, snapping, pulsing */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, zIndex: 7, opacity: enter * fadeOut, overflow: "visible" }}
      >
        <defs>
          <linearGradient id="heartFillRose" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFD5DC" />
            <stop offset="0.55" stopColor="#FFC2CC" />
            <stop offset="1" stopColor="#FFA9B7" />
          </linearGradient>
          <linearGradient id="heartFillCobalt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D8E1FF" />
            <stop offset="0.55" stopColor="#C3D0FF" />
            <stop offset="1" stopColor="#AFC0FF" />
          </linearGradient>
        </defs>
        <g transform={`translate(960,545) scale(${1 + (snapAge > 0 ? 0.058 * pulse : 0)}) translate(-960,-545)`}>
          <g transform={`translate(${gap / 2},0)`}>
            <path d={polylinePath(right, true)} fill="url(#heartFillRose)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={polylinePath(right, true)} fill="none" stroke="#FF526B" strokeWidth={2.6} opacity={0.94} />
            <path d={polylinePath(right, true)} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={1.4} strokeDasharray="2 12" />
          </g>
          <g transform={`translate(${-gap / 2},0)`}>
            <path d={polylinePath(left, true)} fill="url(#heartFillCobalt)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={polylinePath(left, true)} fill="none" stroke={COBALT} strokeWidth={2.6} opacity={0.94} />
            <path d={polylinePath(left, true)} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth={1.4} strokeDasharray="2 12" />
          </g>
          {showLatches && (
            <>
              <rect x={960 - 32} y={notchY - 22} width={64} height={30} rx={8} fill="#D5DBE5" stroke={INK} strokeWidth={4} />
              <rect x={960 - 22} y={notchY - 14} width={44} height={6} rx={3} fill="rgba(255,255,255,.75)" />
              <circle cx={960} cy={notchY - 2} r={6} fill={RED} stroke={INK} strokeWidth={2} />
              <circle cx={960} cy={tipY} r={16} fill={RED} stroke={INK} strokeWidth={4.5} />
              <circle cx={960} cy={tipY} r={5} fill={IVORY} />
              {/* two chrome rivets on the lobes */}
              <circle cx={960 - 62} cy={CY - 10 * SY} r={13} fill="#D5DBE5" stroke={INK} strokeWidth={3.5} />
              <circle cx={960 - 62} cy={CY - 10 * SY} r={4} fill={IVORY} />
              <circle cx={960 + 62} cy={CY - 10 * SY} r={13} fill="#D5DBE5" stroke={INK} strokeWidth={3.5} />
              <circle cx={960 + 62} cy={CY - 10 * SY} r={4} fill={IVORY} />
            </>
          )}
          {ringR >= 0 && (
            <circle cx={960} cy={545} r={ringR} fill="none" stroke={ROSE} strokeWidth={11} opacity={(1 - snapP) * 0.92} />
          )}
          {ringR >= 0 && (
            <circle cx={960} cy={545} r={ringR * 0.72} fill="none" stroke={COBALT} strokeWidth={5} opacity={(1 - snapP) * 0.72} />
          )}
          {ringR >= 0 && (
            <circle cx={960} cy={545} r={ringR * 0.5} fill="none" stroke={INK} strokeWidth={2} opacity={(1 - snapP) * 0.32} />
          )}
        </g>
      </svg>

      {/* small caption + completion ticks under the heart */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 952,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 20,
          opacity: seg(t, 2.9, 3.1) * fadeOut,
          zIndex: 8,
        }}
      >
        {[0, 1, 2].map((k) => {
          const p = easeOutBack(seg(t, 2.95 + k * 0.12, 3.12 + k * 0.12), 1.6);
          return (
            <div key={k} style={{ width: 36, height: 36, borderRadius: 9, border: `3px solid ${INK}`, background: p > 0.75 ? RED : "#FBF7EE", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.4 + 0.6 * p})`, boxShadow: "0 3px 0 rgba(8,8,10,.2)" }}>
              <svg width="23" height="23" viewBox="0 0 20 20">
                <path d="M 3 10 L 8 15 L 17 4" fill="none" stroke={p > 0.75 ? IVORY : RED} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - Math.min(1, p))} />
              </svg>
            </div>
          );
        })}
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 19, letterSpacing: "0.06em", color: INK, opacity: 0.82, marginLeft: 6 }}>
          MORTISE × TENON
        </div>
      </div>
    </>
  );
};

const L05Stage: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.48 || t > 7.45) return null;
  const fadeIn = seg(t, 3.55, 3.77);
  const fadeOut = 1 - seg(t, 7.08, 7.34);
  const opacity = fadeIn * fadeOut;
  const typedCount = Math.floor(clamp((t - 3.86) / 0.075, 0, 5));
  const typed = "love?".slice(0, typedCount);
  const sent = t >= 4.34;
  const enterP = easeOutCubic(seg(t, 3.58, 3.82));
  const slideX = (1 - enterP) * 40;
  const scanP = seg(t, 6.25, 6.95);
  const scanX = lerp(724, 1408, scanP);
  const allDone = t >= 6.28;
  const focusInput = t > 3.74 && t < 4.7;
  const pressSend = t >= 4.32 && t <= 4.46;
  const CARD_TOP = 235;
  const CARD_H = 570;
  return (
    <div style={{ position: "absolute", inset: 0, opacity, zIndex: 15, transform: `translateX(${slideX}px)` }}>
      {/* chat panel — dark contrast block */}
      <div style={{ position: "absolute", left: 132, top: 208, width: 510, height: 664, zIndex: 18 }}>
        <div style={{ position: "absolute", left: 12, top: 14, width: 510, height: 664, borderRadius: 24, background: "rgba(8,8,10,.25)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "#0B0B0F", border: `3px solid ${INK}`, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.07)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 58, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: CHROME_GRAD, display: "flex", alignItems: "center", padding: "0 16px", gap: 10 }}>
            <MeChip face="._." size={38} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, color: INK }}>me</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 14, letterSpacing: "0.13em", color: INK, opacity: 0.68 }}>QUESTION</div>
          </div>
          <div style={{ flex: 1, padding: "24px 24px 12px", position: "relative", backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "40px 40px" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: IVORY, opacity: 0.48 }}>ASK ANYTHING</div>
            <div style={{ position: "absolute", left: 24, top: 68, width: 220, height: 54, borderRadius: 14, border: `2px dashed rgba(242,237,225,.24)`, background: "rgba(255,255,255,.035)", opacity: 0.9, transform: "rotate(-1.4deg)" }} />
            <div style={{ position: "absolute", left: 38, top: 82, fontFamily: FONT_MONO, fontSize: 16, color: IVORY, opacity: 0.42 }}>…</div>
            {sent && (
              <div
                style={{
                  position: "absolute",
                  right: 24,
                  top: 168,
                  minWidth: 158,
                  height: 64,
                  borderRadius: "20px 20px 5px 20px",
                  background: COBALT,
                  color: IVORY,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_MONO,
                  fontWeight: 700,
                  fontSize: 25,
                  transform: `translateY(${(1 - easeOutBack(seg(t, 4.34, 4.52), 1.2)) * 18}px) scale(${0.86 + 0.14 * easeOutBack(seg(t, 4.34, 4.52), 1.2)})`,
                  opacity: seg(t, 4.34, 4.45),
                  boxShadow: "0 5px 0 rgba(0,0,0,.45)",
                }}
              >
                love?
              </div>
            )}
            {t > 4.46 && t < 5.5 && (
              <div style={{ position: "absolute", left: 30, top: 258, display: "flex", gap: 8 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ width: 10, height: 10, borderRadius: "50%", background: ROSE, opacity: 0.35 + 0.55 * Math.max(0, Math.sin((t - 4.46) * 9 - k * 0.7)) }} />
                ))}
              </div>
            )}
            <div style={{ position: "absolute", left: 24, top: 332, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: IVORY, opacity: 0.45 }}>AUTOCOMPLETE</div>
            <div style={{ position: "absolute", left: 24, top: 360, display: "flex", flexWrap: "wrap", gap: 10, width: 420 }}>
              {["why?", "how?", "when?", "again?"].map((s) => (
                <div key={s} style={{ padding: "8px 15px", borderRadius: 999, border: "2px solid rgba(242,237,225,.22)", fontFamily: FONT_MONO, fontSize: 16, color: IVORY, opacity: 0.56 }}>{s}</div>
              ))}
            </div>
            <div style={{ position: "absolute", left: 24, top: 440, right: 24, display: "flex", gap: 8, alignItems: "center" }}>
              {Array.from({ length: 12 }).map((_, k) => (
                <div key={k} style={{ flex: 1, height: 6, borderRadius: 3, background: sent ? (k < Math.floor(seg(t, 4.34, 5.2) * 12) ? COBALT : "rgba(255,255,255,.09)") : "rgba(255,255,255,.09)" }} />
              ))}
            </div>
          </div>
          <div style={{ flexShrink: 0, padding: "0 20px 22px", display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ flex: 1, height: 72, borderRadius: 14, border: `3px solid ${focusInput ? COBALT : IVORY}`, background: "#FFFDF8", display: "flex", alignItems: "center", padding: "0 18px", boxShadow: focusInput ? "0 0 0 5px rgba(43,75,255,.5)" : "none" }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 25, color: INK }}>{typed || <span style={{ opacity: 0.35 }}>ask me…</span>}</span>
              {typedCount < 5 && t > 3.74 && <span style={{ opacity: 0.55, fontSize: 25, fontFamily: FONT_MONO, color: INK }}>|</span>}
            </div>
            <div style={{ width: 72, height: 72, borderRadius: 16, background: sent ? RED : IVORY, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${pressSend ? 4 : 0}px)`, boxShadow: pressSend ? "0 2px 0 rgba(0,0,0,.45)" : "0 5px 0 rgba(0,0,0,.4)" }}>
              <svg width="30" height="30" viewBox="0 0 30 30"><path d="M 4 15 L 26 4 L 19 26 L 14 17 Z" fill={sent ? IVORY : INK} stroke={sent ? IVORY : INK} strokeWidth={2.4} strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>

      {/* answer panel header */}
      <div style={{ position: "absolute", left: 712, top: 150, width: 1000, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 19 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: COBALT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontSize: 22, color: IVORY }}>?</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 23, letterSpacing: "0.03em", color: INK }}>ANSWER ALL</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.08em", color: INK, opacity: 0.56 }}>LO-O-OVE</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((k) => {
              const on = t > [5.52, 5.96, 6.36][k];
              return <div key={k} style={{ width: 36, height: 14, borderRadius: 4, background: on ? RED : "transparent", border: `2.5px solid ${on ? RED : INK}`, opacity: on ? 1 : 0.3 }} />;
            })}
          </div>
        </div>
      </div>

      {/* three answer cards */}
      {[0, 1, 2].map((i) => (
        <AnswerCard key={i} i={i} t={t} />
      ))}

      {/* scanning band + underline over cards */}
      {t > 6.25 && t < 6.98 && (
        <>
          <div style={{ position: "absolute", left: scanX, top: CARD_TOP, width: 300, height: CARD_H, borderRadius: 24, background: "linear-gradient(180deg, rgba(255,59,48,0) 0%, rgba(255,59,48,.10) 16%, rgba(255,59,48,.10) 84%, rgba(255,59,48,0) 100%)", borderLeft: "2px solid rgba(255,59,48,.35)", borderRight: "2px solid rgba(255,59,48,.35)", zIndex: 36, pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: scanX, top: 808, width: 300, height: 8, borderRadius: 4, background: RED, boxShadow: "0 5px 0 rgba(8,8,10,.2)", zIndex: 37 }} />
          <div style={{ position: "absolute", left: scanX, top: 808, width: 300, height: 8, borderRadius: 4, background: "rgba(255,255,255,.5)", transform: "scaleX(.24)", transformOrigin: "left center", zIndex: 38 }} />
        </>
      )}

      <div style={{ position: "absolute", left: 726, top: 840, width: 1000, display: "flex", alignItems: "center", gap: 14, opacity: allDone ? 1 : 0.32, zIndex: 40 }}>
        <div style={{ flex: 1, height: 5, background: "#D4CCBD", borderRadius: 3, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: RED, width: `${100 * seg(t, 6.28, 6.95)}%` }} />
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, letterSpacing: "0.05em", color: allDone ? RED : INK, opacity: 0.9 }}>
          {allDone ? "ANSWERED" : "PROCESSING"}
        </div>
      </div>
    </div>
  );
};

const L06Stage: React.FC<{ t: number }> = ({ t }) => {
  if (t < 6.95) return null;
  const fadeIn = seg(t, 7.0, 7.24);
  const fadeOut = 1 - seg(t, 11.14, 11.237);
  const enter = easeOutCubic(seg(t, 6.98, 7.3));
  const boardY = (1 - enter) * 46;
  const drawP = easeInOutCubic(seg(t, 8.02, 10.02));
  const axesP = easeOutCubic(seg(t, 7.62, 8.2));
  const formulaText1 = "x(t) = 16 sin^3(t)";
  const formulaText2 = "y(t) = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)";
  const formulaChars = Math.floor(seg(t, 7.32, 7.98) * (formulaText1.length + formulaText2.length));
  const f1 = formulaText1.slice(0, Math.min(formulaText1.length, formulaChars));
  const f2 = formulaText2.slice(0, Math.max(0, formulaChars - formulaText1.length));

  const sliderVal = keyed(t, [[0, 0.24], [9.2, 0.24], [10.28, 0.84], [10.55, 0.72], [11.2, 0.72]], easeInOutCubic);
  const finishing = t >= 10.02 ? Math.exp(-(t - 10.02) / 0.16) : 0;
  const curveScale = 0.93 + sliderVal * 0.12 + 0.038 * finishing;
  const { points: heartBase } = React.useMemo(
    () => ({ points: Array.from({ length: 181 }, (_, k) => heartPointAt(k / 180, 960, 470, 15.5, 16.6)) }),
    [],
  );
  const drawnPoints = sliceByFraction(heartBase, 0, drawP);
  const head = drawnPoints[drawnPoints.length - 1];
  const focusRing = t >= 9.15 && t <= 10.4;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeIn * fadeOut, zIndex: 14, transform: `translateY(${boardY}px) scale(${0.93 + 0.07 * enter})`, transformOrigin: "50% 55%" }}>
      {/* dark technical board */}
      <div style={{ position: "absolute", left: 150, top: 130, width: 1620, height: 844, background: "#090A0F", border: `3px solid ${INK}`, borderRadius: 24, boxShadow: "16px 18px 0 rgba(8,8,10,.25), inset 0 0 0 1px rgba(255,255,255,.09)", overflow: "hidden" }}>
        {/* cobalt / white grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(86,106,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(86,106,255,.12) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.032) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.032) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div style={{ position: "absolute", left: 16, top: 16, right: 16, bottom: 16, border: "1px solid rgba(255,255,255,.08)", borderRadius: 14, pointerEvents: "none" }} />
        {/* corner registration marks */}
        {/* top-right plot label */}
        <div style={{ position: "absolute", right: 42, top: 38, display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: IVORY, opacity: 0.46 }}>
          <span style={{ width: 9, height: 9, borderRadius: 5, background: RED, opacity: 0.9 }} />
          PLOT 01 / PARAMETRIC HEART
        </div>

        {/* plot in board coordinates; global curve center (960, 470) => local (810, 340) */}
        <svg width={1620} height={844} viewBox="0 0 1620 844" style={{ position: "absolute", inset: 0 }}>
          <line x1={810 - 760 * axesP} y1={340} x2={810 + 760 * axesP} y2={340} stroke="#D6D0C4" strokeWidth={2.5} opacity={0.72} />
          <line x1={810} y1={340 + 280 * axesP} x2={810} y2={340 - 280 * axesP} stroke="#D6D0C4" strokeWidth={2.5} opacity={0.72} />
          {Array.from({ length: 17 }).map((_, k) => {
            const x = 810 + (k - 8) * 90;
            const on = Math.abs((k - 8) / 8) <= axesP;
            return on ? <line key={`x${k}`} x1={x} y1={328} x2={x} y2={352} stroke="#D6D0C4" strokeWidth={2} opacity={k === 8 ? 0 : 0.44} /> : null;
          })}
          {Array.from({ length: 9 }).map((_, k) => {
            const y = 340 + (k - 4) * 58;
            const on = Math.abs((k - 4) / 4) <= axesP;
            return on ? <line key={`y${k}`} x1={796} y1={y} x2={824} y2={y} stroke="#D6D0C4" strokeWidth={2} opacity={k === 4 ? 0 : 0.44} /> : null;
          })}
          <text x={1488} y={320} fontFamily={FONT_MONO} fontSize={17} fill={IVORY} opacity={0.55}>x</text>
          <text x={838} y={96} fontFamily={FONT_MONO} fontSize={17} fill={IVORY} opacity={0.55}>y</text>

          <g transform={`translate(810,340) scale(${curveScale}) translate(-810,-340)`}>
            {drawP > 0 && (
              <polyline
                points={drawnPoints.map((p) => `${(p[0] - 150).toFixed(2)},${(p[1] - 130).toFixed(2)}`).join(" ")}
                fill="none"
                stroke="#FF566E"
                strokeWidth={26}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.16}
              />
            )}
            {drawP > 0 && (
              <polyline
                points={drawnPoints.map((p) => `${(p[0] - 150).toFixed(2)},${(p[1] - 130).toFixed(2)}`).join(" ")}
                fill="none"
                stroke="#FFCFD8"
                strokeWidth={12}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.25}
              />
            )}
            {drawP > 0 && (
              <polyline
                points={drawnPoints.map((p) => `${(p[0] - 150).toFixed(2)},${(p[1] - 130).toFixed(2)}`).join(" ")}
                fill="none"
                stroke="#FF5E76"
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {drawP > 0 && drawP < 0.999 && (
              <>
                <circle cx={head[0] - 150} cy={head[1] - 130} r={17} fill="none" stroke="#FFB4C0" strokeWidth={3} opacity={0.55} />
                <circle cx={head[0] - 150} cy={head[1] - 130} r={11} fill={IVORY} stroke="#FF5E76" strokeWidth={5} />
              </>
            )}
            {drawP >= 1 && (
              <circle cx={0} cy={0} r={20 + 26 * clamp((t - 10.02) / 0.4)} fill="none" stroke="#FFB4C0" strokeWidth={5} opacity={0.78 * (1 - clamp((t - 10.02) / 0.4))} />
            )}
          </g>
        </svg>

        {/* formula card */}
        <div style={{ position: "absolute", left: 48, top: 36, width: 760, padding: "13px 18px 15px", background: "#13141B", border: "2px solid #454856", borderRadius: 11, boxShadow: "6px 7px 0 rgba(0,0,0,.42), inset 0 0 0 1px rgba(255,255,255,.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.14em", color: "#AEB5CC", opacity: 0.8 }}>
            <span style={{ width: 8, height: 8, background: "#FF5E76", display: "inline-block" }} />
            ALGEBRAIC EXPRESSION / PARAMETRIC
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_MONO, fontSize: 19, lineHeight: "27px", color: IVORY, whiteSpace: "pre" }}>
            {f1}
            <br />
            {f2}
          </div>
        </div>

        {/* slider */}
        <div style={{ position: "absolute", left: 470, top: 682, width: 760, height: 100 }}>
          <div style={{ position: "absolute", left: 150, top: 32, width: 680, height: 8, borderRadius: 4, background: "#252732", border: "1px solid rgba(255,255,255,.08)" }} />
          <div style={{ position: "absolute", left: 150, top: 32, width: 680 * sliderVal, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${COBALT} 0%, #8C6BFF 55%, #FF5E76 100%)` }} />
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <div key={v} style={{ position: "absolute", left: 150 + v * 680 - 1.5, top: 24, width: 3, height: 24, background: "#737A90", opacity: 0.7 }} />
          ))}
          <div style={{ position: "absolute", left: 0, top: 23, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.12em", color: IVORY, opacity: 0.62 }}>PARAM</div>
          <div
            style={{
              position: "absolute",
              left: 150 + sliderVal * 680 - 24,
              top: 10,
              width: 48,
              height: 48,
              borderRadius: 14,
              background: CHROME_GRAD,
              border: `3px solid ${INK}`,
              boxShadow: `${focusRing ? "0 0 0 7px rgba(255,94,118,.24), " : ""}0 6px 0 rgba(0,0,0,.5)`,
              zIndex: 5,
            }}
          >
            <div style={{ position: "absolute", left: 18, top: 15, width: 7, height: 12, borderRadius: 2, background: INK, opacity: 0.75 }} />
          </div>
          <div style={{ position: "absolute", left: 852, top: 20, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, color: "#E4FF4F", minWidth: 78 }}>{sliderVal.toFixed(2)}</div>
        </div>

        {/* footer labels */}
        <div style={{ position: "absolute", left: 54, bottom: 24, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.45 }}>
          {drawP >= 1 ? "CURVE CLOSED / PARAMETER LIVE" : "DRAWING THE EXPRESSION"}
        </div>
        <div style={{ position: "absolute", right: 52, bottom: 24, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: IVORY, opacity: 0.45 }}>
          t ∈ [0, 2π]
        </div>
      </div>
    </div>
  );
};

export const LoveStudySampleV2: React.FC = () => {
  useMeosFonts("love-study-v2-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // YOU cursor path across all three acts
  const c = keyed2(
    t,
    [
      [0.0, 1710, 900],
      [0.35, 1580, 800],
      [0.68, 1510, 620],
      [0.92, 1440, 600],
      [1.1, 1200, 596],
      [1.28, 960, 596],
      [1.46, 720, 596],
      [1.64, 480, 598],
      [1.92, 1360, 350],
      [2.36, 1320, 410],
      [2.8, 1040, 432],
      [3.18, 1180, 560],
      [3.5, 900, 800],
      [3.78, 500, 804],
      [4.26, 530, 812],
      [4.36, 590, 802],
      [4.7, 900, 420],
      [5.15, 1120, 360],
      [5.65, 1360, 360],
      [6.1, 1530, 450],
      [6.55, 1640, 650],
      [6.95, 1700, 870],
      [7.3, 1600, 860],
      [7.9, 1570, 560],
      [8.8, 1320, 680],
      [9.16, 795, 848],
    ],
    easeInOutCubic
  );
  let cx = c[0];
  let cy = c[1];
  // during slider drag, lock cursor to the knob
  if (t >= 9.16 && t <= 10.38) {
    const sliderKeys: [number, number][] = [[9.2, 0.24], [10.28, 0.84]];
    const sv = keyed(t, sliderKeys, easeInOutCubic);
    cx = 620 + sv * 680;
    cy = 846;
  } else if (t > 10.38) {
    const after = keyed2(t, [[10.38, 1190, 846], [10.72, 1390, 740], [11.25, 1420, 740]], easeOutCubic);
    cx = after[0];
    cy = after[1];
  }
  const pressed = (t >= 4.32 && t <= 4.46) || (t >= 9.16 && t <= 10.38);
  const clickAge = t - 4.34;
  const activeStep = t < T05 ? 0 : t < T06 ? 1 : 2;
  const cutBlack = t >= 11.237;

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <style>{fontFaceCss()}</style>
      {!cutBlack && (
        <>
          {/* paper backdrop */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(8,8,10,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(8,8,10,.07) 1px, transparent 1px)", backgroundSize: "64px 64px", opacity: 0.55 }} />
          <div style={{ position: "absolute", inset: 26, border: `2px solid ${INK}`, opacity: 0.14, pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: "radial-gradient(ellipse at 50% 42%, transparent 35%, rgba(120,95,70,.13) 100%)" }} />

          {/* top bar */}
          <div style={{ position: "absolute", left: 48, top: 34, right: 48, height: 70, display: "flex", alignItems: "center", zIndex: 60 }}>
            <MeChip face={activeStep === 2 ? "^_^" : activeStep === 1 ? "._." : ">_<"} size={46} />
            <div style={{ marginLeft: 14, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 24, color: INK }}>me</div>
            <div style={{ marginLeft: 18, fontFamily: FONT_MONO, fontSize: 15, letterSpacing: "0.13em", color: INK, opacity: 0.55 }}>
              / LOVE MANUAL / FIELD NOTES 01
            </div>
            <div style={{ flex: 1 }} />
            {[
              ["01", "MORTISE"],
              ["02", "ANSWER"],
              ["03", "CURVE"],
            ].map(([num, label], k) => {
              const on = activeStep === k;
              return (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 26, opacity: on ? 1 : 0.38 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: on ? (k === 2 ? RED : COBALT) : "transparent", border: `2px solid ${on ? (k === 2 ? RED : COBALT) : INK}`, color: on ? IVORY : INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_MONO, fontWeight: 700, fontSize: 13 }}>{num}</div>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.1em", color: INK }}>{label}</div>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 48, right: 48, top: 112, height: 2, background: INK, opacity: 0.35, zIndex: 60 }} />

          {/* act stages */}
          <L04Stage t={t} />
          <L05Stage t={t} />
          <L06Stage t={t} />

          {/* curved rose accent in the background of the first act */}
          {t < 3.8 && (
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, opacity: 0.9 }}>
              <circle cx={1560} cy={820} r={140} fill="none" stroke={ROSE} strokeWidth={2.5} opacity={0.6} />
              <circle cx={330} cy={800} r={72} fill="none" stroke={COBALT} strokeWidth={2} opacity={0.35} />
              <circle cx={1560} cy={820} r={4} fill={RED} />
            </svg>
          )}

          {/* bottom microcopy */}
          <div style={{ position: "absolute", left: 48, bottom: 22, right: 48, display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.13em", color: INK, opacity: 0.45, zIndex: 60 }}>
            <span>ME.OS // LOVE MANUAL</span>
            <span>{activeStep === 0 ? "MORTISE & TENON" : activeStep === 1 ? "ANSWER ALL" : "THE CURVE"}</span>
          </div>

          {/* YOU cursor + click ring */}
          <div style={{ position: "absolute", inset: 0, zIndex: 80, pointerEvents: "none" }}>
            <CursorLayer x={cx} y={cy} scale={1.02} fill={IVORY} stroke={INK} pressed={pressed} />
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <ClickRing x={590} y={806} age={clickAge} />
            </svg>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
