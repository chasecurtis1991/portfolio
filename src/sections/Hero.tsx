"use client";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/content";
import { MagneticButton } from "@/components/MagneticButton";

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
    <span className="font-mono text-sky text-glow">
      {text}<span className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] animate-flicker bg-signal" />
    </span>
  );
}

type Box = { x: number; y: number; w: number; d: number; h: number; tone?: "signal" | "sky" };

// isometric projection helpers
const S = 22;
const iso = (x: number, y: number, z: number) => [250 + (x - y) * 0.866 * S, 300 + (x + y) * 0.5 * S - z * S] as const;
const pts = (a: (readonly [number, number])[]) => a.map((p) => p.join(",")).join(" ");

const BOXES: Box[] = [
  { x: -6, y: -2, w: 3, d: 3, h: 9 },
  { x: -2, y: -5, w: 3, d: 3, h: 6, tone: "sky" },
  { x: 2, y: -6, w: 2, d: 4, h: 11 },
  { x: -4, y: 2, w: 4, d: 3, h: 4 },
  { x: 1, y: -1, w: 3, d: 3, h: 7 },
  { x: 5, y: -2, w: 2, d: 3, h: 5, tone: "signal" },
  { x: 0, y: 3, w: 3, d: 2, h: 3 },
  { x: 4, y: 2, w: 3, d: 3, h: 2 },
];

function Rooftops() {
  const sorted = [...BOXES].sort((a, b) => a.x + a.y - (b.x + b.y));
  // the runner's route hops across rooftop centers
  const route = [BOXES[3], BOXES[0], BOXES[1], BOXES[4], BOXES[2], BOXES[5], BOXES[7]]
    .map((b) => iso(b.x + b.w / 2, b.y + b.d / 2, b.h));
  const d = "M" + route.map((p) => p.join(",")).join(" L");

  return (
    <div aria-hidden className="relative aspect-square w-full max-w-[560px]">
      <svg viewBox="0 0 500 500" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0.55" stopColor="white" stopOpacity="1" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="fadeMask"><rect width="500" height="500" fill="url(#fade)" /></mask>
        </defs>
        <g mask="url(#fadeMask)">
          {sorted.map((b, i) => {
            const { x, y, w, d: dp, h } = b;
            const top = [iso(x, y, h), iso(x + w, y, h), iso(x + w, y + dp, h), iso(x, y + dp, h)];
            const left = [iso(x, y + dp, h), iso(x + w, y + dp, h), iso(x + w, y + dp, 0), iso(x, y + dp, 0)];
            const right = [iso(x + w, y, h), iso(x + w, y + dp, h), iso(x + w, y + dp, 0), iso(x + w, y, 0)];
            const fill = b.tone === "signal" ? ["#e04a4a", "#d42a2a", "#a91e1e"] : b.tone === "sky" ? ["#e9f4fb", "#9cc7e3", "#6ba7cf"] : ["#ffffff", "#e6eaee", "#cfd5db"];
            return (
              <motion.g key={i} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.07, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                <polygon points={pts(left)} fill={fill[1]} />
                <polygon points={pts(right)} fill={fill[2]} />
                <polygon points={pts(top)} fill={fill[0]} stroke="rgba(20,23,26,0.08)" />
              </motion.g>
            );
          })}
        </g>
        <motion.path
          id="route"
          d={d}
          fill="none"
          stroke="#d42a2a"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeDasharray="1 0"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.3, duration: 1.8, ease: "easeInOut" }}
        />
        <g>
          <rect x="-6" y="-6" width="12" height="12" fill="#d42a2a" transform="rotate(45)" />
          <animateMotion dur="5s" repeatCount="indefinite" begin="3.1s" rotate="0">
            <mpath href="#route" />
          </animateMotion>
        </g>
      </svg>
      <div className="absolute right-0 top-[8%] font-mono text-[10px] uppercase tracking-[0.3em] text-ink/60">Route // CC-01</div>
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
      {/* signal stripe */}
      <motion.div
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={ready ? { scaleX: 1 } : {}}
        transition={{ delay: 0.2, duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
        className="absolute left-0 top-[12%] md:top-[20%] h-[3px] w-[38%] origin-left -skew-y-6 bg-signal"
      />

      <div className="container relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
        <motion.div style={{ y: contentY, opacity: contentOpacity, x: textX, translateY: textY }}>
          <motion.div {...stagger(0)} className="mb-8 flex flex-wrap items-center gap-3">
            <span className="clip-tag flex items-center gap-2 bg-sky/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-sky ring-1 ring-inset ring-sky/30">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-400" />
                <span className="relative size-2 rounded-full bg-emerald-400" />
              </span>
              {profile.available ? "Available for hire" : "Currently deployed"}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60">Dossier // 2026</span>
          </motion.div>

          <motion.h1 {...stagger(1)} className="font-display font-black uppercase leading-[0.85] tracking-tight">
            <span className="glitch block text-[17vw] text-ink sm:text-[15vw] lg:text-[8.5rem]" data-text="Chase">Chase</span>
            <span className="glitch block text-[17vw] text-signal sm:text-[15vw] lg:text-[8.5rem]" data-text="Curtis">Curtis</span>
          </motion.h1>

          <motion.p {...stagger(2)} className="mt-6 h-8 text-xl md:text-2xl">
            <span className="text-ink/60">&gt; </span><RoleCycler />
          </motion.p>

          <motion.p {...stagger(3)} className="mt-6 max-w-xl text-lg text-ink/70 md:text-xl">
            <strong className="font-semibold text-ink">{profile.tagline}</strong> {profile.pitch}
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
          <Rooftops />
        </motion.div>
      </div>

      <motion.a
        href="#missions"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.6 }}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ink/60"
      >
        Scroll to brief
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="block h-8 w-px bg-gradient-to-b from-sky to-transparent" />
      </motion.a>
    </section>
  );
}
