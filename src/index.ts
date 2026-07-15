#!/usr/bin/env node
import { Command } from "commander";
import { loginCommand } from "./commands/login.ts";
import { logoutCommand } from "./commands/logout.ts";
import { whoamiCommand } from "./commands/whoami.ts";
import { introspectCommand } from "./commands/introspect.ts";
import { accountsCommand } from "./commands/accounts.ts";
import { transactionsCommand } from "./commands/transactions.ts";
import { categoriesCommand } from "./commands/categories.ts";
import { networthCommand } from "./commands/networth.ts";
import { holdingsCommand } from "./commands/holdings.ts";
import { summaryCommand } from "./commands/summary.ts";
import { queryCommand } from "./commands/query.ts";
import {
  TRANSACTION_TYPES,
  ACCOUNT_TYPES,
  TIME_FRAMES,
  SORT_FIELDS,
  SORT_DIRECTIONS,
} from "./graphql/filters.ts";

const collect = (value: string, previous: string[]): string[] => [...previous, value];

const program = new Command();

program
  .name("copilot-money")
  .description("Unofficial CLI for copilot.money — query your account data over GraphQL")
  .version("0.2.0");

program
  .command("login")
  .description("Store your browser Firebase session (auto-refreshes thereafter)")
  .option("-f, --file <path>", "read the auth blob from a file instead of stdin")
  .action(loginCommand);

program.command("logout").description("Remove stored credentials").action(logoutCommand);

program
  .command("whoami")
  .description("Show the logged-in account and token status")
  .action(whoamiCommand);

program
  .command("accounts")
  .description("List accounts and balances")
  .option(
    "--type <type>",
    `filter by account type (${ACCOUNT_TYPES.join("|")}); repeatable`,
    collect,
    [],
  )
  .action(accountsCommand);

program
  .command("transactions")
  .description("List transactions")
  .option(
    "-n, --first <count>",
    "max transactions to return (default 50; all in range with --from/--to)",
  )
  .option("--after <cursor>", "pagination cursor from a previous page")
  .option("--account <id>", "filter by account id (client-side)")
  .option("--category <id>", "filter by category id; repeatable", collect, [])
  .option("--tag <id>", "filter by tag id; repeatable", collect, [])
  .option(
    "--type <type>",
    `filter by type (${TRANSACTION_TYPES.join("|")}); repeatable`,
    collect,
    [],
  )
  .option("--reviewed", "only reviewed transactions")
  .option("--unreviewed", "only unreviewed transactions")
  .option("--recurring", "only recurring transactions")
  .option("--one-time", "only non-recurring transactions")
  .option("--from <date>", "start date YYYY-MM-DD (inclusive, filtered client-side)")
  .option("--to <date>", "end date YYYY-MM-DD (inclusive, filtered client-side)")
  .option("--sort <field>", `sort field (${SORT_FIELDS.join("|")})`)
  .option("--dir <direction>", `sort direction (${SORT_DIRECTIONS.join("|")})`)
  .option("--edges", "output raw edges + pageInfo instead of flat nodes")
  .action(transactionsCommand);

program
  .command("summary")
  .description("Transaction totals (count, income, spent, net)")
  .option("--category <id>", "filter by category id; repeatable", collect, [])
  .option("--tag <id>", "filter by tag id; repeatable", collect, [])
  .option(
    "--type <type>",
    `filter by type (${TRANSACTION_TYPES.join("|")}); repeatable`,
    collect,
    [],
  )
  .option("--reviewed", "only reviewed transactions")
  .option("--unreviewed", "only unreviewed transactions")
  .option("--recurring", "only recurring transactions")
  .option("--one-time", "only non-recurring transactions")
  .action(summaryCommand);

program
  .command("categories")
  .description("List categories and their child categories")
  .action(categoriesCommand);

program
  .command("networth")
  .description("Net worth history (assets/debt over time)")
  .option("--timeframe <value>", `TimeFrame (${TIME_FRAMES.join("|")})`)
  .action(networthCommand);

program
  .command("holdings")
  .description("Investment holdings and securities")
  .action(holdingsCommand);

program
  .command("introspect")
  .description("Fetch the live GraphQL schema (introspection JSON)")
  .option("-o, --out <path>", "write schema to a file instead of stdout")
  .action(introspectCommand);

program
  .command("query [query]")
  .description("Run an arbitrary GraphQL operation (inline, --file, or stdin)")
  .option("-f, --file <path>", "read the query from a file")
  .option("--variables <json>", "operation variables as a JSON object")
  .action(queryCommand);

async function main(): Promise<void> {
  try {
    await program.parseAsync(process.argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Error: ${message}\n`);
    process.exitCode = 1;
  }
}

void main();
