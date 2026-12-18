"use client";
import { useState } from "react";
import { BootSequence } from "@/components/BootSequence";
import { Starfield } from "@/components/Starfield";
import { Reticle } from "@/components/Reticle";
import { ScrollHud } from "@/components/ScrollHud";
import { HireBeacon } from "@/components/HireBeacon";
import { Nav } from "@/components/Nav";
import { Hero } from "@/sections/Hero";
import { Ticker } from "@/sections/Ticker";
import { Missions } from "@/sections/Missions";
import { Dossier } from "@/sections/Dossier";
import { Transmissions } from "@/sections/Transmissions";
import { Contact } from "@/sections/Contact";
import { Footer } from "@/sections/Footer";

export default function Home() {
  const [ready, setReady] = useState(false);
  const [warp, setWarp] = useState(true);

  return (
    <>
      <BootSequence onDone={() => { setReady(true); setTimeout(() => setWarp(false), 400); }} />
      <Starfield warp={warp} />
      <div aria-hidden className="scanlines pointer-events-none fixed inset-0 -z-10 opacity-40" />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,transparent_40%,#04060b_95%)]" />
      <Reticle />
      <ScrollHud />
      <Nav ready={ready} />
      <main>
        <Hero ready={ready} />
        <Ticker />
        <Missions />
        <Dossier />
        <Transmissions />
        <Contact />
      </main>
      <Footer />
      <HireBeacon />
    </>
  );
}
