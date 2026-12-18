"use client";
import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; pz: number; hue: number };

/**
 * Full-screen warp starfield. Speed spikes on mount (the "jump"), then cruises.
 * The vanishing point drifts toward the pointer for parallax.
 */
export function Starfield({ warp = false }: { warp?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const warpRef = useRef(warp);
  warpRef.current = warp;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, raf = 0;
    const count = window.innerWidth < 768 ? 260 : 620;
    const stars: Star[] = [];
    let cx = 0, cy = 0, tx = 0, ty = 0;
    let speed = 0.6;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (s?: Star): Star => {
      const star = s ?? ({} as Star);
      star.x = (Math.random() - 0.5) * 2000;
      star.y = (Math.random() - 0.5) * 2000;
      star.z = Math.random() * 1000 + 1;
      star.pz = star.z;
      star.hue = Math.random() < 0.12 ? 28 : 190; // a few ember stars among holo-blue
      return star;
    };
    for (let i = 0; i < count; i++) stars.push(spawn());

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 120;
      ty = (e.clientY / window.innerHeight - 0.5) * 80;
    };

    const frame = () => {
      const target = warpRef.current ? 26 : 0.9;
      speed += (target - speed) * 0.04;
      cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
      ctx.fillStyle = "rgba(4,6,11,0.35)";
      ctx.fillRect(0, 0, w, h);
      const ox = w / 2 - cx, oy = h / 2 - cy;
      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z < 1) { spawn(s); s.z = 1000; s.pz = 1000; continue; }
        const k = 260 / s.z, pk = 260 / s.pz;
        const x = s.x * k + ox, y = s.y * k + oy;
        const px = s.x * pk + ox, py = s.y * pk + oy;
        if (x < -50 || x > w + 50 || y < -50 || y > h + 50) { spawn(s); continue; }
        const a = Math.min(1, (1000 - s.z) / 700);
        ctx.strokeStyle = `hsla(${s.hue}, 100%, ${s.hue === 28 ? 60 : 75}%, ${a})`;
        ctx.lineWidth = Math.max(0.6, 2.2 - s.z / 450);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    if (reduced) {
      speed = 0; frame(); cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }
    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-20 h-full w-full" />;
}
