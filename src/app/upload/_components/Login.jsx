"use client";
import { useState } from "react";
import { request } from "../api";
export default function Login() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await request(
        "session",
        "POST",
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      window.location.reload();
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={signIn}
      className="mx-auto my-10 max-w-md border-4 p-6 manga-shadow"
    >
      <h1>Admin login</h1>
      <label>
        Username
        <input name="username" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
