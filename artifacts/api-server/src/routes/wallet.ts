import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/balance", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) return res.status(401).json({ error: "User not found" });
    return res.json({ balance: user.walletBalance });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post("/recharge", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const { amount } = req.body;
    if (!amount || amount < 100 || amount > 500) {
      return res.status(400).json({ error: "Amount must be between ₹100 and ₹500" });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const newBalance = user.walletBalance + amount;
    await db.update(usersTable).set({ walletBalance: newBalance }).where(eq(usersTable.id, userId));
    return res.json({ balance: newBalance });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
