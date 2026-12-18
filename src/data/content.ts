import type { StaticImageData } from "next/image";
import kanban from "@/assets/images/Kanban.png";
import katkam from "@/assets/images/katkam-landing-page.png";
import doecode from "@/assets/images/doecode-landing-page.png";
import valence from "@/assets/images/valence-landing-page.png";

// Everything a visitor reads lives here, so copy edits never touch components.
// Items marked VERIFY are carried from the old site or are guesses and need Chase's sign-off.

export const profile = {
  name: "Chase Curtis",
  callsign: "CURTIS//C",
  // VERIFY: title wording
  role: "Frontend Engineer",
  roles: ["Frontend Engineer", "React + TypeScript Developer", "UI Engineer", "Interface Builder"],
  // VERIFY: headline copy
  tagline: "I build interfaces people remember.",
  pitch:
    "I turn designs into fast, animated, production-ready web apps with React and TypeScript. If your product needs to feel as good as it works, open a channel.",
  available: true,
  // VERIFY: public contact address
  email: "chase@chasecurtis.com",
  links: {
    github: "https://github.com/chasecurtis1991",
    linkedin: "https://www.linkedin.com/in/chasecurtis/",
    x: "https://x.com/DatabaseChase",
  },
};

// Hero portrait. Set video (mp4/webm) and poster once the generated render exists.
// The video should play once: fade in, cross arms, smile, and hold on the last frame.
// Generated with ElevenLabs from Chase's reference photos (not a real photo).
export const portrait: { video: string | null; webm: string | null; width: number; height: number; poster: string | null; end: string | null } = {
  // stacked-alpha MP4: colour on top, matte underneath (see AlphaVideo)
  video: "/chase-intro-alpha.mp4",
  webm: "/chase-intro-alpha.webm",
  width: 1080,
  height: 1432,
  poster: "/chase-intro-start.webp",
  end: "/chase-intro-end.webp",
};

export type Mission = {
  code: string;
  title: string;
  client: string;
  year: string;
  summary: string;
  objectives: string[];
  stack: string[];
  link: string;
  linkLabel: string;
  image: StaticImageData;
};

// Old-site metrics (e.g. "sales +80%") were unsourced, so they are left out until Chase confirms real numbers.
export const missions: Mission[] = [
  {
    code: "M-01",
    title: "DOE CODE Search",
    client: "U.S. Department of Energy / OSTI",
    year: "2019",
    summary:
      "Search and discovery interface for DOE CODE, the Department of Energy's public software catalog.",
    objectives: [
      "Built the search results experience",
      "Responsive layout for desktop and mobile",
      "Shipped to a live federal site",
    ],
    stack: ["JavaScript", "HTML", "CSS"], // VERIFY
    link: "https://www.osti.gov/doecode",
    linkLabel: "Visit live site",
    image: doecode,
  },
  {
    code: "M-02",
    title: "Kanban Task Manager",
    client: "Personal build",
    year: "2024",
    summary: "A drag-and-drop task board with customizable columns and a clean, minimal UI.",
    objectives: [
      "Drag-and-drop between columns",
      "Customizable columns",
      "Minimal, focused interface",
    ],
    stack: ["React", "JavaScript"], // VERIFY
    link: "https://github.com/chasecurtis1991/todo-kanban",
    linkLabel: "View source",
    image: kanban,
  },
  {
    code: "M-03",
    title: "KatKam Storefront",
    client: "KatKam",
    year: "2022",
    summary: "Shopify e-commerce storefront and landing page for a social media creator's merch line.",
    objectives: [
      "Set up the Shopify store end to end",
      "Custom landing page for the brand",
      "Linked the store to social channels",
    ],
    stack: ["Shopify", "Liquid", "CSS"], // VERIFY
    link: "https://github.com/chasecurtis1991/KatKam-Shopify",
    linkLabel: "View source",
    image: katkam,
  },
  {
    code: "M-04",
    title: "Valence",
    client: "Valence",
    year: "2018",
    summary: "Landing page for an independent artist, from domain and hosting through launch.",
    objectives: [
      "Designed and built the landing page",
      "Handled domain and hosting setup",
      "Guided the client through launch",
    ],
    stack: ["HTML", "CSS", "JavaScript"], // VERIFY
    link: "https://github.com/chasecurtis1991/valence",
    linkLabel: "View source",
    image: valence,
  },
];

// VERIFY: loadout list
export const loadout = {
  core: ["React", "TypeScript", "Next.js", "JavaScript", "HTML", "CSS"],
  motion: ["Framer Motion", "Canvas", "CSS animation", "Tailwind CSS"],
  ops: ["Git & GitHub", "Vercel", "Shopify", "REST APIs"],
};

// VERIFY: carried from the old site
export const transmissions = [
  {
    from: "Tony Beery",
    rank: "Project Manager · KeyLogic",
    text: "Chase's ability to create seamless user experiences is unmatched. He took our complex product and transformed it into an intuitive and engaging user interface. We couldn't be happier.",
  },
  {
    from: "Brad Love",
    rank: "Senior Developer · McLeod Software",
    text: "Chase is a true frontend wizard. We're already seeing positive feedback from our customers.",
  },
  {
    from: "Kat",
    rank: "Creator · ItsKatKam",
    text: "Chase's work on our website has been nothing short of exceptional. He's a talented developer who is also a great communicator. We highly recommend him.",
  },
  {
    from: "Chris Nicolaou",
    rank: "Artist · Valence",
    text: "Chase is thorough and makes sure he does a great service by you. He helps you every step of the way and explains what it takes to make a website and what goes into it. I recommend him 100%!",
  },
];

export const offDuty = ["Gaming", "Music", "Reading", "Hockey", "MMA", "Cars"];
