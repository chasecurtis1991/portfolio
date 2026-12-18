"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const LINES = [
  "> establishing uplink ........ OK",
  "> decrypting dossier: CURTIS, C.",
  "> loading interface modules ... OK",
  "> calibrating holo-display .... OK",
  "> status: AVAILABLE FOR CONTRACT",
];

/**
 * First-visit boot screen: terminal lines, a charge bar, then two blast doors split open.
 * Plays once per browser session, skips on any key/click, and is skipped entirely for reduced motion.
 */
export function BootSequence({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  const [lines, setLines] = useState(0);
  const [pct, setPct] = useState(0);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem("booted");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) { setShow(false); onDone(); return; }
    sessionStorage.setItem("booted", "1");

    const timers: ReturnType<typeof setTimeout>[] = [];
    LINES.forEach((_, i) => timers.push(setTimeout(() => setLines(i + 1), 180 + i * 260)));
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1700);
      setPct(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const finish = () => { setOpening(true); onDone(); timers.push(setTimeout(() => setShow(false), 900)); };
    timers.push(setTimeout(finish, 1950));
    const skip = () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); setPct(100); finish(); };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      timers.forEach(clearTimeout); cancelAnimationFrame(raf);
      window.removeEventListener("keydown", skip); window.removeEventListener("pointerdown", skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100]" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} aria-hidden>
          {/* blast doors */}
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 border-r border-holo/40 bg-void"
            animate={opening ? { x: "-100%" } : { x: 0 }}
            transition={{ duration: 0.85, ease: [0.7, 0, 0.2, 1] }}
          />
          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 border-l border-holo/40 bg-void"
            animate={opening ? { x: "100%" } : { x: 0 }}
            transition={{ duration: 0.85, ease: [0.7, 0, 0.2, 1] }}
          />
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={opening ? { opacity: 0, scale: 1.08 } : { opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="scanlines pointer-events-none absolute inset-0" />
            <div className="w-[min(560px,88vw)] font-mono text-xs text-holo md:text-sm">
              <div className="mb-6 flex items-center justify-between text-[10px] tracking-[0.3em] text-ember">
                <span>SYS//BOOT</span><span>v2.0</span>
              </div>
              {LINES.slice(0, lines).map((l, i) => (
                <motion.div key={l} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={i === LINES.length - 1 ? "text-ember text-ember-glow" : ""}>
                  {l}
                </motion.div>
              ))}
              <div className="mt-8 h-1 w-full bg-holo/10">
                <div className="h-full bg-holo shadow-[0_0_16px_#3ee6ff]" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[10px] tracking-[0.3em] text-frost/40">
                <span>PRESS ANY KEY TO SKIP</span><span>{pct}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
