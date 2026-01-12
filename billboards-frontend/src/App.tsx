import { useEffect, useMemo, useState } from "react";
import type { BillboardSummary, BillboardWithRequests } from "./types";
import AlertBar, { type AlertState } from "./components/AlertBar";
import BillboardList from "./components/BillboardList";
import BillboardDetails from "./components/BillboardDetails";
import { getApiErrorMessage } from "./api/client";
import * as bbApi from "./api/billboards";
import * as reqApi from "./api/requests";

export default function App() {
    const [alert, setAlert] = useState<AlertState | null>(null);

    const [billboards, setBillboards] = useState<BillboardSummary[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedBillboard, setSelectedBillboard] = useState<BillboardWithRequests | null>(null);

    const [busy, setBusy] = useState(false);

    const selectedExists = useMemo(() => {
        if (!selectedId) return false;
        return billboards.some((b) => b.id === selectedId);
    }, [billboards, selectedId]);

    async function reloadBillboards(keepSelection = true) {
        const items = await bbApi.listBillboards();
        setBillboards(items);

        if (!keepSelection) return;

        if (!selectedId && items.length > 0) {
            setSelectedId(items[0].id);
            return;
        }

        if (selectedId && !items.some((b) => b.id === selectedId)) {
            setSelectedId(items[0]?.id ?? null);
            setSelectedBillboard(null);
        }
    }

    async function reloadSelectedBillboard(id: string) {
        const data = await bbApi.getBillboard(id);
        setSelectedBillboard(data);
    }

    useEffect(() => {
        (async () => {
            try {
                setBusy(true);
                await reloadBillboards(true);
            } catch (e) {
                setAlert({ type: "danger", message: getApiErrorMessage(e) });
            } finally {
                setBusy(false);
            }
        })();
    }, []);

    useEffect(() => {
        if (!selectedId) return;

        (async () => {
            try {
                setBusy(true);
                await reloadSelectedBillboard(selectedId);
            } catch (e) {
                setAlert({ type: "danger", message: getApiErrorMessage(e) });
                setSelectedBillboard(null);
            } finally {
                setBusy(false);
            }
        })();
    }, [selectedId]);

    useEffect(() => {
        if (selectedId && !selectedExists) {
            setSelectedId(null);
            setSelectedBillboard(null);
        }
    }, [selectedId, selectedExists]);

    async function withErrors<T>(fn: () => Promise<T>) {
        try {
            setAlert(null);
            setBusy(true);
            return await fn();
        } catch (e) {
            setAlert({ type: "warning", message: getApiErrorMessage(e) });
            throw e;
        } finally {
            setBusy(false);
        }
    }

    async function createBillboard(address: string) {
        await withErrors(async () => {
            const created = await bbApi.createBillboard(address);
            await reloadBillboards(false);
            setSelectedId(created.id);
            setAlert({ type: "success", message: "Биллборд добавлен." });
        });
    }

    async function updateBillboard(id: string, address: string) {
        await withErrors(async () => {
            await bbApi.updateBillboard(id, address);
            await reloadBillboards(true);
            if (selectedId === id) {
                await reloadSelectedBillboard(id);
            }
            setAlert({ type: "success", message: "Адрес обновлён." });
        });
    }

    async function deleteBillboard(id: string) {
        await withErrors(async () => {
            await bbApi.deleteBillboard(id);
            await reloadBillboards(true);
            setAlert({ type: "success", message: "Биллборд удалён." });
        });
    }

    async function addRequest(payload: { advertiserName: string; startDate: string; endDate: string }) {
        if (!selectedId) return;

        await withErrors(async () => {
            await reqApi.createRequest(selectedId, payload);
            await reloadSelectedBillboard(selectedId);
            await reloadBillboards(true);
            setAlert({ type: "success", message: "Заявка добавлена." });
        });
    }

    async function updateRequest(id: string, patch: { advertiserName?: string; startDate?: string; endDate?: string }) {
        await withErrors(async () => {
            const updated = await reqApi.updateRequest(id, patch);
            if (selectedId) await reloadSelectedBillboard(selectedId);
            await reloadBillboards(true);
            setAlert({ type: "success", message: "Заявка обновлена." });
            return updated;
        });
    }

    async function deleteRequest(id: string) {
        await withErrors(async () => {
            await reqApi.deleteRequest(id);
            if (selectedId) await reloadSelectedBillboard(selectedId);
            await reloadBillboards(true);
            setAlert({ type: "success", message: "Заявка удалена." });
        });
    }

    async function transferRequest(id: string, toBillboardId: string) {
        await withErrors(async () => {
            await reqApi.transferRequest(id, toBillboardId);
            if (selectedId) await reloadSelectedBillboard(selectedId);
            await reloadBillboards(true);
            setAlert({ type: "success", message: "Заявка перенесена." });
        });
    }

    return (
        <div className="container py-4">
            <div className="mb-3">
                <h3 className="mb-1">Управление биллбордами</h3>
            </div>

            <AlertBar alert={alert} onClose={() => setAlert(null)} />

            <div className="row g-4">
                <div className="col-12 col-lg-4">
                    <div className="card">
                        <div className="card-body">
                            <BillboardList
                                billboards={billboards}
                                selectedId={selectedId}
                                onSelect={setSelectedId}
                                onCreate={createBillboard}
                                onUpdate={updateBillboard}
                                onDelete={deleteBillboard}
                                busy={busy}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-8">
                    <div className="card">
                        <div className="card-body">
                            <BillboardDetails
                                billboard={selectedBillboard}
                                billboards={billboards}
                                onAddRequest={addRequest}
                                onUpdateRequest={updateRequest}
                                onDeleteRequest={deleteRequest}
                                onTransferRequest={transferRequest}
                                busy={busy}
                            />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
