# copilot-money-cli

Unofficial command-line tool for [copilot.money](https://app.copilot.money). Log
in with your existing browser session and query your account data over Copilot's
GraphQL API from the terminal.

Not affiliated with Copilot. Uses your own credentials against your own account.

## How auth works

Copilot's API (`https://app.copilot.money/api/graphql`) authenticates with a
**Firebase ID token** (`Authorization: Bearer <token>`). Those tokens expire
after ~1 hour, so instead of copying a token repeatedly, this CLI reads the
Firebase auth session your browser already stores. That session contains a
long-lived **refresh token** plus the Firebase **API key**, which the CLI uses to
mint fresh ID tokens automatically via Firebase's public `securetoken` endpoint.

You copy one value from the browser once; the CLI keeps itself logged in.

## Install

```bash
pnpm install
pnpm build
npm link        # optional: exposes `copilot` on your PATH
```

Or run without linking via `pnpm dev -- <command>` (e.g. `pnpm dev -- accounts`).

## Log in

Copilot's web app stores its Firebase session in **IndexedDB** (not
localStorage), so grab it from there:

1. Open <https://app.copilot.money> and sign in.
2. Open DevTools (Cmd-Opt-I), Console tab.
3. Paste this, run it, then copy the JSON it prints:

   ```js
   (async () => {
     const db = await new Promise((ok, no) => {
       const r = indexedDB.open("firebaseLocalStorageDb");
       r.onsuccess = () => ok(r.result);
       r.onerror = () => no(r.error);
     });
     const all = await new Promise((ok, no) => {
       const r = db
         .transaction("firebaseLocalStorage", "readonly")
         .objectStore("firebaseLocalStorage")
         .getAll();
       r.onsuccess = () => ok(r.result);
       r.onerror = () => no(r.error);
     });
     const e = all.find((x) => x.fbase_key?.startsWith("firebase:authUser"));
     console.log(JSON.stringify(e.value));
   })();
   ```

4. Run the login command, paste the JSON, and press **Ctrl-D**:

   ```bash
   copilot login          # or: copilot login --file session.json
   ```

Credentials are stored at `~/.config/copilot-money-cli/credentials.json`
(directory `0700`, file `0600`). Run `copilot logout` to remove them.

> Security note: that file holds your refresh token, so treat it like a password.
> It grants ongoing access to your Copilot account until you revoke the session
> (change your Copilot password / sign out everywhere).

## Commands

All data commands print JSON to stdout, so they pipe cleanly into `jq`.

| Command                | Description                                                                  |
| ---------------------- | ---------------------------------------------------------------------------- |
| `copilot login`        | Store the browser session (`--file <path>` to read from a file)              |
| `copilot logout`       | Remove stored credentials                                                    |
| `copilot whoami`       | Show the logged-in account and token status                                  |
| `copilot accounts`     | List accounts and balances (`--filter <json>`)                               |
| `copilot transactions` | List transactions; `-n/--first`, `--after`, `--filter`, `--sort`, `--edges`  |
| `copilot summary`      | Transaction totals: count, income, spent, net (`--filter <json>`)            |
| `copilot categories`   | List categories and child categories                                         |
| `copilot networth`     | Net worth history (`--timeframe MONTH\|YEAR\|...`)                           |
| `copilot holdings`     | Investment holdings and securities                                           |
| `copilot introspect`   | Dump the live GraphQL schema (`--out <path>`)                                |
| `copilot query [q]`    | Run any GraphQL operation (inline, `--file`, or stdin; `--variables <json>`) |

### Examples

```bash
# Account balances
copilot accounts | jq '.[] | {name, balance}'

# 200 most recent transactions
copilot transactions -n 200 > txns.json

# Spend summary for a filter (filter fields come from the schema — see introspect)
copilot summary --filter '{"startDate":"2026-01-01","endDate":"2026-06-30"}'

# Explore the schema, then run a custom query
copilot introspect --out schema.json
copilot query 'query { user { id termsStatus } }'
```

## Notes on custom queries

The built-in queries mirror Copilot's own Apollo operations but omit all
`@client` fields — those are computed in the browser and rejected by the server.
If you write your own queries via `copilot query`, strip any `@client` fields
(e.g. Account `identifierId`/`status`, Transaction `datetime`, Networth `total`).
Use `copilot introspect` to discover exact server-side field and filter names.

## Development

```bash
pnpm dev -- <command>   # run from source via tsx
pnpm typecheck
pnpm test               # node:test, no build step
pnpm build              # emit dist/
```
