import { mkdir, readFile, writeFile, rm, chmod } from "node:fs/promises";
import * as v from "valibot";
import { CONFIG_DIR, CREDENTIALS_PATH } from "../config.ts";
import { CredentialsSchema, type Credentials } from "../schemas.ts";

export async function saveCredentials(credentials: Credentials): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  await writeFile(CREDENTIALS_PATH, JSON.stringify(credentials, null, 2), {
    mode: 0o600,
  });
  await chmod(CREDENTIALS_PATH, 0o600);
}

export async function loadCredentials(): Promise<Credentials | undefined> {
  let raw: string;
  try {
    raw = await readFile(CREDENTIALS_PATH, "utf8");
  } catch {
    return undefined;
  }

  const result = v.safeParse(CredentialsSchema, JSON.parse(raw));
  return result.success ? result.output : undefined;
}

export async function clearCredentials(): Promise<void> {
  await rm(CREDENTIALS_PATH, { force: true });
}

export async function requireCredentials(): Promise<Credentials> {
  const credentials = await loadCredentials();
  if (!credentials) {
    throw new Error("Not logged in. Run `copilot login` first.");
  }
  return credentials;
}
