import { useCallback, useEffect, useState, useRef } from "react";
import { loadCloud, saveCloud, importNotes } from "./cloud";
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
export function useNotebook(owner?: string) {
  const [notebook, setNotebook] = useState(initialNotebook);
  const [error, setError] = useState(""),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [canImport, setCanImport] = useState(false);
  const current = useRef({ notebook: initialNotebook, revision: 0 }),
    locked = useRef(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const snapshot = owner
          ? await loadCloud(owner)
          : { notebook: readNotebook(), revision: 0 };
        if (!active) return;
        current.current = snapshot;
        setNotebook(snapshot.notebook);
        setReady(true);
        setError("");
        if (owner) {
          try {
            setCanImport(
              !!localStorage.getItem(storageKey) &&
                !localStorage.getItem("folioleaf-imported:" + owner),
            );
          } catch {
            /* Cloud access does not require guest storage. */
          }
        }
      } catch {
        if (active)
          setError("Your notebook could not be loaded. Refresh to try again.");
      }
    }
    function storage(e: StorageEvent) {
      if (!owner && (e.key === storageKey || e.key === null)) void load();
    }
    void load();
    window.addEventListener("storage", storage);
    return () => {
      active = false;
      window.removeEventListener("storage", storage);
    };
  }, [owner]);
  const update = useCallback(
    async (change: (current: Notebook) => Notebook) => {
      if (!ready || locked.current) return false;
      locked.current = true;
      setBusy(true);
      try {
        if (owner) {
          const snapshot = await saveCloud(
            owner,
            change(current.current.notebook),
            current.current.revision,
          );
          current.current = snapshot;
          setNotebook(snapshot.notebook);
        } else {
          const next = change(readNotebook());
          localStorage.setItem(storageKey, JSON.stringify(next));
          setNotebook(next);
        }
        setError("");
        return true;
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Could not save your notebook. Please try again.",
        );
        return false;
      } finally {
        locked.current = false;
        setBusy(false);
      }
    },
    [owner, ready],
  );
  async function importGuest() {
    if (!owner) return;
    if (await update((n) => importNotes(n, readNotebook()))) {
      setCanImport(false);
      try {
        localStorage.setItem("folioleaf-imported:" + owner, "1");
      } catch {
        /* Imported IDs keep retries safe. */
      }
    }
  }
  return { notebook, update, error, ready, busy, canImport, importGuest };
}
