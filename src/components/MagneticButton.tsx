"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "ghost";

/**
 * Angular CTA that leans toward the pointer and sweeps a light streak across itself.
 * Ghost (outline) buttons build themselves on entry: the frame grows out from the centre as a thin
 * line, opens to full height, then the label fades in. `play` gates the reveal (default: on scroll-in).
 */
export function MagneticButton({
  href, children, variant = "primary", className, external, onClick, play, revealDelay = 0,
}: {
  href: string; children: ReactNode; variant?: Variant; className?: string; external?: boolean; onClick?: () => void;
  play?: boolean; revealDelay?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 18 }), sy = useSpring(y, { stiffness: 250, damping: 18 });

  const move = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || e.pointerType !== "mouse") return;
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  const reset = () => { x.set(0); y.set(0); };

  const styles: Record<Variant, string> = {
    primary: "bg-signal text-ink hover:bg-[#ff7a45]",
    ghost: "text-sky",
  };
  const ghost = variant === "ghost";
  const animateReveal = ghost && !reduced;
  // when `play` is given the parent decides the moment; otherwise reveal on scroll-in
  const trigger = play === undefined ? { whileInView: "shown", viewport: { once: true, amount: 0.6 } } : { animate: play ? "shown" : "hidden" };
  // measure the button so the corner pieces know how far to travel
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !ghost) return;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ghost]);
  const label = {
    hidden: { opacity: 0, scale: 0.94, filter: "blur(4px)" },
    shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { delay: revealDelay + 0.55, duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      onPointerMove={move}
      onPointerLeave={reset}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      className={twMerge(
        "clip-btn group relative inline-flex items-center gap-3 overflow-hidden px-7 py-4 font-display text-sm font-bold uppercase tracking-[0.18em] transition-colors",
        styles[variant], className
      )}
    >
      {ghost ? (
        <GhostFrame size={size} animate={animateReveal} trigger={trigger} delay={revealDelay} />
      ) : (
        <span aria-hidden className="shine-track" />
      )}
      <motion.span
        initial={animateReveal ? "hidden" : false}
        {...(animateReveal ? trigger : {})}
        variants={label}
        className="relative flex items-center gap-3"
      >
        {children}
      </motion.span>
    </motion.a>
  );
}

const ARM = 14; // length of each arm of a corner bracket
const SW = 1.5; // bracket stroke: a touch heavier than the 1px frame, lighter than before
const EASE = [0.65, 0, 0.35, 1] as const;

/**
 * Outline-button frame that builds itself: two square corner brackets (bottom-left, top-right) are
 * drawn at the centre, then travel diagonally apart to the button's corners, unveiling the frame
 * between them. The chamfered top-left and bottom-right corners stay hollow (frame line only).
 */
function GhostFrame({
  size, animate, trigger, delay,
}: {
  size: { w: number; h: number } | null;
  animate: boolean;
  trigger: Record<string, unknown>;
  delay: number;
}) {
  if (!size) return null;
  const { w, h } = size;
  const box = ARM; // corner piece footprint
  const dx = Math.max(0, w / 2 - box), dy = Math.max(0, h / 2 - box);
  const draw = { duration: 0.25, delay, ease: "easeOut" as const };
  const travel = { duration: 0.45, delay: delay + 0.2, ease: EASE };
  const anim = (hidden: object, shown: object) =>
    animate ? { initial: "hidden", ...trigger, variants: { hidden, shown } } : {};
  const o = SW / 2;
  const bl = `M${o} ${h - box} V${h - o} H${box}`;
  const tr = `M${w - box} ${o} H${w - o} V${box}`;
  return (
    <>
      {/* frame, revealed by an inset that shrinks in step with the corners */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        {...anim(
          { clipPath: `inset(${h / 2}px ${w / 2}px ${h / 2}px ${w / 2}px)` },
          { clipPath: ["inset(" + (dy + box) + "px " + (dx + box) + "px)", "inset(0px 0px)"], transition: travel },
        )}
      >
        <span className="clip-btn absolute inset-0 bg-sky/5 ring-1 ring-inset ring-sky/40 transition-colors group-hover:bg-sky/15" />
      </motion.span>
      {/* the two square corner brackets */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {[
          { d: bl, x: dx, y: -dy },
          { d: tr, x: -dx, y: dy },
        ].map((c, i) => (
          <motion.path
            key={i}
            d={c.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={SW}
            strokeLinecap="square"
            {...anim(
              { pathLength: 0, x: c.x, y: c.y, opacity: 0 },
              { pathLength: 1, x: 0, y: 0, opacity: 1, transition: { pathLength: draw, opacity: { duration: 0.1, delay }, x: travel, y: travel } },
            )}
          />
        ))}
      </svg>
    </>
  );
}
