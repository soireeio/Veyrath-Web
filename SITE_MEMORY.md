# OCHRE FOUNDRY — WEBSITE PROJECT MEMORY
Updated: 2026-12-26

## Identity
- Official studio brand: **Ochre Foundry**. Public copy must not use the legacy VeyRath/Veyrath identity.
- Intended central portal: https://ochrefoundry.pages.dev/ (Cloudflare Pages project provisioning and live verification remain pending).
- Existing live KOKVARA OATH site https://kokvara-oath.pages.dev/ must remain intact until migration is verified.
- Source repository is historically named `soireeio/Veyrath-Web`; repository name is legacy metadata only.
- Portal work is isolated on branch `ochre-foundry-portal`; do not merge to `main` until the separate Pages project is configured and approved.

## Product architecture and truth
- Central studio homepage focuses on the studio, its worlds, the Kokvara Oath showcase, development journal/social channels, founder and contact.
- Homepage no longer displays Ochre Player Services / Ochre ID, account registration, or an official downloads center.
- Kokvara Oath is clearly marked **In Development**; visitors are directed to the game page and development/social channels.
- Existing KOKVARA OATH page/assets are preserved at `/games/kokvara-oath/`.
- Never claim unimplemented authentication, friends, rankings, achievements, saves or account features are operational.
- Do not invent contact email addresses, release dates, downloads, partnerships or operational services. The contact CTA points to the verified Ochre Foundry Instagram account.

