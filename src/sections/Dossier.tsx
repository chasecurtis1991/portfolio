"use client";
import { motion } from "framer-motion";
import { loadout, offDuty, profile } from "@/data/content";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { HudFrame } from "@/components/HudFrame";

const GROUPS: { key: keyof typeof loadout; label: string; color: string }[] = [
  { key: "core", label: "Core skills", color: "text-sky ring-sky/40 bg-sky/5" },
  { key: "motion", label: "Animation & UI", color: "text-signal-deep ring-signal/40 bg-signal/5" },
  { key: "ops", label: "Tools & deployment", color: "text-ink ring-ink/30 bg-ink/5" },
];

export function Dossier() {
  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="container">
        <SectionHeading index="02" label="About" title="About me" />
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal className="clip-panel relative soft-shadow bg-card/80 p-8 ring-1 ring-inset ring-ink/10 backdrop-blur md:p-10">
            <HudFrame />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 font-mono text-xs uppercase tracking-[0.3em] text-ink/60">
              <span>{profile.name}</span><span className="text-signal-deep">{profile.role}</span>
            </div>
            {/* VERIFY: bio copy */}
            <div className="space-y-5 text-lg leading-relaxed text-ink/75">
              <p>
                I&apos;m a <span className="text-sky">frontend engineer</span> who builds the part of the product people actually touch.
                I&apos;ve shipped interfaces for a federal software catalog, e-commerce brands, and independent creators.
              </p>
              <p>
                My focus is the feel: motion that guides instead of distracts, pages that load fast, and React + TypeScript code the next developer can pick up and run with.
              </p>
              <p className="text-ink">Give me a design, a rough idea, or a broken UI. I&apos;ll bring it back finished.</p>
            </div>
            <div className="mt-10 border-t border-sky/10 pt-6">
              <div className="hud-label mb-4">Outside of work</div>
              <div className="flex flex-wrap gap-2">
                {offDuty.map((h, i) => (
                  <motion.span
                    key={h}
                    drag
                    dragSnapToOrigin
                    whileHover={{ y: -3 }}
                    whileDrag={{ scale: 1.1, rotate: -4 }}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    data-lock
                    className="clip-tag cursor-grab select-none bg-ink/5 px-3 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-ink/70 ring-1 ring-inset ring-ink/15 active:cursor-grabbing"
                  >
                    {h}
                  </motion.span>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col justify-center gap-10">
            <div className="space-y-8">
              {GROUPS.map((g, gi) => (
                <Reveal key={g.key} delay={0.15 + gi * 0.1}>
                  <div className="mb-3 font-display text-lg font-bold uppercase tracking-wider text-ink">{g.label}</div>
                  <div className="flex flex-wrap gap-2">
                    {loadout[g.key].map((s) => (
                      <span key={s} className={`clip-tag px-4 py-2 font-mono text-sm uppercase tracking-[0.12em] ring-1 ring-inset transition hover:-translate-y-0.5 ${g.color}`}>{s}</span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
