"use client";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../notebook/supabase";
import NotebookDesk from "./NotebookDesk";
export default function AccountNotebook() {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(!!supabase),
    [error, setError] = useState("");
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    const authError =
      new URLSearchParams(window.location.search).get("error_description") ||
      new URLSearchParams(window.location.hash.slice(1)).get(
        "error_description",
      );
    if (authError) setError("Google sign-in did not finish. Try again.");
    return () => data.subscription.unsubscribe();
  }, []);
  async function toggle() {
    if (!supabase) return;
    setError("");
    const result = user
      ? await supabase.auth.signOut({ scope: "local" })
      : await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: location.origin + "/" },
        });
    if (result.error) setError(result.error.message);
  }
  if (loading)
    return (
      <main className="empty" role="status">
        Opening your notebook…
      </main>
    );
  return (
    <>
      {error && (
        <p role="alert" className="formError">
          {error}
        </p>
      )}
      <NotebookDesk
        key={user?.id ?? "guest"}
        user={user}
        accountButton={
          supabase ? (
            <button
              className="btn"
              onClick={() =>
                void toggle().catch(() =>
                  setError("Could not reach the sign-in service."),
                )
              }
              title={user?.email}
            >
              {user ? "Sign out" : "Sign in with Google"}
            </button>
          ) : null
        }
      />
    </>
  );
}
