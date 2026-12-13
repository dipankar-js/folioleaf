"use client";
import { useState, type CSSProperties } from "react";
import type { User } from "@supabase/supabase-js";
import { useNotebook } from "../notebook/useNotebook";
import {
  categories,
  colors,
  type Category,
  type Note,
  type View,
} from "../notebook/types";
import Dialog from "./Dialog";
import NoteCard, { NoteContent } from "./NoteCard";
import NoteEditor from "./NoteEditor";
import Revision from "./Revision";
import Sidebar from "./Sidebar";
type Panel =
  | { kind: "edit"; note?: Note }
  | { kind: "read"; note: Note }
  | { kind: "review"; deck: Note[] }
  | { kind: "search" | "chapter" };
function uniqueTopics(notes: Note[]) {
  return [...new Set(notes.map((n) => n.topic))];
}
export default function NotebookDesk({
  user,
  accountButton,
}: {
  user: User | null;
  accountButton: React.ReactNode;
}) {
  const { notebook, update, error, ready, busy, canImport, importGuest } =
    useNotebook(user?.id);
  const [selectedChapter, setChapter] = useState<string>(),
    [view, setView] = useState<View>("chapter");
  const chapter = selectedChapter ?? notebook.chapters[0];
  const [category, setCategory] = useState<Category | "All">("All"),
    [topic, setTopic] = useState(""),
    [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false),
    [panel, setPanel] = useState<Panel | null>(null);
  const scoped = notebook.notes.filter((n) =>
    view === "chapter" ? n.ch === chapter : view === "saved" ? n.star : true,
  );
  const topics = uniqueTopics(scoped);
  const visible = scoped.filter(
    (n) =>
      (category === "All" || n.type === category) &&
      (!topic || n.topic === topic) &&
      [n.title, n.topic, n.ch, n.code, n.body]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function navigate(next: View, name = chapter) {
    setView(next);
    setChapter(name);
    setTopic("");
    setCategory("All");
    setQuery("");
    setMenu(false);
  }
  function close() {
    setPanel(null);
  }
  function open(p: Panel) {
    setMenu(false);
    setPanel(p);
  }
  async function save(note: Note) {
    const ok = await update((s) => ({
      ...s,
      notes: s.notes.some((n) => n.id === note.id)
        ? s.notes.map((n) => (n.id === note.id ? { ...note, star: n.star } : n))
        : [note, ...s.notes],
    }));
    if (ok) {
      navigate("chapter", note.ch);
      close();
    }
    return ok;
  }
  if (!ready)
    return (
      <main className="empty">
        <p role="status">{error || "Opening your notebook…"}</p>
        {error && (
          <>
            <button className="btn" onClick={() => location.reload()}>
              Retry
            </button>{" "}
            {accountButton}
          </>
        )}
      </main>
    );
  return (
    <div className={"layout " + (menu ? "menu" : "")}>
      <Sidebar
        status={
          busy
            ? "Saving…"
            : user
              ? "Personal cloud notebook"
              : "Saved on this device"
        }
        notebook={notebook}
        chapter={chapter}
        view={view}
        onNavigate={navigate}
        onAdd={() => open({ kind: "chapter" })}
        onReview={() => open({ kind: "review", deck: visible })}
      />
      {menu && (
        <button
          className="menu-overlay"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <main>
        <header>
          <button
            className="mobile btn"
            aria-label="Open navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            ☰
          </button>
          <div className="crumb">
            Notebook &nbsp; / &nbsp; <b>Computer Science</b>
          </div>
          <div className="actions">
            {accountButton}
            <button
              className="btn searchbtn"
              onClick={() => open({ kind: "search" })}
            >
              ⌕ Search
            </button>
            <button
              className="btn primary"
              onClick={() => open({ kind: "edit" })}
            >
              ＋ New note
            </button>
          </div>
        </header>
        <div className="desk">
          <div className="wrap">
            {error && (
              <p role="alert" className="formError">
                {error}
              </p>
            )}
            {canImport && (
              <p>
                <button className="btn" disabled={busy} onClick={importGuest}>
                  Import this browser’s notebook
                </button>
              </p>
            )}
            <section className="hero">
              <div>
                <div className="kicker">
                  {view === "chapter"
                    ? "Chapter " +
                      String(notebook.chapters.indexOf(chapter) + 1).padStart(
                        2,
                        "0",
                      )
                    : "My notebook"}
                </div>
                <h1>
                  {view === "chapter"
                    ? chapter
                    : view === "saved"
                      ? "Starred notes"
                      : "All notes"}
                </h1>
                <p>
                  {scoped.length} notes · {topics.length} topics
                </p>
              </div>
              <img
                className="art"
                src="/books.svg"
                alt=""
                width={225}
                height={139}
              />
            </section>
            <div className="toolbar">
              <div className="actions">
                <h2>
                  {query
                    ? "Search results"
                    : view === "chapter"
                      ? "Chapter notes"
                      : "Notebook pages"}
                </h2>
                <select
                  className="topic-select"
                  aria-label="Filter by topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="">All topics</option>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="filters">
                {(["All", ...categories] as const).map((c) => (
                  <button
                    key={c}
                    className={"filter " + (category === c ? "sel" : "")}
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                  >
                    {c !== "All" && (
                      <i
                        className="dot"
                        style={{ "--dot": colors[c][1] } as CSSProperties}
                      />
                    )}
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="cards">
              {visible.map((note) => (
                <NoteCard
                  note={note}
                  key={note.id}
                  onOpen={() => open({ kind: "read", note })}
                  onEdit={() => open({ kind: "edit", note })}
                  onStar={() =>
                    update((s) => ({
                      ...s,
                      notes: s.notes.map((n) =>
                        n.id === note.id ? { ...n, star: !n.star } : n,
                      ),
                    }))
                  }
                />
              ))}
              {!visible.length && (
                <div className="empty">No notes here yet.</div>
              )}
            </div>
          </div>
        </div>
      </main>
      {panel?.kind === "read" && (
        <Dialog title={panel.note.title} onClose={close}>
          <div className="kicker">
            {panel.note.ch} / {panel.note.topic}
          </div>
          <NoteContent note={panel.note} />
          <div className="end">
            <button
              className="btn"
              onClick={() => open({ kind: "edit", note: panel.note })}
            >
              Edit note
            </button>
          </div>
        </Dialog>
      )}
      {panel?.kind === "edit" && (
        <NoteEditor
          note={panel.note}
          chapter={chapter}
          chapters={notebook.chapters}
          topics={uniqueTopics(notebook.notes)}
          onClose={close}
          onSave={save}
        />
      )}
      {panel?.kind === "review" && (
        <Revision deck={panel.deck} onClose={close} />
      )}
      {panel?.kind === "search" && (
        <Dialog title="Search notebook" onClose={close}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const term = new FormData(e.currentTarget).get("search");
              navigate("all");
              setQuery(String(term ?? "").trim());
              close();
            }}
          >
            <label htmlFor="search">Title, topic, or note text</label>
            <input
              id="search"
              name="search"
              type="search"
              defaultValue={query}
            />
            <div className="end">
              <button className="btn primary">Search all notes</button>
            </div>
          </form>
        </Dialog>
      )}
      {panel?.kind === "chapter" && (
        <Dialog title="Add chapter" onClose={close}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const input = e.currentTarget.elements.namedItem(
                "chapterName",
              ) as HTMLInputElement;
              const name = input.value.trim();
              if (
                !name ||
                notebook.chapters.some(
                  (c) => c.toLowerCase() === name.toLowerCase(),
                )
              ) {
                input.setCustomValidity("Enter a unique chapter name.");
                input.reportValidity();
                return;
              }
              if (
                await update((s) => ({
                  ...s,
                  chapters: s.chapters.includes(name)
                    ? s.chapters
                    : [...s.chapters, name],
                }))
              ) {
                navigate("chapter", name);
                close();
              }
            }}
          >
            <label htmlFor="chapterName">Chapter name</label>
            <input
              id="chapterName"
              name="chapterName"
              required
              maxLength={65}
              onInput={(e) => e.currentTarget.setCustomValidity("")}
            />
            <div className="end">
              <button className="btn primary">Create chapter</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
