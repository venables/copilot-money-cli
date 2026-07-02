import { graphqlRequest } from "../graphql/client.ts";
import { NETWORTH_QUERY } from "../graphql/queries.ts";
import { printJson } from "../output.ts";

interface NetworthOptions {
  timeframe?: string;
}

export async function networthCommand(options: NetworthOptions): Promise<void> {
  const variables = options.timeframe ? { timeFrame: options.timeframe } : undefined;
  const data = await graphqlRequest<{ networthHistory: unknown }>(NETWORTH_QUERY, variables);
  printJson(data.networthHistory);
}
