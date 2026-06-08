import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { URLRepository } from "./src/infrastructure/repositories/URLRepository";
import { URLService } from "./src/application/services/URLService";
import { URLController } from "./src/presentation/controllers/URLController";

const repository = new URLRepository();
const service = new URLService(repository);
const controller = new URLController(service);

const app = new Elysia()
    .use(cors({
        origin: "*",
        methods: ["GET", "POST", "OPTIONS"],
        allowedHeaders: ["Content-Type"]
    }))
    .use(controller.router)
    .get("/:shortCode", async ({ params: { shortCode }, redirect, set }) => {
        // Prevent matching api namespace
        if (shortCode === "api") {
            set.status = 404;
            return { success: false, error: "Not Found" };
        }

        try {
            const node = await service.getById(shortCode);
            if (!node) {
                set.status = 404;
                return "Short URL not found";
            }
            return redirect(node.url_original, 302);
        } catch (error) {
            set.status = 500;
            return "Internal Server Error";
        }
    })
    .listen(3000);

console.log(`🦊 Elysia backend is running at ${app.server?.hostname}:${app.server?.port}`);