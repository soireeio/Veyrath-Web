# Ochre Platform — Windows desktop foundation

This project adds a native Windows desktop shell around the existing Ochre Platform interface. It uses **Tauri 2** and bundles the repository's current `site/` directory, opening `platform/index.html` as the app's main window.

The web portal remains a separate product surface. This desktop project does not replace the studio website or the installable web/PWA experience.

## Current scope

- Native Windows window and application identity: Ochre Platform.
- Existing Ochre Platform interface reused from `site/platform/`.
- Windows installer targets: MSI and NSIS.
- Minimal Tauri permissions: core window/runtime defaults only.
- No paid SDKs, telemetry, or third-party tracking.

## Build prerequisites

- Windows 10/11.
- Node.js LTS and npm.
- Rust stable toolchain.
- Microsoft C++ Build Tools (MSVC).
- Microsoft Edge WebView2 Runtime.

## Development

From this directory:

```powershell
npm install
npm run dev
```

## Windows installer

From this directory:

```powershell
npm install
npm run build
```

Tauri first generates Windows and PNG app icons from the repository's Ochre Foundry mark, then writes installer outputs under `src-tauri/target/release/bundle/`.

## Not production-ready yet

The following work is intentionally not represented as complete:

1. **Authentication callback:** the current web client redirects magic-link sign-in to the current origin. A native deep-link callback and the matching Supabase redirect allowlist entry must be implemented before desktop sign-in can be considered verified.
2. **Hosted portal:** the `ochre-foundry-portal` Pages project and its production URL must be configured before public distribution.
3. **Game distribution:** verified purchases, downloadable game builds, installation, updates, and launch management are not enabled yet.
4. **Desktop updater:** signed update manifests and release signing are not configured.
5. **Android native app:** this is a separate next phase; the existing PWA remains the current mobile surface.

No GitHub Actions workflow, installer build, deployment, or release was started for this source change.
