import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { isAllowedOrigin, isGooglePurchaseAcknowledged } from "./purchase-verification.mjs";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
};

function response(status: number, payload: Record<string, unknown>, origin: string | null) {
  const headers = new Headers({
    ...corsHeaders,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (origin && isAllowedOrigin(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(status === 204 ? null : JSON.stringify(payload), { status, headers });
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function encodeJson(value: unknown): string {
  return base64Url(new TextEncoder().encode(JSON.stringify(value)));
}

function decodePem(pem: string): Uint8Array {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----/g, "").replace(/-----END PRIVATE KEY-----/g, "").replace(/\s/g, "");
  const binary = atob(body);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getSecretKey(): string | null {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw);
    return typeof keys.default === "string" ? keys.default : null;
  } catch {
    return null;
  }
}

function getPublishableKey(): string | null {
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacy) return legacy;
  const raw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw);
    return typeof keys.default === "string" ? keys.default : null;
  } catch {
    return null;
  }
}

async function getGoogleAccessToken(serviceAccount: { client_email?: string; private_key?: string }) {
  if (!serviceAccount.client_email || !serviceAccount.private_key) throw new Error("google_service_account_invalid");
  const now = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: "RS256", typ: "JWT" });
  const claim = encodeJson({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 300,
  });
  const unsigned = header + "." + claim;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    decodePem(serviceAccount.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  const assertion = unsigned + "." + base64Url(signature);
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!tokenResponse.ok) throw new Error("google_oauth_failed");
  const tokenBody = await tokenResponse.json();
  if (typeof tokenBody.access_token !== "string") throw new Error("google_oauth_token_missing");
  return tokenBody.access_token as string;
}

async function verifySteam(ticket: string) {
  const publisherKey = Deno.env.get("STEAM_PUBLISHER_KEY");
  const appId = Deno.env.get("STEAM_APP_ID");
  if (!publisherKey || !appId || !/^\d{1,10}$/.test(appId)) throw new Error("steam_provider_not_configured");

  const identity = Deno.env.get("STEAM_TICKET_IDENTITY") || "ochre-foundry";
  const authUrl = new URL("https://partner.steam-api.com/ISteamUserAuth/AuthenticateUserTicket/v1/");
  authUrl.search = new URLSearchParams({ key: publisherKey, appid: appId, ticket, identity }).toString();
  const authResponse = await fetch(authUrl);
  if (!authResponse.ok) throw new Error("steam_ticket_service_unavailable");
  const authJson = await authResponse.json();
  const params = authJson?.response?.params;
  if (params?.result !== "OK" || typeof params?.steamid !== "string" || !/^\d{17}$/.test(params.steamid)) {
    throw new Error("steam_ticket_invalid");
  }

  const ownershipUrl = new URL("https://partner.steam-api.com/ISteamUser/CheckAppOwnership/v4/");
  ownershipUrl.search = new URLSearchParams({ key: publisherKey, steamid: params.steamid, appid: appId }).toString();
  const ownershipResponse = await fetch(ownershipUrl);
  if (!ownershipResponse.ok) throw new Error("steam_ownership_service_unavailable");
  const ownershipJson = await ownershipResponse.json();
  const ownership = ownershipJson?.appownership;
  if (!ownership || String(ownership.appid) !== appId) throw new Error("steam_ownership_response_invalid");

  return {
    steamId: params.steamid as string,
    appId,
    owns: ownership.ownsapp === true && ownership.permanent === true && ownership.usercanceled !== true,
    purchasedAt: typeof ownership.timestamp === "string" ? ownership.timestamp : null,
    permanent: ownership.permanent === true,
  };
}

async function verifyGooglePlay(purchaseToken: string, expectedAccountId: string) {
  const packageName = Deno.env.get("GOOGLE_PLAY_PACKAGE_NAME");
  const productId = Deno.env.get("GOOGLE_PLAY_PRODUCT_ID");
  const serviceAccountRaw = Deno.env.get("GOOGLE_PLAY_SERVICE_ACCOUNT_JSON");
  if (!packageName || !productId || !serviceAccountRaw) throw new Error("google_play_provider_not_configured");

  let serviceAccount: { client_email?: string; private_key?: string };
  try {
    serviceAccount = JSON.parse(serviceAccountRaw);
  } catch {
    throw new Error("google_service_account_invalid");
  }

  const accessToken = await getGoogleAccessToken(serviceAccount);
  const endpoint = new URL(
    "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" +
    encodeURIComponent(packageName) + "/purchases/productsv2/tokens/" + encodeURIComponent(purchaseToken),
  );
  const purchaseResponse = await fetch(endpoint, { headers: { Authorization: "Bearer " + accessToken } });
  if (!purchaseResponse.ok) throw new Error(purchaseResponse.status === 404 ? "google_purchase_not_found" : "google_purchase_service_unavailable");
  const purchase = await purchaseResponse.json();
  const lineItems = Array.isArray(purchase.productLineItem) ? purchase.productLineItem : [];
  const hasProduct = lineItems.some((line: Record<string, unknown>) => line.productId === productId);
  const purchaseState = String(purchase.purchaseStateContext?.purchaseState || "");
  const accountId = String(purchase.obfuscatedExternalAccountId || "");
  if (!hasProduct) throw new Error("google_product_mismatch");
  if (accountId !== expectedAccountId) throw new Error("google_account_binding_mismatch");

  return {
    packageName,
    productId,
    orderId: typeof purchase.orderId === "string" ? purchase.orderId : "",
    purchaseState,
    accountId,
    purchasedAt: typeof purchase.purchaseCompletionTime === "string" ? purchase.purchaseCompletionTime : null,
    acknowledgementState: String(purchase.acknowledgementState || ""),
    accessToken,
    purchaseToken,
  };
}

