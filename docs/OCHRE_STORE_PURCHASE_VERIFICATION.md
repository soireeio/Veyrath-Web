# Ochre Store purchase verification

This is the server-side verification contract for platform-scoped Kokvara Oath ownership. It is deliberately fail-closed: a missing provider credential, invalid store proof, product mismatch, or account mismatch never creates an entitlement.

## Current business rules

- Ochre ID is free.
- Kokvara Oath is a one-time purchase with lifetime access on the purchasing platform.
- Steam and Google Play ownership are separate. There is no default cross-buy.
- Only the trusted Edge Function writes `ochre_purchase_transactions`, `ochre_platform_accounts`, and `ochre_entitlements`.
- Raw Google Play purchase tokens are never stored. Only SHA-256 digests are retained.

## Edge Function

Source: `supabase/functions/ochre-verify-store-purchase/index.ts`

Deploy only after all secrets and store product settings below are configured. Keep JWT verification enabled.

### Required Supabase Edge Function secrets

| Secret | Purpose |
| --- | --- |
| `STEAM_PUBLISHER_KEY` | Steamworks publisher Web API key. Never expose it to a browser or game client. |
| `STEAM_APP_ID` | The released Kokvara Oath Steam AppID. No AppID is currently recorded in the repository. |
| `STEAM_TICKET_IDENTITY` | Optional identity string; defaults to `ochre-foundry`. The Steam client must request its Web API ticket with this exact identity. |
| `GOOGLE_PLAY_PACKAGE_NAME` | Android application package. Current Godot export preset says `com.veyrath.game`; confirm it remains the Play Console package before production. |
| `GOOGLE_PLAY_PRODUCT_ID` | Exact one-time, non-consumable Play Console product ID for Kokvara Oath. |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Service-account JSON with Android Publisher API access to the Play Console app. |
| `OCHRE_GAME_ID` | Set to `kokvara-oath`. |

Supabase injects its own URL, publishable key, and secret key. The function supports the current `SUPABASE_PUBLISHABLE_KEYS` / `SUPABASE_SECRET_KEYS` variables and legacy key variables.

Secrets belong in Supabase Edge Function Secrets, not GitHub, HTML, Godot resources, or committed environment files. The current connected toolset can deploy functions but cannot set or rotate Edge Function secrets. Do not deploy a production function until the secrets have been added through an authorized Supabase Owner/Admin path.

## Steam flow

1. The Steam client obtains a Web API session ticket for the Kokvara Oath AppID using identity `ochre-foundry` (or the exact configured `STEAM_TICKET_IDENTITY`).
2. The signed-in Ochre ID client sends the ticket to this Edge Function with its Supabase access token.
3. The Edge Function calls Steam `AuthenticateUserTicket` and then `ISteamUser/CheckAppOwnership` using the publisher key.
4. Only a valid ticket plus permanent ownership of the configured AppID grants a Steam entitlement.
5. A Steam account already linked to a different Ochre ID cannot be reassigned by this endpoint.

The Godot Steam integration is not yet present. Do not accept a raw SteamID supplied by the client as proof of ownership. The server calls `AuthenticateUserTicket` with the same identity string and then checks permanent AppID ownership; temporary access, Family Sharing, free weekends, and PC Café access do not satisfy the permanent-license rule.

## Google Play flow

1. Android uses Google Play Billing for the one-time, non-consumable product.
2. Before launching the purchase, the app sets `obfuscatedAccountId` to the lowercase SHA-256 hex digest of `ochre:<Supabase auth user UUID>`.
3. The app sends the purchase token to the Edge Function with its authenticated Ochre ID session.
4. The function uses the service account to call `purchases.productsv2.getproductpurchasev2`, checks the exact product ID, `PURCHASED` state, and the matching root-level `obfuscatedExternalAccountId`.
5. The function reads `purchaseStateContext.purchaseState`, the root-level `obfuscatedExternalAccountId`, `orderId`, and the exact product ID from `productLineItem`; it stores only a SHA-256 digest of the token. It grants the Android entitlement idempotently and acknowledges the non-consumable purchase. If acknowledgement fails after the verified transaction and entitlement are written, it returns HTTP 502 with `google_purchase_acknowledgement_pending` and `retryable: true`; the client should retry the same request. A retry re-reads Google Play state and safely repeats the idempotent database upserts.

The Godot Android BillingClient bridge, Play Console product, package verification, and service-account permission are not yet present. The endpoint intentionally rejects purchases without the expected account binding.

## Important gaps before production sales

- No Steam AppID or Steam publisher key has been configured.
- No Play Console product ID, service-account secret, or verified Play package configuration has been provided.
- No Godot Steam ticket acquisition or Google Play Billing bridge is implemented.
- Google Play real-time developer notifications (refund/revocation webhook) are not yet implemented. A periodic server reconciliation / RTDN path is required before treating revocation handling as complete.
- No website/PC card-payment provider has been selected. This endpoint verifies Steam and Google Play ownership; it does not collect card payments.
- Store pages, pricing, tax/VAT, refunds, consumer disclosures, regional payment rules, and production purchase UI still need their respective provider/product configuration.
- Do not enable purchase buttons until the relevant provider integration has passed sandbox and production verification.

## Deployment readiness

The function must be deployed with `verify_jwt: true`. The currently available Supabase integration can deploy Edge Functions but does not expose a secret-management action. Therefore this commit stages the server code and operational contract only; it does not deploy an unusable endpoint or claim that checkout is live.


## Origin and acknowledgement behavior
- Allowed browser origins are exactly `https://ochre-foundry.pages.dev` and `https://kokvara-oath.pages.dev`. The old misspelled `https://ochrefoundry.pages.dev` origin is rejected.
- Origin-less authenticated native clients are supported; every request still requires a valid Supabase JWT.
- A verified purchase is not returned as a completed success while Google Play acknowledgement remains pending. The function returns a retryable 502; the entitlement and transaction writes are idempotent so the same request can safely be retried.
- Focused source tests: `node --test supabase/functions/ochre-verify-store-purchase/purchase-verification.test.mjs`.
