(() => {
  "use strict";

  const SUPABASE_URL = "https://uwzkkwzchgqrbhpgaott.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Gwy2ro-7kdZH39egqA3EWg_oaW20wh8";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = (selector) => document.querySelector(selector);
  let locale = document.documentElement.lang === "en" ? "en" : "tr";
  let activeUserId = null;
  let currentUser = null;

  const copy = (tr, en) => locale === "en" ? en : tr;
  const setStatus = (selector, tr, en) => {
    const node = $(selector);
    if (node) node.textContent = copy(tr, en);
  };
  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
      dateStyle: "medium", timeStyle: "short"
    }).format(date);
  };
  const formatDuration = (seconds) => {
    const totalMinutes = Math.max(0, Math.floor(Number(seconds || 0) / 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours ? copy(hours + " sa " + minutes + " dk", hours + "h " + minutes + "m") : copy(minutes + " dk", minutes + "m");
  };
  const initialsFor = (name) => name.trim().split(/\s+/).slice(0, 2)
    .map((part) => Array.from(part)[0] || "")
    .join("")
    .toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US");

  function setLanguage(next) {
    locale = next === "en" ? "en" : "tr";
    document.documentElement.lang = locale;
    document.querySelectorAll("[data-tr][data-en]").forEach((node) => {
      node.innerHTML = node.dataset[locale];
    });
    $("#language-toggle").textContent = locale === "tr" ? "EN" : "TR";
    $("#language-toggle").setAttribute("aria-label", locale === "tr" ? "Switch language" : "Türkçe'ye geç");
    document.title = "Ochre ID — Ochre Passport | Ochre Foundry";
  }

  function showSignedOut() {
    activeUserId = null;
    currentUser = null;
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
      empty.textContent = copy("Henüz kataloğa eklenmiş oyun yok.", "No games have been added to the catalogue yet.");
      list.append(empty);
      return;
    }
    games.forEach((game) => {
      const row = document.createElement("article");
      row.className = "game-card";
      const title = document.createElement("h4");
      title.textContent = game.title;
      const platform = document.createElement("p");
      platform.textContent = (game.platforms || []).map((value) => value === "pc" ? "PC" : value === "android" ? "Android" : value).join(" · ");
      const state = document.createElement("span");
      state.className = "game-state";
      state.textContent = game.status === "available"
        ? copy("KULLANILABİLİR", "AVAILABLE")
        : game.status === "archived" ? copy("ARŞİV", "ARCHIVED") : copy("GELİŞTİRME AŞAMASINDA", "IN DEVELOPMENT");
      const saveCount = saves.filter((save) => save.game_id === game.game_id).length;
      const cloud = document.createElement("p");
      cloud.textContent = saveCount
        ? copy(saveCount + " bulut kayıt alanı", saveCount + " cloud save slot(s)")
        : copy("Bulut kayıt entegrasyonu bekleniyor.", "Cloud-save integration is pending.");
      row.append(title, platform, state, cloud);
      list.append(row);
    });
  }

  function renderSaves(saves, games) {
    const list = $("#saves-list");
    list.replaceChildren();
    if (!saves.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy(
        "Henüz bulut kaydı yok. Desteklenen oyunların kayıtları entegrasyon tamamlandığında burada görünür.",
        "There are no cloud saves yet. Saves from supported games will appear here after integration is complete."
      );
      list.append(empty);
      return;
    }
    saves.forEach((save) => {
      const game = games.find((entry) => entry.game_id === save.game_id);
      const row = document.createElement("article");
      row.className = "save-card";
      const title = document.createElement("h4");
      title.textContent = game ? game.title : save.game_id;
      const slot = document.createElement("p");
      slot.textContent = copy("Kayıt alanı: ", "Save slot: ") + save.slot_key;
      const revision = document.createElement("p");
      revision.textContent = copy("Revizyon: ", "Revision: ") + save.revision;
      const date = document.createElement("p");
      date.textContent = copy("Son güncelleme: ", "Last updated: ") + formatDate(save.updated_at);
      row.append(title, slot, revision, date);
      list.append(row);
    });
  }

  function renderEntitlements(entitlements, games) {
    const list = $("#licenses-list");
    list.replaceChildren();
    if (!entitlements.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy(
        "Bu Ochre ID hesabına henüz platform lisansı bağlanmamış. Mağaza satın alımları doğrulanıp hesapla eşleştirildiğinde burada görünür.",
        "No platform license is linked to this Ochre ID yet. Store purchases will appear here after verification and account linking."
      );
      list.append(empty);
      return;
    }
    entitlements.forEach((entitlement) => {
      const game = games.find((entry) => entry.game_id === entitlement.game_id);
      const row = document.createElement("article");
      row.className = "license-card";
      const title = document.createElement("h4");
      title.textContent = game ? game.title : entitlement.game_id;
      const platform = document.createElement("p");
      platform.textContent = entitlement.platform === "steam" ? "PC · Steam" : "Android · Google Play";
      const state = document.createElement("span");
      state.className = entitlement.status === "active" ? "license-state active" : "license-state revoked";
      state.textContent = entitlement.status === "active" ? copy("ÖMÜR BOYU LİSANS", "LIFETIME LICENSE") : copy("GERİ ALINMIŞ", "REVOKED");
      const term = document.createElement("p");
      term.textContent = entitlement.expires_at
        ? copy("Bitiş: ", "Expires: ") + formatDate(entitlement.expires_at)
        : copy("Tek seferlik satın alma · Süresiz erişim", "One-time purchase · Lifetime access");
      row.append(title, platform, state, term);
      list.append(row);
    });
  }

  function renderFriends(rows, profiles, userId) {
    const list = $("#friends-list");
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy("Henüz arkadaşın yok. OCH- oyuncu kimliğiyle arkadaş ekleyebilirsin.", "You have no friends yet. Add players using their OCH- ID.");
      list.append(empty);
      return;
    }
    const byId = new Map(profiles.map((profile) => [profile.user_id, profile]));
    rows.forEach((relation) => {
      const incoming = relation.addressee_id === userId && relation.status === "pending";
      const otherId = relation.requester_id === userId ? relation.addressee_id : relation.requester_id;
      const profile = byId.get(otherId);
      const row = document.createElement("article");
      row.className = "friend-row";
      const identity = document.createElement("div");
      identity.className = "friend-identity";
      const name = document.createElement("strong");
      name.textContent = profile?.display_name || copy("Oyuncu", "Player");
      const id = document.createElement("small");
      id.textContent = profile?.player_id || "OCH-";
      identity.append(name, id);
      const state = document.createElement("span");
      state.className = "friend-state";
      state.textContent = relation.status === "accepted"
        ? copy("ARKADAŞ", "FRIEND")
        : incoming ? copy("GELEN İSTEK", "INCOMING REQUEST")
          : relation.status === "declined" ? copy("REDDEDİLDİ", "DECLINED")
            : copy("İSTEK GÖNDERİLDİ", "REQUEST SENT");
      const actions = document.createElement("div");
      actions.className = "friend-actions";
      if (incoming) {
        actions.append(
          makeActionButton("accept", relation.id, copy("Kabul et", "Accept")),
          makeActionButton("decline", relation.id, copy("Reddet", "Decline"))
        );
      } else if (relation.status === "accepted") {
        actions.append(makeActionButton("remove", relation.id, copy("Kaldır", "Remove")));
      }
      row.append(identity, state, actions);
      list.append(row);
    });
  }

  function makeActionButton(action, id, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "text-action";
    button.dataset.friendAction = action;
    button.dataset.friendId = id;
    button.textContent = label;
    return button;
  }

  function renderAchievements(unlocks, catalogue, games) {
    const list = $("#achievements-list");
    list.replaceChildren();
    if (!catalogue.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy("Oyunlara ait resmî başarım kataloğu henüz yayımlanmadı.", "The official achievement catalogue has not been published yet.");
      list.append(empty);
      $("#stat-achievements").textContent = "0";
      return;
    }
    const unlocked = new Map(unlocks.map((item) => [item.game_id + ":" + item.achievement_key, item]));
    const verifiedCount = unlocks.filter((item) => item.verification_status === "server_verified").length;
    $("#stat-achievements").textContent = String(verifiedCount);
    catalogue.forEach((achievement) => {
      const unlock = unlocked.get(achievement.game_id + ":" + achievement.achievement_key);
      const isUnlocked = Boolean(unlock);
      const game = games.find((entry) => entry.game_id === achievement.game_id);
      const row = document.createElement("article");
      row.className = "achievement-row" + (isUnlocked ? " unlocked" : " locked");
      const badge = document.createElement("span");
      badge.className = "achievement-symbol";
      badge.textContent = isUnlocked ? "✦" : "·";
      const text = document.createElement("div");
      text.className = "achievement-copy";
      const title = document.createElement("strong");
      title.textContent = achievement.is_secret && !isUnlocked ? copy("Gizli başarım", "Hidden achievement") : (locale === "en" && achievement.title_en ? achievement.title_en : achievement.title);
      const description = document.createElement("p");
      description.textContent = achievement.is_secret && !isUnlocked ? copy("Açıklama gizli.", "Description hidden.") : (locale === "en" && achievement.description_en ? achievement.description_en : achievement.description);
      const gameName = document.createElement("small");
      gameName.textContent = game ? game.title : achievement.game_id;
      text.append(title, description, gameName);
      const status = document.createElement("span");
      status.className = "achievement-status";
      status.textContent = !unlock ? copy("KİLİTLİ", "LOCKED") : unlock.verification_status === "server_verified" ? copy("DOĞRULANDI", "VERIFIED") : copy("BİLDİRİLDİ", "REPORTED");
      row.append(badge, text, status);
      list.append(row);
    });
  }

  function renderActivity(sessions, games, stats = null) {
    const list = $("#activity-list");
    list.replaceChildren();
    $("#stat-games").textContent = String(stats?.games_played || 0);
    $("#stat-playtime").textContent = formatDuration(stats?.total_playtime_seconds || 0);
    $("#stat-level").textContent = "Lv. " + String(stats?.reported_level || 1);
    $("#stat-xp").textContent = String(stats?.reported_xp || 0) + " XP";
    if (!sessions.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy("Henüz oyun oturumu kaydedilmedi. Oyun entegrasyonu tamamlandığında geçmişin burada görünecek.", "No game sessions have been recorded yet. Your history will appear here after game integration is complete.");
      list.append(empty);
      return;
    }
    sessions.forEach((session) => {
      const game = games.find((entry) => entry.game_id === session.game_id);
      const row = document.createElement("article");
      row.className = "activity-row";
      const title = document.createElement("strong");
      title.textContent = game ? game.title : session.game_id;
      const meta = document.createElement("span");
      meta.textContent = (session.platform === "android" ? "Android" : "PC") + " · " + formatDate(session.started_at);
      const duration = document.createElement("small");
      duration.textContent = session.ended_at ? formatDuration(session.duration_seconds) : copy("Oturum açık", "Session open");
      row.append(title, meta, duration);
      list.append(row);
    });
  }

  async function loadPassport(user, force = false) {
    if (!user || (activeUserId === user.id && !force)) return;
    activeUserId = user.id;
    currentUser = user;
    $("#auth-panel").hidden = true;
    $("#passport-panel").hidden = false;
    $("#account-email").textContent = user.email || "";
    setStatus("#dashboard-status", "Oyuncu profilin yükleniyor…", "Loading your player profile…");

    let profileResult = await client.from("ochre_profiles")
      .select("user_id,player_id,display_name,created_at")
      .eq("user_id", user.id).maybeSingle();
    if (!profileResult.error && !profileResult.data) {
      profileResult = await client.from("ochre_profiles")
        .insert({ user_id: user.id })
        .select("user_id,player_id,display_name,created_at").single();
    }
    if (profileResult.error || !profileResult.data) {
      setStatus("#dashboard-status", "Oyuncu profili alınamadı. Veritabanı erişim ilkelerini kontrol etmek gerekiyor.", "Could not load the player profile. Database access policies need to be checked.");
      return;
    }

    const profile = profileResult.data;
    $("#player-id").textContent = profile.player_id;
    $("#display-name").value = profile.display_name || "";
    const passportName = profile.display_name || copy("Oyuncu", "Player");
    $("#passport-player-name").textContent = passportName;
    $("#passport-player-avatar").textContent = initialsFor(passportName) || "O";

    const [gamesResult, savesResult, entitlementsResult, friendsResult, sessionsResult, catalogueResult, unlocksResult, statsResult] = await Promise.all([
      client.from("ochre_game_catalog").select("game_id,title,status,platforms").order("title"),
      client.from("ochre_cloud_saves").select("game_id,slot_key,revision,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }),
      client.from("ochre_entitlements").select("game_id,platform,status,granted_at,expires_at").eq("user_id", user.id).order("granted_at", { ascending: false }),
      client.from("ochre_friends").select("id,requester_id,addressee_id,status,created_at").or("requester_id.eq." + user.id + ",addressee_id.eq." + user.id).order("created_at", { ascending: false }),
      client.from("ochre_game_sessions").select("game_id,platform,started_at,ended_at,duration_seconds").eq("user_id", user.id).order("started_at", { ascending: false }).limit(10),
      client.from("ochre_achievements").select("game_id,achievement_key,title,description,title_en,description_en,points,is_secret,is_active").eq("is_active", true).order("game_id"),
      client.from("ochre_user_achievements").select("game_id,achievement_key,verification_status,unlocked_at").eq("user_id", user.id).order("unlocked_at", { ascending: false }),
      client.from("ochre_player_stats").select("games_played,total_playtime_seconds,session_count,last_played_at,achievements_unlocked,reported_xp,reported_level").eq("user_id", user.id).maybeSingle()
    ]);
    if ([gamesResult,savesResult,entitlementsResult,friendsResult,sessionsResult,catalogueResult,unlocksResult,statsResult].some((result) => result.error)) {
      setStatus("#dashboard-status", "Oyuncu ağı verileri alınamadı. Veritabanı izinlerini kontrol etmek gerekiyor.", "Could not load player-network data. Database permissions need to be checked.");
      return;
    }

    const games = gamesResult.data || [];
    const saves = savesResult.data || [];
    const friends = friendsResult.data || [];
    const friendIds = [...new Set(friends.flatMap((row) => [row.requester_id, row.addressee_id]).filter((id) => id !== user.id))];
    let friendProfiles = [];
    if (friendIds.length) {
      const profilesResult = await client.from("ochre_profiles").select("user_id,player_id,display_name").in("user_id", friendIds);
      if (!profilesResult.error) friendProfiles = profilesResult.data || [];
    }

    renderGames(games, saves);
    renderSaves(saves, games);
    renderEntitlements(entitlementsResult.data || [], games);
    renderFriends(friends, friendProfiles, user.id);
    renderAchievements(unlocksResult.data || [], catalogueResult.data || [], games);
    renderActivity(sessionsResult.data || [], games, statsResult.data || null);
    setStatus("#dashboard-status", "Ochre ID oyuncu ağına bağlandı.", "Connected to the Ochre ID player network.");
  }

  async function refreshPassport() {
    if (currentUser) await loadPassport(currentUser, true);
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
    const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    $("#auth-submit").disabled = false;
    if (error) {
      const detail = String(error.message || "");
      if (/redirect.*(not allowed|allowlist)|not authorized.*redirect/i.test(detail)) {
        setStatus("#auth-status", "Bu adres Supabase Auth izinli yönlendirme listesinde değil. https://ochre-foundry.pages.dev/account/ adresi izinli URL olarak eklenmeli.", "This address is not in the Supabase Auth redirect allowlist. Add https://ochre-foundry.pages.dev/account/ as an allowed URL.");
      } else {
        setStatus("#auth-status", "Giriş bağlantısı gönderilemedi. Lütfen daha sonra tekrar dene.", "The sign-in link could not be sent. Please try again later.");
      }
      return;
    }
    setStatus("#auth-status", "Giriş bağlantısı e-posta adresine gönderildi. Gelen kutunu ve spam klasörünü kontrol et.", "A sign-in link has been sent to your email. Check your inbox and spam folder.");
    $("#auth-form").reset();
  });

  $("#profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) return showSignedOut();
    const displayName = $("#display-name").value.trim();
    if (displayName && (displayName.length < 2 || displayName.length > 24)) {
      setStatus("#profile-status", "Görünen ad 2–24 karakter olmalı.", "Display name must be 2–24 characters.");
      return;
    }
    const { error } = await client.from("ochre_profiles").update({ display_name: displayName || null }).eq("user_id", currentUser.id);
    if (error) {
      setStatus("#profile-status", "Profil güncellenemedi. Lütfen tekrar dene.", "Profile could not be updated. Please try again.");
      return;
    }
    const passportName = displayName || copy("Oyuncu", "Player");
    $("#passport-player-name").textContent = passportName;
    $("#passport-player-avatar").textContent = initialsFor(passportName) || "O";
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
    setStatus("#password-status", "Ochre ID parolan ayarlandı. Aynı giriş bilgileri ortak hesap sistemini kullanan oyunlarda geçerli olacak.", "Your Ochre ID password is set. The same credentials will work in games connected to the shared account system.");
  });

  $("#friend-search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) return showSignedOut();
    const playerId = $("#friend-player-id").value.trim().toUpperCase();
    if (!/^OCH-[A-F0-9]{10}$/.test(playerId)) {
      setStatus("#friend-status", "Geçerli bir OCH- oyuncu kimliği gir.", "Enter a valid OCH- player ID.");
      return;
    }
    setStatus("#friend-status", "Oyuncu aranıyor…", "Searching for player…");
    const { data: target, error: searchError } = await client.from("ochre_profiles")
      .select("user_id,player_id,display_name").eq("player_id", playerId).maybeSingle();
    if (searchError || !target) {
      setStatus("#friend-status", "Bu oyuncu kimliği bulunamadı.", "This player ID was not found.");
      return;
    }
    if (target.user_id === currentUser.id) {
      setStatus("#friend-status", "Kendini arkadaş olarak ekleyemezsin.", "You cannot add yourself as a friend.");
      return;
    }
    const { error } = await client.from("ochre_friends").insert({ requester_id: currentUser.id, addressee_id: target.user_id });
    if (error) {
      setStatus("#friend-status", /duplicate|unique/i.test(error.message || "")
        ? "Bu oyuncuyla zaten bekleyen veya kabul edilmiş bir bağlantın var."
        : "Arkadaş isteği gönderilemedi. Lütfen tekrar dene.",
        /duplicate|unique/i.test(error.message || "")
        ? "A pending or accepted connection with this player already exists."
        : "The friend request could not be sent. Please try again.");
      return;
    }
    $("#friend-search-form").reset();
    setStatus("#friend-status", "Arkadaş isteği gönderildi.", "Friend request sent.");
    await refreshPassport();
  });

  $("#friends-list").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-friend-action]");
    if (!button || !currentUser) return;
    const action = button.dataset.friendAction;
    const id = button.dataset.friendId;
    button.disabled = true;
    let result;
    if (action === "accept" || action === "decline") {
      result = await client.from("ochre_friends").update({ status: action === "accept" ? "accepted" : "declined" }).eq("id", id);
    } else if (action === "remove") {
      result = await client.from("ochre_friends").delete().eq("id", id);
    }
    if (result?.error) {
      button.disabled = false;
      setStatus("#dashboard-status", "Arkadaş işlemi tamamlanamadı.", "The friend action could not be completed.");
      return;
    }
    await refreshPassport();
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
    if (session?.user) window.setTimeout(() => loadPassport(session.user), 0);
    else showSignedOut();
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      setStatus("#auth-status", "Oturum bilgisi alınamadı. Sayfayı yenileyebilirsin.", "Could not read the session. You can refresh the page.");
      return;
    }
    if (data.session?.user) loadPassport(data.session.user);
  });

  $("#year").textContent = String(new Date().getFullYear());
  setLanguage(locale);
})();