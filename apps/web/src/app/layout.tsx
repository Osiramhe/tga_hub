import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface font-body-md text-body-md text-on-surface selection:bg-secondary selection:text-on-secondary min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
