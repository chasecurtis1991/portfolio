"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";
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
  const frame = {
    hidden: { scaleX: 0, scaleY: 0.06, opacity: 0 },
    shown: {
      scaleX: [0, 1, 1], scaleY: [0.06, 0.06, 1], opacity: [1, 1, 1],
      transition: { delay: revealDelay, duration: 0.75, times: [0, 0.55, 1], ease: [0.65, 0, 0.35, 1] },
    },
  };
  const label = {
    hidden: { opacity: 0, scale: 0.94, filter: "blur(4px)" },
    shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { delay: revealDelay + 0.74, duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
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
        <motion.span
          aria-hidden
          initial={animateReveal ? "hidden" : false}
          {...(animateReveal ? trigger : {})}
          variants={frame}
          className="clip-btn absolute inset-0 bg-sky/5 ring-1 ring-inset ring-sky/40 transition-colors group-hover:bg-sky/15"
        />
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
