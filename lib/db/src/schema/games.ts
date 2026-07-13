import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gamesTable = pgTable("games", {
  id: serial("id").primaryKey(),
  min: integer("min").notNull(),
  max: integer("max").notNull(),
  maxAttempts: integer("max_attempts").notNull(),
  attemptsUsed: integer("attempts_used").notNull().default(0),
  status: text("status").notNull().default("in_progress"), // "in_progress" | "won" | "lost"
  target: integer("target").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const insertGameSchema = createInsertSchema(gamesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof gamesTable.$inferSelect;

export const guessesTable = pgTable("guesses", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id")
    .notNull()
    .references(() => gamesTable.id, { onDelete: "cascade" }),
  value: integer("value").notNull(),
  result: text("result").notNull(), // "higher" | "lower" | "correct"
  attemptNumber: integer("attempt_number").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertGuessSchema = createInsertSchema(guessesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertGuess = z.infer<typeof insertGuessSchema>;
export type Guess = typeof guessesTable.$inferSelect;
