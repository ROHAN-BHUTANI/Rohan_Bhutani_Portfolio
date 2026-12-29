import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Stage from "@/components/Stage";
import Scene from "@/components/Scene";
import Film from "@/components/Film";
import Curtain from "@/components/Curtain";
import Nav from "@/components/Nav";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb", display: "swap" });

export const metadata: Metadata = {
  title: "Rohan Bhutani | Software Engineer",
  description: "Rohan Bhutani, software engineer focused on backend systems, data and applied ML. Go, Python, Raft, FastAPI.",
  openGraph: {
    title: "Rohan Bhutani | Software Engineer",
    description: "Backend systems, data and applied ML. Go, Python, Raft, FastAPI. B.Tech CSE, class of 2027.",
    type: "website",
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-tone="light" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="bg-bg font-sans text-fg antialiased">
        <noscript><style>{`.curtain{display:none!important}`}</style></noscript>
        <a href="#about" className="skip-link sr-only z-[120] rounded-full bg-accent px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <Stage />
        <Scene />
        <Film />
        <Nav />
        <main>{children}</main>
        <Curtain />
      </body>
    </html>
  );
}
