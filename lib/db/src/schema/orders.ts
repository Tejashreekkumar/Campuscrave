import { pgTable, serial, integer, real, text, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const orderStatusEnum = pgEnum("order_status", ["waiting", "preparing", "ready", "completed", "cancelled"]);
export const paymentMethodEnum = pgEnum("payment_method", ["wallet", "upi", "cash"]);

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  items: jsonb("items").notNull(),
  totalPrice: real("total_price").notNull(),
  status: orderStatusEnum("status").notNull().default("waiting"),
  tokenNumber: integer("token_number").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull().default("cash"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
