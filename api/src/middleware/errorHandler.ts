import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/apiError";
import { Prisma } from "@prisma/client";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2004") {
            const msg = String(err.message ?? "");
            if (msg.includes("adrequest_no_overlap")) {
                return res.status(409).json({
                    error: {
                        code: "OVERLAPPING_RENTAL_PERIOD",
                        message: "Невозможно выполнить операцию: период аренды пересекается с существующей заявкой."
                    }
                });
            }
            if (msg.includes("adrequest_dates_valid")) {
                return res.status(422).json({
                    error: {
                        code: "DATE_ORDER_INVALID",
                        message: "Невозможно выполнить операцию: дата окончания должна быть >= даты начала."
                    }
                });
            }
        }
    }

    if (err instanceof ApiError) {
        return res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
                details: err.details ?? null
            }
        });
    }

    console.error(err);
    return res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Внутренняя ошибка сервера."
        }
    });
}
