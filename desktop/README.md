# Ochre Platform — Windows desktop foundation

This project adds a native Windows desktop shell around the existing Ochre Platform interface. It uses **Tauri 2** and bundles the repository's current `site/` directory, opening `platform/index.html` as the app's main window.

The web portal remains a separate product surface. This desktop project does not replace the studio website or the installable web/PWA experience.

## Current scope

- Native Windows window and application identity: Ochre Platform.
- Existing Ochre Platform interface reused from `site/platform/`.
- Windows installer targets: MSI and NSIS.
- Custom Windows URL scheme: `com.ochrefoundry.platform://auth/callback`.
- Supabase magic-link sign-in uses PKCE on desktop; the web/PWA keeps its existing browser flow.
- Single-instance deep-link forwarding for Windows.
- Minimal Tauri permissions: core defaults and deep-link access only.
- No paid SDKs, telemetry, or third-party tracking.

## Required Supabase Auth setting

Before desktop email sign-in can complete, add this exact entry under **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs** for project `uwzkkwzchgqrbhpgaott`:

```text
com.ochrefoundry.platform://auth/callback
```

Do not replace the existing website redirect entries. Keep the current web redirect URLs so the PWA and account portal continue to work. If the Supabase email template was customized to hard-code `{{ .SiteURL }}`, update its post-confirmation destination to use `{{ .RedirectTo }}`; the default confirmation URL template can remain unchanged.

This repository integration sends the desktop redirect URL and exchanges the returned, one-time PKCE authorization code inside the app. The code is not stored or logged by the app.

## Build prerequisites

- Windows 10/11.
- Node.js LTS and npm.
- Rust stable toolchain **1.94 or newer** (required by the current Tauri deep-link plugin).
- Microsoft C++ Build Tools (MSVC).
- Microsoft Edge WebView2 Runtime (available as an OS component on supported Windows 10/11 versions).

## Development

From this directory:

```powershell
npm install
npm run dev
```

On Windows development builds, the configured custom URL scheme is registered at startup for local testing.

## Windows installer

From this directory:

```powershell
npm install
npm run build
```

Tauri first generates Windows and PNG app icons from the repository's Ochre Foundry mark, then writes installer outputs under `src-tauri/target/release/bundle/`. The MSI and NSIS packages skip the WebView2 bootstrapper custom action: this app targets Windows 10/11, where WebView2 is supplied by the supported operating system. This avoids running a redundant network/bootstrapper installer inside Windows Installer; machines missing the OS WebView2 runtime are outside the supported prerequisite baseline.

## Automated Windows installer pipeline

A pinned GitHub Actions workflow is configured at `.github/workflows/ochre-platform-windows.yml`. It builds on Windows and attaches MSI/NSIS installers to a **draft prerelease** (`ochre-platform-v0.1.0`); it does not publish a public release. It runs on relevant pushes to `ochre-platform-desktop` and supports manual `workflow_dispatch` from GitHub Actions.

The GitHub connector available in this session can inspect runs and retry failed jobs, but does not expose the workflow-dispatch operation. The workflow file was committed; an Actions run has not yet been confirmed. Do not treat the installer as built until the run completes successfully and the draft release contains both installers.

## Not production-ready yet

The following work is intentionally not represented as complete:

1. **Supabase allowlist:** the project owner has now added the exact custom redirect URL above. The actual desktop sign-in callback still requires runtime verification.
2. **Authentication verification:** no real email was sent and no Windows deep-link round trip was executed; PKCE source integration is not runtime-tested.
3. **Hosted portal:** the `ochre-foundry` Pages project and its production URL must be configured before public distribution.
4. **Game distribution:** verified purchases, downloadable game builds, installation, updates, and launch management are not enabled yet.
5. **Desktop updater:** signed update manifests and release signing are not configured.
6. **Installer build:** no Windows runner was used and no MSI/NSIS installer was produced.

No GitHub Actions workflow, installer build, deployment, or release was started for this source change.
