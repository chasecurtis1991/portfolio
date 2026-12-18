import { profile } from "@/data/content";

export function Footer() {
  return (
    <footer className="relative border-t border-sky/10 py-10">
      <div className="container flex flex-col items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60 md:flex-row">
        <span>© {new Date().getFullYear()} {profile.name} · End of transmission</span>
        <span className="flex gap-6">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-sky">GitHub</a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-sky">LinkedIn</a>
          <a href={profile.links.x} target="_blank" rel="noreferrer" className="hover:text-sky">X</a>
        </span>
      </div>
    </footer>
  );
}
