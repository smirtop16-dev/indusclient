# Indus Client (Phase 1 + 2 + auto-update)

Needs: Node.js 20+, Rust (rustup), and on Windows the "Desktop development with C++" Build Tools and WebView2.

    npm install
    npm run tauri dev

## One-time: set up signed auto-updates

1. Run once on your own PC (never in CI, never shared with anyone):

       npx @tauri-apps/cli signer generate -w indus-updater.key

   This prints a **public key**. Keep `indus-updater.key` (the private key) and its password safe — anyone with it can push code to every installed copy.

2. Paste the public key into `src-tauri/tauri.conf.json`, replacing `REPLACE_WITH_YOUR_PUBLIC_KEY`.
3. In your GitHub repo, go to **Settings → Secrets and variables → Actions** and add:
   - `TAURI_SIGNING_PRIVATE_KEY` — the full contents of `indus-updater.key`
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — the password you set when generating it

## Shipping an update

1. Bump `"version"` in both `package.json` and `src-tauri/tauri.conf.json`, e.g. `0.2.0`.
2. Commit, then create and push a tag that matches: `git tag v0.2.0 && git push origin v0.2.0`.
3. GitHub Actions builds, signs, and publishes a GitHub Release with the installer and `latest.json`.
4. Every installed copy of Indus Client checks that release and offers "Restart to update" from Settings — no reinstall needed.

A plain push to `main` (no tag) just does a normal build-and-test, no release.

Works: window controls, navigation, hardware detection, local accounts (create/login/switch/change password/auto-lock), signed self-updates.
Not built: Microsoft/Xbox login, downloads, launching, mods, everything else past Phase 2.
