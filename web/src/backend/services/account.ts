import "server-only";
import { and, count, eq, inArray } from "drizzle-orm";
import type { DB } from "@/database";
import { auditLog, newsletterSubscriber, order, user } from "@/database/schema";
import { IN_PROGRESS } from "@/shared/orders";
import { UserError } from "@/backend/result";
import { newsletterInput } from "@/backend/validation";

/**
 * Account-level rules that are not part of signing in.
 */

/**
 * A customer deletes her account. Her sessions, addresses, measurements, bag and wishlist go
 * with it. Past orders stay in the shop's books (as accounting law requires) but are no longer
 * linked to her. Refused while an order is still on its way, so nothing is left without an owner.
 */
export async function deleteAccount(db: DB, userId: string) {
  await db.transaction(async (tx) => {
    const [{ n }] = await tx
      .select({ n: count() })
      .from(order)
      .where(and(eq(order.userId, userId), inArray(order.status, IN_PROGRESS)));
    if (n > 0) throw new UserError("You have an order on its way. Once it has arrived you can delete your account — or message us and we will help.");
    await tx.insert(auditLog).values({ actorId: null, action: "account.deleted", entity: "user", entityId: userId });
    await tx.delete(user).where(eq(user.id, userId));
  });
}

/** Someone joins the newsletter (the footer form). Joining again simply re-activates the address. */
export async function subscribeToNewsletter(db: DB, input: unknown) {
  const { email, company } = newsletterInput.parse(input);
  if (company) return; // the hidden field was filled: a bot — say thank you, store nothing
  await db
    .insert(newsletterSubscriber)
    .values({ email })
    .onConflictDoUpdate({ target: newsletterSubscriber.email, set: { unsubscribedAt: null } });
}
