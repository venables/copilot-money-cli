import { graphqlRequest } from "../graphql/client.ts";
import { TRANSACTION_SUMMARY_QUERY } from "../graphql/queries.ts";
import { buildTransactionFilter } from "../graphql/filters.ts";
import { printJson } from "../output.ts";

interface SummaryOptions {
  category: string[];
  type: string[];
  tag: string[];
  reviewed?: boolean;
  unreviewed?: boolean;
  recurring?: boolean;
  oneTime?: boolean;
}

/**
 * Summary is a server-side aggregate, so it only supports working server filter
 * fields (no date range and no account: the API has no server-side filter for
 * either).
 */
export async function summaryCommand(options: SummaryOptions): Promise<void> {
  const filter = buildTransactionFilter({
    categories: options.category,
    types: options.type,
    tags: options.tag,
    reviewed: options.reviewed ? true : options.unreviewed ? false : undefined,
    recurring: options.recurring ? true : options.oneTime ? false : undefined,
  });

  const variables = filter ? { filter } : undefined;
  const data = await graphqlRequest<{ transactionsSummary: unknown }>(
    TRANSACTION_SUMMARY_QUERY,
    variables,
  );
  printJson(data.transactionsSummary);
}
