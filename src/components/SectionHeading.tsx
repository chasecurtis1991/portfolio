import { DecodeText } from "./DecodeText";
import { Reveal } from "./Reveal";

export function SectionHeading({ index, label, title, kicker }: { index: string; label: string; title: string; kicker?: string }) {
  return (
    <div className="relative mb-14 md:mb-20">
      <Reveal className="flex items-center gap-4">
        <span className="font-mono text-sm text-ember">{index}</span>
        <span className="h-px w-16 bg-gradient-to-r from-ember to-transparent" />
        <span className="hud-label">{label}</span>
      </Reveal>
      <DecodeText as="h2" text={title} className="mt-5 block font-display text-4xl font-bold uppercase tracking-tight text-frost md:text-6xl lg:text-7xl" />
      {kicker && (
        <Reveal delay={0.15}>
          <p className="mt-5 max-w-xl text-base text-frost/60 md:text-lg">{kicker}</p>
        </Reveal>
      )}
    </div>
  );
}
