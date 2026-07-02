import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildTransactionFilter,
  buildTransactionSort,
  buildAccountFilter,
  validateTimeFrame,
  dateInRange,
  assertIsoDate,
} from "./filters.ts";

test("buildTransactionFilter returns undefined when empty", () => {
  assert.equal(buildTransactionFilter({}), undefined);
  assert.equal(buildTransactionFilter({ categories: [], types: [] }), undefined);
});

test("buildTransactionFilter includes only set fields", () => {
  const filter = buildTransactionFilter({
    categories: ["c1", "c2"],
    reviewed: false,
    recurring: true,
  });
  assert.deepEqual(filter, {
    categoryIds: ["c1", "c2"],
    isReviewed: false,
    isRecurring: true,
  });
});

test("buildTransactionFilter uppercases and validates types", () => {
  const filter = buildTransactionFilter({ types: ["income", "regular"] });
  assert.deepEqual(filter, { types: ["INCOME", "REGULAR"] });
});

test("buildTransactionFilter rejects an invalid type", () => {
  assert.throws(() => buildTransactionFilter({ types: ["bogus"] }), /Invalid transaction type/);
});

test("buildTransactionSort defaults field and direction", () => {
  assert.deepEqual(buildTransactionSort("date"), [{ field: "DATE", direction: "DESC" }]);
  assert.deepEqual(buildTransactionSort(undefined, "asc"), [{ field: "DATE", direction: "ASC" }]);
  assert.equal(buildTransactionSort(), undefined);
});

test("buildTransactionSort rejects invalid field", () => {
  assert.throws(() => buildTransactionSort("name"), /Invalid sort field/);
});

test("buildAccountFilter validates account types", () => {
  assert.deepEqual(buildAccountFilter(["credit", "loan"]), { type: ["CREDIT", "LOAN"] });
  assert.equal(buildAccountFilter([]), undefined);
  assert.throws(() => buildAccountFilter(["checking"]), /Invalid account type/);
});

test("validateTimeFrame validates and normalizes", () => {
  assert.equal(validateTimeFrame("ytd"), "YTD");
  assert.equal(validateTimeFrame(undefined), undefined);
  assert.throws(() => validateTimeFrame("MONTH"), /Invalid timeframe/);
});

test("dateInRange is inclusive and prefix-based", () => {
  assert.equal(dateInRange("2026-06-15", "2026-06-01", "2026-06-30"), true);
  assert.equal(dateInRange("2026-06-15T12:00:00Z", "2026-06-15", "2026-06-15"), true);
  assert.equal(dateInRange("2026-05-31", "2026-06-01", undefined), false);
  assert.equal(dateInRange("2026-07-01", undefined, "2026-06-30"), false);
});

test("assertIsoDate rejects malformed dates", () => {
  assert.equal(assertIsoDate("2026-06-01", "from"), "2026-06-01");
  assert.throws(() => assertIsoDate("06/01/2026", "from"), /YYYY-MM-DD/);
});
