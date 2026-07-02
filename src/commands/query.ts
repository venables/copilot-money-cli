import { readFile } from "node:fs/promises";
import { graphqlRequest } from "../graphql/client.ts";
import { readStdin } from "../stdin.ts";
import { printJson, parseJsonFlag } from "../output.ts";

interface QueryOptions {
  file?: string;
  variables?: string;
}

/**
 * Run an arbitrary GraphQL operation. Source resolution order:
 * inline arg -> --file -> stdin. Remember to strip Copilot's `@client` fields.
 */
export async function queryCommand(
  inlineQuery: string | undefined,
  options: QueryOptions,
): Promise<void> {
  const query = await resolveQuery(inlineQuery, options.file);
  if (query.trim().length === 0) {
    throw new Error("No query provided. Pass a query string, --file, or pipe via stdin.");
  }

  const variables = options.variables
    ? (parseJsonFlag("variables", options.variables) as Record<string, unknown>)
    : undefined;

  const data = await graphqlRequest<unknown>(query, variables);
  printJson(data);
}

async function resolveQuery(
  inlineQuery: string | undefined,
  file: string | undefined,
): Promise<string> {
  if (inlineQuery) return inlineQuery;
  if (file) return readFile(file, "utf8");
  return readStdin();
}
