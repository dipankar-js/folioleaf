import { useState, useEffect } from "react";
import { cloud } from "../notebook/supabase";
export default function Screenshot({
  source,
  alt,
}: {
  source: string;
  alt: string;
}) {
  const [url, setUrl] = useState(""),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!source.startsWith("storage:")) return;
    let active = true,
      objectUrl = "";
    setUrl("");
    setFailed(false);
    cloud()
      .storage.from("screenshots")
      .download(source.slice(8))
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data) {
          setFailed(true);
          return;
        }
        objectUrl = URL.createObjectURL(data);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source]);
  const src = source.startsWith("storage:") ? url : source;
  if (failed) return <p role="alert">Could not load the screenshot.</p>;
  return src ? <img className="sheetimg" src={src} alt={alt} /> : null;
}
