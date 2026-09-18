import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";

import { env } from "@/env";

import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: env.NEXT_PUBLIC_APP_NAME,
  description: "General Assembly Hub — gather in purpose, grow in spirit",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body
        style={{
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
