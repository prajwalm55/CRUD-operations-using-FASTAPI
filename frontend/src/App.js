import { useCallback, useState } from "react";

import Header from "./components/Header";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";
import ConfirmDialog from "./components/ConfirmDialog";
import ToastStack from "./components/ToastStack";

import useToasts from "./hooks/useToasts";
import useProducts from "./hooks/useProducts";

export default function App() {
  const { toasts, push, dismiss } = useToasts();

  const onError = useCallback((msg) => push("error", msg), [push]);
  const onSuccess = useCallback((msg) => push("ok", msg), [push]);

  const { items, loading, load, create, update, remove } = useProducts({
    onError,
  });

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  async function handleCreate(payload) {
    const res = await create(payload);
    if (res.ok) onSuccess("Product added.");
    return res;
  }

  async function handleUpdate(id, payload) {
    const res = await update(id, payload);
    if (res.ok) onSuccess("Product updated.");
    return res;
  }

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmBusy(true);
    const res = await remove(target.id);
    setConfirmBusy(false);
    if (res.ok) {
      setConfirmTarget(null);
      onSuccess(`Deleted “${target.name}”.`);
    }
  }

  return (
    <div className="relative z-10 mx-auto max-w-3xl px-5 pt-12 pb-16 animate-app-in">
      {/*
        Dev note: in development, calls to /products are forwarded by the
        CRA dev server to FastAPI on http://127.0.0.1:8000 via the `proxy`
        field in package.json. In production builds, set REACT_APP_API_BASE
        to the backend's public URL. See src/api/http.js.
      */}

      <Header />

      <section className="card mb-5">
        <h2 className="text-base font-bold tracking-tight mb-4">
          Add product
        </h2>
        <ProductForm onSubmit={handleCreate} onError={onError} />
      </section>

      <ProductList
        items={items}
        loading={loading}
        onRefresh={load}
        onUpdate={handleUpdate}
        onAskDelete={setConfirmTarget}
        onError={onError}
      />

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete this product?"
        description={
          confirmTarget && (
            <>
              This will permanently remove{" "}
              <span className="font-semibold text-slate-900">
                “{confirmTarget.name}”
              </span>{" "}
              from the database. This cannot be undone.
            </>
          )
        }
        confirmLabel="Delete"
        variant="danger"
        busy={confirmBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => !confirmBusy && setConfirmTarget(null)}
      />

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
