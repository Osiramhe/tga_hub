/**
 * General Assembly Hub — Color Palette
 * Elegant · Premium · Spiritual · Cinematic
 */
export const colors = {
  /** Deep cosmic night — primary backgrounds */
  midnight: {
    950: "#060912",
    900: "#0B1020",
    800: "#121A32",
    700: "#1A2444",
    600: "#243056",
  },
  /** Warm ivory — light surfaces */
  ivory: {
    50: "#FDFCFA",
    100: "#FAF8F4",
    200: "#F3EFE8",
    300: "#E8E2D8",
    400: "#D4CCC0",
  },
  /** Sacred gold — premium accents & CTAs */
  gold: {
    100: "#F5EDD8",
    200: "#E8D5A3",
    300: "#D4BC7B",
    400: "#C9A962",
    500: "#B8924A",
    600: "#96753A",
  },
  /** Ethereal mist — secondary text & borders */
  mist: {
    100: "#E4E8EC",
    200: "#C8D0D8",
    300: "#A8B4C0",
    400: "#8898A8",
    500: "#6B7D8F",
  },
  /** Sage spirit — calm secondary accents */
  sage: {
    200: "#C5D4C0",
    300: "#A8B5A0",
    400: "#8B9A8B",
    500: "#6E7D6E",
  },
  /** Deep wine — rare emphasis moments */
  wine: {
    400: "#6B3A52",
    500: "#4A2C40",
    600: "#3A2233",
  },
  /** Semantic */
  semantic: {
    success: "#3D7A5F",
    successSoft: "#E8F3ED",
    error: "#9B4D4D",
    errorSoft: "#F9EDED",
    warning: "#B8924A",
    warningSoft: "#F5EDD8",
  },
} as const;

export type ColorToken = typeof colors;
