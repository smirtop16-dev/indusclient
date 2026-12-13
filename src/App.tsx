import { useEffect, useRef, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import Home from "./Home";
import Login from "./Login";
import AccountsPage from "./Accounts";
import UpdateChecker from "./UpdateChecker";
import type { PublicAccount } from "./account-types";

const pages = ["Home", "Profiles", "Explore", "Servers", "Workspace", "Accounts", "Settings"] as const;
type Page = (typeof pages)[number];

const phase: Record<Exclude<Page, "Home" | "Accounts">, number> = {
  Profiles: 4, Explore: 5, Servers: 7, Workspace: 7, Settings: 7,
};

const LOCK_AFTER_MS = 15 * 60 * 1000;

export default function App() {
  const [account, setAccount] = useState<PublicAccount | null>(null);
  const [page, setPage] = useState<Page>("Home");
  const lastActivity = useRef(Date.now());

  useEffect(() => {
    const mark = () => (lastActivity.current = Date.now());
    window.addEventListener("pointerdown", mark);
    window.addEventListener("keydown", mark);
    const id = setInterval(() => {
      if (account && Date.now() - lastActivity.current > LOCK_AFTER_MS) {
        setAccount(null);
      }
    }, 10_000);
    return () => {
      window.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", mark);
      clearInterval(id);
    };
  }, [account]);

  const control = "h-9 w-11 text-muted hover:bg-line hover:text-ink";

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-9 shrink-0 items-center border-b border-line">
        <div data-tauri-drag-region className="flex h-full flex-1 items-center gap-2 px-3 text-sm font-semibold">
          <img src="/logo.png" alt="" className="pointer-events-none h-5 w-5" />
          <span className="pointer-events-none">Indus Client</span>
        </div>
        <button className={control} aria-label="Minimize" onClick={() => getCurrentWindow().minimize()}>–</button>
        <button className={control} aria-label="Maximize" onClick={() => getCurrentWindow().toggleMaximize()}>□</button>
        <button className={control + " hover:!bg-red-600"} aria-label="Close" onClick={() => getCurrentWindow().close()}>✕</button>
      </header>

      {!account ? (
        <Login onLoggedIn={setAccount} />
      ) : (
        <div className="flex min-h-0 flex-1">
          <nav className="flex w-40 shrink-0 flex-col gap-1 border-r border-line p-2">
            {pages.map((p) => (
              <button key={p} onClick={() => setPage(p)} aria-current={page === p ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-left text-sm ${page === p ? "bg-violet/15 text-ink" : "text-muted hover:bg-surface"}`}>
                {p}
              </button>
            ))}
            <div className="mt-auto truncate rounded-md px-3 py-2 text-xs text-muted">{account.username}</div>
          </nav>
          <main className="flex-1 overflow-auto p-6">
            {page === "Home" && <Home />}
            {page === "Accounts" && (
              <AccountsPage current={account} onSwitch={setAccount} onLogout={() => setAccount(null)} />
            )}
            {page === "Settings" && (
              <>
                <h1 className="mb-4 text-2xl font-semibold">Settings</h1>
                <UpdateChecker />
                <p className="mt-4 text-muted">Everything else here is planned for Phase 7.</p>
              </>
            )}
            {page !== "Home" && page !== "Accounts" && page !== "Settings" && (
              <>
                <h1 className="text-2xl font-semibold">{page}</h1>
                <p className="mt-2 text-muted">Not built yet. Planned for Phase {phase[page]}.</p>
              </>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
