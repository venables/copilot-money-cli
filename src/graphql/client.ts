import { GRAPHQL_ENDPOINT, APP_ORIGIN } from "../config.ts";
import { getValidIdToken } from "../auth/session.ts";

export interface GraphQLError {
  message: string;
  extensions?: { code?: string };
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

/**
 * Execute a GraphQL operation against Copilot's API using the stored session.
 * Throws on transport failure or when the response contains GraphQL errors.
 */
export async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const idToken = await getValidIdToken();

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
      Origin: APP_ORIGIN,
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await response.json().catch(() => undefined)) as GraphQLResponse<T> | undefined;

  if (!payload) {
    throw new Error(`GraphQL request failed: HTTP ${response.status}`);
  }

  if (payload.errors && payload.errors.length > 0) {
    const messages = payload.errors.map((e) => e.message).join("; ");
    throw new Error(`GraphQL error: ${messages}`);
  }

  if (payload.data === undefined) {
    throw new Error(`GraphQL request returned no data (HTTP ${response.status})`);
  }

  return payload.data;
}
