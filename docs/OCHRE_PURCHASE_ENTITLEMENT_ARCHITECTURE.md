# Ochre Foundry Purchase & Entitlement Architecture

## Approved commercial rule
- Kokvara Oath is a one-time purchase.
- The purchase grants lifetime access on the purchasing platform.
- Ochre ID remains free.
- Steam and Google Play purchases are independent; no cross-buy is implied.
- A lifetime entitlement has a NULL expires_at value. Refunds, chargebacks, and revoked store licenses revoke access.

## Trust boundaries
- Store receipts, purchase tokens, Steam tickets, and platform account IDs are untrusted until verified by server-side provider APIs.
- Never grant ownership from a client boolean, local save, editable config file, or client-written database row.
- The browser and Godot client use only the Supabase publishable key. Service-role credentials, Steam publisher keys, and Google service-account private keys remain server-side secrets.
- Raw Google Play purchase tokens must not be stored. Store only a SHA-256 digest for idempotency/audit correlation.
- Entitlement writes and platform-account linking are server-only. Authenticated clients may read only their own linked accounts and entitlements under RLS.

## Data model
- public.ochre_platform_accounts: server-verified Steam / Google Play identity optionally linked to an Ochre ID.
- public.ochre_purchase_transactions: verified store transaction metadata, provider transaction ID, product ID, status and token digest.
- public.ochre_entitlements: one platform-scoped game entitlement per platform account. NULL expires_at means lifetime ownership.
- public.ochre_game_catalog: canonical game ID and supported store/platform labels.

## Provider verification
### Steam (PC)
1. Godot obtains a Steam Web API session ticket for the configured app identity.
2. The client sends the ticket to a trusted server endpoint over HTTPS.
3. The server calls Steamworks ISteamUserAuth/AuthenticateUserTicket using a server-held Publisher API key and obtains the verified SteamID.
4. The server calls ISteamUser/GetPublisherAppOwnership or CheckAppOwnership for the configured AppID.
5. Grant only when the ownership response confirms permanent ownership by that SteamID; Family Sharing / temporary access is not a lifetime purchase.
6. Re-check ownership on launch or on a bounded cache schedule, and revoke when Steam reports a canceled/refunded license.

Official references:
- Steamworks User Authentication and Ownership: https://partner.steamgames.com/doc/features/auth
- Steam ISteamUser GetPublisherAppOwnership: https://partner.steamgames.com/doc/webapi/isteamuser

### Google Play (Android)
1. The Android client completes the one-time product purchase with Google Play Billing.
2. The client sends the purchase token and product ID to a trusted server endpoint.
3. The server authenticates to Google Play Developer API using a server-held service account and calls `purchases.productsv2.getproductpurchasev2` with the configured package name and purchase token.
4. Grant only for the expected package, exact product ID, `PURCHASED` state, and matching root-level `obfuscatedExternalAccountId`. Record the token digest and transaction ID idempotently. Acknowledge the non-consumable purchase; if acknowledgement fails after the entitlement write, return a retryable error and let the same idempotent request retry acknowledgement.
5. Process Real-time Developer Notifications and re-query Google before revoking/refunding an entitlement.

Official references:
- Google Play ProductPurchaseV2 resource: https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.productsv2
- Google Play ProductPurchaseV2 lookup: https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.productsv2/getproductpurchasev2
- Google Play purchase verification guidance: https://codelabs.developers.google.com/maximise-your-play-billing-integration

## Current implementation status
- Database tables, constraints, indexes, RLS, deny-by-default transaction access, and Kokvara Oath catalog seed are applied in Supabase project uwzkkwzchgqrbhpgaott.
- Ochre Passport has a Purchases panel. It displays only server-linked entitlements; an empty panel does not mean the player owns no purchase on an unlinked store account.
- No provider verification endpoint is deployed yet.
- Steam AppID / Publisher API key, Google Play package name / product ID / service-account secret, refund notification configuration, and the final platform linking flow are still required.
- Godot launch gating is not implemented yet. Existing local/cloud save flows remain untouched.

## Release gate
Do not mark paid access as production-ready until Steam and Google Play verification, idempotency, refund/revocation, account-link security, offline launch policy, PC/Android integration, and provider sandbox/live tests pass.


## Verification endpoint runtime guardrails
- Browser CORS allows the confirmed Ochre Foundry origin `https://ochre-foundry.pages.dev` and the existing Kokvara Oath origin `https://kokvara-oath.pages.dev`. The misspelled legacy hostname is not allowed.
- Origin-less authenticated native clients remain supported; Supabase JWT validation is still mandatory.
- Google Play acknowledgement failure is not reported as purchase success. The entitlement/transaction writes are idempotent, so a client can retry the verification request safely while Google Play acknowledgement is pending.
- These source changes do not mean the function is deployed or provider secrets are configured.
