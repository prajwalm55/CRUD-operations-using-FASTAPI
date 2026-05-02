import { useState } from "react";
import Spinner from "./Spinner";

const initial = { name: "", price: "", quan: "1" };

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

export default function ProductForm({ onSubmit, onError }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);

  function setField(key, value) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const v = validate(values);
    if (!v.ok) {
      onError?.(v.message);
      return;
    }
    setSaving(true);
    try {
      const res = await onSubmit(v.payload);
      if (res?.ok) setValues(initial);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-wrap gap-3 items-end">
        <label className="flex flex-col gap-1.5 flex-1 min-w-[10rem]">
          <span className="label-cap">Name</span>
          <input
            className="field"
            value={values.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="e.g. Notebook"
            autoComplete="off"
            disabled={saving}
          />
        </label>
        <label className="flex flex-col gap-1.5 w-[8rem]">
          <span className="label-cap">Price</span>
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={values.price}
            onChange={(e) => setField("price", e.target.value)}
            placeholder="0.00"
            disabled={saving}
          />
        </label>
        <label className="flex flex-col gap-1.5 w-[5.5rem]">
          <span className="label-cap">Qty</span>
          <input
            className="field"
            type="number"
            step="1"
            min="1"
            value={values.quan}
            onChange={(e) => setField("quan", e.target.value)}
            disabled={saving}
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? (
            <>
              <Spinner className="mr-2" />
              Saving…
            </>
          ) : (
            "Add product"
          )}
        </button>
      </div>
    </form>
  );
}
