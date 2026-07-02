import * as v from "valibot";

/**
 * Shape of the `firebase:authUser:<apiKey>:[DEFAULT]` value the Firebase JS SDK
 * persists in the browser's localStorage. We only pick the fields we need.
 */
export const FirebaseBlobSchema = v.object({
  uid: v.string(),
  email: v.optional(v.nullable(v.string())),
  apiKey: v.string(),
  stsTokenManager: v.object({
    accessToken: v.string(),
    refreshToken: v.string(),
    expirationTime: v.number(),
  }),
});

export type FirebaseBlob = v.InferOutput<typeof FirebaseBlobSchema>;

/** Response from Firebase's securetoken `token` endpoint (snake_case). */
export const RefreshResponseSchema = v.object({
  id_token: v.string(),
  refresh_token: v.string(),
  expires_in: v.string(),
  user_id: v.string(),
});

/** Persisted credential file. `idToken`/`expiresAt` are a refreshable cache. */
export const CredentialsSchema = v.object({
  apiKey: v.string(),
  refreshToken: v.string(),
  uid: v.string(),
  email: v.optional(v.nullable(v.string())),
  idToken: v.string(),
  /** Epoch milliseconds at which `idToken` expires. */
  expiresAt: v.number(),
});

export type Credentials = v.InferOutput<typeof CredentialsSchema>;
