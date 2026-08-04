import { pgTable, text, integer, bigint } from "drizzle-orm/pg-core";

export const units = pgTable("units", {
  id: text().primaryKey(),
  name: text().notNull(),
  status: text().notNull().default("standby"),
  sessionCustomerName: text("session_customer_name"),
  sessionSessions: integer("session_sessions"),
  sessionStartTime: bigint("session_start_time", { mode: "number" }),
  sessionEndTime: bigint("session_end_time", { mode: "number" }),
});

export const transactions = pgTable("transactions", {
  id: text().primaryKey(),
  unitId: text("unit_id").notNull(),
  unitName: text("unit_name").notNull(),
  customerName: text("customer_name").notNull(),
  sessions: integer().notNull(),
  amount: integer().notNull(),
  startTime: bigint("start_time", { mode: "number" }).notNull(),
});

export const queue = pgTable("queue", {
  id: text().primaryKey(),
  name: text().notNull(),
  addedTime: bigint("added_time", { mode: "number" }).notNull(),
});
