import { useState } from "react";
import Spinner from "./Spinner";

function validate({ name, price, quan }) {
  const trimmed = name.trim();
  const p = parseFloat(price);
  const q = parseInt(quan, 10);
  if (!trimmed) return { ok: false, message: "Name is required." };
  if (!Number.isFinite(p) || p < 0)
    return { ok: false, message: "Price must be a non-negative number." };
  if (!Number.isInteger(q) || q < 1)
    return { ok: false, message: "Quantity must be 1 or more." };
  return { ok: true, payload: { name: trimmed, price: p, quan: q } };
}

export default function ProductRow({
  row,
  index,
  onUpdate,
  onAskDelete,
  onError,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: "", price: "", quan: "" });
  const [busy, setBusy] = useState(false);

  function startEdit() {
    setDraft({
      name: row.name ?? "",
      price: String(row.price ?? ""),
      quan: String(row.quan ?? "1"),
    });
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  async function saveEdit() {
    const v = validate(draft);
    if (!v.ok) {
      onError?.(v.message);
      return;
    }
    setBusy(true);
    try {
      const res = await onUpdate(row.id, v.payload);
      if (res?.ok) setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li
      className="animate-row-in border-b border-slate-900/5 last:border-b-0
                 rounded-xl px-1.5 py-3
                 transition-[transform,background] duration-200
                 hover:bg-white/55 hover:translate-x-0.5"
      style={{ animationDelay: `${index * 35}ms` }}
    >
      {editing ? (
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_7rem_5rem_auto] gap-2 items-center">
          <input
            className="field"
            value={draft.name}
            onChange={(e) =>
              setDraft((d) => ({ ...d, name: e.target.value }))
            }
            placeholder="Name"
            disabled={busy}
            autoFocus
          />
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={draft.price}
            onChange={(e) =>
              setDraft((d) => ({ ...d, price: e.target.value }))
            }
            placeholder="Price"
            disabled={busy}
          />
          <input
            className="field"
            type="number"
            step="1"
            min="1"
            value={draft.quan}
            onChange={(e) =>
              setDraft((d) => ({ ...d, quan: e.target.value }))
            }
            placeholder="Qty"
            disabled={busy}
          />
          <div className="flex gap-2 sm:justify-end">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={saveEdit}
              disabled={busy}
            >
              {busy ? (
                <>
                  <Spinner className="mr-2" />
                  Saving…
                </>
              ) : (
                "Save"
              )}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={cancelEdit}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto_auto] gap-3 sm:gap-4 items-center">
          <span className="font-semibold text-slate-900 truncate">
            {row.name}
          </span>
          <span className="text-indigo-600 font-bold tabular-nums">
            <span className="opacity-60">$</span>
            {typeof row.price === "number" ? row.price.toFixed(2) : row.price}
          </span>
          <span className="qty-pill">×{row.quan}</span>
          <div className="flex gap-2 sm:justify-end">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={startEdit}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onAskDelete(row)}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
