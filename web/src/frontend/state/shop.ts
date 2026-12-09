"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BagLine } from "@/shared/bag";

/**
 * The bag and wishlist in the browser. For a signed-in customer they are mirrored to the
 * server (see components/account/CartSync), so the same bag follows her to every device.
 */

export type { BagLine };

export { SHIPPING, STITCHING_PRICE, GIFT_WRAP_PRICE } from "@/shared/pricing";

type ShopState = {
  bag: BagLine[];
  wishlist: string[];
  bagOpen: boolean;
  /**
   * Goes up by one each time she presses "Add to bag" — and only then. The jasmine shower
   * watches this, so restoring a saved bag (a reload, a return visit, signing in) never
   * sets it off. Not saved between visits.
   */
  blessings: number;
  addToBag: (line: Omit<BagLine, "qty">) => void;
  removeFromBag: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  toggleWish: (slug: string) => void;
  setBagOpen: (open: boolean) => void;
  /** replace both at once (after merging with the server, or on sign-out) */
  replaceAll: (bag: BagLine[], wishlist: string[]) => void;
};

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      bag: [],
      wishlist: [],
      bagOpen: false,
      blessings: 0,
      addToBag: (line) =>
        set((s) => {
          const existing = s.bag.find((b) => b.slug === line.slug);
          const blessings = s.blessings + 1;
          if (existing) return { bag: s.bag.map((b) => (b.slug === line.slug ? { ...b, ...line, qty: b.qty + 1 } : b)), bagOpen: true, blessings };
          return { bag: [...s.bag, { ...line, qty: 1 }], bagOpen: true, blessings };
        }),
      removeFromBag: (slug) => set((s) => ({ bag: s.bag.filter((b) => b.slug !== slug) })),
      setQty: (slug, qty) => set((s) => ({ bag: s.bag.map((b) => (b.slug === slug ? { ...b, qty: Math.max(1, qty) } : b)) })),
      toggleWish: (slug) =>
        set((s) => ({ wishlist: s.wishlist.includes(slug) ? s.wishlist.filter((x) => x !== slug) : [...s.wishlist, slug] })),
      setBagOpen: (bagOpen) => set({ bagOpen }),
      replaceAll: (bag, wishlist) => set({ bag, wishlist }),
    }),
    { name: "hb-shop", skipHydration: true, partialize: (s) => ({ bag: s.bag, wishlist: s.wishlist }) },
  ),
);
