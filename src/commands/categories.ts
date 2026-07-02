import { graphqlRequest } from "../graphql/client.ts";
import { CATEGORIES_QUERY } from "../graphql/queries.ts";
import { printJson } from "../output.ts";

export async function categoriesCommand(): Promise<void> {
  const data = await graphqlRequest<{ categories: unknown }>(CATEGORIES_QUERY);
  printJson(data.categories);
}
