"use client";
import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "top", label: "Intro" },
  { id: "missions", label: "Missions" },
  { id: "dossier", label: "Dossier" },
  { id: "transmissions", label: "Comms log" },
  { id: "contact", label: "Contact" },
];

/** Top progress beam plus a side rail that tracks which section is on screen. */
export function ScrollHud() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState("top");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-holo via-holo to-ember shadow-[0_0_12px_#3ee6ff]" />
      <nav aria-label="Section progress" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-4 lg:flex">
        {SECTIONS.map((s, i) => {
          const on = active === s.id;
          return (
            <a key={s.id} href={`#${s.id}`} className="group flex items-center justify-end gap-3">
              <span className={`font-mono text-[10px] uppercase tracking-[0.25em] transition-all duration-300 ${on ? "text-holo" : "text-frost/40"} opacity-0 group-hover:opacity-100`}>
                {String(i).padStart(2, "0")} {s.label}
              </span>
              <span className={`block h-px transition-all duration-500 ${on ? "w-10 bg-holo shadow-[0_0_8px_#3ee6ff]" : "w-4 bg-frost/30 group-hover:w-6"}`} />
            </a>
          );
        })}
      </nav>
    </>
  );
}
