/**
 * General Assembly Hub — 2026 Campaign Palette
 * Premium · Cinematic · Editorial
 */
export const colors = {
  /** Primary dark — obsidian & burgundy editorial backgrounds */
  obsidian: "#090807",
  burgundy: {
    950: "#090807",
    900: "#240D0D",
    800: "#3A1515",
    700: "#4A1A1A",
  },
  /** Campaign accent red — primary CTAs */
  campaign: {
    red: "#A51F25",
    redHover: "#8B1A1F",
    redSoft: "rgba(165, 31, 37, 0.12)",
  },
  /** Warm ivory — light surfaces & inverse text on dark */
  ivory: {
    warm: "#F4EBDD",
    50: "#F4EBDD",
    100: "#F4EBDD",
    200: "#E8DFD0",
    300: "#D9CFC0",
    400: "#C4B8A8",
  },
  /** Gold accents — restrained, never dominant */
  gold: {
    antique: "#C9A24A",
    bright: "#E5C76B",
    muted: "#8F7537",
    100: "#F5EDD8",
    200: "#E8D5A3",
    300: "#E5C76B",
    400: "#C9A24A",
    500: "#8F7537",
    600: "#6B5A28",
  },
  /** Neutral mist — secondary text & borders on light */
  mist: {
    100: "#E4E0DA",
    200: "#C8C2BA",
    300: "#A8A098",
    400: "#887F78",
    500: "#6B635C",
  },
  /** Legacy midnight alias — maps to obsidian/burgundy scale */
  midnight: {
    950: "#090807",
    900: "#240D0D",
    800: "#3A1515",
    700: "#4A1A1A",
    600: "#5C2222",
  },
  /** Legacy sage — muted secondary accent */
  sage: {
    200: "#C5D4C0",
    300: "#A8B5A0",
    400: "#8B9A8B",
    500: "#6E7D6E",
  },
  /** Legacy wine — deep emphasis */
  wine: {
    400: "#A51F25",
    500: "#8B1A1F",
    600: "#240D0D",
  },
  /** Semantic */
  semantic: {
    success: "#3D7A5F",
    successSoft: "#E8F3ED",
    error: "#A51F25",
    errorSoft: "#F9EDED",
    warning: "#C9A24A",
    warningSoft: "#F5EDD8",
  },
} as const;

export type ColorToken = typeof colors;
