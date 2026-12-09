import "server-only";
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import type { DB } from "@/database";
import { address, auditLog, cartItem, measurement, order, orderEvent, orderItem, product, type LineOptions, type MeasurementSnapshot } from "@/database/schema";
import { isSaree, productBySlug } from "@/shared/catalog";
import { MEASURES } from "@/shared/india";
import { isPlaceholderEmail } from "@/shared/phone";
import { lineExtras, paise, shippingFor } from "@/shared/pricing";
import { CUSTOMER_CAN_CANCEL, NEXT_STATUS, type OrderStatus } from "@/shared/orders";
import { UserError } from "@/backend/result";
import { checkoutInput, statusInput } from "@/backend/validation";
import { queueOrderMessages } from "@/backend/services/notifications";
import { toProduct } from "@/backend/services/products";

/**
 * The rules of an order — placing it, moving it along, cancelling it.
 * Plain functions that take the database: the website's actions call them after checking
 * who is asking, and the tests call them directly (tests/orders.test.ts).
 */

export type Buyer = { id: string; name: string; email: string; phone: string | null };

/**
 * Place an order (cash on delivery), all in one database transaction:
 *   1. the same checkout sent twice returns the first order (idempotency key);
 *   2. prices come from the database, never from the browser;
 *   3. each piece's stock is taken with a guarded update — if two customers reach the last
 *      saree at once, only one gets it, and the other is told kindly;
 *   4. the order keeps a snapshot of the address, prices and measurements;
 *   5. the saved bag is emptied;
 *   6. her "thank you" SMS and email are queued with it (services/notifications.ts).
 */
export async function placeOrder(db: DB, buyer: Buyer, input: unknown) {
  const data = checkoutInput.parse(input);

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ number: order.number, total: order.totalPaise })
      .from(order)
      .where(and(eq(order.userId, buyer.id), eq(order.idempotencyKey, data.idempotencyKey)))
      .limit(1);
    if (existing) return { number: existing.number, total: existing.total, fresh: false };

    const [ship] = await tx.select().from(address).where(and(eq(address.id, data.addressId), eq(address.userId, buyer.id))).limit(1);
    if (!ship) throw new UserError("Please choose a delivery address.", "addressId");

    // merge repeated slugs, check every choice against the catalogue
    const lines = new Map<string, (typeof data.lines)[number]>();
    for (const l of data.lines) {
      const prev = lines.get(l.slug);
      lines.set(l.slug, prev ? { ...l, qty: Math.min(10, prev.qty + l.qty) } : l);
    }

    let measure: MeasurementSnapshot | null = null;
    if ([...lines.values()].some((l) => l.stitching)) {
      if (!data.measurementId) throw new UserError("Please choose your blouse measurements for stitching.", "measurementId");
      const [m] = await tx.select().from(measurement).where(and(eq(measurement.id, data.measurementId), eq(measurement.userId, buyer.id))).limit(1);
      if (!m) throw new UserError("Please choose your blouse measurements for stitching.", "measurementId");
      measure = { label: m.label, notes: m.notes, ...Object.fromEntries(MEASURES.map((k) => [k.key, m[k.key] == null ? null : (m[k.key] as number) / 10])) };
    }

    const rows = await tx.select().from(product).where(inArray(product.slug, [...lines.keys()]));
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    const items: Omit<typeof orderItem.$inferInsert, "orderId">[] = [];
    let subtotal = 0;
    let extras = 0;

    for (const l of lines.values()) {
      const row = bySlug.get(l.slug);
      // a launch piece's words come from the catalogue; an added piece's from its own row
      const info = productBySlug(l.slug) ?? (row?.added ? toProduct(row) : undefined);
      if (!row || !info || !row.active || row.deletedAt) throw new UserError(`${info?.name ?? "A piece in your bag"} is no longer available. Please remove it from your bag.`);
      const saree = isSaree(info);
      if (!saree && (!l.size || !info.sizes?.includes(l.size))) throw new UserError(`Please choose a size for ${info.name}.`);
      const blouse = l.blouse ?? "with";
      const options: LineOptions = saree ? { blouse, stitching: !!l.stitching && blouse === "with", giftWrap: l.giftWrap } : { size: l.size, giftWrap: l.giftWrap };

      // take the stock — only if there is enough of it
      const taken = await tx
        .update(product)
        .set({ stock: sql`${product.stock} - ${l.qty}` })
        .where(and(eq(product.id, row.id), gte(product.stock, l.qty)))
        .returning({ stock: product.stock });
      if (!taken.length) throw new UserError(row.stock > 0 ? `Only ${row.stock} of ${info.name} left — please lower the quantity.` : `${info.name} has just found a home with someone else. Please remove it from your bag.`);

      const lineExtra = paise(lineExtras(options));
      subtotal += row.pricePaise * l.qty;
      extras += lineExtra * l.qty;
      items.push({ productId: row.id, slug: row.slug, name: row.name, unitPricePaise: row.pricePaise, extrasPaise: lineExtra, qty: l.qty, options, measurements: options.stitching ? measure : null });
    }

    const shipping = paise(shippingFor((subtotal + extras) / 100));
    // both drivers (embedded and server Postgres) answer with { rows }
    const seq = (await tx.execute(sql`select nextval('order_number_seq')::int as n`)) as unknown as { rows: { n: number }[] };
    const [o] = await tx
      .insert(order)
      .values({
        number: `HB-${seq.rows[0].n}`,
        userId: buyer.id,
        paymentMethod: "cod",
        subtotalPaise: subtotal,
        extrasPaise: extras,
        shippingPaise: shipping,
        totalPaise: subtotal + extras + shipping,
        contactPhone: buyer.phone ?? ship.phone,
        contactEmail: isPlaceholderEmail(buyer.email) ? null : buyer.email,
        shipTo: { fullName: ship.fullName, phone: ship.phone, line1: ship.line1, line2: ship.line2, landmark: ship.landmark, city: ship.city, state: ship.state, pincode: ship.pincode },
        note: data.note ?? null,
        idempotencyKey: data.idempotencyKey,
      })
      .returning();
    await tx.insert(orderItem).values(items.map((i) => ({ ...i, orderId: o.id })));
    await tx.insert(orderEvent).values({ orderId: o.id, status: "placed", note: "Order placed · cash on delivery", actorId: buyer.id });
    await tx.delete(cartItem).where(eq(cartItem.userId, buyer.id));
    await queueOrderMessages(tx, o, "placed");
    return { number: o.number, total: o.totalPaise, fresh: true };
  });
}

