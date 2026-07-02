import { refreshIdToken } from "./firebase.ts";
import { saveCredentials, requireCredentials } from "./credentials.ts";
import type { Credentials } from "../schemas.ts";

/** Refresh when fewer than this many ms remain, to avoid mid-request expiry. */
const EXPIRY_BUFFER_MS = 5 * 60 * 1000;

/**
 * Return a currently-valid Firebase ID token, transparently refreshing (and
 * persisting) it when the cached one is expired or close to expiring.
 */
export async function getValidIdToken(): Promise<string> {
  const credentials = await requireCredentials();

  if (credentials.expiresAt - EXPIRY_BUFFER_MS > Date.now()) {
    return credentials.idToken;
  }

  const refreshed = await refreshIdToken(credentials.apiKey, credentials.refreshToken);

  const updated: Credentials = {
    ...credentials,
    idToken: refreshed.idToken,
    refreshToken: refreshed.refreshToken,
    expiresAt: refreshed.expiresAt,
  };
  await saveCredentials(updated);

  return updated.idToken;
}
