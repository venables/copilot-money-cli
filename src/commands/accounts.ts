import { graphqlRequest } from "../graphql/client.ts";
import { ACCOUNTS_QUERY } from "../graphql/queries.ts";
import { printJson, parseJsonFlag } from "../output.ts";

interface AccountsOptions {
  filter?: string;
}

export async function accountsCommand(options: AccountsOptions): Promise<void> {
  const variables = options.filter
    ? { filter: parseJsonFlag("filter", options.filter) }
    : undefined;

  const data = await graphqlRequest<{ accounts: unknown }>(ACCOUNTS_QUERY, variables);
  printJson(data.accounts);
}
