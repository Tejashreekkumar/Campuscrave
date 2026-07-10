import { Router } from "express";
import { db, feedbackTable, menuTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { itemId } = req.query;
    let feedbackRows;
    if (itemId) {
      feedbackRows = await db.select().from(feedbackTable).where(eq(feedbackTable.menuItemId, parseInt(itemId as string)));
    } else {
      feedbackRows = await db.select().from(feedbackTable);
    }
    const result = await Promise.all(feedbackRows.map(async (f) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, f.userId));
      const [menuItem] = await db.select().from(menuTable).where(eq(menuTable.id, f.menuItemId));
      return {
        id: f.id,
        userId: f.userId,
        userName: user?.name ?? "Unknown",
        menuItemId: f.menuItemId,
        menuItemName: menuItem?.name ?? "Unknown",
        rating: f.rating,
        comment: f.comment ?? "",
        createdAt: f.createdAt.toISOString(),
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
    const { menuItemId, rating, comment } = req.body;
    const [f] = await db.insert(feedbackTable).values({ userId, menuItemId, rating, comment }).returning();
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const [menuItem] = await db.select().from(menuTable).where(eq(menuTable.id, menuItemId));
    return res.status(201).json({
      id: f.id, userId: f.userId, userName: user?.name ?? "Unknown",
      menuItemId: f.menuItemId, menuItemName: menuItem?.name ?? "Unknown",
      rating: f.rating, comment: f.comment ?? "", createdAt: f.createdAt.toISOString(),
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
