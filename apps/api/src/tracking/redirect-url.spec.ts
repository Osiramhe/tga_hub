import { buildPublicGoUrl, normalizeDestination } from "./redirect-url";

describe("normalizeDestination", () => {
  const appUrl = "https://hub.example.com";

  it("allows same-site relative paths", () => {
    expect(normalizeDestination("/register", appUrl)).toBe("/register");
  });

  it("allows https external URLs when allowlist empty", () => {
    expect(normalizeDestination("https://example.com/path", appUrl)).toBe(
      "https://example.com/path",
    );
  });

  it("rejects javascript URLs", () => {
    expect(() => normalizeDestination("javascript:alert(1)", appUrl)).toThrow(/protocol/i);
  });

  it("rejects empty destination", () => {
    expect(() => normalizeDestination("   ", appUrl)).toThrow(/required/i);
  });
});

describe("buildPublicGoUrl", () => {
  it("builds /go slug path", () => {
    expect(buildPublicGoUrl("https://hub.example.com/", "ga-instagram-001")).toBe(
      "https://hub.example.com/go/ga-instagram-001",
    );
  });
});
