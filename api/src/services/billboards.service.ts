import { prisma } from "../prisma";
import { ApiError } from "../utils/apiError";
import { formatDateOnly } from "../utils/dateOnly";

export async function listBillboards() {
    const items = await prisma.billboard.findMany({
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { requests: true } } }
    });

    return items.map((b) => ({
        id: b.id,
        address: b.address,
        requestsCount: b._count.requests
    }));
}

export async function createBillboard(address: string) {
    const created = await prisma.billboard.create({
        data: { address }
    });

    return { id: created.id, address: created.address };
}

export async function getBillboardWithRequests(billboardId: string) {
    const b = await prisma.billboard.findUnique({
        where: { id: billboardId },
        include: {
            requests: {
                orderBy: [{ startDate: "asc" }, { endDate: "asc" }]
            }
        }
    });

    if (!b) throw new ApiError(404, "NOT_FOUND", "Биллборд не найден.");

    return {
        id: b.id,
        address: b.address,
        requests: b.requests.map((r) => ({
            id: r.id,
            billboardId: r.billboardId,
            advertiserName: r.advertiserName,
            startDate: formatDateOnly(r.startDate),
            endDate: formatDateOnly(r.endDate)
        }))
    };
}

export async function updateBillboardAddress(billboardId: string, address: string) {
    try {
        const updated = await prisma.billboard.update({
            where: { id: billboardId },
            data: { address }
        });

        return { id: updated.id, address: updated.address };
    } catch {
        throw new ApiError(404, "NOT_FOUND", "Биллборд не найден.");
    }
}

export async function deleteBillboard(billboardId: string) {
    try {
        await prisma.billboard.delete({ where: { id: billboardId } });
        return { ok: true };
    } catch {
        throw new ApiError(404, "NOT_FOUND", "Биллборд не найден.");
    }
}
