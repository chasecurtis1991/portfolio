import { profile } from "@/data/content";

export function Footer() {
  return (
    <footer className="relative border-t border-holo/10 py-10">
      <div className="container flex flex-col items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-frost/40 md:flex-row">
        <span>© {new Date().getFullYear()} {profile.name} · End of transmission</span>
        <span className="flex gap-6">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-holo">GitHub</a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-holo">LinkedIn</a>
          <a href={profile.links.x} target="_blank" rel="noreferrer" className="hover:text-holo">X</a>
        </span>
      </div>
    </footer>
  );
}
