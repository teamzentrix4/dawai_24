"use client";

let pending;

// The header and cart mount together. Share only a request that is still running.
export function loadSession() {
  if (!pending) {
    pending = fetch("/api/auth/session", { cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("Could not load the session.");
        return response.json();
      })
      .finally(() => { pending = undefined; });
  }
  return pending;
}
