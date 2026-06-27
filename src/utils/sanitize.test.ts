import { describe, it, expect } from "vitest";
import { sanitizeCampaignName } from "./sanitize";

describe("sanitizeCampaignName", () => {
  it("returns an empty string for empty input", () => {
    expect(sanitizeCampaignName("")).toBe("");
  });

  it("returns an empty string for falsy input", () => {
    // The function guards against undefined/null being passed in loosely typed code.
    expect(sanitizeCampaignName(undefined as unknown as string)).toBe("");
  });

  it("lowercases the result", () => {
    expect(sanitizeCampaignName("Summer")).toBe("summer");
  });

  it("replaces runs of whitespace with a single underscore", () => {
    expect(sanitizeCampaignName("summer   sale")).toBe("summer_sale");
  });

  it("trims leading and trailing whitespace before processing", () => {
    expect(sanitizeCampaignName("  launch  ")).toBe("launch");
  });

  it("strips characters that are not alphanumeric, underscore or hyphen", () => {
    expect(sanitizeCampaignName("Q4 Promo! (2026)")).toBe("q4_promo_2026");
  });

  it("preserves existing underscores and hyphens", () => {
    expect(sanitizeCampaignName("black-friday_deal")).toBe("black-friday_deal");
  });

  it("collapses tabs and newlines into underscores", () => {
    expect(sanitizeCampaignName("new\tyear\ncampaign")).toBe("new_year_campaign");
  });

  it("removes emoji and unicode symbols entirely", () => {
    expect(sanitizeCampaignName("Sale 🎉 Now")).toBe("sale__now");
  });
});
