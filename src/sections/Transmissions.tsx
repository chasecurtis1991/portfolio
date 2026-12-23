"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { transmissions } from "@/data/content";
import { SectionHeading } from "@/components/SectionHeading";
import { HudFrame } from "@/components/HudFrame";
import { Reveal } from "@/components/Reveal";

function Waveform() {
  return (
    <div aria-hidden className="hidden h-10 items-center gap-[3px] sm:flex">
      {Array.from({ length: 36 }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] bg-sky/70"
          animate={{ height: ["20%", `${30 + ((i * 37) % 70)}%`, "20%"] }}
          transition={{ duration: 0.9 + (i % 5) * 0.15, repeat: Infinity, ease: "easeInOut", delay: i * 0.03 }}
        />
      ))}
    </div>
  );
}

/** Incoming-message console: one testimonial plays at a time and auto-advances. */
export function Transmissions() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setI((p) => (p + 1) % transmissions.length), 7000);
    return () => clearTimeout(id);
  }, [i, paused]);
  const t = transmissions[i];

  return (
    <section id="testimonials" className="relative py-28 md:py-40">
      <div className="container">
        <SectionHeading index="03" label="Testimonials" title="What people say" kicker="What clients and colleagues said after working with me." />
        <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:items-stretch" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Reveal className="flex gap-3 overflow-x-auto pb-2 lg:h-full lg:flex-col lg:overflow-visible lg:pb-0">
            {transmissions.map((tr, k) => (
              <button
                key={tr.from}
                onClick={() => setI(k)}
                className={`clip-btn relative flex shrink-0 flex-col justify-center px-5 py-4 text-left transition lg:flex-1 ${k === i ? "bg-sky/15 ring-1 ring-inset ring-sky/50" : "bg-card/70 ring-1 ring-inset ring-ink/10 hover:bg-card"}`}
              >
                <div className={`font-mono text-xs uppercase tracking-[0.25em] ${k === i ? "text-signal-deep" : "text-ink/60"}`}>{tr.rank.split(" · ")[1] ?? "Testimonial"}</div>
                <div className="mt-1 font-display text-sm font-bold uppercase tracking-wider text-ink">{tr.from}</div>
                {k === i && !paused && (
                  <motion.span key={`bar-${i}`} className="absolute bottom-0 left-0 h-[2px] bg-sky" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 7, ease: "linear" }} />
                )}
              </button>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="clip-panel relative soft-shadow flex min-h-[380px] flex-col overflow-hidden bg-card/80 p-8 ring-1 ring-inset ring-ink/10 backdrop-blur md:p-12">
            <HudFrame />
            <div className="scanlines pointer-events-none absolute inset-0" />
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-signal-deep">
                <span className="size-2 animate-pulse rounded-full bg-signal" /> Testimonial {String(i + 1).padStart(2, "0")} / {String(transmissions.length).padStart(2, "0")}
              </span>
              <Waveform />
            </div>
            <AnimatePresence mode="wait">
              <motion.figure
                key={t.from}
                initial={{ opacity: 0, x: 40, filter: "blur(10px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -40, filter: "blur(10px)" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-1 flex-col justify-center pt-10"
              >
                <span aria-hidden className="block h-12 font-display text-8xl leading-none text-sky/25">“</span>
                <blockquote className="relative mt-2 font-display text-xl leading-snug text-ink md:text-3xl">{t.text}</blockquote>
                <figcaption className="mt-10 flex items-center gap-4 border-t border-ink/10 pt-6">
                  <span className="clip-tag grid size-10 place-items-center bg-sky/15 font-display font-bold text-sky">{t.from[0]}</span>
                  <span>
                    <span className="block font-display font-bold uppercase tracking-wider text-ink">{t.from}</span>
                    <span className="block font-mono text-xs uppercase tracking-[0.2em] text-ink/60">{t.rank}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
