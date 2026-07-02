# Copilot GraphQL schema notes

Copilot's production Apollo server has **introspection disabled**, so this was
recovered by probing the live API with malformed inputs (validation-only, so
nothing executes) and by reading the web app's JS bundle. It covers only what
the CLI uses; it is not the full schema.

Endpoint: `POST https://app.copilot.money/api/graphql`
Auth: `Authorization: Bearer <Firebase ID token>`

## Pagination

`transactions` is a Relay connection (`first`, `after`, `edges { cursor node }`,
`pageInfo`). The server **clamps `first` to 25** regardless of the value sent, so
fetching more requires following `endCursor` across pages. The CLI does this
internally to honor `--first`.

## TransactionFilter

Fields that pass validation, and whether they actually filter server-side
(measured against `transactionsSummary.transactionsCount`):

| Field          | Type                | Works server-side?  |
| -------------- | ------------------- | ------------------- |
| `categoryIds`  | `[ID]`              | yes                 |
| `types`        | `[TransactionType]` | yes                 |
| `isReviewed`   | `Boolean`           | yes                 |
| `isRecurring`  | `Boolean`           | yes                 |
| `recurringId`  | `ID`                | yes                 |
| `recurringIds` | `[ID]`              | yes                 |
| `tagIds`       | `[ID]`              | yes                 |
| `categoryId`   | `ID`                | yes                 |
| `parentId`     | `ID`                | (accepted)          |
| `itemId`       | `ID`                | (accepted)          |
| `accountId`    | `ID`                | **NO-OP (ignored)** |

There is **no server-side date, amount, or text filter**. The web app filters
those client-side (its `@client` Apollo layer). The CLI therefore implements
`--account`, `--from`, and `--to` client-side by paging and filtering.

## AccountFilter

- `type: [AccountType]` (only field found).

## Sorting

`transactions(sort: [TransactionSort!])`, where
`TransactionSort = { field: TransactionSortField!, direction: SortDirection! }`.

- `TransactionSortField`: `DATE`, `AMOUNT`
- `SortDirection`: `ASC`, `DESC`

## Enums

- `TransactionType`: `REGULAR`, `INCOME`, `INTERNAL_TRANSFER`
- `AccountType`: `DEPOSITORY`, `CREDIT`, `LOAN`, `INVESTMENT`, `REAL_ESTATE`, `OTHER`
- `TimeFrame`: `ONE_DAY`, `ONE_WEEK`, `ONE_MONTH`, `THREE_MONTHS`, `ONE_YEAR`, `YTD`, `ALL`

## Client-only (`@client`) fields to avoid in raw queries

These are computed in the browser and rejected by the server: Account
`isConcealable`/`identifierId`/`status`, Transaction `datetime`/`identifierId`
and the `account`/`category`/`recurring` sub-selections, Networth `total`,
Holdings `identifierId`.
