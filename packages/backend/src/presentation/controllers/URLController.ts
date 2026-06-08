import { Elysia, t } from "elysia";
import { URLService } from "../../application/services/URLService";

export class URLController {
    public router: Elysia;

    constructor(private readonly urlService: URLService) {
        this.router = new Elysia({ prefix: "/api" })
            .get("/urls", () => this.getAll())
            .get("/:shortCode", ({ params: { shortCode } }) =>
                this.getById(shortCode),
            )
            .post("/shorten", ({ body, set }) => this.create(body as any, set));
    }

    private async getAll() {
        try {
            const urls = await this.urlService.getAll();
            return { success: true, data: urls };
        } catch (error) {
            return { success: false, error: "Internal Server Error" };
        }
    }

    private async getById(shortCode: string) {
        try {
            const node = await this.urlService.getById(shortCode);
            if (!node) return { success: false, error: "Not found" };
            return { success: true, data: node };
        } catch (error) {
            return { success: false, error: "Internal Server Error" };
        }
    }

    private async create(
        body: { urlOriginal: string; urlShort?: string | null },
        set: any,
    ) {
        try {
            const node = await this.urlService.createURL({
                urlOriginal: body.urlOriginal,
                urlShort: body.urlShort ?? null,
            });
            set.status = 201;
            return { success: true, data: node };
        } catch (error: any) {
            set.status = 400;
            return { success: false, error: error.message ?? "Bad Request" };
        }
    }
}
