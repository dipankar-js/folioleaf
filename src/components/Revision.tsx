import { useState } from "react";
import type { Note } from "../notebook/types";
import { NoteContent } from "./NoteCard";
import Dialog from "./Dialog";
export default function Revision({
  deck,
  onClose,
}: {
  deck: Note[];
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0),
    [revealed, setRevealed] = useState(false);
  const note = deck[index];
  if (!note)
    return (
      <Dialog
        title={deck.length ? "Revision complete" : "No notes to revise"}
        onClose={onClose}
      >
        <p>
          {deck.length
            ? "You reviewed " + deck.length + " notes."
            : "Choose a chapter with notes to start."}
        </p>
        <button className="btn primary" onClick={onClose}>
          Back to notebook
        </button>
      </Dialog>
    );
  function advance() {
    if (revealed) setIndex(index + 1);
    setRevealed(!revealed);
  }
  return (
    <Dialog title={note.title} onClose={onClose}>
      <div className="kicker">
        Revision · {index + 1} / {deck.length}
      </div>
      <p className="noteBody">
        {note.question || "What do you remember about " + note.title + "?"}
      </p>
      {revealed && (
        <div className="answer">
          <NoteContent note={note} />
        </div>
      )}
      <div className="end">
        <button className="btn primary" onClick={advance}>
          {!revealed
            ? "Reveal answer"
            : index + 1 === deck.length
              ? "Finish revision"
              : "Next note →"}
        </button>
      </div>
    </Dialog>
  );
}
