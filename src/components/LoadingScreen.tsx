"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const TIPS = [
  "Orange marks the way forward. Follow it.",
  "Everything here reacts to you. Move the cursor.",
  "Fastest way to reach Chase: the orange button.",
];

/**
 * Bright loading screen: big progress counter, a red route line that fills, a segmented spinner
 * and a rotating tip. Exits with a red-edged wipe. Once per session, skippable, off for reduced motion.
 */
export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  const [pct, setPct] = useState(0);
  const [tip, setTip] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sessionStorage.getItem("booted") || reduced) { setShow(false); onDone(); return; }
    sessionStorage.setItem("booted", "1");

    const timers: ReturnType<typeof setTimeout>[] = [];
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 2000);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(setTimeout(() => setTip(1), 800), setTimeout(() => setTip(2), 1600));
    const finish = () => { setLeaving(true); onDone(); timers.push(setTimeout(() => setShow(false), 1000)); };
    timers.push(setTimeout(finish, 2300));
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
        <motion.div className="fixed inset-0 z-[100] overflow-hidden" aria-hidden exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          {/* white sheet with a red leading edge that wipes off to the right */}
          <motion.div
            className="absolute inset-y-0 -left-[10%] w-[130%] origin-left -skew-x-12 bg-white"
            animate={leaving ? { x: "110%" } : { x: 0 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="absolute inset-y-0 left-0 w-3 bg-signal" />
          </motion.div>

          <motion.div
            className="absolute inset-0"
            animate={leaving ? { opacity: 0, x: 120 } : { opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeIn" }}
          >
            <div className="absolute left-[8vw] top-[30vh] w-[84vw]">
              <div className="flex items-end justify-between">
                <span className="font-display text-[22vw] font-semibold leading-none tracking-tighter text-ink md:text-[13rem]">
                  {String(pct).padStart(2, "0")}
                </span>
                <span className="mb-6 font-mono text-xs uppercase tracking-[0.35em] text-ink/60">% loaded</span>
              </div>
              <div className="relative mt-4 h-[3px] w-full bg-mist">
                <div className="absolute inset-y-0 left-0 bg-signal" style={{ width: `${pct}%` }} />
                <div className="absolute -top-[5px] size-[13px] rotate-45 bg-signal" style={{ left: `calc(${pct}% - 6px)` }} />
              </div>
            </div>

            <div className="absolute bottom-[8vh] left-[8vw] right-[8vw] flex items-end justify-between gap-6">
              <div className="max-w-md">
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.35em] text-signal-deep">Tip</div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={tip}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-2 font-display text-lg text-ink/80 md:text-2xl"
                  >
                    {TIPS[tip]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.3em] text-ink/60 sm:block">Press any key</span>
                <svg viewBox="0 0 40 40" className="size-10 animate-spin [animation-duration:1.4s]">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <rect key={i} x="18.5" y="2" width="3" height="9" fill={i < 3 ? "#ff5a1f" : "#c9ced3"} transform={`rotate(${i * 45} 20 20)`} />
                  ))}
                </svg>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