/** Put every piece of an order back on the shelf (a cancellation or a return). */
async function restock(tx: Parameters<Parameters<DB["transaction"]>[0]>[0], orderId: string) {
  const items = await tx.select().from(orderItem).where(eq(orderItem.orderId, orderId));
  for (const i of items) if (i.productId) await tx.update(product).set({ stock: sql`${product.stock} + ${i.qty}` }).where(eq(product.id, i.productId));
}

/**
 * Staff move an order on. Only the real path of a parcel is allowed (shared/orders.ts).
 * Cancelling or a return puts the pieces back in stock; delivery marks cash on delivery as paid.
 * The customer's SMS and email for the new step are queued in the same transaction (the staff
 * note stays in our own history — it is never sent to her).
 */
export async function setOrderStatus(db: DB, staffId: string, input: unknown) {
  const d = statusInput.parse(input);
  await db.transaction(async (tx) => {
    const [o] = await tx.select().from(order).where(eq(order.number, d.number)).limit(1).for("update");
    if (!o) throw new UserError("Order not found.");
    if (!NEXT_STATUS[o.status].includes(d.status)) throw new UserError(`An order that is ${o.status} cannot become ${d.status}.`);
    if (d.status === "cancelled" || d.status === "returned") await restock(tx, o.id);
    const [now] = await tx
      .update(order)
      .set({
        status: d.status,
        paymentStatus: d.status === "delivered" && o.paymentMethod === "cod" ? "paid" : d.status === "returned" && o.paymentStatus === "paid" ? "refunded" : o.paymentStatus,
        trackingUrl: d.trackingUrl ? d.trackingUrl : o.trackingUrl,
      })
      .where(eq(order.id, o.id))
      .returning();
    await queueOrderMessages(tx, now, d.status);
    await tx.insert(orderEvent).values({ orderId: o.id, status: d.status, note: d.note || null, actorId: staffId });
    await tx.insert(auditLog).values({ actorId: staffId, action: "order.status", entity: "order", entityId: o.number, data: { from: o.status, to: d.status, note: d.note } });
  });
}

/** A customer cancels her own order — only until we have confirmed it with her. */
export async function cancelOwnOrder(db: DB, customerId: string, number: string) {
  await db.transaction(async (tx) => {
    const [o] = await tx.select().from(order).where(eq(order.number, number)).limit(1).for("update");
    if (!o || o.userId !== customerId) throw new UserError("We could not find that order.");
    if (!CUSTOMER_CAN_CANCEL.includes(o.status as OrderStatus))
      throw new UserError("This order is already being prepared, so it can no longer be cancelled here. Please message us on WhatsApp and we will help.");
    await restock(tx, o.id);
    const [now] = await tx.update(order).set({ status: "cancelled" }).where(eq(order.id, o.id)).returning();
    await tx.insert(orderEvent).values({ orderId: o.id, status: "cancelled", note: "Cancelled by the customer", actorId: customerId });
    await queueOrderMessages(tx, now, "cancelled", "This was done at your request");
  });
}

/**
 * A customer's orders for her account page, newest first: what she paid, where it is, how
 * many pieces, and its finest piece (for its picture and name).
 */
export async function listOrders(db: DB, userId: string, limit = 50) {
  const rows = await db
    .select({ id: order.id, number: order.number, status: order.status, totalPaise: order.totalPaise, createdAt: order.createdAt })
    .from(order)
    .where(eq(order.userId, userId))
    .orderBy(desc(order.createdAt))
    .limit(limit);
  if (!rows.length) return [];
  const items = await db
    .select({ orderId: orderItem.orderId, slug: orderItem.slug, qty: orderItem.qty })
    .from(orderItem)
    .where(inArray(orderItem.orderId, rows.map((r) => r.id)))
    // the finest piece leads: its picture and name stand for the order
    .orderBy(desc(orderItem.unitPricePaise), asc(orderItem.slug));
  return rows.map((r) => {
    const mine = items.filter((i) => i.orderId === r.id);
    return {
      number: r.number,
      status: r.status as OrderStatus,
      totalPaise: r.totalPaise,
      createdAt: r.createdAt.toISOString(),
      pieces: mine.reduce((n, i) => n + i.qty, 0),
      firstSlug: mine[0]?.slug ?? "",
    };
  });
}
