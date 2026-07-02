import { graphqlRequest } from "../graphql/client.ts";
import { TRANSACTIONS_QUERY } from "../graphql/queries.ts";
import {
  buildTransactionFilter,
  buildTransactionSort,
  dateInRange,
  assertIsoDate,
} from "../graphql/filters.ts";
import { printJson } from "../output.ts";

// The API clamps `first` to 25, so larger requests must be paged internally.
const PAGE_SIZE = 25;
const MAX_PAGES = 400;
const DEFAULT_LIMIT = 50;

const SORT_DATE_DESC = [{ field: "DATE", direction: "DESC" }];

interface TransactionsOptions {
  first?: string;
  after?: string;
  account?: string;
  category: string[];
  type: string[];
  tag: string[];
  reviewed?: boolean;
  unreviewed?: boolean;
  recurring?: boolean;
  oneTime?: boolean;
  from?: string;
  to?: string;
  sort?: string;
  dir?: string;
  edges?: boolean;
}

interface TransactionNode {
  date: string;
  accountId: string;
  [key: string]: unknown;
}

interface TransactionsResult {
  transactions: {
    edges: { cursor: string; node: TransactionNode }[];
    pageInfo: { endCursor: string | null; hasNextPage: boolean };
  };
}

export async function transactionsCommand(options: TransactionsOptions): Promise<void> {
  const reviewed = resolveTriState(
    options.reviewed,
    options.unreviewed,
    "--reviewed",
    "--unreviewed",
  );
  const recurring = resolveTriState(
    options.recurring,
    options.oneTime,
    "--recurring",
    "--one-time",
  );

  const filter = buildTransactionFilter({
    categories: options.category,
    types: options.type,
    tags: options.tag,
    reviewed,
    recurring,
  });

  // --edges is the raw single-page escape hatch (server-side filter/sort only).
  if (options.edges) {
    const variables: Record<string, unknown> = { first: pageFirst(options.first) };
    if (options.after) variables.after = options.after;
    if (filter) variables.filter = filter;
    const sort = buildTransactionSort(options.sort, options.dir);
    if (sort) variables.sort = sort;
    const data = await graphqlRequest<TransactionsResult>(TRANSACTIONS_QUERY, variables);
    printJson(data.transactions);
    return;
  }

  const from = options.from ? assertIsoDate(options.from, "from") : undefined;
  const to = options.to ? assertIsoDate(options.to, "to") : undefined;
  const hasRange = Boolean(from || to);

  // Date ranges require DATE DESC so we can stop once we page past `from`.
  const sort = hasRange
    ? SORT_DATE_DESC
    : (buildTransactionSort(options.sort, options.dir) ?? SORT_DATE_DESC);
  const limit = options.first ? Number(options.first) : hasRange ? undefined : DEFAULT_LIMIT;

  const { nodes, capped } = await collect(
    filter,
    sort,
    options.account,
    from,
    to,
    limit,
    options.after,
    MAX_PAGES,
    [],
  );

  if (capped) {
    process.stderr.write(
      `Warning: hit the ${MAX_PAGES}-page (${MAX_PAGES * PAGE_SIZE}-transaction) scan cap; ` +
        `results may be incomplete. Narrow with --from/--to.\n`,
    );
  }
  printJson(nodes);
}

/**
 * Page through transactions applying client-side account and date filters,
 * accumulating up to `limit`. Stops early once past `from` (DATE DESC order).
 * Recursion keeps the accumulator immutable.
 */
async function collect(
  filter: Record<string, unknown> | undefined,
  sort: { field: string; direction: string }[],
  account: string | undefined,
  from: string | undefined,
  to: string | undefined,
  limit: number | undefined,
  after: string | undefined,
  pagesLeft: number,
  accumulated: readonly TransactionNode[],
): Promise<{ nodes: TransactionNode[]; capped: boolean }> {
  const variables: Record<string, unknown> = { first: PAGE_SIZE, sort };
  if (after) variables.after = after;
  if (filter) variables.filter = filter;

  const data = await graphqlRequest<TransactionsResult>(TRANSACTIONS_QUERY, variables);
  const nodes = data.transactions.edges.map((edge) => edge.node);
  const matched = nodes.filter(
    (node) => (!account || node.accountId === account) && dateInRange(node.date, from, to),
  );
  const next = [...accumulated, ...matched];
  const trimmed = limit !== undefined ? next.slice(0, limit) : next;

  const passedRange = from ? nodes.some((node) => node.date.slice(0, 10) < from) : false;
  const reachedLimit = limit !== undefined && next.length >= limit;
  const { endCursor, hasNextPage } = data.transactions.pageInfo;

  if (passedRange || reachedLimit || !hasNextPage || !endCursor) {
    return { nodes: trimmed, capped: false };
  }
  if (pagesLeft <= 1) {
    return { nodes: trimmed, capped: true };
  }

  return collect(filter, sort, account, from, to, limit, endCursor, pagesLeft - 1, next);
}

function pageFirst(first: string | undefined): number {
  return first ? Math.min(Number(first), PAGE_SIZE) : PAGE_SIZE;
}

function resolveTriState(
  positive: boolean | undefined,
  negative: boolean | undefined,
  positiveFlag: string,
  negativeFlag: string,
): boolean | undefined {
  if (positive && negative) {
    throw new Error(`Use only one of ${positiveFlag} / ${negativeFlag}`);
  }
  if (positive) return true;
  if (negative) return false;
  return undefined;
}
