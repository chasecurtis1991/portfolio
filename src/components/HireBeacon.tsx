"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Floating "open a channel" beacon. Appears once the visitor scrolls past the hero,
 * hides while the contact section is on screen, so a call to action is always one tap away.
 */
export function HireBeacon() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    let contactVisible = false;
    const io = new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; update(); }, { threshold: 0.15 });
    if (contact) io.observe(contact);
    function update() { setShow(window.scrollY > window.innerHeight * 0.8 && !contactVisible); }
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => { io.disconnect(); window.removeEventListener("scroll", update); };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#contact"
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="clip-btn fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-ember px-5 py-3.5 font-display text-xs font-bold uppercase tracking-[0.2em] text-void shadow-[0_0_50px_-6px_#ff8a1f] md:bottom-8 md:right-8"
        >
          <span className="relative flex size-2.5">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-void" />
            <span className="relative size-2.5 rounded-full bg-void" />
          </span>
          Hire Chase
        </motion.a>
      )}
    </AnimatePresence>
  );
}
