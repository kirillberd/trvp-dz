import { api } from "./client";
import type { AdRequest } from "../types";

export async function createRequest(
    billboardId: string,
    payload: { advertiserName: string; startDate: string; endDate: string }
) {
    const res = await api.post<AdRequest>(`/billboards/${billboardId}/requests`, payload);
    return res.data;
}

export async function updateRequest(
    requestId: string,
    patch: { advertiserName?: string; startDate?: string; endDate?: string }
) {
    const res = await api.patch<AdRequest>(`/requests/${requestId}`, patch);
    return res.data;
}

export async function deleteRequest(requestId: string) {
    const res = await api.delete<{ ok: boolean }>(`/requests/${requestId}`);
    return res.data;
}

export async function transferRequest(requestId: string, toBillboardId: string) {
    const res = await api.post<AdRequest>(`/requests/${requestId}/transfer`, { toBillboardId });
    return res.data;
}