async function linkPlatformAccount(admin: ReturnType<typeof createClient>, userId: string, platform: string, platformAccountId: string) {
  const { data: existing, error: readError } = await admin
    .from("ochre_platform_accounts")
    .select("id,user_id")
    .eq("platform", platform)
    .eq("platform_account_id", platformAccountId)
    .maybeSingle();
  if (readError) throw new Error("platform_account_lookup_failed");
  if (existing?.user_id && existing.user_id !== userId) throw new Error("platform_account_already_linked");

  if (existing) {
    const { data: linked, error } = await admin.from("ochre_platform_accounts").update({
      user_id: userId,
      last_verified_at: new Date().toISOString(),
    }).eq("id", existing.id).or("user_id.is.null,user_id.eq." + userId).select("id").maybeSingle();
    if (error || !linked) throw new Error("platform_account_already_linked");
  } else {
    const { error } = await admin.from("ochre_platform_accounts").insert({
      user_id: userId,
      platform,
      platform_account_id: platformAccountId,
      last_verified_at: new Date().toISOString(),
    });
    if (error) throw new Error("platform_account_link_failed");
  }
}

async function grantEntitlement(
  admin: ReturnType<typeof createClient>,
  args: { userId: string; platform: string; platformAccountId: string; gameId: string; productId: string; externalId: string; tokenHash?: string | null; purchasedAt?: string | null; metadata: Record<string, unknown> },
) {
  const verifiedAt = new Date().toISOString();
  const { data: transaction, error: transactionError } = await admin
    .from("ochre_purchase_transactions")
    .upsert({
      platform: args.platform,
      game_id: args.gameId,
      product_id: args.productId,
      platform_account_id: args.platformAccountId,
      external_transaction_id: args.externalId,
      purchase_token_sha256: args.tokenHash || null,
      status: "verified",
      purchased_at: args.purchasedAt || null,
      verified_at: verifiedAt,
      metadata: args.metadata,
    }, { onConflict: "platform,external_transaction_id" })
    .select("id")
    .single();
  if (transactionError || !transaction?.id) throw new Error("purchase_transaction_write_failed");

  const { error: entitlementError } = await admin
    .from("ochre_entitlements")
    .upsert({
      user_id: args.userId,
      game_id: args.gameId,
      platform: args.platform,
      platform_account_id: args.platformAccountId,
      transaction_id: transaction.id,
      status: "active",
      granted_at: verifiedAt,
      expires_at: null,
    }, { onConflict: "game_id,platform,platform_account_id" });
  if (entitlementError) throw new Error("entitlement_grant_failed");
  return transaction.id as string;
}

