"use client";
import { motion, useReducedMotion } from "framer-motion";

// Hexagonal tower field that frames the portrait. Each tower bobs on its own rhythm.
// Original line-art, no copied assets.
type Hex = { cx: number; base: number; r: number; h: number; tone?: "signal" | "sky"; dur: number; amp: number; delay: number };

const RY = 0.5; // vertical squash for the isometric look
const DEEP = 600; // towers extend far below the view so bobbing never shows a base

// Placed back-to-front (lower base = further back) and flanking the figure.
const HEXES: Hex[] = [
  { cx: 40, base: 300, r: 30, h: 230, dur: 6.5, amp: 14, delay: 0 },
  { cx: 360, base: 290, r: 28, h: 260, tone: "sky", dur: 7.2, amp: 16, delay: 0.8 },
  { cx: 95, base: 330, r: 26, h: 190, tone: "sky", dur: 5.8, amp: 12, delay: 1.6 },
  { cx: 305, base: 325, r: 30, h: 210, dur: 6.9, amp: 18, delay: 0.4 },
  { cx: 200, base: 320, r: 34, h: 150, dur: 8, amp: 10, delay: 1.1 },
  { cx: 10, base: 380, r: 32, h: 170, dur: 7.6, amp: 15, delay: 2.1 },
  { cx: 390, base: 375, r: 32, h: 180, dur: 6.2, amp: 13, delay: 1.4 },
  { cx: 70, base: 420, r: 30, h: 120, dur: 5.4, amp: 11, delay: 0.2 },
  { cx: 335, base: 425, r: 28, h: 130, dur: 7, amp: 17, delay: 2.4 },
  { cx: 140, base: 460, r: 34, h: 90, dur: 6.4, amp: 12, delay: 0.9 },
  { cx: 265, base: 470, r: 32, h: 100, tone: "sky", dur: 5.9, amp: 14, delay: 1.9 },
  { cx: 30, base: 500, r: 36, h: 70, dur: 7.4, amp: 10, delay: 0.6 },
  { cx: 380, base: 505, r: 34, h: 60, tone: "signal", dur: 6.6, amp: 12, delay: 2.7 },
];

const TONES = {
  base: { top: "#ffffff", faces: ["#e9edf1", "#dfe4e9", "#d2d8de"] },
  sky: { top: "#f1f8fc", faces: ["#d6e8f4", "#bfdbee", "#a5cbe5"] },
  signal: { top: "#ef5a5a", faces: ["#de3434", "#c92727", "#a91e1e"] },
};

const pts = (p: [number, number][]) => p.map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ");

function Prism({ hex, index, ready, still }: { hex: Hex; index: number; ready: boolean; still: boolean }) {
  const { cx, base, r, h } = hex;
  const topY = base - h;
  const v = (i: number, y: number): [number, number] => {
    const a = (Math.PI / 3) * i; // flat-top hexagon
    return [cx + r * Math.cos(a), y + r * RY * Math.sin(a)];
  };
  const top = [0, 1, 2, 3, 4, 5].map((i) => v(i, topY));
  // the three faces that point toward the viewer (between vertices 0-1, 1-2, 2-3)
  const faces = [0, 1, 2].map((i) => [v(i, topY), v(i + 1, topY), v(i + 1, topY + DEEP), v(i, topY + DEEP)]);
  const tone = TONES[hex.tone ?? "base"];
  // horizontal "floor" lines on the front faces
  const floors = hex.tone ? [] : Array.from({ length: 10 }, (_, k) => topY + 18 + k * 22);

  return (
    <motion.g
      initial={{ opacity: 0, y: 120 }}
      animate={ready ? { opacity: 1, y: still ? 0 : [0, -hex.amp, 0] } : {}}
      transition={{
        opacity: { delay: 0.3 + index * 0.06, duration: 0.8 },
        y: still
          ? { delay: 0.3 + index * 0.06, duration: 1, ease: [0.16, 1, 0.3, 1] }
          : { delay: 1.2 + hex.delay, duration: hex.dur, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      {faces.map((f, i) => (
        <polygon key={i} points={pts(f)} fill={tone.faces[i]} stroke="rgba(20,23,26,0.08)" strokeWidth="0.6" />
      ))}
      {floors.map((y, k) => {
        const a = v(1, y), b = v(2, y), c = v(0, y), d = v(3, y);
        return (
          <polyline key={k} points={pts([c, a, b, d])} fill="none" stroke="rgba(20,23,26,0.06)" strokeWidth="0.8" />
        );
      })}
      <polygon points={pts(top)} fill={tone.top} stroke="rgba(20,23,26,0.12)" strokeWidth="0.6" />
    </motion.g>
  );
}

export function Skyline({ ready }: { ready: boolean }) {
  const still = useReducedMotion() ?? false;
  return (
    <svg aria-hidden viewBox="0 0 400 533" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full overflow-visible">
      {HEXES.map((hex, i) => (
        <Prism key={i} hex={hex} index={i} ready={ready} still={still} />
      ))}
    </svg>
  );
}
