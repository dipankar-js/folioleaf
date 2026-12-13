import Screenshot from "./Screenshot";
import type { CSSProperties } from "react";
import { colors, type Note } from "../notebook/types";
function Diagram({ kind }: { kind?: string }) {
  switch (kind) {
    case "array":
      return (
        <div className="visual">
          <div className="cells">
            {[12, 24, 36, 48].map((v, i) => (
              <i key={v}>
                {v}
                <small>{i}</small>
              </i>
            ))}
          </div>
          <span className="cap">← index starts at 0</span>
        </div>
      );
    case "links":
      return (
        <div className="visual">
          <i className="linknode">A •</i> → <i className="linknode">B •</i> →{" "}
          <i className="linknode">C •</i> → null
        </div>
      );
    case "queue":
      return (
        <div className="visual">
          front ←{" "}
          {["A", "B", "C"].map((v) => (
            <i className="linknode" key={v}>
              {v}
            </i>
          ))}{" "}
          ← back
        </div>
      );
    default:
      return null;
  }
}
export function NoteContent({ note }: { note: Note }) {
  return (
    <>
      <p className="noteBody">{note.body}</p>
      <Diagram kind={note.diagram} />
      {note.code && (
        <pre className="code">
          <code>{note.code}</code>
        </pre>
      )}
      {note.image && (
        <Screenshot
          key={note.image}
          alt={"Screenshot attached to " + note.title}
          source={note.image}
        />
      )}
    </>
  );
}
export default function NoteCard({
  note,
  onOpen,
  onEdit,
  onStar,
}: {
  note: Note;
  onOpen: () => void;
  onEdit: () => void;
  onStar: () => void;
}) {
  const [sheet, edge] = colors[note.type];
  return (
    <article
      className="card"
      style={{ "--sheet": sheet, "--edge": edge } as CSSProperties}
    >
      <div className="cardhead">
        <span className="tag">
          <i className="dot" />
          {note.type}
        </span>
        <button
          className="star"
          aria-pressed={!!note.star}
          aria-label={(note.star ? "Unstar " : "Star ") + note.title}
          onClick={onStar}
        >
          {note.star ? "★" : "☆"}
        </button>
      </div>
      <div className="cardmain">
        <h3>
          <button onClick={onOpen} className="title-button">
            {note.title}
          </button>
        </h3>
        <NoteContent note={note} />
      </div>
      <div className="cardfoot">
        <span>⌑ &nbsp;{note.topic}</span>
        <button onClick={onEdit} aria-label={"Edit " + note.title}>
          Edit
        </button>
      </div>
    </article>
  );
}
