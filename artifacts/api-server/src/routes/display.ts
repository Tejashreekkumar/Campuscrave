import { Router } from "express";
import { db, ordersTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/ready-orders", async (req, res) => {
  try {
    const readyOrders = await db.select().from(ordersTable).where(eq(ordersTable.status, "ready"));
    const result = await Promise.all(readyOrders.map(async (o) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, o.userId));
      return { tokenNumber: o.tokenNumber, userName: user?.name ?? "Unknown" };
    }));
    return res.json(result);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
