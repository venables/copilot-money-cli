import { writeFile } from "node:fs/promises";
import { graphqlRequest } from "../graphql/client.ts";
import { INTROSPECTION_QUERY } from "../graphql/introspection.ts";

interface IntrospectOptions {
  out?: string;
}

/**
 * Fetch the live GraphQL schema. Writes the raw introspection JSON to a file
 * (default: stdout) so real field names can be discovered post-login.
 */
export async function introspectCommand(options: IntrospectOptions): Promise<void> {
  const data = await graphqlRequest<unknown>(INTROSPECTION_QUERY);
  const json = JSON.stringify(data, null, 2);

  if (options.out) {
    await writeFile(options.out, json);
    process.stderr.write(`Schema written to ${options.out}\n`);
    return;
  }

  process.stdout.write(json + "\n");
}
