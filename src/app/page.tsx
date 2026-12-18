"use client";
import { useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Ambience } from "@/components/Ambience";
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
  const [rush, setRush] = useState(true);

  return (
    <>
      <LoadingScreen onDone={() => { setReady(true); setTimeout(() => setRush(false), 700); }} />
      <Ambience rush={rush} />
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
