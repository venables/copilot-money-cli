import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFirebaseBlob } from "./blob.ts";

const validBlob = {
  uid: "user-123",
  email: "person@example.com",
  apiKey: "AIzaSyExample",
  stsTokenManager: {
    accessToken: "id-token",
    refreshToken: "refresh-token",
    expirationTime: 1_700_000_000_000,
  },
};

test("parses a raw JSON blob", () => {
  const result = parseFirebaseBlob(JSON.stringify(validBlob));
  assert.equal(result.apiKey, "AIzaSyExample");
  assert.equal(result.stsTokenManager.refreshToken, "refresh-token");
  assert.equal(result.email, "person@example.com");
});

test("tolerates surrounding whitespace", () => {
  const result = parseFirebaseBlob(`\n  ${JSON.stringify(validBlob)}  \n`);
  assert.equal(result.uid, "user-123");
});

test("extracts the object from a key=value paste", () => {
  const pasted = `firebase:authUser:AIzaSyExample:[DEFAULT] = ${JSON.stringify(validBlob)}`;
  const result = parseFirebaseBlob(pasted);
  assert.equal(result.apiKey, "AIzaSyExample");
});

test("accepts a blob without an email", () => {
  const { email, ...rest } = validBlob;
  void email;
  const result = parseFirebaseBlob(JSON.stringify(rest));
  assert.equal(result.email, undefined);
});

test("throws on empty input", () => {
  assert.throws(() => parseFirebaseBlob("   "), /No input received/);
});

test("throws when no JSON object is present", () => {
  assert.throws(() => parseFirebaseBlob("just some text"), /Could not find a JSON object/);
});

test("throws when required Firebase fields are missing", () => {
  assert.throws(
    () => parseFirebaseBlob(JSON.stringify({ uid: "x", apiKey: "y" })),
    /missing expected Firebase fields/,
  );
});
