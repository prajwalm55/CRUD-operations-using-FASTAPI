import { useCallback, useEffect, useState } from "react";
import productsApi from "../api/productsApi";
import { extractError } from "../api/http";

export default function useProducts({ onError } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const reportError = useCallback(
    (err, fallback) => {
      const msg = extractError(err, fallback);
      if (onError) onError(msg);
      return msg;
    },
    [onError]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productsApi.list();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItems([]);
      reportError(
        err,
        "Could not load products. Is the API running on port 8000?"
      );
    } finally {
      setLoading(false);
    }
  }, [reportError]);

  const create = useCallback(
    async (payload) => {
      try {
        await productsApi.create(payload);
        await load();
        return { ok: true };
      } catch (err) {
        const msg = reportError(err, "Could not add product.");
        return { ok: false, error: msg };
      }
    },
    [load, reportError]
  );

  const update = useCallback(
    async (id, payload) => {
      try {
        await productsApi.update(id, payload);
        await load();
        return { ok: true };
      } catch (err) {
        const msg = reportError(err, "Could not update product.");
        return { ok: false, error: msg };
      }
    },
    [load, reportError]
  );

  const remove = useCallback(
    async (id) => {
      try {
        await productsApi.remove(id);
        await load();
        return { ok: true };
      } catch (err) {
        const msg = reportError(err, "Could not delete product.");
        return { ok: false, error: msg };
      }
    },
    [load, reportError]
  );

  useEffect(() => {
    load();
  }, [load]);

  return { items, loading, load, create, update, remove };
}
