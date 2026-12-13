import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { PublicAccount } from "./account-types";

export default function Accounts({ current, onSwitch, onLogout }: {
  current: PublicAccount;
  onSwitch: (a: PublicAccount) => void;
  onLogout: () => void;
}) {
  const [accounts, setAccounts] = useState<PublicAccount[]>([]);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  function refresh() {
    invoke<PublicAccount[]>("list_accounts").then(setAccounts);
  }
  useEffect(refresh, []);

  async function submitChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (newPw !== confirmPw) { setErr("New passwords don't match."); return; }
    try {
      await invoke("change_password", { id: current.id, currentPassword: currentPw, newPassword: newPw });
      setMsg("Password changed.");
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } catch (e) {
      setErr(String(e));
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-semibold">Accounts</h1>

      <h2 className="mb-2 text-sm font-semibold text-muted">Switch account</h2>
      <ul className="mb-6 divide-y divide-line rounded-lg border border-line">
        {accounts.map((a) => (
          <li key={a.id} className="flex items-center justify-between px-4 py-2.5">
            <span className={a.id === current.id ? "font-medium" : ""}>{a.username}{a.id === current.id && " (current)"}</span>
            {a.id !== current.id && (
              <button onClick={() => onSwitch(a)} className="text-sm text-violet">Switch</button>
            )}
          </li>
        ))}
      </ul>
      <button onClick={onLogout} className="mb-8 rounded-md border border-line px-3 py-1.5 text-sm text-muted hover:bg-surface">
        Log out
      </button>

      <h2 className="mb-2 text-sm font-semibold text-muted">Change password</h2>
      <form onSubmit={submitChangePassword} className="max-w-sm">
        <input type="password" placeholder="Current password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required
          className="mb-2 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />
        <input type="password" placeholder="New password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required
          className="mb-2 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />
        <input type="password" placeholder="Confirm new password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required
          className="mb-2 w-full rounded-md border border-line bg-graphite px-3 py-2 text-sm outline-none focus:border-violet" />
        {err && <p className="mb-2 text-sm text-red-400">{err}</p>}
        {msg && <p className="mb-2 text-sm text-green-400">{msg}</p>}
        <button type="submit" className="rounded-md bg-violet px-4 py-2 text-sm font-semibold">Update password</button>
      </form>

      <h2 className="mb-2 mt-8 text-sm font-semibold text-muted">Microsoft account</h2>
      <p className="text-sm text-muted">Not connected yet. Needed to verify Minecraft ownership and launch the real game. Planned for later in Phase 2.</p>
    </div>
  );
}
