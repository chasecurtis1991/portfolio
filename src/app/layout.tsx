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
  twitter: {
    card: "summary_large_image",
    title: "Chase Curtis · Frontend Engineer",
    description: "Interfaces people remember. React, TypeScript, motion.",
  },
};

export const viewport: Viewport = { themeColor: "#f4f5f6" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={twMerge(sans.variable, display.variable, mono.variable, "bg-paper font-sans text-ink antialiased")}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
