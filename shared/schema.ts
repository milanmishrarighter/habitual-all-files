import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Journal entries table
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull().unique(),
  content: text("content").notNull(),
  emoji: text("emoji"),
  habitValues: jsonb("habit_values").$type<Record<string, string>>().notNull().default({}),
});

// Habit definitions table - updated for flexible tracking
export const habitDefinitions = pgTable("habit_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  possibleValues: text("possible_values").array().notNull(),
  trackingRequirements: jsonb("tracking_requirements").$type<TrackingRequirement[]>().notNull().default([]),
});

// Zod schemas for validation
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
});

export const insertHabitDefinitionSchema = createInsertSchema(habitDefinitions).omit({
  id: true,
});

export const updateHabitDefinitionSchema = createInsertSchema(habitDefinitions);

// Tracking requirement type for flexible habit monitoring
export type TrackingRequirement = {
  value: string; // which value to track (e.g., "Yes", "Minimal")
  period: "weekly" | "monthly" | "yearly";
  frequency: number; // how many times in that period
  description?: string; // optional description
};

// Types
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertHabitDefinition = z.infer<typeof insertHabitDefinitionSchema>;
export type HabitDefinition = typeof habitDefinitions.$inferSelect;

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
