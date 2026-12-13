import { cloud } from "./supabase";
import { initialNotebook } from "./seed";
import type { Note, Notebook } from "./types";

export async function loadCloud(owner: string) {
  const { data, error } = await cloud()
    .from("notebooks")
    .select("notebook, revision")
    .eq("owner_id", owner)
    .maybeSingle();
  if (error) throw error;
  return {
    notebook: (data?.notebook ?? initialNotebook) as Notebook,
    revision: Number(data?.revision ?? 0),
  };
}
async function uploadImage(owner: string, note: Note): Promise<Note> {
  if (!note.image?.startsWith("data:")) return note;
  if (!/^data:image\/(png|jpeg|webp|gif);base64,/.test(note.image))
    throw Error("Unsupported screenshot format.");
  const blob = await (await fetch(note.image)).blob();
  if (blob.size > 8 * 1024 * 1024)
    throw Error("Choose a screenshot smaller than 8 MB.");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await blob.arrayBuffer(),
  );
  const name = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const path = owner + "/" + name;
  const { error } = await cloud()
    .storage.from("screenshots")
    .upload(path, blob, { contentType: blob.type, upsert: false });
  if (
    error &&
    error.name !== "Duplicate" &&
    !/already exists|duplicate/i.test(error.message)
  )
    throw error;
  return { ...note, image: "storage:" + path };
}
export async function saveCloud(
  owner: string,
  notebook: Notebook,
  revision: number,
) {
  const notes: Note[] = [];
  for (const n of notebook.notes) notes.push(await uploadImage(owner, n));
  const next = { ...notebook, notes };
  const table = cloud().from("notebooks");
  const write =
    revision === 0
      ? table.insert({ owner_id: owner, notebook: next, revision: 1 })
      : table
          .update({ notebook: next, revision: revision + 1 })
          .eq("owner_id", owner)
          .eq("revision", revision);
  const { data, error } = await write.select("revision").maybeSingle();
  if (error?.code === "23505" || (!error && !data))
    throw Error(
      "This notebook changed on another device. Reload before saving your changes.",
    );
  if (error) throw error;
  return { notebook: next, revision: revision + 1 };
}
// Stable imported IDs let retries skip previously imported notes without overwriting cloud edits.
export function importNotes(current: Notebook, local: Notebook): Notebook {
  const known = new Set(current.notes.map((n) => n.id));
  const additions: Note[] = [];
  for (const n of local.notes) {
    const seed = initialNotebook.notes.find((s) => s.id === n.id);
    if (
      seed &&
      Object.keys({ ...n, ...seed }).every(
        (k) => n[k as keyof Note] === seed[k as keyof Note],
      )
    )
      continue;
    const id = "import:" + n.id;
    if (!known.has(id)) additions.push({ ...n, id });
  }
  return {
    chapters: [...new Set([...current.chapters, ...local.chapters])],
    notes: [...additions, ...current.notes],
  };
}
