import { requireCredentials } from "../auth/credentials.ts";

export async function whoamiCommand(): Promise<void> {
  const { email, uid, expiresAt } = await requireCredentials();
  const expires = new Date(expiresAt).toISOString();
  const valid = expiresAt > Date.now() ? "valid" : "expired (will refresh)";

  process.stdout.write(
    JSON.stringify({ email: email ?? null, uid, tokenExpiresAt: expires, status: valid }, null, 2) +
      "\n",
  );
}
