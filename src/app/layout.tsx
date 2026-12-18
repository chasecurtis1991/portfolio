import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { twMerge } from "tailwind-merge";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Chase Curtis · Frontend Engineer",
  description: "Chase Curtis builds fast, animated, production-ready web apps with React and TypeScript. Available for hire.",
  metadataBase: new URL("https://chasecurtis.com"),
  openGraph: {
    title: "Chase Curtis · Frontend Engineer",
    description: "Interfaces people remember. React, TypeScript, motion.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#04060b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={twMerge(sans.variable, display.variable, mono.variable, "bg-void font-sans text-frost antialiased")}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
