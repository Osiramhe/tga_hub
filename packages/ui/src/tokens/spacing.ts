/**
 * 8pt spacing system — all values are multiples of 8px
 */
export const spacing = {
  0: "0",
  1: "8px",
  2: "16px",
  3: "24px",
  4: "32px",
  5: "40px",
  6: "48px",
  7: "56px",
  8: "64px",
  10: "80px",
  12: "96px",
  16: "128px",
  20: "160px",
} as const;

export type SpacingToken = keyof typeof spacing;
