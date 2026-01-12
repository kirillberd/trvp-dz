
import { api } from "./client";
import type { BillboardSummary, BillboardWithRequests } from "../types";

export async function listBillboards() {
    const res = await api.get<BillboardSummary[]>("/billboards");
    return res.data;
}

export async function createBillboard(address: string) {
    const res = await api.post<{ id: string; address: string }>("/billboards", { address });
    return res.data;
}

export async function updateBillboard(billboardId: string, address: string) {
    const res = await api.patch<{ id: string; address: string }>(`/billboards/${billboardId}`, { address });
    return res.data;
}

export async function deleteBillboard(billboardId: string) {
    const res = await api.delete<{ ok: boolean }>(`/billboards/${billboardId}`);
    return res.data;
}

export async function getBillboard(billboardId: string) {
    const res = await api.get<BillboardWithRequests>(`/billboards/${billboardId}`);
    return res.data;
}
