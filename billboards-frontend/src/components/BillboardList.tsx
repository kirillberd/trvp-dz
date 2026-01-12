import { useMemo, useState } from "react";
import type { BillboardSummary } from "../types";

export default function BillboardList(props: {
    billboards: BillboardSummary[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onCreate: (address: string) => Promise<void>;
    onUpdate: (id: string, address: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    busy?: boolean;
}) {
    const { billboards, selectedId, onSelect, onCreate, onUpdate, onDelete, busy } = props;

    const [newAddress, setNewAddress] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingAddress, setEditingAddress] = useState("");

    const selected = useMemo(() => new Set(selectedId ? [selectedId] : []), [selectedId]);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        const addr = newAddress.trim();
        if (!addr) return;
        await onCreate(addr);
        setNewAddress("");
    }

    function startEdit(b: BillboardSummary) {
        setEditingId(b.id);
        setEditingAddress(b.address);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditingAddress("");
    }

    async function saveEdit(id: string) {
        const addr = editingAddress.trim();
        if (!addr) return;
        await onUpdate(id, addr);
        cancelEdit();
    }

    async function handleDelete(id: string) {
        const ok = confirm("Удалить биллборд? Все его заявки удалятся.");
        if (!ok) return;
        await onDelete(id);
    }

    return (
        <div>
            <div className="d-flex align-items-center justify-content-between mb-2">
                <h5 className="mb-0">Биллборды</h5>
                {busy ? <span className="badge text-bg-secondary">Загрузка…</span> : null}
            </div>

            <form className="mb-3" onSubmit={handleCreate}>
                <label className="form-label">Добавить биллборд</label>
                <div className="input-group">
                    <input
                        className="form-control"
                        placeholder="Адрес расположения"
                        value={newAddress}
                        onChange={(e) => setNewAddress(e.target.value)}
                        disabled={!!busy}
                    />
                    <button className="btn btn-primary" type="submit" disabled={!!busy || !newAddress.trim()}>
                        Добавить
                    </button>
                </div>
            </form>

            <div className="list-group">
                {billboards.length === 0 ? (
                    <div className="text-muted">Пока нет биллбордов.</div>
                ) : (
                    billboards.map((b) => {
                        const isSelected = selected.has(b.id);
                        const isEditing = editingId === b.id;

                        return (
                            <div
                                key={b.id}
                                className={`list-group-item ${isSelected ? "active" : ""}`}
                                style={{ cursor: "pointer" }}
                            >
                                <div className="d-flex align-items-center justify-content-between gap-2">
                                    <div
                                        className="flex-grow-1 text-truncate"
                                        style={{ minWidth: 0 }}
                                        onClick={() => {
                                            if (isEditing) return;
                                            onSelect(b.id);
                                        }}
                                    >
                                        {!isEditing ? (
                                            <div className="fw-semibold text-truncate">{b.address}</div>
                                        ) : (
                                            <div>
                                                <div className="fw-semibold mb-1">Редактирование адреса</div>
                                                <div className="input-group input-group-sm">
                                                    <input
                                                        className="form-control"
                                                        value={editingAddress}
                                                        onChange={(e) => setEditingAddress(e.target.value)}
                                                        disabled={!!busy}
                                                        autoFocus
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            saveEdit(b.id);
                                                        }}
                                                        disabled={!!busy || !editingAddress.trim()}
                                                    >
                                                        ✓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            cancelEdit();
                                                        }}
                                                        disabled={!!busy}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        <div className={isSelected ? "" : "text-muted"}>
                                            Заявок: <span className="fw-semibold">{b.requestsCount}</span>
                                        </div>
                                        <div className={isSelected ? "" : "text-muted"} style={{ fontSize: 12 }}>
                                            ID: {b.id}
                                        </div>
                                    </div>

                                    <div className="d-flex gap-2 flex-shrink-0">
                                        {!isEditing ? (
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${isSelected ? "btn-light" : "btn-outline-secondary"}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    startEdit(b);
                                                }}
                                                disabled={!!busy}
                                            >
                                                Ред.
                                            </button>
                                        ) : null}

                                        <button
                                            type="button"
                                            className={`btn btn-sm ${isSelected ? "btn-danger" : "btn-outline-danger"}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(b.id);
                                            }}
                                            disabled={!!busy}
                                        >
                                            Удал.
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
