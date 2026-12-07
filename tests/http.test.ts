import { describe, expect, it } from "vitest";
import { describeFetchError, firstOk } from "@/lib/http";

describe("catalog HTTP helpers", () => {
  it("classifies timeout and network failures", () => {
    expect(describeFetchError(new DOMException("Aborted", "AbortError"))).toBe("The catalog timed out");
    expect(describeFetchError(new TypeError("Failed to fetch"))).toBe(
      "The catalog could not be reached from the browser",
    );
  });

  it("returns the first successful catalog result", async () => {
    const result = await firstOk([
      Promise.resolve({ ok: false as const, error: "Jikan: The catalog timed out" }),
      Promise.resolve({ ok: true as const, data: ["Naruto"] }),
    ]);
    expect(result).toEqual({ ok: true, data: ["Naruto"] });
  });
});
