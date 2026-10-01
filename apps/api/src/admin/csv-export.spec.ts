import { buildCsv, sanitizeCsvCell } from "./csv-export";

describe("sanitizeCsvCell", () => {
  it("prefixes formula-like values", () => {
    expect(sanitizeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });

  it("quotes values with commas", () => {
    expect(sanitizeCsvCell("Lagos, NG")).toBe('"Lagos, NG"');
  });
});

describe("buildCsv", () => {
  it("includes header row", () => {
    const csv = buildCsv(["id"], [["abc"]]);
    expect(csv).toContain("id");
    expect(csv).toContain("abc");
  });
});
