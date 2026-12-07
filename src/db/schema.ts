import { integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/** Progress records are keyed by an anonymous browser-generated user id so the
 *  dashboard can restore progress across sessions and devices. */
export const learningProgress = pgTable(
  "learning_progress",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    kind: text("kind").notNull(), // topic | practice | quiz
    slug: text("slug").notNull(), // topic slug / question id
    status: text("status").notNull(), // completed | attempted | correct | wrong
    score: integer("score").default(0),
    detail: text("detail"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("learning_progress_unique").on(t.userId, t.kind, t.slug)],
);

export type LearningProgressRow = typeof learningProgress.$inferSelect;
export type NewLearningProgress = typeof learningProgress.$inferInsert;
