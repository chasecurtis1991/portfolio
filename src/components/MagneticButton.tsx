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
    shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { delay: revealDelay + 0.95, duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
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

const CH = 12; // chamfer size, matches .clip-btn
const ARM = 10; // straight arm length on each side of a chamfer
const EASE = [0.65, 0, 0.35, 1] as const;

/**
 * Outline-button frame that builds itself: the two chamfered corners are drawn at the centre,
 * then travel diagonally apart to the button's corners, unveiling the frame between them.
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
  const box = CH + ARM; // corner piece footprint
  const dx = Math.max(0, w / 2 - box), dy = Math.max(0, h / 2 - box);
  const draw = { duration: 0.32, delay, ease: "easeOut" as const };
  const travel = { duration: 0.6, delay: delay + 0.3, ease: EASE };
  const anim = (hidden: object, shown: object) =>
    animate ? { initial: "hidden", ...trigger, variants: { hidden, shown } } : {};
  const tl = `M1 ${box} V${CH} L${CH} 1 H${box}`;
  const br = `M${w - 1} ${h - box} V${h - CH} L${w - CH} ${h - 1} H${w - box}`;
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
      {/* the two chamfered corners */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {[
          { d: tl, x: dx, y: dy },
          { d: br, x: -dx, y: -dy },
        ].map((c, i) => (
          <motion.path
            key={i}
            d={c.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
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
