"use client";
import { motion, useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Single-piece "dart" cursor for mouse users: an angular arrowhead with a notched tail and a
 * signal-red spine. The tip is the hotspot. Over links and buttons it grows and flips to white with a red edge;
 * pressing snaps it smaller.
 */
export function Reticle() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const [lock, setLock] = useState(false);
  const [down, setDown] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-reticle");
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      setLock(!!t?.closest("a, button, [data-lock]"));
    };
    const press = () => setDown(true), release = () => setDown(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      document.documentElement.classList.remove("has-reticle");
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ x, y }}>
      <motion.svg
        width="26"
        height="30"
        viewBox="0 0 26 30"
        className="-ml-[2px] -mt-[2px] origin-top-left overflow-visible drop-shadow-[0_2px_4px_rgba(20,23,26,0.25)]"
        animate={{ scale: down ? 0.82 : lock ? 1.3 : 1, rotate: lock ? -8 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 26 }}
      >
        {/* arrowhead with a notched tail: one closed shape */}
        <motion.path
          d="M2 2 L23 13.5 L13.6 15.6 L18.4 27.4 L14.2 28.6 L10 17.2 L3.4 23 Z"
          animate={{ fill: lock ? "#ffffff" : "#14171a", stroke: lock ? "#d42a2a" : "#ffffff" }}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* signal spine */}
        <motion.path d="M4.6 6 L17.5 13.2" animate={{ stroke: "#d42a2a" }} strokeWidth="1.6" strokeLinecap="round" />
      </motion.svg>
    </motion.div>
  );
}
