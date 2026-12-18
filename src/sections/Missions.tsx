"use client";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { missions, type Mission } from "@/data/content";
import { SectionHeading } from "@/components/SectionHeading";
import { HudFrame } from "@/components/HudFrame";
import { Reveal } from "@/components/Reveal";

function MissionCard({ m, index }: { m: Mission; index: number }) {
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 }), sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const glareX = useTransform(sry, [-8, 8], ["0%", "100%"]);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return (
    <div className="[perspective:1400px]">
      <motion.article
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        className="clip-panel group relative grid gap-6 bg-hull/90 p-6 ring-1 ring-inset ring-holo/15 backdrop-blur-sm md:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:p-10"
      >
        <HudFrame className="opacity-0 transition-opacity duration-500 group-hover:opacity-100" color="border-ember" />
        <motion.div aria-hidden style={{ left: glareX }} className="pointer-events-none absolute -top-1/2 h-[200%] w-40 -translate-x-1/2 rotate-12 bg-gradient-to-r from-transparent via-holo/10 to-transparent" />

        <div className="relative flex flex-col" style={{ transform: "translateZ(40px)" }}>
          <div className="flex items-center gap-4">
            <span className="font-display text-6xl font-black leading-none text-transparent [-webkit-text-stroke:1px_rgba(62,230,255,0.5)] md:text-7xl">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="font-mono text-[11px] uppercase tracking-[0.25em]">
              <div className="text-ember">{m.code} · {m.year}</div>
              <div className="mt-1 text-frost/50">{m.client}</div>
            </div>
          </div>
          <h3 className="mt-6 font-display text-3xl font-bold uppercase text-frost md:text-4xl">{m.title}</h3>
          <p className="mt-4 text-frost/65">{m.summary}</p>
          <ul className="mt-6 space-y-2.5">
            {m.objectives.map((o) => (
              <li key={o} className="flex items-start gap-3 text-sm text-frost/80">
                <span className="mt-1.5 size-1.5 shrink-0 rotate-45 bg-holo" />{o}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {m.stack.map((s) => (
              <span key={s} className="clip-tag bg-holo/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-holo">{s}</span>
            ))}
          </div>
          <a href={m.link} target="_blank" rel="noreferrer" className="mt-auto inline-flex w-fit items-center gap-2 pt-8 font-display text-sm font-bold uppercase tracking-[0.2em] text-ember transition hover:gap-4 hover:text-frost">
            {m.linkLabel} <span aria-hidden>↗</span>
          </a>
        </div>

        <div className="clip-panel relative overflow-hidden bg-void ring-1 ring-holo/20" style={{ transform: "translateZ(20px)" }}>
          <Image
            src={m.image}
            alt={`${m.title} screenshot`}
            className="h-full w-full object-cover object-top opacity-70 grayscale-[60%] transition duration-700 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
            sizes="(min-width: 1100px) 40vw, 90vw"
          />
          <div className="scanlines pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-10 animate-scan bg-gradient-to-b from-transparent via-holo/25 to-transparent" />
          <div className="absolute left-3 top-3 font-mono text-[9px] uppercase tracking-[0.3em] text-holo/80">Visual feed · {m.code}</div>
        </div>
      </motion.article>
    </div>
  );
}

/** Desktop: the section pins and missions slide past horizontally as you scroll. Mobile: a vertical stack. */
export function Missions() {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const sx = useSpring(x, { stiffness: 140, damping: 30 });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    const measure = () => {
      const t = trackRef.current;
      if (t) setDist(Math.max(0, t.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section id="missions" className="relative">
      {/* desktop pinned track */}
      <div ref={pinRef} className="hidden lg:block" style={{ height: `${missions.length * 85 + 40}vh` }}>
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <motion.div ref={trackRef} style={{ x: sx }} className="flex w-max items-center gap-12 pl-[6vw] pr-[10vw]">
            <div className="w-[34vw] shrink-0">
              <SectionHeading index="01" label="Mission logs" title="Selected work" kicker="Real projects, shipped to real users. Scroll to move through the logs." />
            </div>
            {missions.map((m, i) => (
              <div key={m.code} className="w-[72vw] max-w-[1050px] shrink-0">
                <MissionCard m={m} index={i} />
              </div>
            ))}
          </motion.div>
          <div className="container mt-10 flex items-center gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-frost/40">Progress</span>
            <div className="h-px flex-1 bg-frost/10"><motion.div style={{ width: bar }} className="h-full bg-ember shadow-[0_0_10px_#ff8a1f]" /></div>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-frost/40">{missions.length} logs</span>
          </div>
        </div>
      </div>

      {/* mobile / tablet stack */}
      <div className="container py-24 lg:hidden">
        <SectionHeading index="01" label="Mission logs" title="Selected work" kicker="Real projects, shipped to real users." />
        <div className="space-y-10">
          {missions.map((m, i) => (
            <Reveal key={m.code}><MissionCard m={m} index={i} /></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
