import { readFile } from "node:fs/promises";
import { parseFirebaseBlob } from "../auth/blob.ts";
import { refreshIdToken } from "../auth/firebase.ts";
import { saveCredentials } from "../auth/credentials.ts";
import { readStdin } from "../stdin.ts";
import { CREDENTIALS_PATH } from "../config.ts";
import type { Credentials } from "../schemas.ts";

const INSTRUCTIONS = `
To log in, copy your Firebase session from the browser:

  1. Open https://app.copilot.money and sign in.
  2. Open DevTools (Cmd-Opt-I) -> Console tab.
  3. Paste this, run it, then copy the JSON it prints:

     (async () => {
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
     })();

  4. Run \`copilot login\`, paste the JSON, and press Ctrl-D.
`;

interface LoginOptions {
  file?: string;
}

export async function loginCommand(options: LoginOptions): Promise<void> {
  const raw = options.file ? await readFile(options.file, "utf8") : await readFromPrompt();
  const blob = parseFirebaseBlob(raw);

  // Validate the refresh token immediately so we fail fast on bad input, and
  // start with a fresh ID token rather than the possibly-expired captured one.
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

  const who = blob.email ?? blob.uid;
  process.stderr.write(`Logged in as ${who}\nCredentials saved to ${CREDENTIALS_PATH}\n`);
}

async function readFromPrompt(): Promise<string> {
  if (process.stdin.isTTY) {
    process.stderr.write(`${INSTRUCTIONS}\nPaste the JSON, then press Ctrl-D:\n`);
  }
  return readStdin();
}
