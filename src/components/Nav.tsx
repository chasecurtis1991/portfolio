"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/Logo";

const LINKS = [
  { href: "#missions", label: "Missions" },
  { href: "#dossier", label: "Dossier" },
  { href: "#transmissions", label: "Comms" },
];

export function Nav({ ready }: { ready: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : {}}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-sky/10 bg-paper/70 backdrop-blur-md" : ""}`}
    >
      <div className="container flex h-16 items-center justify-between md:h-20">
        <a href="#top" aria-label="Chase Curtis, back to top" className="group flex items-center gap-3">
          <LogoMark className="h-7 w-auto transition-transform duration-300 group-hover:translate-x-0.5 md:h-8" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[13px] font-semibold uppercase tracking-[0.3em] text-ink">Chase Curtis</span>
            <span className="mt-1.5 hidden font-mono text-[9px] uppercase tracking-[0.3em] text-ink/55 sm:block">Frontend Engineer</span>
          </span>
        </a>
        <nav className="flex items-center gap-1 md:gap-2">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hidden px-3 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60 transition hover:text-sky md:block">
              {l.label}
            </a>
          ))}
          <a href="#contact" className="clip-btn ml-2 bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#b51f1f]">
            Hire me
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
