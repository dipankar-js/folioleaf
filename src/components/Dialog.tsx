import { useEffect, useRef } from "react";
export default function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-heading"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <button className="close" aria-label="Close dialog" onClick={onClose}>
        ×
      </button>
      <h2 id="dialog-heading">{title}</h2>
      {children}
    </dialog>
  );
}
