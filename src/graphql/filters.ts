import * as v from "valibot";

/**
 * Enum values and input-type field names recovered by probing the live API
 * (introspection is disabled in production). See docs/schema.md.
 */
export const TRANSACTION_TYPES = ["REGULAR", "INCOME", "INTERNAL_TRANSFER"] as const;
export const ACCOUNT_TYPES = [
  "DEPOSITORY",
  "CREDIT",
  "LOAN",
  "INVESTMENT",
  "REAL_ESTATE",
  "OTHER",
] as const;
export const TIME_FRAMES = [
  "ONE_DAY",
  "ONE_WEEK",
  "ONE_MONTH",
  "THREE_MONTHS",
  "ONE_YEAR",
  "YTD",
  "ALL",
] as const;
export const SORT_FIELDS = ["DATE", "AMOUNT"] as const;
export const SORT_DIRECTIONS = ["ASC", "DESC"] as const;

function pickValue<T extends string>(allowed: readonly T[], label: string, value: string): T {
  const result = v.safeParse(v.picklist(allowed), value.toUpperCase());
  if (!result.success) {
    throw new Error(`Invalid ${label} "${value}". Allowed: ${allowed.join(", ")}`);
  }
  return result.output;
}

export interface TransactionFilterOptions {
  categories?: readonly string[] | undefined;
  types?: readonly string[] | undefined;
  reviewed?: boolean | undefined;
  recurring?: boolean | undefined;
  tags?: readonly string[] | undefined;
}

/**
 * Build a server-valid TransactionFilter, or undefined when no fields are set.
 * Note: the server's `accountId` filter is a no-op, so account filtering is done
 * client-side (see the transactions command), not here.
 */
export function buildTransactionFilter(
  options: TransactionFilterOptions,
): Record<string, unknown> | undefined {
  const filter: Record<string, unknown> = {
    ...(options.categories?.length ? { categoryIds: options.categories } : {}),
    ...(options.types?.length
      ? { types: options.types.map((t) => pickValue(TRANSACTION_TYPES, "transaction type", t)) }
      : {}),
    ...(options.reviewed !== undefined ? { isReviewed: options.reviewed } : {}),
    ...(options.recurring !== undefined ? { isRecurring: options.recurring } : {}),
    ...(options.tags?.length ? { tagIds: options.tags } : {}),
  };
  return Object.keys(filter).length > 0 ? filter : undefined;
}

/** Build a TransactionSort array, or undefined when neither field nor dir is set. */
export function buildTransactionSort(
  field?: string,
  direction?: string,
): { field: string; direction: string }[] | undefined {
  if (!field && !direction) return undefined;
  return [
    {
      field: pickValue(SORT_FIELDS, "sort field", field ?? "DATE"),
      direction: pickValue(SORT_DIRECTIONS, "sort direction", direction ?? "DESC"),
    },
  ];
}

/** Build an AccountFilter from account types, or undefined when none are given. */
export function buildAccountFilter(types?: readonly string[]): Record<string, unknown> | undefined {
  if (!types?.length) return undefined;
  return { type: types.map((t) => pickValue(ACCOUNT_TYPES, "account type", t)) };
}

export function validateTimeFrame(timeframe?: string): string | undefined {
  if (!timeframe) return undefined;
  return pickValue(TIME_FRAMES, "timeframe", timeframe);
}

/**
 * The API has no server-side date filter, so date ranges are applied client
 * side. Compares on the YYYY-MM-DD prefix; `from`/`to` are inclusive.
 */
export function dateInRange(date: string, from?: string, to?: string): boolean {
  const day = date.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function assertIsoDate(value: string, flag: string): string {
  if (!ISO_DATE.test(value)) {
    throw new Error(`--${flag} must be a date in YYYY-MM-DD format (got "${value}")`);
  }
  return value;
}
