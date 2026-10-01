/** Normalize to E.164-style digits for duplicate detection (+2348012345678). */
export function normalizePhone(countryCode: string, nationalNumber: string): string {
  const cc = countryCode.replace(/\D/g, "").replace(/^0+/, "");
  let national = nationalNumber.replace(/\D/g, "");
  if (national.startsWith("0")) {
    national = national.slice(1);
  }
  return `+${cc}${national}`;
}

export function isPlausiblePhone(normalized: string): boolean {
  const digits = normalized.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}
