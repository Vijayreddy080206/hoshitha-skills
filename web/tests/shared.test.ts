import { describe, expect, it } from "vitest";
import { formatIndianMobile, normalizeIndianMobile } from "@/shared/phone";
import { lineExtras, shippingFor } from "@/shared/pricing";
import { NEXT_STATUS } from "@/shared/orders";

describe("mobile numbers", () => {
  it("accepts the ways people type an Indian mobile", () => {
    for (const typed of ["98765 43210", "+91-98765-43210", "098765 43210", "919876543210", "+91 9876543210"]) expect(normalizeIndianMobile(typed)).toBe("+919876543210");
  });
  it("refuses landlines, short numbers and numbers not starting 6–9", () => {
    for (const typed of ["12345", "04423456789", "5876543210", "98765 4321"]) expect(normalizeIndianMobile(typed)).toBeNull();
  });
  it("shows numbers the way Indians read them", () => {
    expect(formatIndianMobile("+919876543210")).toBe("+91 98765 43210");
  });
});

describe("price rules", () => {
  it("ships free from ₹4,000, ₹250 below, nothing for an empty bag", () => {
    expect(shippingFor(0)).toBe(0);
    expect(shippingFor(3999)).toBe(250);
    expect(shippingFor(4000)).toBe(0);
  });
  it("adds stitching and gift wrap", () => {
    expect(lineExtras({})).toBe(0);
    expect(lineExtras({ stitching: true, giftWrap: true })).toBe(900 + 149);
  });
});

describe("order journey", () => {
  it("never skips a step and never comes back from cancelled", () => {
    expect(NEXT_STATUS.placed).not.toContain("shipped");
    expect(NEXT_STATUS.cancelled).toEqual([]);
    expect(NEXT_STATUS.delivered).toEqual(["returned"]);
  });
});
