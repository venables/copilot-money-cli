import { graphqlRequest } from "../graphql/client.ts";
import { TRANSACTIONS_QUERY } from "../graphql/queries.ts";
import { printJson, parseJsonFlag } from "../output.ts";

interface TransactionsOptions {
  first: string;
  after?: string;
  filter?: string;
  sort?: string;
  edges?: boolean;
}

interface TransactionsResult {
  transactions: {
    edges: { cursor: string; node: unknown }[];
    pageInfo: unknown;
  };
}

export async function transactionsCommand(options: TransactionsOptions): Promise<void> {
  const variables: Record<string, unknown> = { first: Number(options.first) };
  if (options.after) variables.after = options.after;
  if (options.filter) variables.filter = parseJsonFlag("filter", options.filter);
  if (options.sort) variables.sort = parseJsonFlag("sort", options.sort);

  const data = await graphqlRequest<TransactionsResult>(TRANSACTIONS_QUERY, variables);

  if (options.edges) {
    printJson(data.transactions);
    return;
  }

  // Default: flat list of transaction nodes for easy piping into jq.
  printJson(data.transactions.edges.map((edge) => edge.node));
}
