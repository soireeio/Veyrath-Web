import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin, isGooglePurchaseAcknowledged } from "./purchase-verification.mjs";

test("allows the canonical Ochre Foundry portal origin", () => {
  assert.equal(isAllowedOrigin("https://ochre-foundry.pages.dev"), true);
});

test("rejects the obsolete misspelled portal origin", () => {
  assert.equal(isAllowedOrigin("https://ochrefoundry.pages.dev"), false);
});

test("keeps the existing Kokvara Oath origin available", () => {
  assert.equal(isAllowedOrigin("https://kokvara-oath.pages.dev"), true);
});

test("allows origin-less authenticated native clients", () => {
  assert.equal(isAllowedOrigin(null), true);
});

test("only treats Google's explicit acknowledged state as acknowledged", () => {
  assert.equal(isGooglePurchaseAcknowledged("ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED"), true);
  assert.equal(isGooglePurchaseAcknowledged("ACKNOWLEDGEMENT_STATE_PENDING"), false);
  assert.equal(isGooglePurchaseAcknowledged(""), false);
});
