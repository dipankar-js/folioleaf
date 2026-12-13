import { useState, type FormEvent } from "react";
import { categories, type Category, type Note } from "../notebook/types";
import Dialog from "./Dialog";

function readScreenshot(file: File): Promise<string> {
  if (
    !["image/png", "image/jpeg", "image/gif", "image/webp"].includes(file.type)
  )
    throw Error("Choose a PNG, JPEG, GIF, or WebP image.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("Could not read this screenshot."));
    reader.readAsDataURL(file);
  });
}
interface Props {
  note?: Note;
  chapter: string;
  chapters: string[];
  topics: string[];
  onClose: () => void;
  onSave: (note: Note) => Promise<boolean>;
}
export default function NoteEditor({
  note,
  chapter,
  chapters,
  topics,
  onClose,
  onSave,
}: Props) {
  const [error, setError] = useState("");
  const [noteId] = useState(() => note?.id ?? crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    setSaving(true);
    setError("");
    try {
      const title = field("title"),
        topic = field("topic"),
        body = field("body");
      if (!title || !topic || !body)
        throw Error("Enter a title, topic, and note.");
      const file = form.get("screenshot");
      let image = form.has("remove") ? undefined : note?.image;
      if (file instanceof File && file.size) image = await readScreenshot(file);
      const saved = await onSave({
        ...note,
        id: noteId,
        title,
        topic,
        body,
        ch: field("chapter"),
        type: field("category") as Category,
        question: field("question"),
        code: String(form.get("code") ?? ""),
        image,
      });
      if (!saved)
        throw Error(
          "Could not save this note. Your edits are still here. Check the notebook status for details.",
        );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save this note.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog title={note ? "Edit note" : "New note"} onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor="title-input">Title</label>
        <input
          id="title-input"
          name="title"
          required
          maxLength={130}
          defaultValue={note?.title}
        />
        <div className="row">
          <div>
            <label htmlFor="chapter">Chapter</label>
            <select
              id="chapter"
              name="chapter"
              defaultValue={note?.ch ?? chapter}
            >
              {chapters.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="category">Color category</label>
            <select id="category" name="category" defaultValue={note?.type}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <label htmlFor="topic">Topic</label>
        <input
          id="topic"
          name="topic"
          required
          list="topics"
          defaultValue={note?.topic}
        />
        <datalist id="topics">
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </datalist>
        <label htmlFor="body">Handwritten note</label>
        <textarea
          className="hand"
          id="body"
          name="body"
          rows={3}
          required
          defaultValue={note?.body}
        />
        <label htmlFor="question">Revision question (optional)</label>
        <input id="question" name="question" defaultValue={note?.question} />
        <label htmlFor="code">Code snippet (optional)</label>
        <textarea
          id="code"
          name="code"
          rows={2}
          spellCheck={false}
          defaultValue={note?.code}
        />
        <label htmlFor="screenshot">Attach screenshot</label>
        <input
          id="screenshot"
          type="file"
          name="screenshot"
          accept="image/png,image/jpeg,image/webp,image/gif"
        />
        {note?.image && (
          <label>
            <input className="checkbox" type="checkbox" name="remove" /> Remove
            current screenshot
          </label>
        )}
        {error && (
          <p role="alert" className="formError">
            {error}
          </p>
        )}
        <div className="end">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={saving}>
            Save note
          </button>
        </div>
      </form>
    </Dialog>
  );
}
