import { conversionRate } from "./analytics-math";

describe("conversionRate", () => {
  it("returns null when denominator is zero", () => {
    expect(conversionRate(5, 0)).toBeNull();
  });

  it("computes percentage to one decimal", () => {
    expect(conversionRate(1, 4)).toBe(25);
  });
});
