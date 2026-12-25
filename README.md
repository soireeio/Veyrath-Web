# Ochre Foundry — Official Studio Portal

Bilingual Turkish/English studio portal. Cloudflare Pages static output: `site/`.

- Intended Pages project: `ochre-foundry` at https://ochrefoundry.pages.dev/.
- The central homepage introduces the studio, its worlds, the Kokvara Oath showcase, development journal, founder and official social channels.
- The existing KOKVARA OATH companion page is preserved at `/games/kokvara-oath/`.
- The separate `/account/` route contains the Ochre ID magic-link interface, Ochre Passport profile/game overview, and a password setup option for the existing Godot game login. It is intentionally not linked from the homepage and is marked `noindex,nofollow`.

## Player platform status

- Supabase project: existing `Veyrath` backend, with separate `ochre_` tables for the shared platform.
- `ochre_profiles`: player profile and generated OCH- player ID.
- `ochre_game_catalog`: studio game catalogue; Kokvara Oath is listed as `in_development`.
- `ochre_cloud_saves`: per-user, per-game, per-slot JSONB save storage with RLS ownership policies, 1 MiB payload limit, revision tracking and restricted column privileges.
- The browser client uses only the Supabase publishable key; no service-role or secret key is included.
- Magic-link UI and password setup are wired to Supabase Auth. Production email/redirect behavior still requires the `https://ochrefoundry.pages.dev/account/` redirect URL to be allowed in Auth settings and tested.
- The Godot client contains the shared Ochre Cloud path, but it remains disabled behind a rollout flag until the RPC migration is applied and verified. Existing legacy cloud synchronization remains active during this transition. Achievements, statistics, friends and leaderboards are not live and must not be advertised as available.

## Publishing safeguards

- This work is isolated on branch `ochre-foundry-portal`.
- The existing `main` branch and KOKVARA OATH production site must remain unchanged.
- Do not merge or deploy until the separate Cloudflare Pages project is verified and the owner approves the migration.
- Do not start GitHub Actions or a deployment without the owner's explicit instruction.
