import type { CSSProperties } from "react";
import type { Notebook, View } from "../notebook/types";
interface Props {
  status: string;
  notebook: Notebook;
  chapter: string;
  view: View;
  onNavigate: (view: View, chapter?: string) => void;
  onReview: () => void;
  onAdd: () => void;
}
const dots = ["#91a581", "#a5a0bf", "#c8a079", "#83a9ba"];
export default function Sidebar({
  status,
  notebook,
  chapter,
  view,
  onNavigate,
  onReview,
  onAdd,
}: Props) {
  return (
    <aside>
      <div className="brand">
        <i className="bookicon" />
        Folioleaf
      </div>
      <div className="sectionlabel">Workspace</div>
      <nav aria-label="Workspace">
        <button
          className={"nav " + (view === "all" ? "active" : "")}
          onClick={() => onNavigate("all")}
        >
          <span>▤</span>All notes
        </button>
        <button
          className={"nav " + (view === "saved" ? "active" : "")}
          onClick={() => onNavigate("saved")}
        >
          <span>☆</span>Starred notes
        </button>
        <button className="nav" onClick={onReview}>
          <span>▱</span>Revision mode
        </button>
      </nav>
      <div className="sectionlabel">My notebook</div>
      <div className="bookname">▤ &nbsp; Computer Science</div>
      <nav aria-label="Chapters">
        {notebook.chapters.map((name, i) => (
          <button
            key={name}
            className={
              "chapter " +
              (view === "chapter" && chapter === name ? "active" : "")
            }
            onClick={() => onNavigate("chapter", name)}
          >
            <i
              className="dot"
              style={{ "--dot": dots[i % dots.length] } as CSSProperties}
            />
            {name}
            <small>{notebook.notes.filter((n) => n.ch === name).length}</small>
          </button>
        ))}
      </nav>
      <button className="chapter subtle" onClick={onAdd}>
        ＋ &nbsp; Add chapter
      </button>
      <div className="foot">
        <i />
        {status}
      </div>
    </aside>
  );
}
