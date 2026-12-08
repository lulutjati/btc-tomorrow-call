// BTC Tomorrow: Sharpest Price Call Wins — the make.fun entry point
// (Node 22, stdlib only, no network, no randomness).
//
// The program writes tomorrow's BTC call — one committed direction, one
// price target, one named catalyst, one exact invalidation level — as
// exactly two sentences to entry.txt in the output directory. The grader
// runs it with /output; locally MAKEFUN_OUTPUT_DIR points wherever you
// like:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The call is date-aware: the program is run once during development and
// once again when the final phase opens, and "tomorrow" is always the day
// after the run date (UTC), so the date in the call is never stale.
//
// The thesis, grounded in the market as of 8 Dec 2026:
// BTC crashed to ~$41,000 over the weekend on quantum-computing fears,
// then rebounded to ~$47,400 as those fears eased and spot ETF inflows
// returned, with the Fear & Greed index at 7 (extreme fear) — washed-out
// positioning. The Federal Reserve announces its rate decision on
// 9 December (2:00 PM ET), and a quarter-point hike to 4.00%–4.25% is
// ~95% priced in: the hike itself is not the risk, the dot plot is. With
// the move already priced, the relief bid carries BTC through the 7 Dec
// high ($48,766) toward the round $50,000 level. The call dies if the
// recovery structure breaks: a daily close below $45,800, just under the
// 7 Dec low ($45,867).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

// Tomorrow, in UTC, as the call's date: "9 December", "10 December", ...
const now = new Date();
const tomorrow = new Date(
  Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
);
const tomorrowIso = tomorrow.toISOString().slice(0, 10);
const tomorrowLabel = `${tomorrow.getUTCDate()} ${MONTHS[tomorrow.getUTCMonth()]}`;

// The catalyst is worded for the day the call covers. On 9 December the
// hike lands that day; on 10 December traders are buying the aftermath of
// a hike that landed the day before. Any other run date falls back to the
// date-free wording, so the call stays coherent whenever it is run.
const CATALYST_BY_DATE: Record<string, string> = {
  '2026-12-09':
    "as the Fed's quarter-point hike lands exactly as priced and the relief bid carries spot through $48,800",
  '2026-12-10':
    "as traders buy the Fed's fully priced quarter-point hike and the relief bid carries spot through $48,800",
};
const CATALYST_DEFAULT =
  "as the Fed's fully priced quarter-point hike clears event risk and the relief bid carries spot through $48,800";
const catalyst = CATALYST_BY_DATE[tomorrowIso] ?? CATALYST_DEFAULT;

// Two sentences. Sentence 1 commits: direction (climbs), target
// ($50,000), price path (through $48,800), catalyst (the Fed's hike, with
// the mechanism: fully priced, so the relief bid runs). Sentence 2 is the
// exact invalidation: a daily close below $45,800 — a concrete price that
// can be checked, not a vague direction.
const CALL =
  `Tomorrow, ${tomorrowLabel}, BTC climbs to $50,000 ${catalyst}. ` +
  'The call is dead on a daily close below $45,800.';

// The gate is the brief itself: 1 to 400 characters, exactly two
// sentences, naming BTC, tomorrow, the catalyst and the invalidation.
// Fail loudly here rather than shipping a bad entry.txt.
const sentenceCount = CALL.split('.').filter((s) => s.trim().length > 0).length;
if (
  [...CALL].length < 1 ||
  [...CALL].length > 400 ||
  sentenceCount !== 2 ||
  CALL.includes('\n') ||
  !/BTC/.test(CALL) ||
  !/Tomorrow/.test(CALL) ||
  !/\$50,000/.test(CALL) ||
  !/\$45,800/.test(CALL) ||
  !/Fed/.test(CALL)
) {
  throw new Error(`entry call violates the brief (${[...CALL].length} chars, ${sentenceCount} sentences)`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, 'entry.txt');
writeFileSync(entryPath, CALL, 'utf8');

// Read the file back: the graded artifact is the file on disk, so verify
// it is byte-for-byte the call the guard approved — no trailing newline,
// no encoding surprise — rather than trusting the write.
const written = readFileSync(entryPath, 'utf8');
if (written !== CALL) {
  throw new Error('entry.txt on disk differs from the approved call');
}

console.log(`wrote entry.txt (${CALL.length} characters)`);
console.log(CALL);
