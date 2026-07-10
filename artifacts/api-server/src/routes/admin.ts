import { Router } from "express";
import { db, ordersTable, usersTable, menuTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const allOrders = await db.select().from(ordersTable);
    const allUsers = await db.select().from(usersTable);

    const totalRevenue = allOrders
      .filter(o => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const pendingOrders = allOrders.filter(o =>
      o.status === "waiting" || o.status === "preparing"
    ).length;

    const itemCounts: Record<string, number> = {};
    for (const order of allOrders) {
      const items = order.items as any[];
      for (const item of items) {
        itemCounts[item.itemName] = (itemCounts[item.itemName] || 0) + item.quantity;
      }
    }

    const popularItems = Object.entries(itemCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, orderCount]) => ({ name, orderCount }));

    return res.json({
      totalOrders: allOrders.length,
      totalRevenue,
      totalUsers: allUsers.length,
      pendingOrders,
      popularItems,
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get("/users", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const users = await db.select().from(usersTable);
    return res.json(users.map(u => ({
      id: u.id, name: u.name, email: u.email, role: u.role, walletBalance: u.walletBalance
    })));
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
