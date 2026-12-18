import { ticker } from "@/data/content";

/** Two counter-skewed bands of scrolling capabilities. */
export function Ticker() {
  const row = [...ticker, ...ticker];
  return (
    <div aria-hidden className="relative z-10 -my-6 overflow-hidden py-10">
      <div className="-rotate-2 bg-runner py-3 shadow-[0_0_60px_-10px_#ff2e43]">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-lg font-bold uppercase tracking-[0.2em] text-frost">
          {row.map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="text-void">◆</span></span>)}
        </div>
      </div>
      <div className="-mt-3 rotate-1 bg-frost py-2">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.3em] text-void [animation-direction:reverse] [animation-duration:55s]">
          {row.map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="text-runner">{"//"}</span></span>)}
        </div>
      </div>
    </div>
  );
}
