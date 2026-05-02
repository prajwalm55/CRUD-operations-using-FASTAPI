import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_DURATION = { ok: 3500, error: 5000 };
const EXIT_MS = 260;

export default function useToasts(durations = DEFAULT_DURATION) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const t = timers.current.get(id);
    if (t) {
      clearTimeout(t);
      timers.current.delete(id);
    }
    setToasts((arr) =>
      arr.map((x) => (x.id === id ? { ...x, leaving: true } : x))
    );
    setTimeout(() => {
      setToasts((arr) => arr.filter((x) => x.id !== id));
    }, EXIT_MS);
  }, []);

  const push = useCallback(
    (type, text) => {
      const id =
        Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      setToasts((arr) => [...arr, { id, type, text, leaving: false }]);
      const ttl = durations[type] ?? 3500;
      const timer = setTimeout(() => dismiss(id), ttl);
      timers.current.set(id, timer);
    },
    [dismiss, durations]
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  return { toasts, push, dismiss };
}
