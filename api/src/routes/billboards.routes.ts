import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import * as billboards from "../services/billboards.service";
import * as requests from "../services/requests.service";
import { parseDateOnly } from "../utils/dateOnly";

const router = Router();

const uuidParam = z.string().uuid();

router.get("/", async (_req, res, next) => {
    try {
        res.json(await billboards.listBillboards());
    } catch (e) {
        next(e);
    }
});

router.post(
    "/",
    validate(
        z.object({
            body: z.object({
                address: z.string().min(1).max(500)
            })
        })
    ),
    async (req, res, next) => {
        try {
            const { address } = (req as any).validated.body;
            res.status(201).json(await billboards.createBillboard(address));
        } catch (e) {
            next(e);
        }
    }
);

router.get(
    "/:billboardId",
    validate(z.object({ params: z.object({ billboardId: uuidParam }) })),
    async (req, res, next) => {
        try {
            const { billboardId } = (req as any).validated.params;
            res.json(await billboards.getBillboardWithRequests(billboardId));
        } catch (e) {
            next(e);
        }
    }
);

router.patch(
    "/:billboardId",
    validate(
        z.object({
            params: z.object({ billboardId: uuidParam }),
            body: z.object({ address: z.string().min(1).max(500) })
        })
    ),
    async (req, res, next) => {
        try {
            const { billboardId } = (req as any).validated.params;
            const { address } = (req as any).validated.body;
            res.json(await billboards.updateBillboardAddress(billboardId, address));
        } catch (e) {
            next(e);
        }
    }
);

router.delete(
    "/:billboardId",
    validate(z.object({ params: z.object({ billboardId: uuidParam }) })),
    async (req, res, next) => {
        try {
            const { billboardId } = (req as any).validated.params;
            res.json(await billboards.deleteBillboard(billboardId));
        } catch (e) {
            next(e);
        }
    }
);

// Requests внутри биллборда

router.get(
    "/:billboardId/requests",
    validate(z.object({ params: z.object({ billboardId: uuidParam }) })),
    async (req, res, next) => {
        try {
            const { billboardId } = (req as any).validated.params;
            res.json(await requests.listRequestsForBillboard(billboardId));
        } catch (e) {
            next(e);
        }
    }
);

router.post(
    "/:billboardId/requests",
    validate(
        z.object({
            params: z.object({ billboardId: uuidParam }),
            body: z.object({
                advertiserName: z.string().min(1).max(300),
                startDate: z.any(),
                endDate: z.any()
            })
        })
    ),
    async (req, res, next) => {
        try {
            const { billboardId } = (req as any).validated.params;
            const { advertiserName, startDate, endDate } = (req as any).validated.body;

            // date-only парсинг + нормализация
            const s = parseDateOnly(startDate, "startDate");
            const e = parseDateOnly(endDate, "endDate");

            const created = await requests.createRequestOnBillboard({
                billboardId,
                advertiserName,
                startDate: s,
                endDate: e
            });

            res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    }
);

export default router;
