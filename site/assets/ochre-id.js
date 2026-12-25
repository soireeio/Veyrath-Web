(() => {
  "use strict";

  const SUPABASE_URL = "https://uwzkkwzchgqrbhpgaott.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Gwy2ro-7kdZH39egqA3EWg_oaW20wh8";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = (selector) => document.querySelector(selector);
  let locale = document.documentElement.lang === "en" ? "en" : "tr";
  let activeUserId = null;

  const copy = (tr, en) => locale === "en" ? en : tr;
  const setStatus = (selector, tr, en) => {
    const node = $(selector);
    if (node) node.textContent = copy(tr, en);
  };

  function setLanguage(next) {
    locale = next === "en" ? "en" : "tr";
    document.documentElement.lang = locale;
    document.querySelectorAll("[data-tr][data-en]").forEach((node) => {
      node.innerHTML = node.dataset[locale];
    });
    $("#language-toggle").textContent = locale === "tr" ? "EN" : "TR";
    $("#language-toggle").setAttribute("aria-label", locale === "tr" ? "Switch language" : "Türkçe'ye geç");
    document.title = locale === "tr"
      ? "Ochre ID — Ochre Passport | Ochre Foundry"
      : "Ochre ID — Ochre Passport | Ochre Foundry";
  }

  function showSignedOut() {
    activeUserId = null;
    $("#auth-panel").hidden = false;
    $("#passport-panel").hidden = true;
    $("#auth-form").reset();
    $("#auth-submit").disabled = false;
  }

  function renderGames(games, saves) {
    const list = $("#games-list");
    list.replaceChildren();
    if (!games.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy("Henüz hesabına bağlanmış bir oyun yok.", "No games are linked to your account yet.");
      list.append(empty);
      return;
    }

    games.forEach((game) => {
      const card = document.createElement("article");
      card.className = "game-card";
      const title = document.createElement("h4");
      title.textContent = game.title;
      const description = document.createElement("p");
      description.textContent = game.platforms.join(" · ");
      const state = document.createElement("span");
      state.className = "game-state";
      state.textContent = game.status === "available"
        ? copy("KULLANILABİLİR", "AVAILABLE")
        : game.status === "archived"
          ? copy("ARŞİV", "ARCHIVED")
          : copy("GELİŞTİRME AŞAMASINDA", "IN DEVELOPMENT");
      const saveCount = saves.filter((save) => save.game_id === game.game_id).length;
      const cloud = document.createElement("p");
      cloud.textContent = saveCount
        ? copy(saveCount + " bulut kayıt alanı", saveCount + " cloud save slot(s)")
        : copy("Oyun içi bulut kayıt bağlantısı bekleniyor.", "In-game cloud-save integration is pending.");
      card.append(title, description, state, cloud);
      list.append(card);
    });
  }

  function renderSaves(saves, games) {
    const list = $("#saves-list");
    list.replaceChildren();
    if (!saves.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy(
        "Henüz bulut kaydı yok. Oyun içi entegrasyon tamamlandığında desteklenen oyunların kayıtları burada görünecek.",
        "There are no cloud saves yet. Saves from supported games will appear here after in-game integration is complete."
      );
      list.append(empty);
      return;
    }

    saves.forEach((save) => {
      const game = games.find((entry) => entry.game_id === save.game_id);
      const card = document.createElement("article");
      card.className = "save-card";
      const title = document.createElement("h4");
      title.textContent = game ? game.title : save.game_id;
      const slot = document.createElement("p");
      slot.textContent = copy("Kayıt alanı: ", "Save slot: ") + save.slot_key;
      const revision = document.createElement("p");
      revision.textContent = copy("Sürüm revizyonu: ", "Save revision: ") + save.revision;
      const date = document.createElement("p");
      const parsed = new Date(save.updated_at);
      date.textContent = copy("Son güncelleme: ", "Last updated: ") +
        (Number.isNaN(parsed.getTime()) ? "—" : new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
          dateStyle: "medium", timeStyle: "short"
        }).format(parsed));
      card.append(title, slot, revision, date);
      list.append(card);
    });
  }

  function renderEntitlements(entitlements, games) {
    const list = $("#licenses-list");
    list.replaceChildren();
    if (!entitlements.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy(
        "Bu Ochre ID hesabına henüz bir platform lisansı bağlanmamış. Steam ve Google Play satın alımları ilgili mağaza hesabında doğrulanır; hesap bağlantısı tamamlandığında burada görünür.",
        "No platform license is linked to this Ochre ID yet. Steam and Google Play purchases are verified against their store accounts and will appear here after account linking."
      );
      list.append(empty);
      return;
    }

    entitlements.forEach((entitlement) => {
      const game = games.find((entry) => entry.game_id === entitlement.game_id);
      const card = document.createElement("article");
      card.className = "license-card";
      const title = document.createElement("h4");
      title.textContent = game ? game.title : entitlement.game_id;
      const platform = document.createElement("p");
      platform.textContent = entitlement.platform === "steam" ? "PC · Steam" : "Android · Google Play";
      const state = document.createElement("span");
      state.className = entitlement.status === "active" ? "license-state active" : "license-state revoked";
      state.textContent = entitlement.status === "active"
        ? copy("ÖMÜR BOYU LİSANS", "LIFETIME LICENSE")
        : copy("GERİ ALINMIŞ", "REVOKED");
      const term = document.createElement("p");
      term.textContent = entitlement.expires_at
        ? copy("Bitiş: ", "Expires: ") + new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", { dateStyle: "medium" }).format(new Date(entitlement.expires_at))
        : copy("Tek seferlik satın alma · Süresiz erişim", "One-time purchase · Lifetime access");
      card.append(title, platform, state, term);
      list.append(card);
    });
  }

  async function loadPassport(user) {
    if (!user || activeUserId === user.id) return;
    activeUserId = user.id;
    $("#auth-panel").hidden = true;
    $("#passport-panel").hidden = false;
    $("#account-email").textContent = user.email || "";
    setStatus("#dashboard-status", "Oyuncu profilin yükleniyor…", "Loading your player profile…");

    let profileResult = await client
      .from("ochre_profiles")
      .select("user_id,player_id,display_name,created_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profileResult.error && !profileResult.data) {
      profileResult = await client
        .from("ochre_profiles")
        .insert({ user_id: user.id })
        .select("user_id,player_id,display_name,created_at")
        .single();
    }

    if (profileResult.error || !profileResult.data) {
      setStatus("#dashboard-status",
        "Oyuncu profili alınamadı. Veritabanı erişim ilkelerini kontrol etmek gerekiyor.",
        "Could not load the player profile. Database access policies need to be checked.");
      return;
    }

    const profile = profileResult.data;
    $("#player-id").textContent = profile.player_id;
    $("#display-name").value = profile.display_name || "";
    const passportName = profile.display_name || copy("Oyuncu", "Player");
    $("#passport-player-name").textContent = passportName;
    const initials = passportName.trim().split(/\\s+/).slice(0, 2).map((part) => Array.from(part)[0] || "").join("").toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US");
    $("#passport-player-avatar").textContent = initials || "O";

    const [gamesResult, savesResult, entitlementsResult] = await Promise.all([
      client.from("ochre_game_catalog").select("game_id,title,status,platforms").order("title"),
      client.from("ochre_cloud_saves").select("game_id,slot_key,revision,updated_at")
        .eq("user_id", user.id).order("updated_at", { ascending: false }),
      client.from("ochre_entitlements").select("game_id,platform,status,granted_at,expires_at")
        .eq("user_id", user.id).order("granted_at", { ascending: false })
    ]);

    if (gamesResult.error || savesResult.error || entitlementsResult.error) {
      setStatus("#dashboard-status",
        "Oyun veya bulut kayıt bilgileri alınamadı. Lütfen daha sonra tekrar dene.",
        "Could not load game or cloud-save information. Please try again later.");
      return;
    }

    renderGames(gamesResult.data || [], savesResult.data || []);
    renderSaves(savesResult.data || [], gamesResult.data || []);
    renderEntitlements(entitlementsResult.data || [], gamesResult.data || []);
    setStatus("#dashboard-status", "Ochre Passport hesabına bağlı.", "Ochre Passport is connected to your account.");
  }

  $("#language-toggle").addEventListener("click", () => setLanguage(locale === "tr" ? "en" : "tr"));

  $("#auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = $("#email").value.trim();
    if (!email) {
      setStatus("#auth-status", "Geçerli bir e-posta adresi gir.", "Enter a valid email address.");
      return;
    }

    $("#auth-submit").disabled = true;
    setStatus("#auth-status", "Güvenli giriş bağlantısı gönderiliyor…", "Sending your secure sign-in link…");

    const redirectTo = new URL("/account/", window.location.origin).toString();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo }
    });

    $("#auth-submit").disabled = false;
    if (error) {
      const detail = String(error.message || "");
      if (/redirect.*(not allowed|allowlist)|not authorized.*redirect/i.test(detail)) {
        setStatus("#auth-status",
          "Bu adres Supabase Auth izinli yönlendirme listesinde değil. https://ochrefoundry.pages.dev/account/ adresi izinli URL olarak eklenmeli.",
          "This address is not in the Supabase Auth redirect allowlist. Add https://ochrefoundry.pages.dev/account/ as an allowed URL.");
      } else {
        setStatus("#auth-status", "Giriş bağlantısı gönderilemedi. Lütfen daha sonra tekrar dene.", "The sign-in link could not be sent. Please try again later.");
      }
      return;
    }

    setStatus("#auth-status",
      "Giriş bağlantısı e-posta adresine gönderildi. Gelen kutunu ve spam klasörünü kontrol et.",
      "A sign-in link has been sent to your email. Check your inbox and spam folder.");
    $("#auth-form").reset();
  });

  $("#profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session && sessionData.session.user;
    if (!user) {
      showSignedOut();
      return;
    }

    const displayName = $("#display-name").value.trim();
    if (displayName && (displayName.length < 2 || displayName.length > 24)) {
      setStatus("#profile-status", "Görünen ad 2–24 karakter olmalı.", "Display name must be 2–24 characters.");
      return;
    }

    const { error } = await client.from("ochre_profiles")
      .update({ display_name: displayName || null })
      .eq("user_id", user.id);

    if (error) {
      setStatus("#profile-status", "Profil güncellenemedi. Lütfen tekrar dene.", "Profile could not be updated. Please try again.");
      return;
    }
    const passportName = displayName || copy("Oyuncu", "Player");
    $("#passport-player-name").textContent = passportName;
    const initials = passportName.trim().split(/\\s+/).slice(0, 2).map((part) => Array.from(part)[0] || "").join("").toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US");
    $("#passport-player-avatar").textContent = initials || "O";
    setStatus("#profile-status", "Profilin güncellendi.", "Your profile has been updated.");
  });

  $("#game-password-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = $("#game-password").value;
    const confirmation = $("#game-password-confirm").value;
    if (password.length < 12 || password.length > 72) {
      setStatus("#password-status", "Ochre ID parolası 12–72 karakter olmalı.", "Ochre ID password must be 12–72 characters.");
      return;
    }
    if (password !== confirmation) {
      setStatus("#password-status", "Parolalar eşleşmiyor.", "The passwords do not match.");
      return;
    }
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session) {
      setStatus("#password-status", "Önce Ochre ID hesabına giriş yap.", "Sign in to your Ochre ID account first.");
      return;
    }
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      setStatus("#password-status", "Ochre ID parolası ayarlanamadı. Lütfen daha sonra tekrar dene.", "The Ochre ID password could not be set. Please try again later.");
      return;
    }
    $("#game-password-form").reset();
    setStatus("#password-status", "Ochre ID parolan ayarlandı. Kokvara Oath bu ortak giriş sistemine bağlanan ilk oyun olacak.", "Your Ochre ID password is set. Kokvara Oath will be the first game connected to this shared sign-in system.");
  });

  $("#sign-out").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) {
      setStatus("#dashboard-status", "Oturum kapatılamadı. Tekrar dene.", "Could not sign out. Please try again.");
      return;
    }
    showSignedOut();
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (session && session.user) {
      window.setTimeout(() => loadPassport(session.user), 0);
    } else {
      showSignedOut();
    }
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      setStatus("#auth-status", "Oturum bilgisi alınamadı. Sayfayı yenileyebilirsin.", "Could not read the session. You can refresh the page.");
      return;
    }
    if (data.session && data.session.user) loadPassport(data.session.user);
  });

  $("#year").textContent = String(new Date().getFullYear());
  setLanguage(locale);
})();