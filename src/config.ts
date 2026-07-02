import { homedir } from "node:os";
import { join } from "node:path";

export const GRAPHQL_ENDPOINT = "https://app.copilot.money/api/graphql";
export const APP_ORIGIN = "https://app.copilot.money";

/**
 * Firebase's public token-exchange endpoint. Trades a long-lived refresh token
 * for a fresh short-lived ID token. The `key` query param is the Firebase Web
 * API key, which we read from the user's own auth blob (never hardcoded).
 */
export const FIREBASE_TOKEN_ENDPOINT = "https://securetoken.googleapis.com/v1/token";

const configHome = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");

export const CONFIG_DIR = join(configHome, "copilot-money-cli");
export const CREDENTIALS_PATH = join(CONFIG_DIR, "credentials.json");
