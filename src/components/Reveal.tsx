"use client";
import { motion, type HTMLMotionProps } from "framer-motion";

/** Slides and un-blurs children into place the first time they scroll into view. */
export function Reveal({
  children, delay = 0, y = 40, x = 0, className, ...rest
}: { delay?: number; y?: number; x?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
