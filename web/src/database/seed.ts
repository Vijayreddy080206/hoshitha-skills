import { PRODUCTS } from "@/shared/catalog";
import type { DB } from "./index";
import { product } from "./schema";

/**
 * Every piece in the storefront catalogue gets a row (price in paise, opening stock).
 * Existing rows are never overwritten — once staff change a price or stock in the back
 * office, that is the truth. New pieces added to the catalogue appear automatically.
 */
export async function seedCatalogue(db: DB) {
  await db
    .insert(product)
    .values(
      PRODUCTS.map((p, i) => ({
        slug: p.slug,
        name: p.name,
        category: p.category,
        pricePaise: p.price * 100,
        stock: p.stock,
        sort: i,
      })),
    )
    .onConflictDoNothing({ target: product.slug });
}
