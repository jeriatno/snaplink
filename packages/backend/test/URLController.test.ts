import { describe, it, expect, mock, beforeEach } from "bun:test";
import { Elysia } from "elysia";
import { URLController } from "../src/presentation/controllers/URLController";
import { URLService } from "../src/application/services/URLService";

describe("URLController", () => {
    let mockService: any;
    let controller: URLController;
    let app: Elysia;

    beforeEach(() => {
        mockService = {
            getAll: mock(async () => [
                { id: "1", url_original: "https://example.com", url_short: "abc" }
            ]),
            getById: mock(async (shortCode: string) => {
                if (shortCode === "abc") {
                    return { id: "1", url_original: "https://example.com", url_short: "abc" };
                }
                return null;
            }),
            createURL: mock(async (input: any) => {
                return {
                    id: "2",
                    url_original: input.urlOriginal,
                    url_short: input.urlShort || "xyz"
                };
            })
        };
        controller = new URLController(mockService as unknown as URLService);
        app = new Elysia().use(controller.router);
    });

    it("GET /api/urls should return list of URLs", async () => {
        const response = await app.handle(
            new Request("http://localhost/api/urls")
        ).then(res => res.json());

        expect(response.success).toBe(true);
        expect(response.data).toHaveLength(1);
        expect(response.data[0].url_short).toBe("abc");
    });

    it("GET /api/:shortCode should return mapping details if found", async () => {
        const response = await app.handle(
            new Request("http://localhost/api/abc")
        ).then(res => res.json());

        expect(response.success).toBe(true);
        expect(response.data.url_original).toBe("https://example.com");
    });

    it("GET /api/:shortCode should return error if not found", async () => {
        const response = await app.handle(
            new Request("http://localhost/api/nonexistent")
        ).then(res => res.json());

        expect(response.success).toBe(false);
        expect(response.error).toBe("Not found");
    });

    it("POST /api/shorten should create short link", async () => {
        const response = await app.handle(
            new Request("http://localhost/api/shorten", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ urlOriginal: "https://example.com", urlShort: "xyz" })
            })
        ).then(res => res.json());

        expect(response.success).toBe(true);
        expect(response.data.url_short).toBe("xyz");
    });
});
