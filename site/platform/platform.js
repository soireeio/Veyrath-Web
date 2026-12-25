(() => {
  "use strict";
  const SUPABASE_URL = "https://uwzkkwzchgqrbhpgaott.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Gwy2ro-7kdZH39egqA3EWg_oaW20wh8";
  const IS_DESKTOP_APP = Boolean(window.__TAURI_INTERNALS__);
  const DESKTOP_AUTH_REDIRECT = "com.ochrefoundry.platform://auth/callback";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      flowType: IS_DESKTOP_APP ? "pkce" : "implicit",
      detectSessionInUrl: !IS_DESKTOP_APP,
      persistSession: true,
      autoRefreshToken: true
    }
  });
  const processedAuthCodes = new Set();
  const $ = (selector) => document.querySelector(selector);
  let locale = "tr";
  let currentUser = null;
  let installPrompt = null;
  let games = [];
  let entitlements = [];

  const tr = (turkish, english) => locale === "tr" ? turkish : english;
  const initials = (name) => (name || "O").trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0] || "").join("").toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US") || "O";

  function language(next) {
    locale = next === "en" ? "en" : "tr";
    document.documentElement.lang = locale;
    document.querySelectorAll("[data-tr][data-en]").forEach((node) => { node.innerHTML = node.dataset[locale]; });
    $("#language-toggle").textContent = locale === "tr" ? "EN" : "TR";
    $("#language-toggle").setAttribute("aria-label", locale === "tr" ? "Switch language" : "Türkçe'ye geç");
    const active = document.querySelector(".side-nav a.active");
    if (active) setSectionTitle(active.dataset.view);
    renderAll();
  }

  function setSectionTitle(view) {
    const labels = {home:tr("ANA SAYFA","HOME"),store:tr("MAĞAZA","STORE"),library:tr("KÜTÜPHANE","LIBRARY")};
    $("#current-section").textContent = labels[view] || labels.home;
  }

  function navigate(view) {
    const target = ["home","store","library"].includes(view) ? view : "home";
    document.querySelectorAll("[data-view-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.viewPanel === target));
    document.querySelectorAll(".side-nav [data-view]").forEach((link) => link.classList.toggle("active", link.dataset.view === target));
    setSectionTitle(target);
    $("#sidebar").classList.remove("open");
    $("#mobile-menu").setAttribute("aria-expanded","false");
    window.location.hash = target;
    window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }

  function status(message) { $("#connection-status").textContent = message || ""; }
  
  async function completeDesktopAuthUrl(rawUrl) {
    if (!IS_DESKTOP_APP || typeof rawUrl !== "string") return;
    let callback;
    try {
      callback = new URL(rawUrl);
    } catch (_) {
      return;
    }
    if (callback.protocol !== "com.ochrefoundry.platform:"
      || callback.hostname !== "auth"
      || callback.pathname !== "/callback") return;

    const providerError = callback.searchParams.get("error");
    if (providerError) {
      $("#platform-auth-status").textContent = tr(
        "Giriş bağlantısı geçersiz veya süresi dolmuş. Yeni bir bağlantı iste.",
        "The sign-in link is invalid or expired. Request a new link."
      );
      return;
    }

    const code = callback.searchParams.get("code");
    if (!code || processedAuthCodes.has(code)) return;
    processedAuthCodes.add(code);
    $("#platform-auth-submit").disabled = true;
    $("#platform-auth-status").textContent = tr(
      "Ochre ID oturumu doğrulanıyor…",
      "Verifying your Ochre ID session…"
    );

    const { error } = await client.auth.exchangeCodeForSession(code);
    $("#platform-auth-submit").disabled = false;
    if (error) {
      $("#platform-auth-status").textContent = tr(
        "Giriş doğrulanamadı. Bağlantı tek kullanımlıktır; yeni bir giriş bağlantısı iste.",
        "Sign-in could not be verified. The link is single-use; request a new sign-in link."
      );
      return;
    }
    $("#platform-auth-status").textContent = tr(
      "Ochre ID bağlantısı tamamlandı.",
      "Ochre ID connection completed."
    );
  }

  async function initializeDesktopDeepLinks() {
    if (!IS_DESKTOP_APP) return;
    const deepLink = window.__TAURI__?.deepLink;
    if (!deepLink?.getCurrent || !deepLink?.onOpenUrl) {
      $("#platform-auth-status").textContent = tr(
        "Masaüstü giriş bağlantısı başlatılamadı. Uygulamayı yeniden başlat.",
        "Desktop sign-in callback could not start. Restart the application."
      );
      return;
    }
    try {
      // Subscribe first so a link arriving during startup cannot be missed.
      await deepLink.onOpenUrl(async (urls) => {
        for (const url of urls) await completeDesktopAuthUrl(url);
      });
      const initialUrls = await deepLink.getCurrent();
      if (initialUrls) {
        for (const url of initialUrls) await completeDesktopAuthUrl(url);
      }
    } catch (_) {
      $("#platform-auth-status").textContent = tr(
        "Masaüstü giriş bağlantısı kaydedilemedi.",
        "Could not register the desktop sign-in callback."
      );
    }
  }

  function makeThumb(title) {
    const thumb = document.createElement("div");
    thumb.className = "game-thumb";
    thumb.textContent = initials(title);
    thumb.setAttribute("aria-hidden","true");
    return thumb;
  }

  function statusLabel(game) {
    if (game.status === "available") return tr("KULLANILABİLİR","AVAILABLE");
    if (game.status === "archived") return tr("ARŞİV","ARCHIVED");
    return tr("GELİŞTİRME AŞAMASINDA","IN DEVELOPMENT");
  }

  function renderFeatured() {
    const host = $("#home-games");
    host.replaceChildren();
    if (!games.length) {
      const empty = document.createElement("p");
      empty.className = "loading";
      empty.textContent = tr("Henüz katalog oyunu yok.","No games are listed yet.");
      host.append(empty);
      return;
    }
    games.slice(0,2).forEach((game) => {
      const card = document.createElement("article");
      card.className = "game-feature";
      const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = statusLabel(game);
      const title = document.createElement("h3"); title.textContent = game.title;
      const platforms = document.createElement("p"); platforms.textContent = (game.platforms || []).map((p) => p === "pc" ? "PC" : p === "android" ? "Android" : p).join(" · ");
      const arrow = document.createElement("span"); arrow.className = "game-arrow"; arrow.textContent = "↗";
      card.append(tag,title,platforms,arrow);
      card.addEventListener("click",()=>navigate("store"));
      card.tabIndex = 0; card.setAttribute("role","link"); card.setAttribute("aria-label",game.title + " — " + tr("mağazada görüntüle","view in store"));
      card.addEventListener("keydown",(event)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();navigate("store");}});
      host.append(card);
    });
  }

  function renderStore() {
    const host = $("#store-games");
    host.replaceChildren();
    if (!games.length) {
      const empty = document.createElement("p"); empty.className="loading"; empty.textContent=tr("Mağaza kataloğu henüz yayımlanmadı.","The store catalogue has not been published yet."); host.append(empty); return;
    }
    games.forEach((game) => {
      const row = document.createElement("article"); row.className="catalog-row";
      const main = document.createElement("div"); main.className="catalog-main"; main.append(makeThumb(game.title));
      const copy = document.createElement("div"); copy.className="catalog-copy";
      const title = document.createElement("h3"); title.textContent=game.title;
      const platform = document.createElement("p"); platform.textContent=(game.platforms||[]).map((p)=>p==="pc"?"PC":p==="android"?"Android":p).join(" · ");
      const state = document.createElement("span"); state.className="game-status"; state.textContent=statusLabel(game);
      copy.append(title,platform,state); main.append(copy);
      const actions=document.createElement("div");actions.className="catalog-actions";
      const button=document.createElement("button");button.className="button";button.type="button";button.disabled=true;button.textContent=tr("Satın alma yakında","Purchases coming later");
      const note=document.createElement("small");note.textContent=tr("Ödeme altyapısı henüz etkin değil","Checkout is not enabled yet");
      actions.append(button,note);row.append(main,actions);host.append(row);
    });
  }

  function renderLibrary() {
    const host=$("#library-games");host.replaceChildren();
    const active=entitlements.filter((item)=>item.status==="active");
    $("#library-count").textContent=tr(active.length+" OYUN",active.length+" GAMES");
    $("#empty-library").hidden=active.length!==0;
    if(!active.length){host.hidden=true;return;}
    host.hidden=false;
    active.forEach((license)=>{
      const game=games.find((item)=>item.game_id===license.game_id);
      const row=document.createElement("article");row.className="library-row";
      const main=document.createElement("div");main.className="library-main";main.append(makeThumb(game?.title||license.game_id));
      const copy=document.createElement("div");copy.className="library-copy";
      const title=document.createElement("h3");title.textContent=game?.title||license.game_id;
      const state=document.createElement("span");state.className="license-label";state.textContent=tr("ETKİN PLATFORM LİSANSI","ACTIVE PLATFORM LICENSE");
      const platform=document.createElement("p");platform.className="library-platform";platform.textContent=license.platform==="steam"?"PC · Steam":license.platform==="google_play"?"Android · Google Play":license.platform;
      const detail=document.createElement("small");detail.textContent=license.expires_at?tr("Bitiş: "+new Date(license.expires_at).toLocaleDateString("tr-TR"),"Expires: "+new Date(license.expires_at).toLocaleDateString("en-US")):tr("Tek seferlik satın alma · Süresiz erişim","One-time purchase · Lifetime access");
      copy.append(title,state,platform,detail);main.append(copy);
      const launch=document.createElement("button");launch.className="button";launch.type="button";launch.disabled=true;launch.textContent=tr("Yükleme paketi bekleniyor","Build not available");
      row.append(main,launch);host.append(row);
    });
  }

  function renderAll() {
    renderFeatured();renderStore();renderLibrary();
  }

  async function loadPlatform(user) {
    currentUser=user;
    $("#auth-gate").hidden=true;
    const profileResult=await client.from("ochre_profiles").select("player_id,display_name,reported_xp,reported_level").eq("user_id",user.id).maybeSingle();
    const [catalogueResult,licensesResult]=await Promise.all([
      client.from("ochre_game_catalog").select("game_id,title,status,platforms").order("title"),
      client.from("ochre_entitlements").select("game_id,platform,status,expires_at").eq("user_id",user.id).order("granted_at",{ascending:false})
    ]);
    const statsResult=await client.from("ochre_player_stats").select("reported_xp,reported_level,games_played,total_playtime_seconds").eq("user_id",user.id).maybeSingle();
    if(profileResult.error||catalogueResult.error||licensesResult.error||statsResult.error){
      status(tr("Platform verileri alınamadı. Hesap ve veritabanı izinlerini kontrol etmek gerekiyor.","Platform data could not be loaded. Account and database permissions need to be checked."));
      return;
    }
    const profile=profileResult.data||{};
    const stats=statsResult.data||profile;
    const name=profile.display_name||tr("Oyuncu","Player");
    $("#profile-name").textContent=name;$("#profile-initial").textContent=initials(name);
    $("#home-player-name").textContent=name;$("#home-player-id").textContent=profile.player_id||"OCH-";
    $("#home-avatar").textContent=initials(name);
    $("#home-level").textContent="Lv. "+String(stats.reported_level||1);
    $("#home-xp").textContent=String(stats.reported_xp||0);
    games=catalogueResult.data||[];entitlements=licensesResult.data||[];
    renderAll();
    status(tr("Ochre ID hesabına güvenli şekilde bağlandı.","Securely connected to your Ochre ID account."));
  }

  $("#language-toggle").addEventListener("click",()=>language(locale==="tr"?"en":"tr"));
  document.querySelectorAll("[data-view]").forEach((link)=>link.addEventListener("click",(event)=>{
    const view=link.dataset.view;
    if(view){event.preventDefault();navigate(view);}
  }));
  $("#mobile-menu").addEventListener("click",()=>{
    const open=!$("#sidebar").classList.contains("open");
    $("#sidebar").classList.toggle("open",open);$("#mobile-menu").setAttribute("aria-expanded",String(open));
    $("#mobile-menu").setAttribute("aria-label",open?tr("Menüyü kapat","Close menu"):tr("Menüyü aç","Open menu"));
  });
  $("#platform-auth-form").addEventListener("submit",async(event)=>{
    event.preventDefault();
    const email=$("#platform-email").value.trim();
    $("#platform-auth-submit").disabled=true;
    $("#platform-auth-status").textContent=tr("Giriş bağlantısı gönderiliyor…","Sending sign-in link…");
    const emailRedirectTo = IS_DESKTOP_APP
      ? DESKTOP_AUTH_REDIRECT
      : new URL("/account/", window.location.origin).toString();
    const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo}});
    $("#platform-auth-submit").disabled=false;
    $("#platform-auth-status").textContent=error?tr("Bağlantı gönderilemedi. Lütfen tekrar dene.","Could not send the link. Please try again."):tr("Giriş bağlantısı gönderildi. E-postanı doğruladıktan sonra platformu yeniden aç.","Sign-in link sent. Reopen the platform after confirming your email.");
  });
  window.addEventListener("beforeinstallprompt",(event)=>{event.preventDefault();installPrompt=event;$("#install-app").hidden=false;});
  $("#install-app").addEventListener("click",async()=>{
    if(!installPrompt)return;
    installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#install-app").hidden=true;
  });
  window.addEventListener("appinstalled",()=>{$("#install-app").hidden=true;});
  window.addEventListener("hashchange",()=>{const view=window.location.hash.slice(1);if(["home","store","library"].includes(view))navigate(view);});
  $("#year").textContent=String(new Date().getFullYear());
  language("tr");
  client.auth.getSession().then(({data,error})=>{
    if(error){$("#auth-gate").hidden=false;$("#platform-auth-status").textContent=tr("Oturum okunamadı. Tekrar giriş yap.","Could not read session. Please sign in again.");return;}
    if(data.session?.user)loadPlatform(data.session.user);
    else $("#auth-gate").hidden=false;
  });
  client.auth.onAuthStateChange((_event,session)=>{
    if(session?.user)window.setTimeout(()=>loadPlatform(session.user),0);
    else{$("#auth-gate").hidden=false;currentUser=null;}
  });
  initializeDesktopDeepLinks();
})();