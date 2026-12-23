"use client";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";

/**
 * Dense field of rigid hexagonal columns packed edge to edge. Each column idles on its own
 * slow bob, and columns near the cursor rise in a smooth, liquid-feeling wave that follows it.
 * Original line-art, no copied assets.
 */
const R = 26; // hex radius (flat-top)
const RY = 0.62; // vertical squash for the isometric look
const DEEP = 700; // columns run far below the view so lifting never shows a base
const VW = 400, VH = 533;

type Col = { cx: number; cy: number; h: number; tone: "base" | "sky" | "signal"; phase: number; speed: number };

// small deterministic PRNG so server and client agree
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function buildGrid(): Col[] {
  const rand = rng(42);
  const cols: Col[] = [];
  const dx = R * 1.5, dy = Math.sqrt(3) * R * RY;
  for (let c = -1; c * dx < VW + R; c++) {
    for (let r = -1; r < 60; r++) {
      const cx = c * dx;
      const cy = r * dy + (c % 2 ? dy / 2 : 0);
      if (cy > VH + 60) break;
      // a mostly even honeycomb; a little taller toward the sides so the figure sits in a valley
      const edge = Math.min(1, Math.abs(cx - VW / 2) / (VW / 2));
      const h = 26 + edge * 26 + rand() * 22;
      const t = rand();
      const tone = t > 0.95 ? "signal" : t > 0.8 ? "sky" : "base";
      cols.push({ cx, cy, h, tone, phase: rand() * Math.PI * 2, speed: 0.35 + rand() * 0.5 });
    }
  }
  return cols.sort((a, b) => a.cy - b.cy); // back to front
}

const TONES = {
  base: { top: "#ffffff", faces: ["#e6eaef", "#d9dfe5", "#c9d0d8"] },
  sky: { top: "#f0f6ff", faces: ["#d9e7ff", "#c0d6fc", "#a3c2f8"] },
  signal: { top: "#ff8a52", faces: ["#ff6a2e", "#e9531a", "#c4420f"] },
};

const f1 = (n: number) => n.toFixed(1);

function hexPath(col: Col) {
  const topY = col.cy - col.h;
  const v = (i: number, y: number) => {
    const a = (Math.PI / 3) * i;
    return [col.cx + R * Math.cos(a), y + R * RY * Math.sin(a)] as const;
  };
  const poly = (p: (readonly [number, number])[]) => p.map(([x, y]) => `${f1(x)},${f1(y)}`).join(" ");
  const top = poly([0, 1, 2, 3, 4, 5].map((i) => v(i, topY)));
  const faces = [0, 1, 2].map((i) => poly([v(i, topY), v(i + 1, topY), v(i + 1, topY + DEEP), v(i, topY + DEEP)]));
  return { top, faces };
}

export function Skyline({ ready }: { ready: boolean }) {
  const cols = useMemo(buildGrid, []);
  const shapes = useMemo(() => cols.map(hexPath), [cols]);
  const svgRef = useRef<SVGSVGElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;

    // pointer in SVG coordinates, eased toward the real pointer for a liquid feel
    const target = { x: -999, y: -999, on: 0 };
    const cur = { x: -999, y: -999, on: 0 };
    const lift = new Float32Array(cols.length);

    const onMove = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const inside = e.clientX > r.left - 80 && e.clientX < r.right + 80 && e.clientY > r.top - 80 && e.clientY < r.bottom + 80;
      // map with the same "xMidYMax slice" scaling the SVG uses
      const s = Math.max(r.width / VW, r.height / VH);
      const ox = r.left + (r.width - VW * s) / 2, oy = r.top + (r.height - VH * s);
      target.x = (e.clientX - ox) / s;
      target.y = (e.clientY - oy) / s;
      target.on = inside ? 1 : 0;
      if (cur.x < -900) { cur.x = target.x; cur.y = target.y; }
    };
    window.addEventListener("pointermove", onMove);

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      cur.x += (target.x - cur.x) * 0.12;
      cur.y += (target.y - cur.y) * 0.12;
      cur.on += (target.on - cur.on) * 0.06;
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        // the wave is measured against each column's top face, where the eye reads it
        const dx = c.cx - cur.x, dy = (c.cy - c.h - cur.y) / RY;
        const d = Math.sqrt(dx * dx + dy * dy);
        const wave = cur.on * 46 * Math.exp(-(d * d) / (2 * 60 * 60)) * (0.85 + 0.15 * Math.cos(d / 14 - t * 5));
        const goal = wave + Math.sin(t * c.speed + c.phase) * 6;
        lift[i] += (goal - lift[i]) * 0.14;
        const g = groups.current[i];
        if (g) g.setAttribute("transform", `translate(0 ${f1(-lift[i])})`);
      }
      raf = requestAnimationFrame(tick);
    };
    // only animate while the field is on screen and the tab is visible
    let onScreen = true;
    const run = () => { cancelAnimationFrame(raf); if (onScreen && !document.hidden) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); });
    io.observe(svg);
    document.addEventListener("visibilitychange", run);
    run();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onMove);
    };
  }, [cols]);

  return (
    <motion.svg
      ref={svgRef}
      aria-hidden
      viewBox={`0 0 ${VW} ${VH}`}
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full overflow-visible"
      initial={{ opacity: 0, y: 60 }}
      animate={ready ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.3, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      {cols.map((c, i) => {
        const tone = TONES[c.tone];
        const s = shapes[i];
        return (
          <g key={i} ref={(el) => { groups.current[i] = el; }}>
            {s.faces.map((f, k) => (
              <polygon key={k} points={f} fill={tone.faces[k]} stroke="rgba(20,23,26,0.09)" strokeWidth="0.5" />
            ))}
            <polygon points={s.top} fill={tone.top} stroke="rgba(20,23,26,0.14)" strokeWidth="0.5" />
          </g>
        );
      })}
    </motion.svg>
  );
}
