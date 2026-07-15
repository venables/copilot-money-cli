import * as v from "valibot";
import { FIREBASE_TOKEN_ENDPOINT } from "../config.ts";
import { RefreshResponseSchema } from "../schemas.ts";

export interface RefreshedToken {
  idToken: string;
  refreshToken: string;
  /** Epoch milliseconds at which `idToken` expires. */
  expiresAt: number;
  uid: string;
}

/**
 * Exchange a Firebase refresh token for a fresh ID token via the public
 * securetoken endpoint. Refresh tokens are long-lived; ID tokens last ~1 hour.
 */
export async function refreshIdToken(
  apiKey: string,
  refreshToken: string,
): Promise<RefreshedToken> {
  const url = `${FIREBASE_TOKEN_ENDPOINT}?key=${encodeURIComponent(apiKey)}`;
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const json: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const message = firebaseErrorMessage(json) ?? `HTTP ${response.status}`;
    throw new Error(`Token refresh failed: ${message}. Run \`copilot-money login\` again.`);
  }

  const result = v.safeParse(RefreshResponseSchema, json);
  if (!result.success) {
    throw new Error("Token refresh returned an unexpected response shape.");
  }

  const { id_token, refresh_token, expires_in, user_id } = result.output;
  const expiresAt = nowMs() + Number(expires_in) * 1000;

  return {
    idToken: id_token,
    refreshToken: refresh_token,
    expiresAt,
    uid: user_id,
  };
}

function firebaseErrorMessage(json: unknown): string | undefined {
  const schema = v.object({ error: v.object({ message: v.string() }) });
  const result = v.safeParse(schema, json);
  return result.success ? result.output.error.message : undefined;
}

function nowMs(): number {
  return Date.now();
}
