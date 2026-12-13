import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

type SystemInfo = { os: string; cpu: string; threads: number; ram_gb: number };

function suggestedMemory(ram: number) {
  if (ram < 6) return "1.5–2 GB";
  if (ram < 12) return "3 GB";
  if (ram < 24) return "4–6 GB";
  return "6–8 GB";
}

export default function Home() {
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    invoke<SystemInfo>("system_info").then(setInfo).catch((e) => setError(String(e)));
  }, []);

  const rows = info && [
    ["System", info.os],
    ["Processor", `${info.cpu} (${info.threads} threads)`],
    ["Memory", `${info.ram_gb.toFixed(1)} GB`],
    ["Suggested game memory", suggestedMemory(info.ram_gb)],
  ];

  return (
    <div className="max-w-3xl">
      <section className="flex items-center gap-6 rounded-xl border border-line bg-surface p-8">
        <img src="/logo.png" alt="Indus logo" className="h-28 w-28" />
        <div>
          <h1 className="text-3xl font-bold">Indus Client 2.0</h1>
          <p className="mt-1 text-muted">Minecraft 1.21.4 with Fabric</p>
          <button disabled className="mt-4 cursor-not-allowed rounded-lg bg-violet px-10 py-2.5 font-semibold opacity-40">Play</button>
          <p className="mt-2 text-sm text-muted">Game launching arrives in Phase 3.</p>
        </div>
      </section>
      <h2 className="mb-2 mt-6 text-lg font-semibold">This computer</h2>
      {error && <p className="text-red-400">Couldn’t read hardware details: {error}. Run the app with “npm run tauri dev”.</p>}
      {!rows && !error && <p className="text-muted">Reading hardware…</p>}
      {rows && (
        <dl className="divide-y divide-line border-y border-line text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>
          ))}
        </dl>
      )}
    </div>
  );
}
