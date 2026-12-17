import { describe, expect, it } from "vitest";
import { ASSUMPTIONS } from "./assumptions";
import { COMMITTED_DISCOUNT } from "@/lib/pricing/models";

describe("committed capacity assumption", () => {
  it("is the flat 20% the brief specifies, in one place", () => {
    expect(ASSUMPTIONS.committedDiscount).toBe(0.2);
    expect(COMMITTED_DISCOUNT).toBe(ASSUMPTIONS.committedDiscount);
  });
});
