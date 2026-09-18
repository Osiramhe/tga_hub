import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The General Assembly 2026 | More Than Conquerors",
  description:
    "The official digital hub for Koinonia's The General Assembly 2026 — 18–22 November 2026. Register, invite, watch and stay updated.",
  openGraph: {
    title: "The General Assembly 2026",
    description: "More Than Conquerors · Romans 8:37 · 18–22 November 2026",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable}`}>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-surface-container-lowest text-on-surface font-body-md text-body-md selection:bg-primary selection:text-on-primary min-h-screen antialiased"
        style={{
          ["--gah-font-campaign" as string]: "var(--font-display), Georgia, serif",
          ["--gah-font-display" as string]: "var(--font-display), Georgia, serif",
          ["--gah-font-body" as string]: "var(--font-body), system-ui, sans-serif",
          ["--gah-font-accent" as string]: "var(--font-display), Georgia, serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
