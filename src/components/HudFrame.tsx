import { twMerge } from "tailwind-merge";

/** Corner brackets that frame any block like a targeting HUD. */
export function HudFrame({ className, color = "border-holo/70" }: { className?: string; color?: string }) {
  const base = twMerge("absolute size-4", color);
  return (
    <div aria-hidden className={twMerge("pointer-events-none absolute inset-0", className)}>
      <span className={twMerge(base, "left-0 top-0 border-l-2 border-t-2")} />
      <span className={twMerge(base, "right-0 top-0 border-r-2 border-t-2")} />
      <span className={twMerge(base, "bottom-0 left-0 border-b-2 border-l-2")} />
      <span className={twMerge(base, "bottom-0 right-0 border-b-2 border-r-2")} />
    </div>
  );
}
