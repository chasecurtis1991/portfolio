"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]{}=+*";

/** Text that scrambles through random glyphs and resolves left to right when it scrolls into view. */
export function DecodeText({
  text, className, delay = 0, speed = 28, as: Tag = "span",
}: { text: string; className?: string; delay?: number; speed?: number; as?: "span" | "h1" | "h2" | "h3" | "p" }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [out, setOut] = useState(text);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!inView || started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStarted(true);
    let frame = 0;
    let id: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      id = setInterval(() => {
        frame++;
        const resolved = Math.floor(frame / 2);
        setOut(
          text.split("").map((ch, i) =>
            ch === " " ? " " : i < resolved ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          ).join("")
        );
        if (resolved >= text.length) clearInterval(id);
      }, speed);
    }, delay);
    return () => { clearTimeout(t); clearInterval(id); };
  }, [inView, started, text, delay, speed]);

  return (
    <Tag ref={ref as React.Ref<never>} className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </Tag>
  );
}
