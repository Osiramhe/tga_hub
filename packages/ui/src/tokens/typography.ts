/**
 * Typography system — display serif + modern sans pairing
 */
export const typography = {
  fontFamily: {
    display: '"Cormorant Garamond", "Georgia", "Times New Roman", serif',
    body: '"DM Sans", system-ui, -apple-system, sans-serif',
    accent: '"Cormorant Garamond", "Georgia", serif',
  },
  fontSize: {
    displayXl: { size: "3rem", lineHeight: "1.1", letterSpacing: "-0.02em" },
    displayLg: { size: "2.5rem", lineHeight: "1.15", letterSpacing: "-0.02em" },
    h1: { size: "2rem", lineHeight: "1.2", letterSpacing: "-0.01em" },
    h2: { size: "1.5rem", lineHeight: "1.3", letterSpacing: "-0.01em" },
    h3: { size: "1.25rem", lineHeight: "1.4", letterSpacing: "0" },
    bodyLg: { size: "1.125rem", lineHeight: "1.65", letterSpacing: "0" },
    bodyMd: { size: "1rem", lineHeight: "1.6", letterSpacing: "0" },
    bodySm: { size: "0.875rem", lineHeight: "1.5", letterSpacing: "0.01em" },
    caption: { size: "0.75rem", lineHeight: "1.4", letterSpacing: "0.02em" },
    overline: { size: "0.6875rem", lineHeight: "1.4", letterSpacing: "0.14em" },
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export type TypographyToken = typeof typography;
