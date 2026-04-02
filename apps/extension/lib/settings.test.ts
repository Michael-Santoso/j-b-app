import { describe, expect, it } from "vitest";
import { defaultSettings, normalizeSettings } from "./settings";

describe("normalizeSettings", () => {
  it("falls back to defaults when values are missing", () => {
    expect(normalizeSettings({})).toEqual(defaultSettings);
  });

  it("keeps a valid custom base url", () => {
    expect(
      normalizeSettings({
        autoMarkApplied: false,
        apiBaseUrl: "http://localhost:4000",
      }),
    ).toEqual({
      autoMarkApplied: false,
      apiBaseUrl: "http://localhost:4000",
    });
  });
});
