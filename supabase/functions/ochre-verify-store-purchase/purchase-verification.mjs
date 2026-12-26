export const allowedOrigins = new Set([
  "https://ochre-foundry.pages.dev",
  "https://kokvara-oath.pages.dev",
]);

export function isAllowedOrigin(origin) {
  return origin === null || allowedOrigins.has(origin);
}

export function isGooglePurchaseAcknowledged(state) {
  return state === "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED";
}
