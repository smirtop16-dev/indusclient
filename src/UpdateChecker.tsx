import { useState } from "react";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

export default function UpdateChecker() {
  const [status, setStatus] = useState<"idle" | "checking" | "none" | "downloading" | "ready" | "error">("idle");
  const [version, setVersion] = useState("");
  const [error, setError] = useState("");

  async function run() {
    setStatus("checking");
    setError("");
    try {
      const update = await check();
      if (!update) {
        setStatus("none");
        return;
      }
      setVersion(update.version);
      setStatus("downloading");
      await update.downloadAndInstall();
      setStatus("ready");
    } catch (e) {
      setError(String(e));
      setStatus("error");
    }
  }

  return (
    <div className="max-w-sm rounded-lg border border-line p-4">
      <h3 className="mb-1 text-sm font-semibold">Updates</h3>
      {status === "idle" && <button onClick={run} className="rounded-md bg-violet px-3 py-1.5 text-sm font-semibold">Check for updates</button>}
      {status === "checking" && <p className="text-sm text-muted">Checking…</p>}
      {status === "none" && <p className="text-sm text-muted">You're on the latest version.</p>}
      {status === "downloading" && <p className="text-sm text-muted">Downloading version {version}…</p>}
      {status === "ready" && (
        <div>
          <p className="mb-2 text-sm">Version {version} is ready.</p>
          <button onClick={() => relaunch()} className="rounded-md bg-violet px-3 py-1.5 text-sm font-semibold">Restart to update</button>
        </div>
      )}
      {status === "error" && <p className="text-sm text-red-400">Couldn't check for updates: {error}</p>}
    </div>
  );
}
