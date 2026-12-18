"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * "Halo ring" cursor for mouse users: a red dot sits exactly on the pointer (the hotspot) and a thin
 * ring trails it on a spring. Over links and buttons the ring swells into a see-through halo and the
 * dot fades so the label stays readable; pressing tightens the ring.
 */
export function Reticle() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 32, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 32, mass: 0.6 });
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
  const size = lock ? 64 : 26;
  return (
    <>
      {/* trailing ring */}
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ x: rx, y: ry }}>
        <motion.div
          className="rounded-full border-[1.5px]"
          style={{ x: "-50%", y: "-50%" }}
          animate={{
            width: size,
            height: size,
            scale: down ? 0.8 : 1,
            borderColor: lock ? "rgba(255,255,255,0.95)" : "rgba(20,23,26,0.85)",
            backgroundColor: lock ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0)",
            boxShadow: lock ? "0 4px 18px rgba(20,23,26,0.18)" : "0 0 0 rgba(0,0,0,0)",
          }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
        />
      </motion.div>
      {/* exact-position dot */}
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[91]" style={{ x, y }}>
        <motion.div
          className="h-[5px] w-[5px] rounded-full bg-signal"
          style={{ x: "-50%", y: "-50%" }}
          animate={{ scale: lock ? 0 : down ? 1.4 : 1, opacity: lock ? 0 : 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 30 }}
        />
      </motion.div>
    </>
  );
}
