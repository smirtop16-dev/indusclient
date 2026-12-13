import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { PublicAccount } from "./account-types";

export default function Login({ onLoggedIn }: { onLoggedIn: (a: PublicAccount) => void }) {
  const [mode, setMode] = useState<"login" | "create">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "create" && password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const account = await invoke<PublicAccount>(mode === "login" ? "login" : "create_account", { username, password });
      onLoggedIn(account);
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full items-center justify-center">
      <form onSubmit={submit} className="w-80 rounded-xl border border-line bg-surface p-6">
        <div className="mb-5 flex items-center gap-2">
          <img src="/logo.png" alt="" className="h-8 w-8" />
          <span className="font-semibold">Indus Client</span>
        </div>
        <h1 className="mb-4 text-lg font-semibold">{mode === "login" ? "Log in" : "Create a local account"}</h1>

        <label className="mb-1 block text-xs text-muted">Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} required
          className="mb-3 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />

        <label className="mb-1 block text-xs text-muted">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
          className="mb-3 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />

        {mode === "create" && (
          <>
            <label className="mb-1 block text-xs text-muted">Confirm password</label>
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required
              className="mb-3 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />
          </>
        )}

        {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

        <button disabled={busy} type="submit" className="w-full rounded-md bg-violet py-2 text-sm font-semibold disabled:opacity-50">
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>

        <p className="mt-4 text-center text-xs text-muted">
          {mode === "login" ? (
            <>No account yet? <button type="button" className="text-violet" onClick={() => { setMode("create"); setError(""); }}>Create one</button></>
          ) : (
            <>Already have one? <button type="button" className="text-violet" onClick={() => { setMode("login"); setError(""); }}>Log in</button></>
          )}
        </p>
        <p className="mt-3 text-center text-[11px] text-muted">
          A local account only signs in on this device. It isn't a Minecraft account.
        </p>
      </form>
    </div>
  );
}
