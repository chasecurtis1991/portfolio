"use client";
import { motion } from "framer-motion";
import { loadout, offDuty, profile } from "@/data/content";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { HudFrame } from "@/components/HudFrame";

const GROUPS: { key: keyof typeof loadout; label: string; color: string }[] = [
  { key: "core", label: "Primary systems", color: "text-holo ring-holo/40 bg-holo/5" },
  { key: "motion", label: "Motion & visuals", color: "text-ember ring-ember/40 bg-ember/5" },
  { key: "ops", label: "Ship & deploy", color: "text-frost ring-frost/30 bg-frost/5" },
];

function Radar() {
  const all = [...loadout.core, ...loadout.motion].slice(0, 9);
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-0 rounded-full ring-1 ring-holo/25" />
      <div className="absolute inset-[16%] rounded-full ring-1 ring-holo/20" />
      <div className="absolute inset-[33%] rounded-full ring-1 ring-holo/15" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-holo/15" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-holo/15" />
      <div className="absolute inset-0 animate-spin-slow rounded-full [animation-duration:6s] [background:conic-gradient(from_0deg,rgba(62,230,255,0.35),transparent_25%)]" />
      {all.map((s, i) => {
        const a = (i / all.length) * Math.PI * 2;
        const r = 30 + (i % 3) * 9;
        return (
          <motion.div
            key={s}
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.12, type: "spring" }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%` }}
          >
            <span className="relative flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-ember shadow-[0_0_10px_#ff8a1f]" />
              <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.15em] text-frost/70">{s}</span>
            </span>
          </motion.div>
        );
      })}
      <div className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-holo shadow-[0_0_14px_#3ee6ff]" />
    </div>
  );
}

export function Dossier() {
  return (
    <section id="dossier" className="relative py-28 md:py-40">
      <div className="container">
        <SectionHeading index="02" label="Personnel dossier" title="Who you're hiring" />
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal className="clip-panel relative bg-hull/80 p-8 ring-1 ring-inset ring-holo/15 backdrop-blur md:p-10">
            <HudFrame />
            <div className="mb-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-frost/40">
              <span>Subject: {profile.name}</span><span className="text-ember">Clearance: open</span>
            </div>
            {/* VERIFY: bio copy */}
            <div className="space-y-5 text-lg leading-relaxed text-frost/75">
              <p>
                I&apos;m a <span className="text-holo">frontend engineer</span> who builds the part of the product people actually touch.
                I&apos;ve shipped interfaces for a federal software catalog, e-commerce brands, and independent creators.
              </p>
              <p>
                My focus is the feel: motion that guides instead of distracts, pages that load fast, and React + TypeScript code the next developer can pick up without a map.
              </p>
              <p className="text-frost">Give me a design, a rough idea, or a broken UI. I&apos;ll bring it back finished.</p>
            </div>
            <div className="mt-10 border-t border-holo/10 pt-6">
              <div className="hud-label mb-4">Off-duty</div>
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
                    className="clip-tag cursor-grab select-none bg-frost/5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-frost/70 ring-1 ring-inset ring-frost/15 active:cursor-grabbing"
                  >
                    {h}
                  </motion.span>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-10">
            <Reveal delay={0.1}><Radar /></Reveal>
            <div className="space-y-6">
              {GROUPS.map((g, gi) => (
                <Reveal key={g.key} delay={0.15 + gi * 0.1}>
                  <div className="hud-label mb-3">{g.label}</div>
                  <div className="flex flex-wrap gap-2">
                    {loadout[g.key].map((s) => (
                      <span key={s} className={`clip-tag px-3 py-1.5 font-mono text-xs uppercase tracking-[0.15em] ring-1 ring-inset transition hover:-translate-y-0.5 ${g.color}`}>{s}</span>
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
