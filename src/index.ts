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

const program = new Command();

program
  .name("copilot")
  .description("Unofficial CLI for copilot.money — query your account data over GraphQL")
  .version("0.1.0");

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
  .option("--filter <json>", "AccountFilter as a JSON object")
  .action(accountsCommand);

program
  .command("transactions")
  .description("List transactions (Relay pagination)")
  .option("-n, --first <count>", "number of transactions to fetch", "50")
  .option("--after <cursor>", "pagination cursor from a previous page")
  .option("--filter <json>", "TransactionFilter as a JSON object")
  .option("--sort <json>", "TransactionSort array as JSON")
  .option("--edges", "output raw edges + pageInfo instead of flat nodes")
  .action(transactionsCommand);

program
  .command("summary")
  .description("Transaction totals (count, income, spent, net)")
  .option("--filter <json>", "TransactionFilter as a JSON object")
  .action(summaryCommand);

program
  .command("categories")
  .description("List categories and their child categories")
  .action(categoriesCommand);

program
  .command("networth")
  .description("Net worth history (assets/debt over time)")
  .option("--timeframe <value>", "TimeFrame enum value (e.g. MONTH, YEAR)")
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
