import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Journal entries table
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull().unique(),
  content: text("content").notNull(),
  emoji: text("emoji").default(""),
  habitValues: jsonb("habit_values").$type<Record<string, string>>().notNull().default({}),
});

// Habit definitions table - updated for flexible tracking
export const habitDefinitions = pgTable("habit_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  possibleValues: text("possible_values").array().notNull(),
  trackingRequirements: jsonb("tracking_requirements").$type<TrackingRequirement[]>().notNull().default([]),
  oocConfig: jsonb("ooc_config").$type<OOCConfig>().notNull().default({ enabled: false }),
  yearlyGoal: jsonb("yearly_goal").$type<YearlyGoal>(),
  fine: jsonb("fine").$type<FineConfig>(),
  color: text("color").default("#3b82f6"), // Default blue color
});

// Fines payments table for tracking payment status
export const finesPayments = pgTable("fines_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  period: text("period", { enum: ["weekly", "yearly"] }).notNull(),
  periodKey: text("period_key").notNull(), // ISO week start or year
  amount: integer("amount").notNull(), // amount in rupees
  status: text("status", { enum: ["paid", "unpaid"] }).notNull().default("unpaid"),
  paidAt: text("paid_at"),
  breakdown: jsonb("breakdown").$type<Record<string, number>>(), // habit -> fine amount
});

// Zod schemas for validation
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
});

export const insertHabitDefinitionSchema = createInsertSchema(habitDefinitions).omit({
  id: true,
});

export const updateHabitDefinitionSchema = createInsertSchema(habitDefinitions);

export const insertFinesPaymentSchema = createInsertSchema(finesPayments, {
  period: z.enum(["weekly", "yearly"]),
  status: z.enum(["paid", "unpaid"]),
}).omit({
  id: true,
});

export const updateFinesPaymentSchema = createInsertSchema(finesPayments, {
  period: z.enum(["weekly", "yearly"]),
  status: z.enum(["paid", "unpaid"]),
});

// Tracking requirement type for flexible habit monitoring
export type TrackingRequirement = {
  value: string; // which value to track (e.g., "Yes", "Minimal")
  period: "weekly" | "monthly" | "yearly";
  frequency: number; // how many times in that period
  description?: string; // optional description
};

// Out of Control miss configuration
export type OOCConfig = {
  enabled: boolean;
  allowance?: number; // yearly allowance only
};

// Yearly goal configuration
export type YearlyGoal = {
  target: number;
  positiveValues: string[]; // which values count as positive
};

// Fine configuration
export type FineConfig = {
  basis: "weekly" | "yearly";
  amount: number; // amount in rupees
};

// Types
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertHabitDefinition = z.infer<typeof insertHabitDefinitionSchema>;
export type HabitDefinition = typeof habitDefinitions.$inferSelect;
export type InsertFinesPayment = z.infer<typeof insertFinesPaymentSchema>;
export type FinesPayment = typeof finesPayments.$inferSelect;

// Frontend-only types for the app state
export type HabitValue = {
  habitName: string;
  value: string;
};

export type JournalEntryWithHabits = {
  id: string;
  date: string;
  content: string;
  emoji?: string;
  habits: HabitValue[];
};

export type HabitWarning = {
  habitName: string;
  message: string;
  severity: "info" | "warning" | "error";
  remaining: number;
  total: number;
};
