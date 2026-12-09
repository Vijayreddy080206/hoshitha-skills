import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/database/schema";
import { seedCatalogue } from "@/database/seed";
import type { DB } from "@/database";

/** A fresh shop for each test: an in-memory PostgreSQL with every migration applied and the catalogue seeded. */
export async function freshShop() {
  const client = new PGlite();
  const db = drizzle(client, { schema }) as unknown as DB;
  await migrate(db as never, { migrationsFolder: "src/database/migrations" });
  await seedCatalogue(db);
  return { db, close: () => client.close() };
}

let n = 0;
/** a customer with a delivery address (and optional blouse measurements) */
export async function customer(db: DB, opts: { measurements?: boolean } = {}) {
  n++;
  const id = `test-user-${n}`;
  const phone = `+9190000${String(n).padStart(5, "0")}`;
  await db.insert(schema.user).values({ id, name: `Customer ${n}`, email: `c${n}@example.com`, phoneNumber: phone, phoneNumberVerified: true });
  const [addr] = await db
    .insert(schema.address)
    .values({ userId: id, fullName: `Customer ${n}`, phone, line1: "12 Temple Street", city: "Chennai", state: "Tamil Nadu", pincode: "600004", isDefault: true })
    .returning();
  let measurementId: string | undefined;
  if (opts.measurements) {
    const [m] = await db.insert(schema.measurement).values({ userId: id, label: "My blouse", bust: 360, waist: 305, isDefault: true }).returning();
    measurementId = m.id;
  }
  return { buyer: { id, name: `Customer ${n}`, email: `c${n}@example.com`, phone }, addressId: addr.id, measurementId };
}

export const key = () => crypto.randomUUID();
