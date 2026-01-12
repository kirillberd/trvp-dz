import { useMemo, useState } from "react";
import type { AdRequest, BillboardSummary, BillboardWithRequests } from "../types";

function RequestRow(props: {
    req: AdRequest;
    billboardOptions: BillboardSummary[];
    onUpdate: (id: string, patch: { advertiserName?: string; startDate?: string; endDate?: string }) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    onTransfer: (id: string, toBillboardId: string) => Promise<void>;
    busy?: boolean;
}) {
    const { req, billboardOptions, onUpdate, onDelete, onTransfer, busy } = props;

    const [editing, setEditing] = useState(false);
    const [advertiserName, setAdvertiserName] = useState(req.advertiserName);
    const [startDate, setStartDate] = useState(req.startDate);
    const [endDate, setEndDate] = useState(req.endDate);

    const transferTargets = useMemo(
        () => billboardOptions.filter((b) => b.id !== req.billboardId),
        [billboardOptions, req.billboardId]
    );
    const [toBillboardId, setToBillboardId] = useState<string>(transferTargets[0]?.id ?? "");

    function reset() {
        setAdvertiserName(req.advertiserName);
        setStartDate(req.startDate);
        setEndDate(req.endDate);
    }

    async function save() {
        await onUpdate(req.id, {
            advertiserName: advertiserName.trim(),
            startDate,
            endDate
        });
        setEditing(false);
    }

    async function remove() {
        const ok = confirm("Удалить заявку?");
        if (!ok) return;
        await onDelete(req.id);
    }

    async function transfer() {
        if (!toBillboardId) return;
        await onTransfer(req.id, toBillboardId);
    }

    return (
        <tr>
            <td style={{ width: "30%" }}>
                {!editing ? (
                    req.advertiserName
                ) : (
                    <input
                        className="form-control form-control-sm"
                        value={advertiserName}
                        onChange={(e) => setAdvertiserName(e.target.value)}
                        disabled={!!busy}
                    />
                )}
            </td>

            <td style={{ width: "15%" }}>
                {!editing ? (
                    req.startDate
                ) : (
                    <input
                        type="date"
                        className="form-control form-control-sm"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        disabled={!!busy}
                    />
                )}
            </td>

            <td style={{ width: "15%" }}>
                {!editing ? (
                    req.endDate
                ) : (
                    <input
                        type="date"
                        className="form-control form-control-sm"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        disabled={!!busy}
                    />
                )}
            </td>

            <td style={{ width: "40%" }}>
                <div className="d-flex flex-wrap gap-2">
                    {!editing ? (
                        <>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(true)} disabled={!!busy}>
                                Редактировать
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={remove} disabled={!!busy}>
                                Удалить
                            </button>

                            <div className="d-flex align-items-center gap-2 ms-auto">
                                <select
                                    className="form-select form-select-sm"
                                    value={toBillboardId}
                                    onChange={(e) => setToBillboardId(e.target.value)}
                                    disabled={!!busy || transferTargets.length === 0}
                                    style={{ minWidth: 220 }}
                                >
                                    {transferTargets.length === 0 ? (
                                        <option value="">Некуда переносить</option>
                                    ) : (
                                        transferTargets.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.address}
                                            </option>
                                        ))
                                    )}
                                </select>
                                <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={transfer}
                                    disabled={!!busy || !toBillboardId || transferTargets.length === 0}
                                >
                                    Перенести
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <button
                                className="btn btn-sm btn-primary"
                                onClick={save}
                                disabled={!!busy || !advertiserName.trim() || !startDate || !endDate}
                            >
                                Сохранить
                            </button>
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={() => {
                                    reset();
                                    setEditing(false);
                                }}
                                disabled={!!busy}
                            >
                                Отмена
                            </button>
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}

export default function BillboardDetails(props: {
    billboard: BillboardWithRequests | null;
    billboards: BillboardSummary[];
    onAddRequest: (payload: { advertiserName: string; startDate: string; endDate: string }) => Promise<void>;
    onUpdateRequest: (id: string, patch: { advertiserName?: string; startDate?: string; endDate?: string }) => Promise<void>;
    onDeleteRequest: (id: string) => Promise<void>;
    onTransferRequest: (id: string, toBillboardId: string) => Promise<void>;
    busy?: boolean;
}) {
    const {
        billboard,
        billboards,
        onAddRequest,
        onUpdateRequest,
        onDeleteRequest,
        onTransferRequest,
        busy
    } = props;

    const [advertiserName, setAdvertiserName] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    if (!billboard) {
        return (
            <div className="text-muted">
                Выберите биллборд слева или добавьте новый.
            </div>
        );
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        const name = advertiserName.trim();
        if (!name || !startDate || !endDate) return;

        await onAddRequest({ advertiserName: name, startDate, endDate });

        setAdvertiserName("");
        setStartDate("");
        setEndDate("");
    }

    return (
        <div>
            <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                <div>
                    <h4 className="mb-1">{billboard.address}</h4>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                        ID: {billboard.id}
                    </div>
                </div>

                {busy ? <span className="badge text-bg-secondary">Загрузка…</span> : null}
            </div>

            <div className="card mb-3">
                <div className="card-body">
                    <h6 className="card-title mb-3">Добавить заявку</h6>

                    <form className="row g-2" onSubmit={submit}>
                        <div className="col-12 col-lg-5">
                            <input
                                className="form-control"
                                placeholder="Компания-рекламодатель"
                                value={advertiserName}
                                onChange={(e) => setAdvertiserName(e.target.value)}
                                disabled={!!busy}
                            />
                        </div>

                        <div className="col-6 col-lg-3">
                            <input
                                type="date"
                                className="form-control"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                disabled={!!busy}
                            />
                        </div>

                        <div className="col-6 col-lg-3">
                            <input
                                type="date"
                                className="form-control"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                disabled={!!busy}
                            />
                        </div>

                        <div className="col-12 col-lg-1 d-grid">
                            <button
                                className="btn btn-primary"
                                type="submit"
                                disabled={!!busy || !advertiserName.trim() || !startDate || !endDate}
                            >
                                +
                            </button>
                        </div>

                    </form>
                </div>
            </div>

            <h6 className="mb-2">Заявки (сортировка по дате начала)</h6>

            <div className="table-responsive">
                <table className="table table-sm align-middle">
                    <thead>
                        <tr>
                            <th>Рекламодатель</th>
                            <th>Начало</th>
                            <th>Окончание</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {billboard.requests.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-muted">
                                    Заявок нет.
                                </td>
                            </tr>
                        ) : (
                            billboard.requests.map((r) => (
                                <RequestRow
                                    key={r.id}
                                    req={r}
                                    billboardOptions={billboards}
                                    onUpdate={onUpdateRequest}
                                    onDelete={onDeleteRequest}
                                    onTransfer={onTransferRequest}
                                    busy={busy}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