async function revokeEntitlement(admin: ReturnType<typeof createClient>, platform: string, platformAccountId: string, gameId: string) {
  const { data: entitlement, error: readError } = await admin
    .from("ochre_entitlements")
    .select("id,transaction_id")
    .eq("platform", platform)
    .eq("platform_account_id", platformAccountId)
    .eq("game_id", gameId)
    .maybeSingle();
  if (readError) throw new Error("entitlement_lookup_failed");
  if (!entitlement) return;
  const now = new Date().toISOString();
  const { error: entitlementError } = await admin.from("ochre_entitlements").update({ status: "revoked" }).eq("id", entitlement.id);
  if (entitlementError) throw new Error("entitlement_revoke_failed");
  const { error: transactionError } = await admin.from("ochre_purchase_transactions").update({ status: "revoked", verified_at: now }).eq("id", entitlement.transaction_id);
  if (transactionError) throw new Error("purchase_revoke_failed");
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (request.method === "OPTIONS") return response(204, {}, origin);
  if (request.method !== "POST") return response(405, { error: "method_not_allowed" }, origin);
  if (!isAllowedOrigin(origin)) return response(403, { error: "origin_not_allowed" }, origin);
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return response(415, { error: "application_json_required" }, origin);
  }

  const authorization = request.headers.get("Authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return response(401, { error: "authentication_required" }, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const secretKey = getSecretKey();
  if (!url || !publishableKey || !secretKey) return response(503, { error: "backend_not_configured" }, origin);

  const userClient = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: "Bearer " + tokenMatch[1] } },
  });
  const { data: userData, error: authError } = await userClient.auth.getUser(tokenMatch[1]);
  if (authError || !userData.user) return response(401, { error: "invalid_session" }, origin);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 16_384) return response(413, { error: "request_too_large" }, origin);
    body = JSON.parse(raw);
  } catch {
    return response(400, { error: "invalid_json" }, origin);
  }

  const provider = body.provider;
  const gameId = Deno.env.get("OCHRE_GAME_ID") || "kokvara-oath";
  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    if (provider === "steam") {
      const ticket = typeof body.ticket === "string" ? body.ticket : "";
      if (!/^(?:[a-fA-F0-9]{64,8192})$/.test(ticket)) return response(400, { error: "invalid_steam_ticket" }, origin);
      const result = await verifySteam(ticket);
      const platformAccountId = result.steamId;
      if (!result.owns) {
        await revokeEntitlement(admin, "steam", platformAccountId, gameId);
        return response(403, { error: "steam_ownership_not_found", platform: "steam" }, origin);
      }
      await linkPlatformAccount(admin, userData.user.id, "steam", platformAccountId);
      const appId = result.appId;
      const externalId = "steam:" + appId + ":" + result.steamId;
      await grantEntitlement(admin, {
        userId: userData.user.id,
        platform: "steam",
        platformAccountId,
        gameId,
        productId: appId,
        externalId,
        purchasedAt: result.purchasedAt,
        metadata: { app_id: appId, permanent: result.permanent, ownership_verified: true },
      });
      return response(200, { ok: true, platform: "steam", game_id: gameId, license: "lifetime" }, origin);
    }

    if (provider === "google_play") {
      const purchaseToken = typeof body.purchase_token === "string" ? body.purchase_token : "";
      if (purchaseToken.length < 16 || purchaseToken.length > 4096) return response(400, { error: "invalid_purchase_token" }, origin);
      const expectedAccountId = await sha256Hex("ochre:" + userData.user.id);
      const result = await verifyGooglePlay(purchaseToken, expectedAccountId);
      const platformAccountId = result.accountId;
      if (result.purchaseState !== "PURCHASED") {
        if (result.purchaseState === "CANCELLED") {
          await revokeEntitlement(admin, "google_play", platformAccountId, gameId);
        }
        return response(409, { error: "google_purchase_not_completed", purchase_state: result.purchaseState }, origin);
      }
      if (!result.orderId) return response(409, { error: "google_order_id_missing" }, origin);
      const tokenHash = await sha256Hex(purchaseToken);
      await linkPlatformAccount(admin, userData.user.id, "google_play", platformAccountId);
      await grantEntitlement(admin, {
        userId: userData.user.id,
        platform: "google_play",
        platformAccountId,
        gameId,
        productId: result.productId,
        externalId: result.orderId,
        tokenHash,
        purchasedAt: result.purchasedAt,
        metadata: { package_name: result.packageName, purchase_state: result.purchaseState, acknowledgement_state: result.acknowledgementState },
      });

      let acknowledged = isGooglePurchaseAcknowledged(result.acknowledgementState);
      if (!acknowledged) {
        const ackUrl = new URL(
          "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" +
          encodeURIComponent(result.packageName) + "/purchases/products/" +
          encodeURIComponent(result.productId) + "/tokens/" + encodeURIComponent(purchaseToken) + ":acknowledge",
        );
        const ackResponse = await fetch(ackUrl, {
          method: "POST",
          headers: { Authorization: "Bearer " + result.accessToken, "Content-Type": "application/json" },
          body: "{}",
        });
        acknowledged = ackResponse.ok;
      }
      if (!acknowledged) {
        // The verified entitlement is already stored idempotently. Return a retryable
        // failure instead of reporting a completed purchase while Google still
        // considers the transaction unacknowledged. A client retry re-reads Play state.
        return response(502, { error: "google_purchase_acknowledgement_pending", retryable: true }, origin);
      }
      return response(200, {
        ok: true,
        platform: "google_play",
        game_id: gameId,
        license: "lifetime",
        acknowledged: true,
      }, origin);
    }

    return response(400, { error: "unsupported_provider" }, origin);
  } catch (error) {
    const code = error instanceof Error ? error.message : "verification_failed";
    const status = code.includes("not_configured") ? 503
      : code.includes("already_linked") ? 409
      : code.includes("invalid") || code.includes("mismatch") ? 400
      : code.includes("not_found") ? 404
      : 502;
    return response(status, { error: code }, origin);
  }
});
