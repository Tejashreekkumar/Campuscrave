import { Router } from "express";
import { db, menuTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    let items;
    if (category) {
      items = await db.select().from(menuTable).where(eq(menuTable.category, category as any));
    } else {
      items = await db.select().from(menuTable);
    }
    return res.json(items.map(i => ({
      id: i.id,
      name: i.name,
      price: i.price,
      category: i.category,
      available: i.available,
      popular: i.popular,
      description: i.description ?? "",
    })));
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const { name, price, category, description } = req.body;
    const [item] = await db.insert(menuTable).values({ name, price, category, description }).returning();
    return res.status(201).json({
      id: item.id, name: item.name, price: item.price, category: item.category,
      available: item.available, popular: item.popular, description: item.description ?? ""
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put("/:itemId", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const { name, price, category, available, popular, description } = req.body;
    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (price !== undefined) updates.price = price;
    if (category !== undefined) updates.category = category;
    if (available !== undefined) updates.available = available;
    if (popular !== undefined) updates.popular = popular;
    if (description !== undefined) updates.description = description;
    const [item] = await db.update(menuTable).set(updates).where(eq(menuTable.id, parseInt(req.params.itemId))).returning();
    if (!item) return res.status(404).json({ error: "Item not found" });
    return res.json({
      id: item.id, name: item.name, price: item.price, category: item.category,
      available: item.available, popular: item.popular, description: item.description ?? ""
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.delete("/:itemId", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    await db.delete(menuTable).where(eq(menuTable.id, parseInt(req.params.itemId)));
    return res.json({ message: "Item deleted" });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
