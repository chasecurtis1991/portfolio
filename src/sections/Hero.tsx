"use client";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { portrait, profile } from "@/data/content";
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

/**
 * Full-figure portrait on a bright slab. The figure rises in behind a mask, a red edge stripe
 * slices down, and HUD tags pin to it. Swap /chase-portrait.webp for the final image.
 */
function Portrait({ ready }: { ready: boolean }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const ease = [0.16, 1, 0.3, 1] as const;
  return (
    <div className="relative mx-auto aspect-[3/4] w-full max-w-[460px]">
      {/* bright slab behind the figure */}
      <motion.div
        aria-hidden
        initial={{ clipPath: "inset(100% 0 0 0)" }}
        animate={ready ? { clipPath: "inset(0% 0 0 0)" } : {}}
        transition={{ delay: 0.4, duration: 1.1, ease }}
        className="clip-panel soft-shadow absolute inset-x-[8%] bottom-0 top-[6%] bg-white"
      >
        <div className="grid-floor absolute inset-0 opacity-60" />
        <div className="absolute inset-y-0 right-0 w-2 bg-signal" />
        <div className="absolute bottom-[18%] left-0 h-px w-full bg-ink/10" />
      </motion.div>
      {/* sweeping red slash */}
      <motion.div
        aria-hidden
        initial={{ scaleX: 0, rotate: -18 }}
        animate={ready ? { scaleX: 1, rotate: -18 } : {}}
        transition={{ delay: 1.1, duration: 0.8, ease }}
        className="absolute left-[-10%] top-[90%] h-3 w-[120%] origin-left bg-signal/90"
      />
      {/* the figure: plays once (fade in, arms cross, smile) and holds the last frame */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.75, duration: 1.2, ease }}
        className="absolute inset-x-[8%] bottom-0 top-[6%] flex items-end justify-center overflow-hidden"
      >
        {portrait.video && !reduced ? (
          ready && (
            <video
              poster={portrait.poster ?? undefined}
              autoPlay
              muted
              playsInline
              preload="auto"
              aria-label="Chase Curtis"
              className="h-full w-full object-cover object-top mix-blend-multiply"
            >
              {portrait.webm && <source src={portrait.webm} type="video/webm" />}
              <source src={portrait.video} type="video/mp4" />
            </video>
          )
        ) : portrait.end || portrait.poster ? (
          <Image src={(portrait.end ?? portrait.poster) as string} alt="Chase Curtis" fill priority className="object-cover object-top mix-blend-multiply" sizes="460px" />
        ) : (
          <div aria-hidden className="relative grid h-full w-full place-items-center">
            <span className="font-display text-[9rem] font-semibold leading-none text-ink/[0.06]">CC</span>
            <span className="absolute bottom-[24%] font-mono text-[10px] uppercase tracking-[0.35em] text-ink/60">Render incoming</span>
            <div className="absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-transparent via-signal/15 to-transparent" />
          </div>
        )}
      </motion.div>
      {/* HUD tags */}
      {[
        { t: "Operator // C. Curtis", c: "left-0 top-[12%]", d: 1.5 },
        { t: "Class // Frontend", c: "right-0 top-[52%]", d: 1.7 },
        { t: "Status // Available", c: "left-[2%] bottom-[10%]", d: 1.9, red: true },
      ].map((tag) => (
        <motion.span
          key={tag.t}
          initial={{ opacity: 0, x: -12 }}
          animate={ready ? { opacity: 1, x: 0 } : {}}
          transition={{ delay: tag.d, duration: 0.6 }}
          className={`clip-tag absolute ${tag.c} bg-white/90 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.22em] backdrop-blur ${tag.red ? "text-signal" : "text-ink/70"} soft-shadow`}
        >
          {tag.t}
        </motion.span>
      ))}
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
  const coreX = useTransform(smx, (v) => v * -16), coreY = useTransform(smy, (v) => v * -12);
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
          style={{ x: coreX, y: coreY }}
          className="mx-auto flex w-full max-w-[340px] justify-center md:max-w-none"
        >
          <Portrait ready={ready} />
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
