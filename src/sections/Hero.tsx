"use client";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/content";
import { MagneticButton } from "@/components/MagneticButton";
import { HudFrame } from "@/components/HudFrame";

function RoleCycler() {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  useEffect(() => {
    const word = profile.roles[i];
    let n = 0, dir = 1;
    const id = setInterval(() => {
      n += dir;
      setText(word.slice(0, n));
      if (n === word.length) { dir = 0; setTimeout(() => (dir = -1), 1600); }
      if (n === 0 && dir === -1) { clearInterval(id); setI((p) => (p + 1) % profile.roles.length); }
    }, 55);
    return () => clearInterval(id);
  }, [i]);
  return (
    <span className="font-mono text-holo text-glow">
      {text}<span className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] animate-flicker bg-ember" />
    </span>
  );
}

function HoloCore() {
  return (
    <div aria-hidden className="relative aspect-square w-full max-w-[520px]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(62,230,255,0.18),transparent_62%)]" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slow">
        <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(62,230,255,0.35)" strokeWidth="1" strokeDasharray="2 10" />
        <circle cx="200" cy="200" r="165" fill="none" stroke="rgba(62,230,255,0.55)" strokeWidth="2" strokeDasharray="120 40 20 40" />
        {Array.from({ length: 36 }).map((_, k) => (
          <line key={k} x1="200" y1="14" x2="200" y2={k % 3 === 0 ? 30 : 22} stroke="rgba(62,230,255,0.5)" transform={`rotate(${k * 10} 200 200)`} />
        ))}
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slower">
        <circle cx="200" cy="200" r="135" fill="none" stroke="rgba(255,138,31,0.7)" strokeWidth="3" strokeDasharray="60 200" />
        <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(62,230,255,0.25)" strokeWidth="1" />
        <polygon points="200,92 293,146 293,254 200,308 107,254 107,146" fill="none" stroke="rgba(62,230,255,0.4)" strokeWidth="1" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="clip-panel relative grid size-40 place-items-center bg-hull/80 ring-1 ring-holo/40 backdrop-blur md:size-48"
        >
          <HudFrame />
          <span className="font-display text-6xl font-black text-holo text-glow md:text-7xl">CC</span>
          <span className="absolute bottom-3 font-mono text-[9px] tracking-[0.35em] text-ember">ID VERIFIED</span>
          <div className="scanlines absolute inset-0" />
          <div className="absolute inset-x-0 top-0 h-6 animate-scan bg-gradient-to-b from-holo/0 via-holo/30 to-holo/0" />
        </motion.div>
      </div>
    </div>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const floorTilt = useTransform(scrollYProgress, [0, 1], [62, 80]);

  const mx = useMotionValue(0), my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 20 }), smy = useSpring(my, { stiffness: 60, damping: 20 });
  const coreX = useTransform(smx, (v) => v * -30), coreY = useTransform(smy, (v) => v * -30);
  const textX = useTransform(smx, (v) => v * 12), textY = useTransform(smy, (v) => v * 12);

  useEffect(() => {
    const on = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [mx, my]);

  const stagger = (i: number) => ({
    initial: { opacity: 0, y: 30, filter: "blur(10px)" },
    animate: ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : {},
    transition: { delay: 0.35 + i * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section id="top" ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden pt-24">
      {/* perspective grid floor */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] [perspective:600px]">
        <motion.div style={{ rotateX: floorTilt }} className="grid-floor absolute inset-x-[-50%] bottom-[-10%] h-[160%] origin-bottom [mask-image:linear-gradient(to_top,black,transparent_75%)]" />
      </div>
      {/* runner stripe */}
      <motion.div
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={ready ? { scaleX: 1 } : {}}
        transition={{ delay: 0.2, duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
        className="absolute left-0 top-[12%] md:top-[20%] h-[3px] w-[38%] origin-left -skew-y-6 bg-runner shadow-[0_0_24px_#ff2e43]"
      />

      <div className="container relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
        <motion.div style={{ y: contentY, opacity: contentOpacity, x: textX, translateY: textY }}>
          <motion.div {...stagger(0)} className="mb-8 flex flex-wrap items-center gap-3">
            <span className="clip-tag flex items-center gap-2 bg-holo/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-holo ring-1 ring-inset ring-holo/30">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-400" />
                <span className="relative size-2 rounded-full bg-emerald-400" />
              </span>
              {profile.available ? "Available for hire" : "Currently deployed"}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-frost/40">Dossier // 2026</span>
          </motion.div>

          <motion.h1 {...stagger(1)} className="font-display font-black uppercase leading-[0.85] tracking-tight">
            <span className="glitch block text-[17vw] text-frost sm:text-[15vw] lg:text-[8.5rem]" data-text="Chase">Chase</span>
            <span className="glitch block bg-gradient-to-r from-holo via-frost to-ember bg-clip-text text-[17vw] text-transparent sm:text-[15vw] lg:text-[8.5rem]" data-text="Curtis">Curtis</span>
          </motion.h1>

          <motion.p {...stagger(2)} className="mt-6 h-8 text-xl md:text-2xl">
            <span className="text-frost/50">&gt; </span><RoleCycler />
          </motion.p>

          <motion.p {...stagger(3)} className="mt-6 max-w-xl text-lg text-frost/70 md:text-xl">
            <strong className="font-semibold text-frost">{profile.tagline}</strong> {profile.pitch}
          </motion.p>

          <motion.div {...stagger(4)} className="mt-10 flex flex-wrap gap-4">
            <MagneticButton href="#contact">Open a channel <span aria-hidden>→</span></MagneticButton>
            <MagneticButton href="#missions" variant="ghost">View missions</MagneticButton>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
          transition={{ delay: 0.6, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: coreX, y: coreY }}
          className="mx-auto hidden w-full justify-center md:flex"
        >
          <HoloCore />
        </motion.div>
      </div>

      <motion.a
        href="#missions"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.6 }}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-frost/40"
      >
        Scroll to brief
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="block h-8 w-px bg-gradient-to-b from-holo to-transparent" />
      </motion.a>
    </section>
  );
}
