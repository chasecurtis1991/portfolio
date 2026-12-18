"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { profile } from "@/data/content";
import { DecodeText } from "@/components/DecodeText";
import { HudFrame } from "@/components/HudFrame";
import { Reveal } from "@/components/Reveal";

const INTENTS = ["Full-time role", "Freelance project", "Contract work", "Just saying hi"];
type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full bg-void/60 px-4 py-3.5 font-mono text-sm text-frost placeholder:text-frost/30 ring-1 ring-inset ring-holo/20 outline-none transition focus:bg-void focus:ring-2 focus:ring-holo";

export function Contact() {
  const [intent, setIntent] = useState(INTENTS[0]);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, message: `[${intent}] ${form.message}` }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-28 md:py-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 size-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,138,31,0.12),transparent_60%)]" />
      <div className="container relative">
        <Reveal className="flex items-center gap-4">
          <span className="font-mono text-sm text-ember">04</span>
          <span className="h-px w-16 bg-gradient-to-r from-ember to-transparent" />
          <span className="hud-label">Open channel</span>
        </Reveal>
        <DecodeText as="h2" text="Let's build" className="mt-6 block font-display text-[14vw] font-black uppercase leading-[0.85] text-frost lg:text-[9rem]" />
        <DecodeText as="h2" text="something loud." delay={300} className="block font-display text-[14vw] font-black uppercase leading-[0.85] text-ember text-ember-glow lg:text-[9rem]" />
        <Reveal delay={0.2}>
          <p className="mt-8 max-w-xl text-lg text-frost/70">
            Hiring for a role, need a frontend partner for a project, or have a UI that needs rescuing? Send a transmission. I reply fast.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="clip-panel relative bg-hull/85 p-6 ring-1 ring-inset ring-holo/20 backdrop-blur md:p-10">
            <HudFrame />
            <AnimatePresence mode="wait">
              {status === "sent" ? (
                <motion.div key="sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[380px] flex-col items-center justify-center text-center">
                  <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 45 }} transition={{ type: "spring", stiffness: 200 }} className="size-16 bg-holo shadow-[0_0_40px_#3ee6ff]" />
                  <div className="mt-10 font-display text-3xl font-black uppercase text-frost">Transmission sent</div>
                  <p className="mt-3 font-mono text-sm text-frost/60">Signal received. I&apos;ll get back to you shortly.</p>
                  <button onClick={() => setStatus("idle")} className="mt-8 font-mono text-xs uppercase tracking-[0.25em] text-holo hover:text-ember">Send another</button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  <fieldset>
                    <legend className="hud-label mb-3">Mission type</legend>
                    <div className="flex flex-wrap gap-2">
                      {INTENTS.map((it) => (
                        <button
                          type="button"
                          key={it}
                          onClick={() => setIntent(it)}
                          aria-pressed={intent === it}
                          className={`clip-tag px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition ${intent === it ? "bg-ember text-void" : "bg-frost/5 text-frost/60 hover:text-frost"}`}
                        >
                          {it}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid gap-6 md:grid-cols-2">
                    <label className="block">
                      <span className="hud-label mb-2 block">Name</span>
                      <input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} placeholder="Your name" autoComplete="name" />
                    </label>
                    <label className="block">
                      <span className="hud-label mb-2 block">Email</span>
                      <input required type="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} placeholder="you@company.com" autoComplete="email" />
                    </label>
                  </div>
                  <label className="block">
                    <span className="hud-label mb-2 block">Message</span>
                    <textarea required maxLength={4900} rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} resize-none`} placeholder="Tell me about the role or the project..." />
                  </label>
                  {status === "error" && (
                    <p className="font-mono text-xs text-runner">
                      Signal lost. Try again, or email me directly at <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a>.
                    </p>
                  )}
                  <motion.button
                    type="submit"
                    disabled={status === "sending"}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="clip-btn group relative w-full overflow-hidden bg-ember py-5 font-display text-base font-black uppercase tracking-[0.25em] text-void shadow-[0_0_50px_-10px_#ff8a1f] disabled:opacity-60"
                  >
                    <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 animate-sweep bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                    <span className="relative">{status === "sending" ? "Transmitting..." : "Send transmission →"}</span>
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>

          <div className="flex flex-col gap-4">
            {[
              { label: "Direct line", value: profile.email, href: `mailto:${profile.email}` },
              { label: "LinkedIn", value: "in/chasecurtis", href: profile.links.linkedin },
              { label: "GitHub", value: "chasecurtis1991", href: profile.links.github },
            ].map((c, i) => (
              <Reveal key={c.label} delay={0.1 + i * 0.1} x={40} y={0}>
                <a
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="clip-panel group relative flex items-center justify-between bg-hull/80 p-6 ring-1 ring-inset ring-frost/10 transition hover:bg-holo/10 hover:ring-holo/50"
                >
                  <span>
                    <span className="hud-label block">{c.label}</span>
                    <span className="mt-2 block font-display text-lg font-bold text-frost transition group-hover:text-holo">{c.value}</span>
                  </span>
                  <span aria-hidden className="text-2xl text-ember transition group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
                </a>
              </Reveal>
            ))}
            <Reveal delay={0.4} className="mt-2 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-frost/50">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-400" />
                <span className="relative size-2 rounded-full bg-emerald-400" />
              </span>
              Channel open · usually replies within a day
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
