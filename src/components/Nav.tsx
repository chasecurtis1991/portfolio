"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { profile } from "@/data/content";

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
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-holo/10 bg-void/70 backdrop-blur-md" : ""}`}
    >
      <div className="container flex h-16 items-center justify-between md:h-20">
        <a href="#top" className="group flex items-center gap-3">
          <span className="clip-tag grid h-8 w-11 place-items-center bg-holo font-display text-sm font-black text-void transition group-hover:bg-ember">CC</span>
          <span className="hidden font-mono text-xs tracking-[0.3em] text-frost/70 sm:block">{profile.callsign}</span>
        </a>
        <nav className="flex items-center gap-1 md:gap-2">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hidden px-3 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-frost/60 transition hover:text-holo md:block">
              {l.label}
            </a>
          ))}
          <a href="#contact" className="clip-btn ml-2 bg-ember px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-void transition hover:bg-[#ffa04a]">
            Hire me
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
