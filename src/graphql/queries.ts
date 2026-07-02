/**
 * Query strings mirror Copilot's own Apollo operations, but with all
 * `@client`-only fields removed (those are browser-computed local resolvers and
 * are rejected by the server). Field lists were derived from the web bundle.
 */

export const ACCOUNTS_QUERY = `
query Accounts($filter: AccountFilter) {
  accounts(filter: $filter) {
    id
    name
    type
    subType
    mask
    balance
    liveBalance
    hasLiveBalance
    limit
    color
    institutionId
    isManual
    isUserHidden
    isUserClosed
    latestBalanceUpdate
  }
}
`;

export const TRANSACTIONS_QUERY = `
query Transactions(
  $first: Int
  $after: String
  $filter: TransactionFilter
  $sort: [TransactionSort!]
) {
  transactions(first: $first, after: $after, filter: $filter, sort: $sort) {
    edges {
      cursor
      node {
        id
        date
        name
        amount
        type
        accountId
        categoryId
        recurringId
        isPending
        isReviewed
        userNotes
        createdAt
        tags { id name colorName }
      }
    }
    pageInfo { endCursor hasNextPage startCursor hasPreviousPage }
  }
}
`;

export const TRANSACTION_SUMMARY_QUERY = `
query TransactionSummary($filter: TransactionFilter) {
  transactionsSummary(filter: $filter) {
    transactionsCount
    totalNetIncome
    totalIncome
    totalSpent
  }
}
`;

export const CATEGORIES_QUERY = `
query Categories {
  categories {
    id
    name
    colorName
    isExcluded
    canBeDeleted
    templateId
    childCategories {
      id
      name
      colorName
      isExcluded
      canBeDeleted
      templateId
    }
  }
}
`;

export const NETWORTH_QUERY = `
query Networth($timeFrame: TimeFrame) {
  networthHistory(timeFrame: $timeFrame) {
    date
    assets
    debt
  }
}
`;

export const HOLDINGS_QUERY = `
query Holdings {
  holdings {
    id
    accountId
    quantity
    metrics { averageCost totalReturn costBasis }
    security {
      id
      name
      symbol
      type
      currentPrice
      lastUpdate
    }
  }
}
`;
