import { prisma } from "../prisma";
import { ApiError } from "../utils/apiError";
import { daysInclusive, formatDateOnly } from "../utils/dateOnly";
import { MAX_RENTAL_DAYS, MIN_RENTAL_DAYS } from "../config";
import { Prisma } from "@prisma/client";

function ensureDurationInRange(startDate: Date, endDate: Date) {
    if (endDate.getTime() < startDate.getTime()) {
        throw new ApiError(
            422,
            "DATE_ORDER_INVALID",
            "Невозможно выполнить операцию: дата окончания должна быть >= даты начала."
        );
    }

    const duration = daysInclusive(startDate, endDate);
    if (duration < MIN_RENTAL_DAYS || duration > MAX_RENTAL_DAYS) {
        throw new ApiError(
            422,
            "RENTAL_PERIOD_OUT_OF_RANGE",
            `Невозможно выполнить операцию: длительность аренды должна быть в диапазоне [${MIN_RENTAL_DAYS}; ${MAX_RENTAL_DAYS}] дней.`
        );
    }
}

async function ensureNoOverlapOrThrow(params: {
    billboardId: string;
    startDate: Date;
    endDate: Date;
    excludeRequestId?: string;
}) {
    const { billboardId, startDate, endDate, excludeRequestId } = params;

    const conflict = await prisma.adRequest.findFirst({
        where: {
            billboardId,
            ...(excludeRequestId ? { id: { not: excludeRequestId } } : {}),
            AND: [
                { startDate: { lte: endDate } }, // existing.start <= new.end
                { endDate: { gte: startDate } }  // existing.end >= new.start
            ]
        },
        orderBy: { startDate: "asc" }
    });

    if (conflict) {
        throw new ApiError(
            409,
            "OVERLAPPING_RENTAL_PERIOD",
            "Невозможно выполнить операцию: период аренды пересекается с существующей заявкой.",
            {
                conflictWith: {
                    id: conflict.id,
                    startDate: formatDateOnly(conflict.startDate),
                    endDate: formatDateOnly(conflict.endDate)
                }
            }
        );
    }
}

function mapRequest(r: any) {
    return {
        id: r.id,
        billboardId: r.billboardId,
        advertiserName: r.advertiserName,
        startDate: formatDateOnly(r.startDate),
        endDate: formatDateOnly(r.endDate)
    };
}

export async function listRequestsForBillboard(billboardId: string) {
    const exists = await prisma.billboard.findUnique({ where: { id: billboardId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "NOT_FOUND", "Биллборд не найден.");

    const items = await prisma.adRequest.findMany({
        where: { billboardId },
        orderBy: [{ startDate: "asc" }, { endDate: "asc" }]
    });

    return items.map(mapRequest);
}

export async function createRequestOnBillboard(params: {
    billboardId: string;
    advertiserName: string;
    startDate: Date;
    endDate: Date;
}) {
    const { billboardId, advertiserName, startDate, endDate } = params;

    const exists = await prisma.billboard.findUnique({ where: { id: billboardId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "NOT_FOUND", "Биллборд не найден.");

    ensureDurationInRange(startDate, endDate);
    await ensureNoOverlapOrThrow({ billboardId, startDate, endDate });

    try {
        const created = await prisma.adRequest.create({
            data: { billboardId, advertiserName, startDate, endDate }
        });
        return mapRequest(created);
    } catch (err) {
        // На случай гонок — если DB-constraint сработал
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2004") {
            const msg = String(err.message ?? "");
            if (msg.includes("adrequest_no_overlap")) {
                throw new ApiError(
                    409,
                    "OVERLAPPING_RENTAL_PERIOD",
                    "Невозможно выполнить операцию: период аренды пересекается с существующей заявкой."
                );
            }
        }
        throw err;
    }
}

export async function updateRequest(requestId: string, patch: {
    advertiserName?: string;
    startDate?: Date;
    endDate?: Date;
}) {
    const current = await prisma.adRequest.findUnique({ where: { id: requestId } });
    if (!current) throw new ApiError(404, "NOT_FOUND", "Заявка не найдена.");

    const nextStart = patch.startDate ?? current.startDate;
    const nextEnd = patch.endDate ?? current.endDate;

    ensureDurationInRange(nextStart, nextEnd);
    await ensureNoOverlapOrThrow({
        billboardId: current.billboardId,
        startDate: nextStart,
        endDate: nextEnd,
        excludeRequestId: requestId
    });

    try {
        const updated = await prisma.adRequest.update({
            where: { id: requestId },
            data: {
                advertiserName: patch.advertiserName ?? current.advertiserName,
                startDate: nextStart,
                endDate: nextEnd
            }
        });

        return mapRequest(updated);
    } catch (err) {
        // На случай гонок
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2004") {
            const msg = String(err.message ?? "");
            if (msg.includes("adrequest_no_overlap")) {
                throw new ApiError(
                    409,
                    "OVERLAPPING_RENTAL_PERIOD",
                    "Невозможно выполнить операцию: период аренды пересекается с существующей заявкой."
                );
            }
        }
        throw err;
    }
}

export async function deleteRequest(requestId: string) {
    try {
        await prisma.adRequest.delete({ where: { id: requestId } });
        return { ok: true };
    } catch {
        throw new ApiError(404, "NOT_FOUND", "Заявка не найдена.");
    }
}

export async function transferRequest(requestId: string, toBillboardId: string) {
    const req = await prisma.adRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new ApiError(404, "NOT_FOUND", "Заявка не найдена.");

    const target = await prisma.billboard.findUnique({ where: { id: toBillboardId }, select: { id: true } });
    if (!target) throw new ApiError(404, "NOT_FOUND", "Целевой биллборд не найден.");

    if (req.billboardId === toBillboardId) {
        // Ничего переносить не надо
        return mapRequest(req);
    }

    // Длительность уже была валидной, но пусть будет железобетон:
    ensureDurationInRange(req.startDate, req.endDate);

    await ensureNoOverlapOrThrow({
        billboardId: toBillboardId,
        startDate: req.startDate,
        endDate: req.endDate,
        excludeRequestId: requestId
    });

    try {
        const updated = await prisma.adRequest.update({
            where: { id: requestId },
            data: { billboardId: toBillboardId }
        });

        return mapRequest(updated);
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2004") {
            const msg = String(err.message ?? "");
            if (msg.includes("adrequest_no_overlap")) {
                throw new ApiError(
                    409,
                    "OVERLAPPING_RENTAL_PERIOD",
                    "Невозможно выполнить операцию: период аренды пересекается с существующей заявкой."
                );
            }
        }
        throw err;
    }
}
