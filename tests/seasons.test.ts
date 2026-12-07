import { describe, expect, it } from "vitest";
import { capitalizeSeasonLabel } from "@/lib/seasons";

describe("anime season labels", () => {
  it("capitalizes season names and keeps the year numeric", () => {
    expect(capitalizeSeasonLabel("spring 1998")).toBe("Spring 1998");
    expect(capitalizeSeasonLabel("FALL 2002")).toBe("Fall 2002");
    expect(capitalizeSeasonLabel("winter")).toBe("Winter");
  });

  it("returns null for missing or blank seasons", () => {
    expect(capitalizeSeasonLabel(null)).toBeNull();
    expect(capitalizeSeasonLabel(undefined)).toBeNull();
    expect(capitalizeSeasonLabel("   ")).toBeNull();
  });

  it("does not rewrite a year-only movie season", () => {
    expect(capitalizeSeasonLabel("2014")).toBe("2014");
  });
});
