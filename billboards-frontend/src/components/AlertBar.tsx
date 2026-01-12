type AlertType = "success" | "danger" | "warning" | "info";

export type AlertState = {
    type: AlertType;
    message: string;
};

export default function AlertBar(props: { alert: AlertState | null; onClose: () => void }) {
    const { alert, onClose } = props;
    if (!alert) return null;

    return (
        <div className={`alert alert-${alert.type} alert-dismissible`} role="alert">
            <div>{alert.message}</div>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>
    );
}
