import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "campusbite_salt").digest("hex");
}

function comparePassword(plain: string, hashed: string): boolean {
  return hashPassword(plain) === hashed;
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (!user || !comparePassword(password, user.password)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    (req.session as any).userId = user.id;
    return res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance },
      message: "Login successful"
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password required" });
    }
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      password: hashPassword(password),
      role: role === "staff" || role === "admin" ? role : "student",
      walletBalance: 0,
    }).returning();
    (req.session as any).userId = user.id;
    return res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance },
      message: "Registration successful"
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {});
  return res.json({ message: "Logged out successfully" });
});

router.get("/me", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    return res.json({ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
