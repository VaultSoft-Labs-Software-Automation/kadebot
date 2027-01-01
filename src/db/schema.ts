import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  priceLkr: integer("price_lkr").notNull(),
  stock: integer("stock").notNull().default(0),
  unit: text("unit").notNull().default("each"),
  description: text("description").notNull().default(""),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deliveryZones = pgTable("delivery_zones", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  feeLkr: integer("fee_lkr").notNull(),
  etaText: text("eta_text").notNull(),
});

export const faqs = pgTable("faqs", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  keywords: jsonb("keywords").$type<string[]>().notNull().default([]),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerPhone: text("customer_phone").notNull(),
  customerName: text("customer_name").notNull(),
  fulfillment: text("fulfillment").notNull(), // "delivery" | "pickup"
  zoneId: text("zone_id"),
  zoneName: text("zone_name"),
  address: text("address").notNull().default(""),
  paymentMethod: text("payment_method").notNull(), // "cod" | "bank_transfer"
  slipUrl: text("slip_url"),
  slipApproved: boolean("slip_approved"),
  subtotalLkr: integer("subtotal_lkr").notNull(),
  deliveryFeeLkr: integer("delivery_fee_lkr").notNull(),
  totalLkr: integer("total_lkr").notNull(),
  status: text("status").notNull().default("pending"),
  language: text("language").notNull().default("en"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  name: text("name").notNull(),
  qty: integer("qty").notNull(),
  priceLkr: integer("price_lkr").notNull(),
});

export const botSessions = pgTable("bot_sessions", {
  id: text("id").primaryKey(),
  language: text("language").notNull().default("en"),
  step: text("step").notNull().default("idle"),
  cart: jsonb("cart").$type<{ productId: string; qty: number }[]>().notNull().default([]),
  draft: jsonb("draft").$type<Record<string, unknown>>().notNull().default({}),
  selectedCategory: text("selected_category"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
