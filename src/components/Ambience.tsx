"use client";
import { useEffect, useRef } from "react";

type Mote = { x: number; y: number; z: number; vx: number; vy: number };
type Streak = { x: number; y: number; len: number; v: number; red: boolean };

/**
 * Bright, airy backdrop: pale sky, a sun bloom, drifting dust motes with pointer parallax,
 * and fast speed streaks that burst during the intro ("rush") then appear only now and then.
 */
export function Ambience({ rush = false }: { rush?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rushRef = useRef(rush);
  rushRef.current = rush;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, raf = 0;
    let px = 0, py = 0, tx = 0, ty = 0;
    const motes: Mote[] = [];
    const streaks: Streak[] = [];
    const n = window.innerWidth < 768 ? 50 : 110;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < n; i++) {
      motes.push({ x: Math.random() * w, y: Math.random() * h, z: Math.random() * 0.9 + 0.1, vx: (Math.random() - 0.5) * 0.15, vy: -Math.random() * 0.25 - 0.05 });
    }
    const addStreak = () => streaks.push({
      x: -300, y: Math.random() * h, len: 80 + Math.random() * 260, v: 18 + Math.random() * 30, red: Math.random() < 0.35,
    });

    const onMove = (e: PointerEvent) => { tx = (e.clientX / w - 0.5) * 40; ty = (e.clientY / h - 0.5) * 30; };

    const frame = () => {
      px += (tx - px) * 0.04; py += (ty - py) * 0.04;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx; m.y += m.vy;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        ctx.fillStyle = `rgba(20,23,26,${0.08 + m.z * 0.16})`;
        ctx.beginPath();
        ctx.arc(m.x + px * m.z, m.y + py * m.z, 0.6 + m.z * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      const spawn = rushRef.current ? 0.9 : 0.012;
      if (Math.random() < spawn) addStreak();
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.x += s.v;
        const g = ctx.createLinearGradient(s.x - s.len, 0, s.x, 0);
        const c = s.red ? "212,42,42" : "20,23,26";
        g.addColorStop(0, `rgba(${c},0)`);
        g.addColorStop(1, `rgba(${c},${s.red ? 0.7 : 0.25})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = s.red ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(s.x - s.len, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
        if (s.x - s.len > w) streaks.splice(i, 1);
      }
      raf = requestAnimationFrame(frame);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    if (reduced) { frame(); cancelAnimationFrame(raf); } else raf = requestAnimationFrame(frame);
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduced) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-20">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#dde9f1_0%,#eef2f5_35%,#f4f5f6_70%)]" />
      <div className="absolute -right-[15%] -top-[25%] size-[90vmax] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,1)_0%,rgba(255,250,240,0.7)_25%,transparent_60%)]" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
