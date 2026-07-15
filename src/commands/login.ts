import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { intro, outro, confirm, isCancel, cancel, note, spinner, log } from "@clack/prompts";
import { parseFirebaseBlob } from "../auth/blob.ts";
import { refreshIdToken } from "../auth/firebase.ts";
import { saveCredentials } from "../auth/credentials.ts";
import { readStdin } from "../stdin.ts";
import { CREDENTIALS_PATH } from "../config.ts";
import type { Credentials, FirebaseBlob } from "../schemas.ts";

const execFileAsync = promisify(execFile);
const MAX_ATTEMPTS = 3;

const CONSOLE_SNIPPET = `(async () => {
  const db = await new Promise((ok, no) => {
    const r = indexedDB.open('firebaseLocalStorageDb');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const all = await new Promise((ok, no) => {
    const r = db.transaction('firebaseLocalStorage', 'readonly')
      .objectStore('firebaseLocalStorage').getAll();
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const e = all.find(x => x.fbase_key?.startsWith('firebase:authUser'));
  console.log(JSON.stringify(e.value));
})();`;

interface LoginOptions {
  file?: string;
}

export async function loginCommand(options: LoginOptions): Promise<void> {
  if (options.file || !process.stdin.isTTY) {
    await loginNonInteractive(options);
    return;
  }
  await loginInteractive();
}

async function loginInteractive(): Promise<void> {
  intro("copilot-money login");
  note(
    CONSOLE_SNIPPET,
    "Sign in at app.copilot.money, open DevTools -> Console, run this, and copy its output:",
  );

  if (process.platform !== "darwin") {
    log.warn(
      "Automatic clipboard read is macOS-only.\n" +
        "Run: pbpaste | copilot-money login   (or: copilot-money login --file <path>)",
    );
    return;
  }

  const blob = await readBlobFromClipboard();
  if (!blob) return;

  const progress = spinner();
  progress.start("Verifying session with Firebase");
  try {
    const who = await completeLogin(blob);
    progress.stop(`Logged in as ${who}`);
    outro(`Credentials saved to ${CREDENTIALS_PATH}`);
  } catch (error) {
    progress.stop("Login failed");
    cancel(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

async function readBlobFromClipboard(): Promise<FirebaseBlob | undefined> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const proceed = await confirm({
      message:
        attempt === 1
          ? "Copied the JSON to your clipboard? Read it now"
          : "Try reading the clipboard again?",
    });
    if (isCancel(proceed) || !proceed) {
      cancel("Login cancelled.");
      return undefined;
    }

    try {
      return parseFirebaseBlob(await readClipboard());
    } catch (error) {
      log.error(error instanceof Error ? error.message : "Invalid clipboard contents.");
    }
  }

  cancel("Could not read a valid session from the clipboard.");
  process.exitCode = 1;
  return undefined;
}

async function readClipboard(): Promise<string> {
  const { stdout } = await execFileAsync("pbpaste");
  return stdout;
}

async function loginNonInteractive(options: LoginOptions): Promise<void> {
  const raw = options.file ? await readFile(options.file, "utf8") : await readStdin();
  const who = await completeLogin(parseFirebaseBlob(raw));
  process.stderr.write(`Logged in as ${who}\nCredentials saved to ${CREDENTIALS_PATH}\n`);
}

/** Trade the blob's refresh token for a fresh ID token and persist credentials. */
async function completeLogin(blob: FirebaseBlob): Promise<string> {
  const refreshed = await refreshIdToken(blob.apiKey, blob.stsTokenManager.refreshToken);
  const credentials: Credentials = {
    apiKey: blob.apiKey,
    refreshToken: refreshed.refreshToken,
    uid: blob.uid,
    email: blob.email ?? null,
    idToken: refreshed.idToken,
    expiresAt: refreshed.expiresAt,
  };
  await saveCredentials(credentials);
  return blob.email ?? blob.uid;
}
