import { describe, it, expect, mock, beforeEach } from "bun:test";
import { URLService } from "../src/application/services/URLService";
import { IURLRepository } from "../src/domain/repositories/IURLRepository";
import { URL } from "../src/domain/entities/URL";

describe("URLService", () => {
    let mockRepository: IURLRepository;
    let urlService: URLService;
    let dbStore: URL[];

    beforeEach(() => {
        dbStore = [];
        mockRepository = {
            findAllURLs: mock(async () => dbStore),
            findByURL: mock(async (shortCode: string) => {
                return dbStore.find(item => item.url_short === shortCode) || null;
            }),
            create: mock(async (input) => {
                const newUrl: URL = {
                    id: Math.random().toString(),
                    url_original: input.urlOriginal,
                    url_short: input.urlShort,
                };
                dbStore.push(newUrl);
                return newUrl;
            }),
        };
        urlService = new URLService(mockRepository);
    });

    it("should generate a 6-character short code if none is provided", async () => {
        const result = await urlService.createURL({ urlOriginal: "https://example.com" });
        expect(result.url_short).toHaveLength(6);
        expect(result.url_original).toBe("https://example.com");
        expect(mockRepository.create).toHaveBeenCalled();
    });

    it("should prepend https:// protocol if missing from original URL", async () => {
        const result = await urlService.createURL({ urlOriginal: "example.com" });
        expect(result.url_original).toBe("https://example.com");
    });

    it("should throw an error if original URL is empty", async () => {
        expect(urlService.createURL({ urlOriginal: "" })).rejects.toThrow("Original URL cannot be empty");
    });

    it("should throw an error if original URL is invalid", async () => {
        expect(urlService.createURL({ urlOriginal: "not-a-valid-url" })).rejects.toThrow("Invalid original URL format");
    });

    it("should use custom short code if provided and unique", async () => {
        const result = await urlService.createURL({ urlOriginal: "https://example.com", urlShort: "my-custom-slug" });
        expect(result.url_short).toBe("my-custom-slug");
    });

    it("should throw an error if custom short code is already taken", async () => {
        dbStore.push({
            id: "1",
            url_original: "https://google.com",
            url_short: "google",
        });

        expect(urlService.createURL({ urlOriginal: "https://example.com", urlShort: "google" })).rejects.toThrow("Custom short code is already taken");
    });

    it("should throw an error if custom short code contains invalid characters", async () => {
        expect(urlService.createURL({ urlOriginal: "https://example.com", urlShort: "invalid/slug!" })).rejects.toThrow("Custom short code can only contain letters, numbers, underscores, and hyphens");
    });

    it("should get URL by short code", async () => {
        const item = { id: "123", url_original: "https://example.com", url_short: "ex" };
        dbStore.push(item);

        const result = await urlService.getById("ex");
        expect(result).toEqual(item);
    });

    it("should return null if URL by short code does not exist", async () => {
        const result = await urlService.getById("non-existent");
        expect(result).toBeNull();
    });
});
