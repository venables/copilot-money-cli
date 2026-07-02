import { graphqlRequest } from "../graphql/client.ts";
import { ACCOUNTS_QUERY } from "../graphql/queries.ts";
import { buildAccountFilter } from "../graphql/filters.ts";
import { printJson } from "../output.ts";

interface AccountsOptions {
  type: string[];
}

export async function accountsCommand(options: AccountsOptions): Promise<void> {
  const filter = buildAccountFilter(options.type);
  const variables = filter ? { filter } : undefined;

  const data = await graphqlRequest<{ accounts: unknown }>(ACCOUNTS_QUERY, variables);
  printJson(data.accounts);
}
