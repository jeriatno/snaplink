import {
    IURLRepository,
    CreateURLInput,
} from "../../domain/repositories/IURLRepository";
import { URL } from "../../domain/entities/URL";

export class URLService {
    constructor(private readonly urlRepository: IURLRepository) {}

    async getById(id: string): Promise<URL | null> {
        return this.urlRepository.findByURL(id);
    }

    async getAll(): Promise<URL[]> {
        return this.urlRepository.findAllURLs();
    }

    async createURL(input: { urlOriginal: string; urlShort?: string | null }): Promise<URL> {
        let original = input.urlOriginal ? input.urlOriginal.trim() : "";
        if (original.length === 0) {
            throw new Error("Original URL cannot be empty");
        }

        // Auto-prepend protocol if missing
        if (!/^https?:\/\//i.test(original)) {
            original = "https://" + original;
        }

        // Validate URL
        try {
            const parsed = new globalThis.URL(original);
            const host = parsed.hostname;
            if (!host || (host !== "localhost" && !host.includes("."))) {
                throw new Error("Invalid original URL format");
            }
        } catch {
            throw new Error("Invalid original URL format");
        }

        let shortCode = input.urlShort ? input.urlShort.trim() : "";
        if (shortCode.length === 0) {
            shortCode = await this.generateUniqueShortCode();
        } else {
            if (!/^[a-zA-Z0-9_-]+$/.test(shortCode)) {
                throw new Error("Custom short code can only contain letters, numbers, underscores, and hyphens");
            }
            const existing = await this.urlRepository.findByURL(shortCode);
            if (existing) {
                throw new Error("Custom short code is already taken");
            }
        }

        return this.urlRepository.create({
            urlOriginal: original,
            urlShort: shortCode,
        });
    }

    private async generateUniqueShortCode(): Promise<string> {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code = "";
        let isUnique = false;
        let attempts = 0;

        while (!isUnique && attempts < 10) {
            code = "";
            for (let i = 0; i < 6; i++) {
                code += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            const existing = await this.urlRepository.findByURL(code);
            if (!existing) {
                isUnique = true;
            }
            attempts++;
        }

        if (!isUnique) {
            throw new Error("Failed to generate a unique short code. Please try again.");
        }

        return code;
    }
}
