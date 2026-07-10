import { pgTable, serial, text, real, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoryEnum = pgEnum("category", ["breakfast", "lunch", "snacks", "beverages"]);

export const menuTable = pgTable("menu", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: real("price").notNull(),
  category: categoryEnum("category").notNull(),
  available: boolean("available").notNull().default(true),
  popular: boolean("popular").notNull().default(false),
  description: text("description"),
});

export const insertMenuSchema = createInsertSchema(menuTable).omit({ id: true });
export type InsertMenu = z.infer<typeof insertMenuSchema>;
export type MenuItemRow = typeof menuTable.$inferSelect;
