import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHROME_GRAD,
  COBALT,
  CursorLayer,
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
} from "./shared";

const FPS = 60;
const T05 = 3.611; // L05 begins (180.857 - 177.246)
const T06 = 7.294; // L06 begins (184.540 - 177.246)
const END_AUDIO = 11.237;
const DURATION = 11.55;

const CURVE = "#EE3D5A";
const INK_SOFT = "rgba(8,8,10,.62)";

const clamp01 = (v: number) => clamp(v, 0, 1);

const FlipCard: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const centers = [430, 610, 790, 970, 1150];
  const rots = [-9, -4, 0, 4, 9];
  const flipAt = [1.64, 1.46, 1.28, 1.10, 0.92][i];
  const dropAt = 0.08 + i * 0.11;
  const dropP = easeOutBack(seg(t, dropAt, dropAt + 0.46), 1.25);
  const yDrop = -540 * (1 - dropP);
  const flipP = seg(t, flipAt - 0.12, flipAt + 0.12);
  const flipScale = Math.max(0.05, Math.abs(Math.cos(Math.PI * flipP)));
  const exitP = easeInCubic(seg(t, 1.8, 2.06));
  const x = centers[i] - 470 * exitP;
  const opacity = clamp(dropP * 3) * (1 - exitP);
  const back = flipP > 0.5;
  const rotate = rots[i] * (1 - exitP) + Math.sin(flipP * Math.PI) * (i % 2 === 0 ? -2.5 : 2.5);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 388 + (i % 2) * 12,
        width: 196,
        height: 258,
        opacity,
        transform: `translate(-50%,-50%) translateY(${yDrop}px) rotate(${rotate}deg) scaleX(${flipScale})`,
        zIndex: 10 + i,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 9,
          top: 11,
          width: "100%",
          height: "100%",
          background: "rgba(8,8,10,.18)",
          borderRadius: 16,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 16,
          background: back ? "#FCE4E5" : "#FBF7EE",
          border: `3px solid ${INK}`,
          boxShadow: "inset 0 5px 0 rgba(255,255,255,.35)",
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
            background: back ? ROSE : CHROME_GRAD,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 12px",
            fontFamily: FONT_MONO,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: INK,
          }}
        >
          <span>LOVE</span>
          <span>{String(i + 1).padStart(2, "0")}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
  const col = enterP < 0.5 ? "#FBF7EE" : "#FBF8F0";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 300,
        height: 570,
        transform: "translate(-50%,-50%)",
        opacity,
        zIndex: 20,
      }}
    >
      <div style={{ position: "absolute", left: 10, top: 12, width: 300, height: 570, borderRadius: 20, background: "rgba(8,8,10,.16)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 20,
          background: col,
          border: `3px solid ${INK}`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 52,
            flexShrink: 0,
            borderBottom: `2px solid ${INK}`,
            background: i === 0 ? CHROME_GRAD : i === 1 ? "#FCE4E5" : "#EEF0FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: "0.08em",
            color: INK,
          }}
        >
          <span>ANSWER</span>
          <span>{String(i + 1).padStart(2, "0")}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          {i === 0 && <MiniHeartCard t={t} start={starts[0]} />}
          {i === 1 && <PulseCard t={t} start={starts[1]} />}
          {i === 2 && <CheckCard t={t} start={starts[2]} />}
        </div>
        <div style={{ height: 62, borderTop: `2px dashed rgba(8,8,10,.28)`, margin: "0 18px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.08em", color: INK, opacity: 0.58 }}>LO-O-OVE</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((k) => {
              const done = i === 0 ? t > starts[0] + 1.0 : i === 1 ? t > starts[1] + 0.8 : t > starts[2] + 0.75;
              return <div key={k} style={{ width: 14, height: 14, borderRadius: 4, background: done ? RED : "transparent", border: `2px solid ${done ? RED : INK}`, opacity: done ? 1 : 0.35 }} />;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const L04Stage: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.95) return null;
  const { right, left } = React.useMemo(() => heartHalfPolygons(960, 544, 21.5, 20.8, 120), []);
  const enter = seg(t, 1.45, 1.7);
  const gap = keyed(t, [[1.45, 520], [2.2, 28], [2.48, 42], [2.8, 0], [3.1, 0]], easeInOutCubic);
  const snapAge = t - 2.8;
  const snapP = clamp(snapAge / 0.42);
  const pulse = snapAge > 0 && snapAge < 0.5 ? Math.sin(clamp(snapAge / 0.5) * Math.PI) : 0;
  const fadeOut = 1 - seg(t, 3.5, 3.78);
  const ringR = snapAge >= 0 && snapAge < 0.48 ? 70 + easeOutCubic(snapP) * 330 : -1;
  const showLatches = gap < 14;
  const notchY = 544 - 5 * 20.8;
  const tipY = 544 + 17 * 20.8;

  return (
    <>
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
          <linearGradient id="heartFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFDF7" />
            <stop offset="0.55" stopColor="#F6EFE2" />
            <stop offset="1" stopColor="#EDE3D3" />
          </linearGradient>
        </defs>
        <g transform={`translate(960,544) scale(${1 + 0.035 * pulse}) translate(-960,-544)`}>
          <g transform={`translate(${gap / 2},0)`}>
            <path d={polylinePath(right, true)} fill="url(#heartFill)" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
            <path d={polylinePath(right, true)} fill="none" stroke={ROSE} strokeWidth={2.2} opacity={0.9} />
          </g>
          <g transform={`translate(${-gap / 2},0)`}>
            <path d={polylinePath(left, true)} fill="url(#heartFill)" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
            <path d={polylinePath(left, true)} fill="none" stroke={ROSE} strokeWidth={2.2} opacity={0.9} />
          </g>
          {showLatches && (
            <>
              <rect x={960 - 28} y={notchY - 20} width={56} height={26} rx={7} fill="#CBD1DB" stroke={INK} strokeWidth={3.5} />
              <circle cx={960} cy={notchY - 7} r={5} fill={RED} />
              <circle cx={960} cy={tipY} r={13} fill={RED} stroke={INK} strokeWidth={4} />
              <circle cx={960} cy={tipY} r={4} fill={IVORY} />
              {/* two chrome rivets on the lobes */}
              <circle cx={908} cy={320} r={11} fill="#CBD1DB" stroke={INK} strokeWidth={3} />
              <circle cx={1012} cy={320} r={11} fill="#CBD1DB" stroke={INK} strokeWidth={3} />
            </>
          )}
          {ringR >= 0 && (
            <circle cx={960} cy={544} r={ringR} fill="none" stroke={ROSE} strokeWidth={6} opacity={(1 - snapP) * 0.8} />
          )}
          {ringR >= 0 && (
            <circle cx={960} cy={544} r={ringR * 0.68} fill="none" stroke={COBALT} strokeWidth={3} opacity={(1 - snapP) * 0.5} />
          )}
        </g>
      </svg>

      {/* small caption + completion ticks under the heart */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 940,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
          opacity: seg(t, 2.9, 3.1) * fadeOut,
          zIndex: 8,
        }}
      >
        {[0, 1, 2].map((k) => {
          const p = easeOutCubic(seg(t, 2.95 + k * 0.12, 3.1 + k * 0.12));
          return (
            <div key={k} style={{ width: 30, height: 30, borderRadius: 8, border: `2.5px solid ${INK}`, background: p > 0.8 ? RED : "#FBF7EE", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.82 + 0.18 * p})` }}>
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path d="M 3 10 L 8 15 L 17 4" fill="none" stroke={p > 0.8 ? IVORY : RED} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - p)} />
              </svg>
            </div>
          );
        })}
        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.14em", color: INK, opacity: 0.66 }}>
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
  const sendAge = t - 4.34;
  const enterP = easeOutCubic(seg(t, 3.58, 3.82));
  const slideX = (1 - enterP) * 40;
  const scanP = seg(t, 6.25, 6.95);
  const scanX = lerp(724, 1408, scanP);
  const allDone = t >= 6.28;
  return (
    <div style={{ position: "absolute", inset: 0, opacity, zIndex: 15, transform: `translateX(${slideX}px)` }}>
      {/* chat panel */}
      <div style={{ position: "absolute", left: 132, top: 208, width: 510, height: 664, zIndex: 18 }}>
        <div style={{ position: "absolute", left: 10, top: 12, width: 510, height: 664, borderRadius: 22, background: "rgba(8,8,10,.16)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FBF7EE", border: `3px solid ${INK}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 58, flexShrink: 0, borderBottom: `2px solid ${INK}`, background: CHROME_GRAD, display: "flex", alignItems: "center", padding: "0 16px", gap: 10 }}>
            <MeChip face="._." size={38} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 20, color: INK }}>me</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.12em", color: INK, opacity: 0.6 }}>QUESTION</div>
          </div>
          <div style={{ flex: 1, padding: "24px 24px 12px", position: "relative" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.1em", color: INK, opacity: 0.45 }}>ASK ANYTHING</div>
            <div style={{ position: "absolute", left: 24, top: 68, width: 220, height: 54, borderRadius: 14, border: `2px solid ${INK}`, background: "#F3ECDE", opacity: 0.55, transform: "rotate(-1.4deg)" }} />
            <div style={{ position: "absolute", left: 36, top: 82, fontFamily: FONT_MONO, fontSize: 16, color: INK, opacity: 0.45 }}>…</div>
            {sent && (
              <div
                style={{
                  position: "absolute",
                  right: 24,
                  top: 168,
                  minWidth: 152,
                  height: 62,
                  borderRadius: "18px 18px 4px 18px",
                  background: COBALT,
                  color: IVORY,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_MONO,
                  fontWeight: 700,
                  fontSize: 24,
                  transform: `translateY(${(1 - easeOutBack(seg(t, 4.34, 4.52), 1.1)) * 16}px) scale(${0.88 + 0.12 * easeOutBack(seg(t, 4.34, 4.52), 1.1)})`,
                  opacity: seg(t, 4.34, 4.45),
                  boxShadow: "0 4px 0 rgba(8,8,10,.22)",
                }}
              >
                love?
              </div>
            )}
            {/* reply dots */}
            {t > 4.46 && t < 5.5 && (
              <div style={{ position: "absolute", left: 30, top: 258, display: "flex", gap: 7 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ width: 9, height: 9, borderRadius: "50%", background: INK, opacity: 0.35 + 0.45 * Math.max(0, Math.sin((t - 4.46) * 9 - k * 0.7)) }} />
                ))}
              </div>
            )}
            <div style={{ position: "absolute", left: 24, top: 332, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.1em", color: INK, opacity: 0.45 }}>AUTOCOMPLETE</div>
            <div style={{ position: "absolute", left: 24, top: 360, display: "flex", flexWrap: "wrap", gap: 10, width: 410 }}>
              {["why?", "how?", "when?", "again?"].map((s, k) => (
                <div key={s} style={{ padding: "8px 14px", borderRadius: 999, border: `2px solid rgba(8,8,10,.28)`, fontFamily: FONT_MONO, fontSize: 16, color: INK, opacity: 0.45 }}>{s}</div>
              ))}
            </div>
          </div>
          {/* input row */}
          <div style={{ flexShrink: 0, padding: "0 20px 22px", display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ flex: 1, height: 72, borderRadius: 14, border: `3px solid ${t > 3.74 && t < 4.7 ? COBALT : INK}`, background: "#FFFDF8", display: "flex", alignItems: "center", padding: "0 18px", boxShadow: t > 3.74 && t < 4.7 ? `0 0 0 5px rgba(43,75,255,.5)` : "none" }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 25, color: INK }}>{typed || <span style={{ opacity: 0.35 }}>ask me…</span>}</span>
              {typedCount < 5 && t > 3.74 && <span style={{ opacity: 0.55, fontSize: 25, fontFamily: FONT_MONO }}>|</span>}
            </div>
            <div style={{ width: 72, height: 72, borderRadius: 16, background: sent ? RED : INK, border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${t >= 4.3 && t < 4.46 ? 4 : 0}px)` }}>
              <svg width="30" height="30" viewBox="0 0 30 30"><path d="M 4 15 L 26 4 L 19 26 L 14 17 Z" fill={IVORY} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>

      {/* answer panel header */}
      <div style={{ position: "absolute", left: 710, top: 154, width: 1000, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 19 }}>
        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.12em", color: INK, opacity: 0.76 }}>ANSWER ALL</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.08em", color: INK, opacity: 0.6 }}>LO-O-OVE</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((k) => {
              const on = t > [5.5, 5.95, 6.35][k];
              return <div key={k} style={{ width: 30, height: 13, borderRadius: 4, background: on ? RED : "transparent", border: `2px solid ${on ? RED : INK}`, opacity: on ? 1 : 0.3 }} />;
            })}
          </div>
        </div>
      </div>

      {/* three answer cards */}
      {[0, 1, 2].map((i) => (
        <AnswerCard key={i} i={i} t={t} />
      ))}

      {/* scanning underline over the cards */}
      {t > 6.25 && t < 6.98 && (
        <>
          <div style={{ position: "absolute", left: scanX, top: 808, width: 300, height: 5, borderRadius: 3, background: RED, zIndex: 31 }} />
          <div style={{ position: "absolute", left: scanX, top: 808, width: 300, height: 5, borderRadius: 3, background: "rgba(255,255,255,.45)", transform: "scaleX(.25)", transformOrigin: "left center", zIndex: 32 }} />
        </>
      )}

      <div style={{ position: "absolute", left: 726, top: 834, width: 1000, display: "flex", alignItems: "center", gap: 14, opacity: allDone ? 1 : 0.28, zIndex: 30, transition: "opacity .1s" }}>
        <div style={{ flex: 1, height: 4, background: "#D4CCBD", borderRadius: 2, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: RED, width: `${100 * seg(t, 6.28, 6.95)}%` }} />
        </div>
        <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: "0.12em", color: allDone ? RED : INK, opacity: 0.8 }}>
          {allDone ? "ANSWERED" : "PROCESSING"}
        </div>
      </div>
    </div>
  );
};

const L06Stage: React.FC<{ t: number }> = ({ t }) => {
  if (t < 6.95) return null;
  const fadeIn = seg(t, 7.05, 7.34);
  const fadeOut = 1 - seg(t, 11.16, 11.237);
  const sheetEnter = easeOutCubic(seg(t, 6.98, 7.32));
  const drawP = easeInOutCubic(seg(t, 8.02, 10.02));
  const axesP = easeOutCubic(seg(t, 7.66, 8.26));
  const formulaText1 = "x(t) = 16 sin^3(t)";
  const formulaText2 = "y(t) = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)";
  const formulaChars = Math.floor(seg(t, 7.34, 8.02) * (formulaText1.length + formulaText2.length));
  const f1 = formulaText1.slice(0, Math.min(formulaText1.length, formulaChars));
  const f2 = formulaText2.slice(0, Math.max(0, formulaChars - formulaText1.length));

  const sliderKeys: [number, number][] = [[0, 0.24], [9.2, 0.24], [10.28, 0.84], [10.55, 0.72], [11.1, 0.72]];
  const sliderVal = keyed(t, sliderKeys, easeInOutCubic);
  const sliderX = 620 + sliderVal * 680;
  const curveScale = 0.93 + sliderVal * 0.12 + (t > 10.5 ? 0.012 * Math.sin((t - 10.5) * 6) : 0);
  const { points: heartBase } = React.useMemo(() => ({ points: Array.from({ length: 181 }, (_, k) => heartPointAt(k / 180, 960, 470, 15.5, 16.6)) }), []);
  const drawnPoints = sliceByFraction(heartBase, 0, drawP);
  const head = drawnPoints[drawnPoints.length - 1];
  const sheetY = (1 - sheetEnter) * 46;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeIn * fadeOut, zIndex: 14, transform: `translateY(${sheetY}px)` }}>
      {/* graph sheet */}
      <div style={{ position: "absolute", left: 150, top: 130, width: 1620, height: 844, background: "#FBF7EE", border: `3px solid ${INK}`, borderRadius: 20, boxShadow: "12px 14px 0 rgba(8,8,10,.16)", overflow: "hidden" }}>
        {/* grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(43,75,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(43,75,255,.09) 1px, transparent 1px)", backgroundSize: "48px 48px", opacity: 0.7 }} />
        {/* axes draw in svg */}
        <svg width={1620} height={844} viewBox="0 0 1620 844" style={{ position: "absolute", inset: 0 }}>
          {/* x axis */}
          <line x1={810 - 760 * axesP} y1={340} x2={810 + 760 * axesP} y2={340} stroke={INK} strokeWidth={2.4} opacity={0.75} />
          {/* y axis */}
          <line x1={810} y1={340 + 280 * axesP} x2={810} y2={340 - 280 * axesP} stroke={INK} strokeWidth={2.4} opacity={0.75} />
          {/* ticks */}
          {Array.from({ length: 17 }).map((_, k) => {
            const x = 810 + (k - 8) * 90;
            const on = Math.abs((k - 8) / 8) <= axesP;
            return on ? <line key={`x${k}`} x1={x} y1={330} x2={x} y2={350} stroke={INK} strokeWidth={2} opacity={k === 8 ? 0 : 0.45} /> : null;
          })}
          {Array.from({ length: 9 }).map((_, k) => {
            const y = 340 + (k - 4) * 58;
            const on = Math.abs((k - 4) / 4) <= axesP;
            return on ? <line key={`y${k}`} x1={800} y1={y} x2={820} y2={y} stroke={INK} strokeWidth={2} opacity={k === 4 ? 0 : 0.45} /> : null;
          })}
          <text x={1490} y={322} fontFamily={FONT_MONO} fontSize={16} fill={INK} opacity={0.5}>x</text>
          <text x={834} y={90} fontFamily={FONT_MONO} fontSize={16} fill={INK} opacity={0.5}>y</text>
          {/* heart curve in local sheet coords: global center (960,516) -> local (810, 386) */}
          <g transform={`translate(810,340) scale(${curveScale}) translate(-810,-340)`}>
            {drawP > 0 && (
              <polyline
                points={drawnPoints.map((p) => `${(p[0] - 150).toFixed(2)},${(p[1] - 130).toFixed(2)}`).join(" ")}
                fill="none"
                stroke="#FFC0CA"
                strokeWidth={17}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.55}
              />
            )}
            {drawP > 0 && (
              <polyline
                points={drawnPoints.map((p) => `${(p[0] - 150).toFixed(2)},${(p[1] - 130).toFixed(2)}`).join(" ")}
                fill="none"
                stroke={CURVE}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {drawP > 0 && drawP < 1 && (
              <circle cx={head[0] - 150} cy={head[1] - 130} r={12} fill={IVORY} stroke={CURVE} strokeWidth={6} />
            )}
            {drawP >= 1 && (
              <circle cx={0} cy={0} r={18 + 12 * Math.sin(clamp((t - 10.02) / 0.3) * Math.PI)} fill="none" stroke={ROSE} strokeWidth={5} opacity={0.7 * (1 - seg(t, 10.05, 10.4))} />
            )}
          </g>
        </svg>

        {/* formula card */}
        <div style={{ position: "absolute", left: 48, top: 36, width: 720, padding: "12px 18px 14px", background: IVORY, border: `2.5px solid ${INK}`, borderRadius: 9, boxShadow: "5px 6px 0 rgba(8,8,10,.16)" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.13em", color: INK, opacity: 0.55 }}>ALGEBRAIC EXPRESSION / PARAMETRIC</div>
          <div style={{ marginTop: 8, fontFamily: FONT_MONO, fontSize: 18, lineHeight: "26px", color: INK, whiteSpace: "pre" }}>
            {f1}
            <br />
            {f2}
          </div>
        </div>

        {/* slider */}
        <div style={{ position: "absolute", left: 470, top: 682, width: 760, height: 100 }}>
          <div style={{ position: "absolute", left: 150, top: 31, width: 680, height: 7, borderRadius: 4, background: "#D8D0C1" }} />
          <div style={{ position: "absolute", left: 150, top: 31, width: 680 * sliderVal, height: 7, borderRadius: 4, background: COBALT }} />
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <div key={v} style={{ position: "absolute", left: 150 + v * 680 - 1.5, top: 24, width: 3, height: 21, background: INK, opacity: 0.35 }} />
          ))}
          <div style={{ position: "absolute", left: 0, top: 22, fontFamily: FONT_MONO, fontSize: 15, letterSpacing: "0.1em", color: INK, opacity: 0.6 }}>PARAM</div>
          <div
            style={{
              position: "absolute",
              left: 150 + sliderVal * 680 - 22,
              top: 11,
              width: 44,
              height: 44,
              borderRadius: 13,
              background: CHROME_GRAD,
              border: `3px solid ${INK}`,
              boxShadow: `0 5px 0 rgba(8,8,10,.35), 0 0 0 ${t >= 9.18 && t <= 10.4 ? 6 : 0}px rgba(43,75,255,.32)`,
              zIndex: 5,
            }}
          >
            <div style={{ position: "absolute", left: 16, top: 14, width: 7, height: 11, borderRadius: 2, background: INK, opacity: 0.75 }} />
          </div>
          <div style={{ position: "absolute", left: 850, top: 20, fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: INK, minWidth: 72 }}>{sliderVal.toFixed(2)}</div>
        </div>

        {/* small footer labels */}
        <div style={{ position: "absolute", left: 54, bottom: 26, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.11em", color: INK, opacity: 0.5 }}>
          LOVE IS A CLOSED CURVE — {drawP >= 1 ? "PLOTTED" : "PLOTTING"}
        </div>
        <div style={{ position: "absolute", right: 50, bottom: 26, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: "0.11em", color: INK, opacity: 0.5 }}>
          t ∈ [0, 2π]
        </div>
      </div>
    </div>
  );
};

export const LoveStudySample: React.FC = () => {
  useMeosFonts("love-study-fonts");
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // YOU cursor path across all three acts
  const c = keyed2(
    t,
    [
      [0.0, 1710, 900],
      [0.35, 1530, 800],
      [0.68, 1270, 590],
      [0.92, 1145, 590],
      [1.1, 960, 588],
      [1.28, 790, 588],
      [1.46, 610, 588],
      [1.64, 440, 590],
      [1.9, 1390, 360],
      [2.35, 1360, 430],
      [2.8, 1032, 400],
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
              / LOVE MANUAL · 177.246–188.483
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
            <span>ME.OS // SEMANTIC ACTION STUDY — TEXT-FREE READING TEST</span>
            <span>{activeStep === 0 ? "A: MORTISE & TENON" : activeStep === 1 ? "B: ANSWER CARDS" : "C: CURVE"}</span>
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
