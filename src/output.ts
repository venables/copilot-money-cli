/** Print a value as pretty JSON to stdout (pipe-friendly, e.g. into jq). */
export function printJson(value: unknown): void {
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
}

/** Parse a JSON string from a CLI flag, with a clear error on failure. */
export function parseJsonFlag(flag: string, value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`--${flag} must be valid JSON`);
  }
}
