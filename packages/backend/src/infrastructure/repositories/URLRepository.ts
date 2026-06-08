import { IURLRepository, CreateURLInput } from "../../domain/repositories/IURLRepository";
import { URL } from "../../domain/entities/URL";
import { db } from "../database/db";
import { nodes } from "../database/schema";
import { eq } from "drizzle-orm";

export class URLRepository implements IURLRepository {
    async findAllURLs(): Promise<URL[]> {
        const results = await db.select().from(nodes);
        return results.map(row => ({
            id: row.id,
            url_original: row.url_original,
            url_short: row.url_short
        }));
    }

    async findByURL(shortCode: string): Promise<URL | null> {
        const results = await db
            .select()
            .from(nodes)
            .where(eq(nodes.url_short, shortCode))
            .limit(1);

        const row = results[0];
        if (!row) {
            return null;
        }

        return {
            id: row.id,
            url_original: row.url_original,
            url_short: row.url_short
        };
    }

    async create(input: CreateURLInput): Promise<URL> {
        const results = await db
            .insert(nodes)
            .values({
                url_original: input.urlOriginal,
                url_short: input.urlShort,
            })
            .returning();

        const row = results[0];
        if (!row) {
            throw new Error("Failed to insert URL mapping");
        }

        return {
            id: row.id,
            url_original: row.url_original,
            url_short: row.url_short
        };
    }
}
