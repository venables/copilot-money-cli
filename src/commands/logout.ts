import { clearCredentials } from "../auth/credentials.ts";

export async function logoutCommand(): Promise<void> {
  await clearCredentials();
  process.stderr.write("Logged out. Stored credentials removed.\n");
}
