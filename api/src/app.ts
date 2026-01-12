
import express from "express";
import billboardsRoutes from "./routes/billboards.routes";
import requestsRoutes from "./routes/requests.routes";
import { errorHandler } from "./middleware/errorHandler";

export function buildApp() {
    const app = express();

    app.use(express.json());

    app.use("/api/billboards", billboardsRoutes);
    app.use("/api/requests", requestsRoutes);

    app.use((_req, res) => {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Маршрут не найден." } });
    });

    app.use(errorHandler);

    return app;
}