## Design / technical
- Premium cinematic studio identity: deep charcoal/black, restrained copper/amber (#B86B35 / #D98A4E), parchment-toned typography, subtle grain, radial light, hover depth and scroll reveal.
- Homepage is bilingual. Every visible content string with TR/EN variants switches through the EN/TR control.
- At viewport widths <=767px, navigation collapses to studio mark, language control and a fullscreen dark hamburger menu.
- Kokvara Oath is the central full-width cinematic showcase, with existing image assets in 16:9 gallery frames. Gallery assets are existing repository files, not vector placeholders.
- Static HTML/CSS/JS, Cloudflare Pages compatible, no paid APIs or tracking scripts. Reduced-motion and keyboard focus states are supported.
- Homepage JSON-LD graph declares Organization, Person (Ufuk Yusuf Bükük) and VideoGame (Kokvara Oath); metadata includes canonical, Open Graph, Twitter card, description, author and robots.
- Structured data improves identity consistency but does not guarantee Google ranking or a knowledge panel.

## Founder / official profiles
- Public founder: **Ufuk Yusuf Bükük**, title **Founder & Game Director**.
- Official profiles: Instagram https://www.instagram.com/ochrefoundry/ ; YouTube https://www.youtube.com/@ochrefoundryy ; X https://x.com/OchreFoundryDev ; Threads https://www.threads.com/@ochrefoundry ; TikTok https://www.tiktok.com/@soire_e0.

## Hosting safeguards
- Cloudflare Pages project target name is `ochre-foundry` (`wrangler.toml`); Pages output directory remains `./site`.
- Existing production deployment is the KOKVARA OATH site. Do not push this portal to production main before a separate `ochre-foundry` Pages project exists.
- This branch is a prepared migration candidate; production deploy and live visual QA are not verified.
- Do not start Actions workflows or deployment without explicit user instruction.

## Change log
- 2026-12-25: Rebuilt `site/index.html` as a premium bilingual studio portal. Removed player services/account/download center; replaced defensive copy with concise development messaging; localized eyebrow labels; added mobile fullscreen navigation, copper/amber lighting, grain, reveal motion, cinematic full-width Kokvara Oath showcase, existing 16:9 image gallery, and Organization/Person/VideoGame JSON-LD. Contact CTA uses verified Instagram profile. No Actions workflow or production deployment started. Live visual QA remains pending.

- 2026-12-25: Refined homepage imagery and responsive identity: removed all legacy VeyRath/gallery image references from the Kokvara showcase; gallery now points to `/assets/concept-1.jpg`, `/assets/concept-2.jpg`, and `/assets/concept-3.jpg`; hero and game showcase use independent `/assets/hero-bg.jpg` and `/assets/kokvara-main.jpg` paths; mobile header hides the studio descriptor and retains the language control plus fullscreen hamburger navigation; founder seal uses the existing Ochre emblem SVG instead of text initials. Image files are intentionally path placeholders for the studio's own artwork. No deployment or Actions run started.

- 2026-12-25: Temporarily disabled the three Kokvara concept gallery figures by wrapping the gallery markup in an HTML comment. Removed missing `hero-bg.jpg` and `kokvara-main.jpg` CSS background references. Hero and showcase now use CSS-only charcoal gradients, copper/amber radial light, layered haze, and the existing `ochre-mark.svg` as a large translucent watermark. Existing founder emblem remains the only active image element and references a verified SVG asset. No deployment or Actions run started.


## 2026-12-25 — Ochre ID / Passport / Cloud ilk altyapı
- Kullanıcının önceki açık talimatı korunuyor: ana stüdyo sayfasında Ochre ID, hesap kayıt formu veya indirme merkezi tanıtımı gösterilmeyecek. Oyuncu hizmetleri ayrı `/account/` rotasında hazırlanır; ana sayfaya otomatik bağlantı eklenmez.
- Supabase projesi: mevcut `Veyrath` projesi (`uwzkkwzchgqrbhpgaott`, ap-northeast-1). Mevcut oyun tablolarına dokunulmadı; yeni ortak platform tabloları `ochre_` ad alanında ayrıştırıldı.
- Oluşturulan tablolar: `public.ochre_profiles` (benzersiz OCH- oyuncu kimliği ve görünen ad), `public.ochre_game_catalog` (Kokvara Oath katalog kaydı, geliştirme aşamasında), `public.ochre_cloud_saves` (oyun/slot bazlı JSONB kayıtları, 1 MiB sınırı, revision ve zaman damgası).
- Üç tabloda da RLS etkin. Profilde yalnızca kendi satırını okuma/oluşturma ve görünen adını güncelleme; bulut kayıtlarında yalnızca kendi satırını okuma/oluşturma/güncelleme/silme politikaları kuruldu. Oyun kataloğu salt okunur.
- Ayrı `/account/` sayfası oluşturuldu: e-posta magic-link giriş/kayıt, Ochre Passport profil görünümü, Ochre Play oyun kataloğu ve Ochre Cloud kayıt durumu. Oturum açan oyuncu, aynı Supabase kimliğiyle Godot oyununa giriş yapabilmek için ayrıca oyun parolası belirleyebilir. Sayfa `noindex,nofollow`; ana sayfa navigasyonuna eklenmedi.
- Güvenlik: tarayıcıda yalnızca Supabase publishable key kullanılır; service-role/secret key yoktur. Supabase JS CDN sürümü 2.121.0 olarak sabitlendi. Şifre toplanmaz/saklanmaz.
- **Durum: VERİTABANI ALTYAPISI VE WEB KODU BRANCH'E COMMIT EDİLDİ.** Magic-link üretim testi henüz yapılmadı. Supabase Auth redirect allowlist'e `https://ochrefoundry.pages.dev/account/` eklenmesi gerekir; mevcut connector bu Auth URL ayarını değiştirmeyi desteklemiyor. Cloudflare Pages ayrı proje/deploy ve canlı tarayıcı QA henüz doğrulanmadı. Magic-link üretim testi henüz yapılmadı. Supabase Auth redirect allowlist'e `https://ochrefoundry.pages.dev/account/` eklenmesi gerekir; mevcut connector bu Auth URL ayarını değiştirmeyi desteklemiyor. Cloudflare Pages ayrı proje/deploy ve canlı tarayıcı QA henüz doğrulanmadı.
- Godot tarafı: Kokvara Oath'ın VeyrathCloud autoload'unda ortak ochre_cloud_saves/RPC yolu hazır; ancak USE_OCHRE_CLOUD_STORAGE=false güvenlik anahtarı nedeniyle yeni yol henüz etkin değil. Mevcut eski bulut kayıt yolu çalışmaya devam ediyor. RPC migration veritabanına bağlantı zaman aşımı nedeniyle henüz uygulanıp doğrulanamadı. Ayrı bir genel Godot Ochre SDK ve diğer oyun entegrasyonları henüz yok. Başarımlar/istatistikler/arkadaşlar da uygulanmadı.
- Supabase güvenlik denetimi yeni tablolarda RLS/policy yapılandırmasını doğruladı. Projede önceden var olan `public.rls_auto_enable()` SECURITY DEFINER erişim uyarısı ve Auth leaked-password koruması uyarısı yeni tabloların dışında kaldı; bu görevde değiştirilmedi.
- Supabase migration: `ochre_player_identity_and_cloud_saves` başarıyla uygulandı. Tablolar ve policy sayıları SQL sorgusuyla doğrulandı: profiles 3, game catalog 1, cloud saves 4.

- Ek güvenlik sertleştirmesi: authenticated rolünün cloud-save `user_id`, `id`, `revision`, `created_at` ve `updated_at` alanlarını değiştirmesi engellendi; yalnızca oyun/slot/sürüm ve kayıt payload alanları yazılabilir. SQL doğrulaması `user_id` ve `revision` update yetkilerini false, `save_data` update yetkisini true döndürdü.
- İkinci Supabase migration: `ochre_cloud_save_column_privileges` başarıyla uygulandı ve migration listesinde doğrulandı.
- GitHub commit: `e7e2e5307cf0d22f53953ac954680d72b7d7e1d7` — Ochre ID ve oyuncu bulut altyapısı. Takip commit'i `bca56cfc67ed15ab97d6c5c37c3a4783e4aac716` — cloud-save kolon yetkileri sertleştirmesi ve bellek kaydı.

- Ortak Godot kimliği için hesap sayfasına oyun parolası oluşturma alanı eklendi. Web hesabı magic-link kullanır; Kokvara Oath'ın mevcut e-posta/parola girişi aynı Supabase Auth kullanıcısını kullanır. Parola tarayıcı uygulamasında saklanmaz; yalnızca Supabase Auth'a iletilir.
- Godot bulut kayıt entegrasyonu için `ochre_upsert_cloud_save` RPC migration'ı hazırlandı; Supabase veritabanı bağlantısı zaman aşımı nedeniyle bu aşamada uygulanıp doğrulanamadı. RPC uygulanmadan Godot tarafındaki yeni kayıt yazımı etkin kabul edilmez.

- Godot istemci entegrasyonu kaynak commit'i: `soireeio/Kokvara-Oath` main `4add7d1c23dcc4b218cff86dd02e974740a781a9`. Aktif istemci artık eski Veyrath tablo/RPC adlarını kullanmıyor; JSONB yükleme ve oyun/slot kapsamı eklendi. Gerçek bulut bağlantısı RPC migration uygulanana kadar BEKLİYOR.

- Geçiş güvenliği: game repo commit 9ec76dd9d7e6a33150b1a79a5d75c463bc1807f8 ile yeni ortak cloud storage yolu doğrulanana kadar kapalı tutuldu; mevcut eski bulut kayıt senkronizasyonu korundu.


## 2026-12-25 — Ochre ID portal UX clarification
- Account area remains separate at `/account/`; the studio homepage navigation is unchanged.
- Added in-account navigation for Overview, Profile, Games, and Cloud Saves so the signed-in passport reads as a player account hub rather than a single long form.
- Corrected password semantics: Supabase Auth password is the shared **Ochre ID account password**, not a Kokvara-only or per-game password. Kokvara Oath is the first planned game client for this shared sign-in. The UI and status messages now use this accurate terminology.
- No unsupported functionality was added: game catalog continues to show development status; cloud saves remain explicitly pending until the database RPC and Godot client are verified.
- No production deployment or GitHub Actions workflow was started. Changes are isolated to `ochre-foundry-portal`.


## 2026-12-25 — Purchase entitlement foundation
- Approved business model: Kokvara Oath is a one-time purchase with lifetime access on the platform where it was purchased. Ochre ID remains free. No default cross-buy between Steam and Google Play.
- Applied Supabase migrations ochre_purchase_entitlements and ochre_purchase_catalog_and_policy to project uwzkkwzchgqrbhpgaott.
- Added ochre_platform_accounts for server-verified Steam / Google Play account links, ochre_purchase_transactions for verified store transactions, and ochre_entitlements for platform-scoped lifetime ownership (expires_at IS NULL). RLS is enabled. Client roles cannot write transaction or entitlement rows; purchase transactions have an explicit deny policy. Authenticated users can read only their own linked accounts and entitlements.
- Seeded the Kokvara Oath catalog record as in development with PC (Steam) and Android (Google Play) platform labels.
- Ochre Passport now includes a Purchases section that displays only entitlements linked to the signed-in Ochre ID. It explicitly explains that store purchases remain tied to their store accounts until a verified account-link flow exists.
- **Not complete:** Steam ownership verification, Google Play purchase-token verification, refund/revocation notifications, secure account linking, store product IDs, secret configuration, Godot client checks, and live purchase tests. No client-side purchase flag is trusted. No Actions or deployment was started.


## 2026-12-25 — Ochre Foundry homepage visual refinement
- Refined the main studio homepage on the isolated ochre-foundry-portal branch. The Kokvara Oath showcase now uses the existing repository artwork at /assets/kokvara-hero-background.png instead of relying on empty gradients alone.
- Replaced the CSS-only diamond brand mark with the existing official Ochre emblem SVG in the header and footer.
- Improved hero typography and spacing, studio feature cards, cinematic showcase overlays, journal panels, founder panel, CTA contrast, and mobile-specific image positioning.
- Kept the homepage bilingual, retained all verified social destinations and existing page sections, and preserved the separate /account/ route (not added to the homepage navigation).
- No new art placeholders, external paid assets, tracking scripts, Actions runs, or production deployment were added. Live visual screenshot QA is still pending because the separate Ochre Foundry Pages deployment has not been verified.

- Follow-up visual QA adjustment: the Kokvara Oath artwork and dark overlays extend to the full viewport width while the content remains on the centered max-width grid, avoiding side gutters around the cinematic showcase.


## 2026-12-25 — Full Ochre Foundry portal visual redesign
- Redesigned the portal visual language across the studio homepage, Ochre ID / Passport account portal, Kokvara Oath page integration layer, and founder profile.
- Added shared motion/interaction tokens and a multicolor but restrained palette: copper/amber for studio identity, teal for cloud/service status, violet for Passport identity, green for game library, and gold for platform purchase entitlements.
- Homepage now has stronger gradient lighting, animated brand emblem, accent-colored studio cards, richer CTA buttons, and refined reveal transitions. Existing bilingual content, navigation, artwork, metadata, and the isolated /account route remain intact.
- Account portal now has a five-part ecosystem navigation rail (Ochre ID, Passport, Play, Cloud, Store License) linked to the existing sections. Each system surface has a distinct accent color. Existing auth, Supabase client logic, entitlement display, and honest pending states are preserved.
- Founder profile rebuilt as a responsive studio-branded page with animated emblem/orbits, color-coded value cards, social links, and existing Person/Organization structured data.
- Kokvara Oath page receives the shared interaction layer while retaining its separate steppe/bronze art direction and existing game-specific CSS.
- No production deployment, Actions run, or live screenshot verification was started. Changes remain isolated to ochre-foundry-portal.

- Follow-up interaction pass: founder profile now has a working TR/EN toggle; ecosystem rail routes signed-out visitors to the Ochre ID sign-in panel and signed-in visitors to their selected Passport/Play/Cloud/License section.


## 2026-12-25 — Professional visual correction / editorial art direction
- Replaced the generic circle-cross placeholder with a clean, light-on-transparent Ochre Foundry monogram based on the studio's supplied official branding artwork in Kokvara Oath assets.
- Removed the previous multicolor system: Ochre Foundry now uses a restrained charcoal / warm ivory / ochre palette with copper as the only accent. Teal, violet, and green are no longer used as decorative page colors.
- Homepage changed from colored boxed components to editorial layout: open typographic hero, unboxed three-column studio principles, full-bleed Kokvara Oath artwork, divider-led journal, and an unboxed founder feature. Existing game art remains the visual focal point.
- Ochre ID / Passport changed from tile navigation and colored dashboard cards to plain service links, a single focused sign-in surface, quiet section navigation, and line-based library/license/save rows. Existing Supabase/auth and entitlement code retained.
- Founder profile now uses the same restrained palette, a clear logo placement, typographic hierarchy, and open columns instead of colored cards/orbit decoration.
- Kokvara Oath studio backlink now includes the official Ochre Foundry mark; removed the generic geometric placeholder from the game wordmark header.
- Reference review: Larian Studios' official homepage uses a prominent game feature, direct game navigation, and editorial sections for games, studio, and careers; Remedy's official homepage leads with its creative mission and a concise games/news hierarchy. Adapted these principles without copying their layouts or brand assets.
- Verification in this pass is source-level only; live browser screenshot QA and deployment remain pending. No Actions workflow was started.

- Final refinement: added a single understated "Oyuncu hesabı / Player account" route to the studio navigation and footer so Ochre ID is discoverable without a dashboard tile. Added a mobile reduced-motion override to the homepage visual layer.


## 2026-12-25 — Ochre Foundry amblem düzeltmesi
- Kullanıcı, önceki SVG amblemin kesik/eksik olduğunu ve site paletiyle uyumsuz göründüğünü bildirdi.
- Orijinal marka referansı `soireeio/Kokvara-Oath/assets/branding/image_4be26606.jpg` doğrudan incelendi. Önceki `ochre-mark.svg` çiziminin halka ve iç monogramı eksik temsil ettiği doğrulandı.
- `site/assets/ochre-mark.svg` tam kare 1024×1024 görünüm kutusuyla yeniden oluşturuldu; tam halka ve iç monogram tek parça, kırık beyaz `#eeeae2` olarak tanımlandı. Arka plan şeffaf bırakıldı.
- Site ana sayfası, hesap ve kurucu stillerinde kullanılan kırık beyaz marka tonu mevcut koyu kömür zeminle eşleştirildi; bakır/kehribar yalnızca vurgu rengi olarak korunuyor.
- Kaynak kod güncellemesi yapıldı; canlı dağıtım ve tarayıcı ekran görüntüsü doğrulaması yapılmadı. Actions başlatılmadı.



## 2026-12-25 — Ochre Passport hesap merkezi UX yenilemesi
- Kullanıcı hesabının Supercell benzeri, oyun odaklı ve premium bir oyuncu merkezi gibi görünmesi istendi; marka kimliği kopyalanmadan oyuncu profili hiyerarşisi güçlendirildi.
- `site/account/index.html`: Passport kimlik alanı gerçek oyuncu profili başlığına dönüştürüldü; dinamik avatar baş harfleri, görünen ad, OCHRE oyuncu ID'si, e-posta ve hesap durumu alanları eklendi.
- `site/assets/ochre-id.js`: Supabase `ochre_profiles.display_name` verisi profil başlığına aktarılıyor; ad kaydedildiğinde avatar baş harfleri ve görünen ad anında güncelleniyor. Auth, profil kaydetme, parola, katalog, lisans ve kayıt işlevleri korundu.
- `site/assets/ochre-account.css`: koyu kömür/kırık beyaz/bakır renk sistemi içinde daha güçlü tipografi, daha belirgin Passport profil alanı, dairesel oyuncu avatarı, sade navigasyon ve mobil uyumlu hesap düzeni eklendi.
- **Oyuncu seviyesi bilinçli olarak gösterilmedi:** Godot tarafında `experience` XP değişkeni var ancak doğrulanmış bir seviye/XP eşik sistemi, hesap profiline senkronizasyonu ve oyun HUD'ında kalıcı oyuncu adı/seviye bandı henüz yok. XP şu an yerel oyun ilerlemesinde; ortak Ochre Cloud yazımı da RPC doğrulaması beklediği için hesaplar arası ilerleme kaynağı olarak kullanılamaz.
- **Godot içi Google Play Games benzeri overlay bu görevde uygulanmadı.** Mevcut hesap paneli e-posta/parola girişi ve bulut kayıt işlemlerini sunuyor; oyuncu adı/seviye HUD bileşeni bulunmuyor.
- Kaynak kod kontrolleri yapıldı; canlı tarayıcı screenshot QA, Auth akış testi ve deployment yapılmadı. GitHub Actions başlatılmadı.

## 2026-12-25 — Ochre ID ortak oyuncu ağı / Passport genişletmesi
- Ochre Passport artık yalnızca giriş ve lisans ekranı değil; ortak oyuncu profilinin merkezidir. Hesap ekranına Arkadaşlar, Başarımlar, Oyun Geçmişi ve dört temel oyuncu metriği (oyun sayısı, doğrulanmış başarım sayısı, toplam oturum süresi, seviye) eklendi.
- Arkadaş sistemi: OCH- oyuncu ID'siyle arama, istek gönderme, gelen isteği kabul/ret ve arkadaş kaldırma. Profil dizininde yalnızca oyuncu kimliği/görünen ad/oyuncu ilerleme alanları bulunur; e-posta alanı oyuncu dizininde paylaşılmaz.
- Başarım kataloğu ochre_achievements, oyuncu kazanımları ochre_user_achievements tablolarında. Kokvara Oath için ilk dört gerçek oyun kilometre taşı tanımlandı: İlk Yemin (prolog), İlk Çatışma, Bölge Muhafızı ve Dokuz Kök. İstemciden gelen kazanımlar client_reported olarak kalır; yalnızca güvenilir sunucu entegrasyonu server_verified işaretleyebilir. Passport bunları ayrı etiketler.
- Oyun geçmişi ochre_game_sessions tablosunda; süre DB tarafından ended_at - started_at ile hesaplanır. ochre_end_game_session(uuid) kullanıcı oturumunu güvenli biçimde kapatır. ochre_player_stats güvenli, security_invoker görünümüdür ve yalnızca oturum sahibinin özetini döndürür.
- Ortak oyuncu seviyesi XP'den hesaplanır: level = floor(sqrt(XP / 250)) + 1. Başlangıç eşikleri: 0 XP → Seviye 1, 250 XP → Seviye 2, 1.000 XP → Seviye 3, 2.250 XP → Seviye 4. XP reported_xp olarak işaretlenir; bu aşamada istemci kaynaklıdır, rekabetçi/anti-cheat doğrulaması değildir.
- Supabase migrations başarıyla uygulandı: 20261225195059_ochre_player_network_social_achievements_history, 20261225195146_ochre_reported_player_level_progress, 20261225195336_ochre_kokvara_achievements_and_session_finish, 20261225195400_ochre_platform_foreign_key_indexes. Aynı SQL dosyaları supabase/migrations/ altında repoya eklendi.
- RLS etkin; arkadaş ilişkileri taraflarla sınırlı, kullanıcı başarımları ve oturumları sahibine ait, katalog yalnızca aktif kayıtları okutur. Profil yazma yetkileri sütun bazında display_name ve reported_xp ile sınırlandırıldı. Oyuncu oturumu sonlandırma fonksiyonu SECURITY INVOKER.
- Supabase security advisor kontrolünde yeni ağ tablolarına ilişkin güvenlik uyarısı kalmadı. Önceden var olan rls_auto_enable() fonksiyonunun EXECUTE yetkisi public/anon/authenticated rollerinden kaldırıldı. Kalan Auth uyarısı: leaked-password protection kapalı; mevcut kullanıcı parolalarını etkilememek için otomatik açılmadı. Performans advisor'ındaki eski ochre_cloud_saves.game_id ve ochre_platform_accounts.user_id FK indeks eksikleri giderildi; kullanılmamış indeks uyarıları yeni tabloların henüz kullanıcı trafiği almamasından kaynaklanıyor.
- Godot Kokvara-Oath tarafında profil/XP yükleme ve senkronizasyonu, oyun oturumu açma-kapama, milestone başarımlarını bildirme ve oyun HUD'ında ad/oyuncu ID/seviye gösterimi eklendi. Şu an yalnızca Kokvara Oath bağlandı; diğer Ochre oyunları henüz entegre değil.
- Bilinçli sınırlar: istemci XP/başarım verisi anti-cheat doğrulamasından geçmiyor; oyun beklenmedik biçimde kapatılırsa oturum sonlandırma isteği gönderilemeyebilir; Steam/Google Play hesap doğrulaması ve satın alma işlemleri, PSN/Xbox bağlantıları, çapraz oyun/arkadaş çevrimiçi durumu henüz tamamlanmadı.
- Doğrulama: Supabase migration kayıtları, tablolar, RLS politikaları, achievement seed verileri, session RPC, seviye formülü ve security advisor kontrol edildi. Godot pytest, GDScript parser/runtime, web tarayıcı ekran görüntüsü ve canlı hesap testi çalıştırılmadı. Deployment ve Actions başlatılmadı.
- İlgili game repo commitleri: 99b9a105, 4b424a77, 293f3c33, 6b5211e0, 66fd6af0, d5738b50, 0afa6a51, 293a754d. İlgili portal migration ve UI değişiklikleri bu dalda; son migration dosyası commit'i c7862e1.


- Son güvenlik düzeltmesi: Supabase migration 20261225195500_revoke_rls_auto_enable_rpc_execution ile mevcut event-trigger fonksiyonunun RPC EXECUTE yetkisi kalıcı migration olarak da kaydedildi. Son security advisor kontrolünde yalnızca Supabase Auth leaked-password protection ayarının kapalı olduğu uyarısı kaldı.
- Son kaynak doğrulaması: hesap HTML'inde 44 benzersiz ID, yinelenen ID yok; JavaScript'in kullandığı tüm ID seçicileri HTML'de mevcut; hesap CSS süslü parantez sayısı dengeli; beş migration dosyası dalda mevcut. Bunlar kaynak kontrolleridir, tarayıcı/gerçek hesap testi değildir.


## 2026-12-25 — Ochre Foundry Platform PWA ilk sürüm
- Yeni, ayrı `/platform/` alanı eklendi. PC ve Android tarayıcılarında kurulabilir PWA olarak tasarlandı; ana stüdyo sitesi ve mevcut `/account/` kimlik merkezi korunuyor.
- Platform arayüzü: Ana sayfa, Ochre Store, oyun kütüphanesi, oyuncu profili/XP özeti, arkadaşlar ve Ochre ID bağlantıları. TR/EN arayüz geçişi, dar ekran menüsü ve uygulama yükleme istemi eklendi.
- Supabase mevcut Ochre ID altyapısı kullanılıyor: `ochre_profiles`, `ochre_game_catalog`, `ochre_entitlements` ve `ochre_player_stats`. Yeni bir ücretli servis, ayrı üyelik veya yeni kullanıcı veritabanı eklenmedi.
- PWA manifesti ve uygulama kabuğu için service worker önbelleği eklendi. Supabase Auth ve REST istekleri service worker önbelleğine alınmaz. PWA kurulumu, native Windows EXE veya Android APK değildir.
- Mağaza şu an yalnızca katalog/ürün keşif yüzeyidir. Ödeme düğmeleri bilinçli olarak devre dışıdır; Steam satın alma doğrulaması, Google Play Billing/purchase-token doğrulaması, iade/iptal webhook'ları ve güvenli lisans ataması tamamlanmadan gerçek ödeme alınmaz. Platform lisansı satın alınan mağazaya bağlı kalır; cross-buy varsayılan değildir.
- Kütüphanede yalnızca Supabase üzerinde doğrulanmış etkin platform lisansları listelenir. Oyun indirme/kurulum/güncelleme ve çalıştırma düğmeleri, dağıtılabilir oyun paketi ve launcher servisleri henüz bulunmadığı için devre dışıdır. Kokvara Oath katalog kaydı hâlâ geliştirme aşamasındadır.
- Ochre ID girişinde mevcut Supabase Auth magic-link akışı kullanılır; platformdan gönderilen giriş bağlantısı izin listesinde mevcut olan `/account/` adresine döner. Aynı origin oturumu platformda yeniden açılır.
- `site/account/index.html` üst navigasyonuna Platform bağlantısı eklendi.
- Ek hata düzeltmesi: `site/assets/ochre-id.js` içindeki `renderActivity` fonksiyonuna eksik `stats` parametresi eklendi; oyuncu istatistikleri artık tanımlanmamış değişkene erişmeye çalışmaz.
- Kaynak değişiklikleri `ochre-foundry-portal` dalında commit edildi. GitHub Actions, Pages deployment, canlı PWA kurulum testi, tarayıcı screenshot QA, gerçek ödeme veya oyun paketi indirme testi başlatılmadı.
- Sonraki teknik aşama: platforma gerçek PC/Android dağıtım kanallarını bağlamak; Steamworks ve Google Play satın alma doğrulaması için gerekli ürün kimlikleri/mağaza hesapları ve sunucu tarafı doğrulama katmanını kurmak. Native launcher ancak paket kurulum/güncelleme/oyun çalıştırma protokolü netleştikten sonra ayrı istemci olarak ele alınmalı.


## 2026-12-25 — Store ownership verification backend (source staged)
- Mevcut Supabase satın alma şeması yeniden doğrulandı: `ochre_platform_accounts`, `ochre_purchase_transactions`, `ochre_entitlements`; istemci rollerinde transaction/entitlement yazma yetkisi yok. Mevcut RLS ve platform kapsamlı lifetime lisans modeli korundu.
- `supabase/functions/ochre-verify-store-purchase/index.ts` eklendi. Supabase Auth access token doğrulaması sonrası Steam ve Google Play doğrulama yollarını sunar; service-role/secret key yalnızca Edge Function runtime'ında kullanılır.
- Steam: Web API session ticket `AuthenticateUserTicket` ile doğrulanır; aynı `ochre-foundry` ticket identity kullanılır; ardından `CheckAppOwnership` permanent AppID ownership denetler. Geçici erişim, Family Sharing, free weekend ve PC Café erişimi lifetime satın alma kabul edilmez. Steam hesabı yalnızca ownership doğrulandıktan sonra bağlanır.
- Google Play: Android Publisher API `purchases.productsv2.getproductpurchasev2` kullanılır. `purchaseStateContext.purchaseState`, tam product ID ve `obfuscatedExternalAccountId` eşleşmesi kontrol edilir. Hesap bağlama değeri `SHA-256("ochre:" + Supabase auth user UUID)`; istemci BillingClient bu değeri purchase öncesi set etmelidir. Ham purchase token veritabanına yazılmaz; SHA-256 özeti tutulur. Doğrulama sonrası one-time purchase acknowledge çağrısı yapılır.
- İşlem ve lisans yazımları server-side service key ile yapılır; mevcut unique constraint'ler idempotent upsert için kullanılır. Steam sahipliği kaybolursa ilgili Steam entitlement revoked yapılır.
- Edge Function kaynakları ve operasyon sözleşmesi commit edildi; ancak **function deploy edilmedi**. Mevcut Supabase bağlantısında Edge Function secret oluşturma/rotasyon aracı yok. Steam publisher key/AppID, Google service-account JSON ve Play product ID henüz sağlanmadı.
- Bilinen açıklar: Google RTDN refund/revocation webhook'u yok; Godot Steam ticket ve Google Play Billing entegrasyonları yok; Steam AppID ve Play product ID tanımlı değil; web/PC doğrudan kart ödeme sağlayıcısı seçilmedi; imzalı offline entitlement cache ve launch gate yok. Ödeme butonları kapalı kalmalı.
- Google Play'de uygulama içi dijital oyun satışı Play Billing politikasına tabi; istisna/alternatif program doğrulanmadan harici ödeme yönlendirmesi yapılmamalı. Kaynak: Google Play Payments policy ve Android Publisher API docs.
- GitHub Actions, Pages deployment, Edge Function deployment, gerçek satın alma veya canlı test başlatılmadı. Kaynak kontrolü yapılacak; runtime doğrulaması yapılmadı.
- Portal commits: `3c9a01bd`, `0cd9a594`, `af932066`, `59b3ddd2`, `fa5f629d`, `0fc7c5dd`. Game integration contract commit: `0ebdc440`.

## 2026-12-26 — Ochre Platform Windows desktop foundation
- Created isolated branch `ochre-platform-desktop` from `ochre-foundry-portal`; existing web portal and PWA sources were not replaced.
- Added a Tauri 2 Windows desktop application scaffold under `desktop/`. The desktop window opens the existing bundled `site/platform/index.html`; the full `site/` directory is used as the frontend distribution so the platform's existing root-relative assets and account route remain available.
- Added MSI and NSIS bundle targets, Windows app identity `com.ochrefoundry.platform`, Rust entry point, npm/Tauri scripts, and a minimal default capability containing only `core:default`.
- Added `desktop/README.md` with prerequisites, build commands, and explicit production blockers.
- Static source checks passed for package JSON, Tauri config JSON, capability JSON, expected platform route, Rust entry point, and the documented auth blocker.
- **Not complete / not verified:** no Windows build or installer was produced; no Tauri/Rust runtime test was run; no Windows visual QA was performed. Supabase magic-link auth still redirects to the current origin and requires a native deep-link callback plus matching Supabase redirect allowlist before desktop sign-in can be verified. The Ochre Foundry Pages production host is not yet verified. Game purchase verification, downloads, install/update manager, game launch, and signed desktop auto-updater remain unimplemented.
- No GitHub Actions workflow was started, no Actions run was triggered, and no deployment or release was created.
- Work branch: `ochre-platform-desktop`. Initial desktop source commits: `40b80041`, `d3fd5001`, `61b960e1`, `a6dad72a`, `a051be03`, `f10ff872`, `b5228d51`.
- Desktop packaging refinement: `npm run build` now generates PNG/ICO assets from the repository's Ochre mark with the Tauri icon CLI before bundling; MSI and NSIS bundle icon paths are configured. Added `desktop/.gitignore` for generated npm, Rust target, and Tauri schema outputs. This is source-configured only; icon generation and installer build have not been executed.

## 2026-12-26 — Ochre Platform Windows Ochre ID PKCE deep-link integration
- Extended the Tauri 2 desktop shell with the official Tauri deep-link plugin and single-instance integration. The single-instance plugin is registered before deep-link handling, as required for Windows second-launch URL forwarding.
- Registered the desktop callback scheme `com.ochrefoundry.platform://auth/callback` in `tauri.conf.json`; enabled the Tauri global API and only the required core-event/deep-link capabilities. Windows debug builds register the configured scheme for local testing.
- `site/platform/platform.js` now detects the Tauri runtime. Desktop sessions use Supabase PKCE with automatic URL parsing disabled; web/PWA sessions retain their existing implicit/browser flow and `/account/` redirect.
- Desktop magic-link requests now use the custom callback URI. The app validates the exact scheme, host and path, handles startup and subsequent deep links, and exchanges the one-time PKCE authorization code using `exchangeCodeForSession`. It does not log or persist the callback code. Listener registration occurs before checking startup URLs to reduce the chance of missing a callback during startup.
- Added the exact Supabase redirect allowlist entry and email-template compatibility instructions to `desktop/README.md`. **The Supabase Auth URL Configuration was not changed:** the available Supabase connector exposes no Auth URL-configuration update action. The project owner must add `com.ochrefoundry.platform://auth/callback` to Authentication → URL Configuration → Redirect URLs. Existing web redirect entries must remain.
- Static source checks passed: package/config/capability JSON parsing; JavaScript syntax compilation; desktop-only PKCE selection; preserved web redirect; custom scheme validation; code exchange presence; single-instance-before-deep-link plugin order; startup/running URL listeners; required capability declarations; and exact allowlist documentation.
- **Not runtime-verified:** no Supabase email was sent; no real PKCE callback was completed; no Windows deep-link invocation or single-instance round trip was executed; no Rust/Tauri compile was run.
- **Installer remains pending:** no Windows runner was used and no MSI/NSIS installer was produced. No GitHub Actions workflow was started or run, no Pages deployment was made, and no release was created. Respect the user's explicit pipeline trigger phrase `PİPELİNE BAŞLAT` before starting a build workflow.
- Relevant desktop/auth source commits: `2a6e8c2c`, `0481c1ba`, `c8261553`, `43528aa6`, `69eea341`, `f936f37d`, `d32a6330`, `c8fc97af`, `476c2ee7`, `3292fe55`, `a6d975de`.


## 2026-12-26 — Windows installer pipeline configured
- User confirmed the Supabase redirect allowlist entry `com.ochrefoundry.platform://auth/callback` has been added to Authentication URL Configuration.
- Added `.github/workflows/ochre-platform-windows.yml` on `ochre-platform-desktop`. The workflow builds on `windows-latest`, installs Node/Rust, generates the Ochre app icons, and invokes Tauri to build MSI and NSIS installers.
- External GitHub Actions are pinned to full commit SHAs: checkout v4.2.2, setup-node v4.4.0, dtolnay/rust-toolchain stable snapshot, and tauri-action v0.6.1.
- The workflow is configured for relevant pushes to the desktop branch and manual `workflow_dispatch`. Successful builds attach installers to a **draft prerelease** `ochre-platform-v0.1.0`; no workflow artifacts are used.
- The workflow started automatically from the workflow-file push. GitHub Actions run `51859781774` (`https://github.com/soireeio/Veyrath-Web/actions/runs/51859781774`) is currently in progress. Checkout and Node setup succeeded; Rust stable installation is in progress. **No installer has been built yet and no draft release has been confirmed.**
- Workflow commit: `8b0a0c6c77cf2ae70fcaba265ff611e2efece029`. README/workflow documentation commit: `f9e005a781127d0c05cf817d1e7754fa497351fd`.
- Next action: monitor run `51859781774`, inspect build logs, and confirm both MSI and NSIS assets on the draft prerelease before claiming completion.

## 2026-12-26 — Windows installer compile failure correction
- First Windows build run `51859781774` reached Rust compilation and failed because `tauri::generate_context!()` expands code that requires the `serde_json` crate, which was not declared in `desktop/src-tauri/Cargo.toml`.
- Added `serde_json = "1"` to the Tauri desktop dependencies. Renamed the Tauri setup closure parameter from `app` to `_app` while preserving the Windows debug deep-link registration, removing the release-build unused-variable warning without changing behavior.
- Fix commits: `7a55d9cdc4198b3a4ca0918bbc4cde3c4106f39c` (Cargo dependency) and `a12f9bdf11f79889e6ad42a495bd6ef67aacf4a8` (warning cleanup).
- Both changes match the Windows workflow's `desktop/**` push filter and therefore trigger follow-up Windows build runs. Compilation after the fix is **not yet verified**; do not claim the MSI/NSIS installers exist until a follow-up run completes successfully and the draft release contains both assets.


## 2026-12-26 — Windows desktop runtime verification
- Confirmed the Windows installer workflow run `51860367037` completed successfully on `windows-latest`; it produced MSI and NSIS installers and attached both to the draft prerelease `Ochre Platform v0.1.0`. The release remains a draft and unsigned.
- Added `.github/workflows/ochre-platform-runtime-smoke.yml` to validate Windows installation, application-window startup, custom Ochre ID callback protocol registration/dispatch, and uninstall for both MSI and NSIS packages.
- The first runtime workflow iterations could not download the draft assets: the public release download path did not resolve and the workflow token was denied access to the release-asset API. The workflow was changed to build the same branch source on `windows-latest` and test those locally generated installers, avoiding release-asset permissions and preserving the draft release.
- Current runtime test run: `51863608989`, head `ff95f88efc485c6da3ca9a30893d7edc7fc331c2`. At the time of this note, the workflow is still in the MSI/NSIS build step; installation and launch results are not yet known.
- **Ochre ID authentication is not verified by the protocol smoke test.** A real PKCE sign-in requires a controlled test mailbox to receive and open a single-use Supabase magic link. No real email, session exchange, or authenticated account test is claimed.


## 2026-12-26 — Windows runtime smoke test hang mitigation
- User reported that run `51863608989` had remained on the MSI install/launch step for an extended period. The run had already completed the Windows MSI/NSIS package build successfully; the MSI install step was the active step. Full job logs were unavailable from the GitHub log endpoint at inspection time, so the exact process responsible for the delay is not proven.
- Removed recursive executable discovery across LocalAppData and Program Files. MSI validation now resolves the installed executable only through Windows Installer uninstall metadata (`InstallLocation` / `DisplayIcon`) and bounded conventional install paths. NSIS validation now checks the exact configured install directory without recursive traversal.
- Added verbose MSI installation logging under the runner temp directory and a 180-second install-process timeout with an explicit diagnostic-log failure message.
- Changed the runtime smoke workflow to manual `workflow_dispatch` only. Editing the workflow no longer silently launches another Windows build; the user must explicitly say `PİPELİNE BAŞLAT`.
- Fix commits: `379f0c04` (bounded MSI/NSIS executable resolution and MSI timeout/logging), `ca1bf931` (manual-only workflow trigger).
- The already-running run `51863608989` belongs to the previous workflow revision and may continue until its existing job timeout; the available GitHub connector exposes no Actions-run cancellation operation. No replacement pipeline was started. The updated workflow itself has not yet been runtime-tested.

- Follow-up source review caught and corrected a PowerShell escaping issue in the first workflow edit; the Program Files (x86) environment-variable expression now uses valid PowerShell syntax. The MSI timeout check also verifies whether the process is still present after the bounded wait. Follow-up commit: `10d51bee`.

- Final source audit identified residual duplicated lines from an intermediate edit. The runtime workflow was therefore reconstructed as one complete, ordered YAML file. It now has one MSI test step, one NSIS test step, no recursive executable scans, bounded MSI install wait with verbose logging, and manual-only dispatch. This corrected full-file version supersedes the intermediate workflow edits. Commit: `5d0d6265`.


## 2026-12-26 — Runtime smoke workflow push trigger restored
- Restored automatic push triggering for `.github/workflows/ochre-platform-runtime-smoke.yml` on branch `ochre-platform-desktop`, limited to changes under `desktop/**` and changes to the workflow file itself. Kept `workflow_dispatch` enabled.
- This makes the workflow-file commit itself eligible to start the Windows runtime smoke test and runs it again for relevant desktop source changes; unrelated site and memory-only commits do not trigger it.
- Workflow trigger commit: `7f8d9714ca58482e9768479eb4cae6ef63f5a68b`. The Actions run was not yet visible in the immediate commit-run lookup; verify the run list before reporting that execution has started.


## 2026-12-26 — Windows installer smoke-test diagnosis
- Runtime smoke run `51866509359` (commit `7f8d9714ca58482e9768479eb4cae6ef63f5a68b`) built the Tauri app and produced both MSI (5.83 MiB) and NSIS (4.93 MiB) installers successfully. The MSI install process remained active beyond the 180-second guard; the MSI step failed and the NSIS step was skipped. The runner log did not include the contents of the temporary MSI verbose log, so the underlying Windows Installer failure/hang is **not yet diagnosed**.
- Workflow fix commit `cf79c0b4793e12af394dfd885aa44a4a69e862ff`: MSI timeout/nonzero-exit paths now print the final 160 lines of the verbose MSI log to the Actions console. MSI and NSIS installer tests are marked independently recoverable so a failed MSI check no longer prevents NSIS from running; a final summary step fails the job if either installer test fails. This is diagnostic isolation, not a claim that MSI installation is fixed.
- No pipeline was started by this change (`[skip ci]`). Next validation should inspect the printed MSI log tail and independently confirm the NSIS install/launch/uninstall path.


## 2026-12-26 — Windows installer root-cause correction
- Root cause identified in the Tauri configuration: the Windows installer was using Tauri's default `downloadBootstrapper` WebView2 installation mode. That mode executes a WebView2 bootstrapper from inside the MSI transaction and depends on a network/bootstrapper child process; the runner stalled at this MSI install phase. This was an unnecessary install-time action for the declared Windows 10/11 target, whose supported OS versions provide WebView2.
- Fixed in `desktop/src-tauri/tauri.conf.json`, commit `bda4c968c3b109f1aef710f3c23522447733783a`: explicitly set `bundle.windows.webviewInstallMode.type = "skip"` so neither MSI nor NSIS invokes a second WebView2 installer. The WebView2 runtime remains a platform prerequisite and is documented as such.
- Updated `desktop/README.md`, commit `393e47142f571efa84274c943149be7449c9a8c1`, to state the Windows 10/11 + WebView2 prerequisite and why the bundled bootstrapper is skipped.
- This is a configuration-level root-cause fix, not yet a verified successful install: a new Windows runtime run is still required to prove MSI install/launch/uninstall and NSIS install/launch/uninstall. Do not claim runtime success before that run.


## 2026-12-26 — MSI smoke-test argument quoting correction
- Runtime smoke run `51868083568` built both installers successfully. NSIS installation, app-window launch and uninstall all passed. MSI timed out after 180 seconds; the final summary correctly failed the job. A real Ochre ID PKCE login remains outside this smoke test.
- Inspection of the workflow command found a concrete test-script defect: the MSI file path contains spaces (`Ochre Platform_0.1.0_x64_en-US.msi`), but the PowerShell `Start-Process` call passed it as an unquoted element in an argument array. This can split the MSI path into multiple command-line arguments and invalidate the install invocation. The WebView2 bootstrapper skip was not sufficient to resolve the red run; do not describe it as the confirmed underlying MSI package defect.
- Corrected the invocation to construct one explicitly quoted argument string for both the MSI path and verbose log path. Workflow commit: `3d93cf81d8307ff036571a89959f5ceb295c09c7`.
- This correction has not been runtime-verified yet. The commit uses `[skip ci]`; wait for the user to explicitly say `PİPELİNE BAŞLAT` before starting another Actions run.

## 2026-12-26 — Windows runtime smoke run 51870184551 diagnosis
- Run `51870184551` built both MSI and NSIS packages successfully. MSI installed and its main application window opened successfully. The MSI test then failed because the test closed the app before invoking the custom URL and searched only for a process name after a cold-start dispatch; this did not verify the intended already-running single-instance forwarding path reliably.
- The NSIS test installed the package but the app process exited during launch. The previous workflow reported no process exit code or Windows Application event details, and the MSI step had failed before guaranteed uninstall, leaving possible cross-installer state contamination. The actual NSIS runtime exit cause is **not yet established**.
- Updated the smoke workflow in commit `c3e4c88a2fabe0a8d70e58505dc8093f66b03c6f`: MSI now keeps its first app instance alive while dispatching the custom callback URL, verifies that the original process remains alive, and uses a finally block to stop processes and uninstall MSI even after a failed assertion. NSIS launch failures now report the process exit code and recent matching Windows Application events to help identify the runtime fault.
- This is a test-isolation/diagnostic improvement, **not a confirmed fix** for the NSIS app exit or a verified deep-link round trip. No replacement Actions run was started; the workflow change uses `[skip ci]`. Wait for the user's explicit `PİPELİNE BAŞLAT` before the next Windows runtime run.


## 2026-12-26 — Windows runtime smoke run 51872381670 PASSED
- GitHub Actions run **51872381670** (run #8) completed with overall conclusion **success** on branch `ochre-platform-desktop`, commit `2ebed7e910fe7a4614a7d841da888f25d7384e91`. Trigger: `push`; job `Install, launch and protocol smoke tests` (job ID `160372394139`). All 13 reported job steps, including build, MSI, NSIS, authentication-boundary report, summary and post-job cleanup, completed successfully.
- Windows release build produced MSI `Ochre Platform_0.1.0_x64_en-US.msi` (5.83 MiB) and NSIS `Ochre Platform_0.1.0_x64-setup.exe` (4.92 MiB).
- **MSI smoke test passed:** MSI installed; Ochre Platform executable launched and created its expected main window; custom protocol registration was found; `com.ochrefoundry.platform://auth/callback?error=access_denied` was dispatched while the first app instance remained running; the MSI uninstall phase completed.
- **NSIS smoke test passed:** installer exited with code 0; executable was present in the configured install directory; Ochre Platform launched and created its expected main window; NSIS uninstall phase completed.
- Workflow summary explicitly reports `MSI smoke test: success` and `NSIS smoke test: success`. No installer, launch, protocol-dispatch, or uninstall failure appeared in the completed job logs.
- **Test boundary:** this is a successful Windows CI runner smoke test, not a real user-device installation or real Ochre ID authentication test. The custom URI used an `error=access_denied` callback to verify protocol dispatch/single-instance handling; it did not receive a magic link, exchange a PKCE code, establish an authenticated session, or validate a real account login. Code signing and public production release are also not established by this run.
- Run URL: https://github.com/soireeio/Veyrath-Web/actions/runs/51872381670
