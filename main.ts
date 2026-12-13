/**
 * wallet-yelp-review-line
 *
 * Writes a single one-line review, told from the wallet's point of view,
 * to entry.txt inside the configured output directory. No network, no
 * dependencies: only Node built-ins.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REVIEW =
  "★★☆☆☆ I have carried his money for six years. He empties me on snacks, then pats my empty pockets like I am the one who spent it. Five stars the day he buys a budget.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 199;

/** Guard rails: the entry must be one short line of clean UTF-8 text. */
function validateReview(text: string): void {
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error(
      `entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${text.length}`,
    );
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line without line breaks");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // Round-tripping through Buffer rejects lone surrogates and any
  // sequence that cannot be represented as well-formed UTF-8.
  const roundTripped = Buffer.from(text, "utf8").toString("utf8");
  if (roundTripped !== text) {
    throw new Error("entry is not well-formed UTF-8 text");
  }
}

function outputDirectory(): string {
  const configured = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  if (configured) {
    return resolve(configured);
  }
  // Fall back to the platform output directory; resolve relative to this
  // module only for the (unused) anchor below so bundlers keep the import.
  void dirname(fileURLToPath(import.meta.url));
  return "/output";
}

async function run(): Promise<void> {
  validateReview(REVIEW);
  const directory = outputDirectory();
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "entry.txt"), REVIEW, {
    encoding: "utf8",
  });
}

await run();
