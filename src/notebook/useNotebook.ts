import { useCallback, useEffect, useState } from "react";
import { initialNotebook } from "./seed";
import { categories, type Notebook } from "./types";

// Keep the original storage key so existing notebooks survive the framework migration.
const storageKey = "margin-notebook-v1";
function readNotebook(): Notebook {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return initialNotebook;
  const data = JSON.parse(raw);
  if (
    !Array.isArray(data?.chapters) ||
    !data.chapters.length ||
    !data.chapters.every((c: unknown) => typeof c === "string") ||
    !Array.isArray(data.notes) ||
    !data.notes.every(
      (n: Notebook["notes"][number]) =>
        n &&
        [n.id, n.ch, n.title, n.topic, n.body].every(
          (v) => typeof v === "string",
        ) &&
        categories.includes(n.type),
    )
  )
    throw Error("Invalid notebook data");
  return data;
}
export function useNotebook() {
  const [notebook, setNotebook] = useState(initialNotebook);
  const [error, setError] = useState("");
  useEffect(() => {
    function load() {
      try {
        setNotebook(readNotebook());
        setError("");
      } catch {
        setError(
          "Your browser could not read your saved notebook. Your stored data has been kept.",
        );
      }
    }
    function sync(e: StorageEvent) {
      if (e.key === storageKey || e.key === null) load();
    }
    load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const update = useCallback((change: (current: Notebook) => Notebook) => {
    try {
      const next = change(readNotebook());
      localStorage.setItem(storageKey, JSON.stringify(next));
      setNotebook(next);
      setError("");
      return true;
    } catch {
      setError(
        "Your change could not be saved. Check browser storage permissions or try a smaller screenshot.",
      );
      return false;
    }
  }, []);
  return { notebook, update, error };
}
