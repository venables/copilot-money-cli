import { graphqlRequest } from "../graphql/client.ts";
import { TRANSACTION_SUMMARY_QUERY } from "../graphql/queries.ts";
import { printJson, parseJsonFlag } from "../output.ts";

interface SummaryOptions {
  filter?: string;
}

export async function summaryCommand(options: SummaryOptions): Promise<void> {
  const variables = options.filter
    ? { filter: parseJsonFlag("filter", options.filter) }
    : undefined;

  const data = await graphqlRequest<{ transactionsSummary: unknown }>(
    TRANSACTION_SUMMARY_QUERY,
    variables,
  );
  printJson(data.transactionsSummary);
}
