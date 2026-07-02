import { graphqlRequest } from "../graphql/client.ts";
import { HOLDINGS_QUERY } from "../graphql/queries.ts";
import { printJson } from "../output.ts";

export async function holdingsCommand(): Promise<void> {
  const data = await graphqlRequest<{ holdings: unknown }>(HOLDINGS_QUERY);
  printJson(data.holdings);
}
