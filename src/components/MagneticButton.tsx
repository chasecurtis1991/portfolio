"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "ghost";

/** Angular CTA that leans toward the pointer and sweeps a light streak across itself. */
export function MagneticButton({
  href, children, variant = "primary", className, external, onClick,
}: { href: string; children: ReactNode; variant?: Variant; className?: string; external?: boolean; onClick?: () => void }) {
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
    primary: "bg-ember text-void hover:bg-[#ffa04a] shadow-[0_0_40px_-8px_#ff8a1f]",
    ghost: "bg-holo/5 text-holo ring-1 ring-inset ring-holo/40 hover:bg-holo/15",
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
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sweep bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <span className="relative flex items-center gap-3">{children}</span>
    </motion.a>
  );
}
