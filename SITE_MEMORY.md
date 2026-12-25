# OCHRE FOUNDRY — WEBSITE PROJECT MEMORY
Updated: 2026-12-25

## Identity
- Official studio brand: **Ochre Foundry**. Public copy must not use the legacy VeyRath/Veyrath identity.
- Intended central portal: https://ochrefoundry.pages.dev/ (new Cloudflare Pages project not yet provisioned or verified).
- Existing live KOKVARA OATH site https://kokvara-oath.pages.dev/ must remain intact until migration is verified.
- Source repository is historically named `soireeio/Veyrath-Web`; repository name is legacy metadata only.
- Portal work is isolated on branch `ochre-foundry-portal`; do not merge to `main` until the new Pages project is configured and approved.

## Product architecture
- Central studio homepage with studio, games, player services, account, news, downloads, founder and support sections.
- Existing KOKVARA OATH page/assets are preserved at `/games/kokvara-oath/`.
- Ochre ID: planned shared identity/account system; not live.
- Ochre Play planned features: profile, achievements, play time, stats, friends, leaderboards, level unlocks, points and badges; not live.
- Ochre Cloud planned features: separate per-game cloud saves and cross-device sync; not live.
- Never claim unimplemented authentication, friends, rankings, achievements, saves or account features are operational.

## Founder / SEO
- Public founder: **Ufuk Yusuf Bükük**, title **Founder & Game Director**.
- Founder section uses Person and Organization JSON-LD and canonical URLs.
- Official profiles: Instagram https://www.instagram.com/ochrefoundry/ ; YouTube https://www.youtube.com/@ochrefoundryy ; X https://x.com/OchreFoundryDev ; Threads https://www.threads.com/@ochrefoundry ; TikTok https://www.tiktok.com/@soire_e0.
- Structured data improves identity consistency but does not guarantee Google ranking or a knowledge panel.

## Design / technical
- Professional cinematic studio style: charcoal/near-black, restrained copper/amber, ivory typography.
- Turkish/English toggle, responsive mobile navigation, keyboard focus, 44px minimum controls, reduced-motion support.
- Static HTML/CSS/JS, Cloudflare Pages compatible, no paid APIs or tracking scripts.
- No invented games, dates, releases, partnerships or downloads. No fake account forms or claims of operational services.

## Hosting safeguards
- Cloudflare Pages project target name is `ochre-foundry` (`wrangler.toml`); Pages output directory remains `./site`.
- Existing production deployment is the KOKVARA OATH site. Do not push this portal to production main before a separate `ochre-foundry` Pages project exists.
- This branch is a prepared migration candidate; production deploy and live visual QA are not verified.

## Change log
- 2026-12-25: Built the bilingual Ochre Foundry central portal, founder identity/schema, player-service vision, and dedicated KOKVARA OATH route preserving the existing page. Added SEO canonical metadata, sitemap and robots. No Actions workflow or production deployment started. New Pages project and live visual QA remain pending.
