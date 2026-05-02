function Toast({ toast, onDismiss }) {
  const isError = toast.type === "error";
  return (
    <div
      className={`toast ${isError ? "toast-error" : "toast-ok"} ${
        toast.leaving ? "toast-leaving" : ""
      }`}
      role={isError ? "alert" : "status"}
    >
      <span className="toast-icon" aria-hidden="true">
        {isError ? "!" : "✓"}
      </span>
      <span className="flex-1 leading-snug">{toast.text}</span>
      <button
        type="button"
        className="toast-close"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        ×
      </button>
    </div>
  );
}

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
