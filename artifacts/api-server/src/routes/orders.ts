import { Router } from "express";
import { db, ordersTable, menuTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

async function getNextToken(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = await db.select().from(ordersTable).where(
    eq(ordersTable.status, ordersTable.status)
  );
  const todayCount = todayOrders.filter(o => new Date(o.createdAt) >= today).length;
  return (todayCount % 99) + 1;
}

router.get("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) return res.status(401).json({ error: "User not found" });

    const { status } = req.query;

    let orders;
    if (user.role === "student") {
      orders = await db.select().from(ordersTable)
        .where(eq(ordersTable.userId, userId))
        .orderBy(desc(ordersTable.createdAt));
    } else {
      orders = await db.select().from(ordersTable)
        .orderBy(desc(ordersTable.createdAt));
    }

    if (status) {
      orders = orders.filter(o => o.status === status);
    }

    const result = await Promise.all(orders.map(async (o) => {
      const orderUser = await db.select().from(usersTable).where(eq(usersTable.id, o.userId));
      return {
        id: o.id,
        userId: o.userId,
        userName: orderUser[0]?.name ?? "Unknown",
        items: o.items as any[],
        totalPrice: o.totalPrice,
        status: o.status,
        tokenNumber: o.tokenNumber,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      };
    }));

    return res.json(result);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { items, paymentMethod } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Items required" });
    }

    let totalPrice = 0;
    const enrichedItems = [];
    for (const item of items) {
      const [menuItem] = await db.select().from(menuTable).where(eq(menuTable.id, item.menuItemId));
      if (!menuItem) return res.status(400).json({ error: `Menu item ${item.menuItemId} not found` });
      if (!menuItem.available) return res.status(400).json({ error: `${menuItem.name} is not available` });
      const itemTotal = menuItem.price * item.quantity;
      totalPrice += itemTotal;
      enrichedItems.push({ menuItemId: item.menuItemId, quantity: item.quantity, itemName: menuItem.name, itemPrice: menuItem.price });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (paymentMethod === "wallet") {
      if (user.walletBalance < totalPrice) {
        return res.status(400).json({ error: "Insufficient wallet balance" });
      }
      await db.update(usersTable).set({ walletBalance: user.walletBalance - totalPrice }).where(eq(usersTable.id, userId));
    }

    const tokenNumber = await getNextToken();
    const [order] = await db.insert(ordersTable).values({
      userId,
      items: enrichedItems,
      totalPrice,
      status: "waiting",
      tokenNumber,
      paymentMethod: paymentMethod || "cash",
    }).returning();

    return res.status(201).json({
      id: order.id,
      userId: order.userId,
      userName: user.name,
      items: order.items as any[],
      totalPrice: order.totalPrice,
      status: order.status,
      tokenNumber: order.tokenNumber,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt.toISOString(),
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get("/:orderId", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, parseInt(req.params.orderId)));
    if (!order) return res.status(404).json({ error: "Order not found" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId));
    return res.json({
      id: order.id,
      userId: order.userId,
      userName: user?.name ?? "Unknown",
      items: order.items as any[],
      totalPrice: order.totalPrice,
      status: order.status,
      tokenNumber: order.tokenNumber,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt.toISOString(),
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.patch("/:orderId/status", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { status } = req.body;
    const [order] = await db.update(ordersTable)
      .set({ status })
      .where(eq(ordersTable.id, parseInt(req.params.orderId)))
      .returning();
    if (!order) return res.status(404).json({ error: "Order not found" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId));
    return res.json({
      id: order.id,
      userId: order.userId,
      userName: user?.name ?? "Unknown",
      items: order.items as any[],
      totalPrice: order.totalPrice,
      status: order.status,
      tokenNumber: order.tokenNumber,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt.toISOString(),
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
