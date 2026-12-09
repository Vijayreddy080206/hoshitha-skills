"use server";

import { getDb } from "@/database";
import { requireViewer } from "@/backend/auth/session";
import { run } from "@/backend/result";
import { cancelOwnOrder, placeOrder as place } from "@/backend/services/orders";
import { sendMessagesSoon } from "@/backend/messaging/dispatch";

/** The checkout's "Place order" — the rules live in backend/services/orders.ts. */
export async function placeOrder(input: unknown) {
  return run(async () => {
    const v = await requireViewer();
    const db = await getDb();
    const r = await place(db, v, input);
    if (r.fresh) sendMessagesSoon();
    return { number: r.number };
  });
}

/** "Cancel this order" on the order page — allowed until we have confirmed it with her. */
export async function cancelMyOrder(number: string) {
  return run(async () => {
    const v = await requireViewer();
    const db = await getDb();
    await cancelOwnOrder(db, v.id, String(number).toUpperCase());
    sendMessagesSoon();
    return true;
  });
}
