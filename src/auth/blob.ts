import * as v from "valibot";
import { FirebaseBlobSchema, type FirebaseBlob } from "../schemas.ts";

/**
 * Parse the value copied from the browser's `firebase:authUser:*` localStorage
 * entry. Accepts either the raw JSON object, or a `key=value` / quoted string
 * that some copy paths produce, and tolerates surrounding whitespace.
 */
export function parseFirebaseBlob(raw: string): FirebaseBlob {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error("No input received. Paste the localStorage value, then press Ctrl-D.");
  }

  const jsonText = extractJsonObject(trimmed);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error(
      "Input is not valid JSON. Copy the full value of the firebase:authUser localStorage key.",
    );
  }

  const result = v.safeParse(FirebaseBlobSchema, parsed);
  if (!result.success) {
    throw new Error(
      "Input is missing expected Firebase fields (apiKey / stsTokenManager). " +
        "Make sure you copied the firebase:authUser:<apiKey>:[DEFAULT] value.",
    );
  }

  return result.output;
}

function extractJsonObject(input: string): string {
  const start = input.indexOf("{");
  const end = input.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error(
      "Could not find a JSON object in the input. Paste the full localStorage value.",
    );
  }
  return input.slice(start, end + 1);
}
