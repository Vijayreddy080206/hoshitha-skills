/** One line in the bag — the same shape in the browser (frontend/state/shop) and on the server (backend/actions/cart). */
export type BagLine = {
  slug: string;
  qty: number;
  /** sarees only */
  blouse?: "with" | "without";
  stitching?: boolean;
  /** lehengas only */
  size?: string;
  giftWrap: boolean;
};
