import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { parseDateOnly } from "../utils/dateOnly";
import * as requests from "../services/requests.service";

const router = Router();
const uuidParam = z.string().uuid();

router.patch(
    "/:requestId",
    validate(
        z.object({
            params: z.object({ requestId: uuidParam }),
            body: z.object({
                advertiserName: z.string().min(1).max(300).optional(),
                startDate: z.any().optional(),
                endDate: z.any().optional()
            })
        })
    ),
    async (req, res, next) => {
        try {
            const { requestId } = (req as any).validated.params;
            const body = (req as any).validated.body;

            const patch: {
                advertiserName?: string;
                startDate?: Date;
                endDate?: Date;
            } = {};

            if (body.advertiserName !== undefined) patch.advertiserName = body.advertiserName;
            if (body.startDate !== undefined) patch.startDate = parseDateOnly(body.startDate, "startDate");
            if (body.endDate !== undefined) patch.endDate = parseDateOnly(body.endDate, "endDate");

            res.json(await requests.updateRequest(requestId, patch));
        } catch (e) {
            next(e);
        }
    }
);

router.delete(
    "/:requestId",
    validate(z.object({ params: z.object({ requestId: uuidParam }) })),
    async (req, res, next) => {
        try {
            const { requestId } = (req as any).validated.params;
            res.json(await requests.deleteRequest(requestId));
        } catch (e) {
            next(e);
        }
    }
);

router.post(
    "/:requestId/transfer",
    validate(
        z.object({
            params: z.object({ requestId: uuidParam }),
            body: z.object({ toBillboardId: uuidParam })
        })
    ),
    async (req, res, next) => {
        try {
            const { requestId } = (req as any).validated.params;
            const { toBillboardId } = (req as any).validated.body;

            res.json(await requests.transferRequest(requestId, toBillboardId));
        } catch (e) {
            next(e);
        }
    }
);

export default router;
