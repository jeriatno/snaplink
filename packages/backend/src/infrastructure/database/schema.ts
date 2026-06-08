import { pgTable, uuid, varchar, index } from "drizzle-orm/pg-core";

export const nodes = pgTable(
    "urls",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        url_original: varchar("url_original", { length: 255 }).notNull(),
        url_short: varchar("url_short", { length: 255 }).notNull(),
        path: varchar("path", { length: 1024 }),
    },
    (table) => [
        index("url_original_idx").on(table.url_original),
        index("url_short_idx").on(table.url_short),
    ],
);
