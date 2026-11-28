import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const THREAD_PATH = path.resolve(__dirname, '../social-assets/x-thread.md');
const HARD_LIMIT = 280;
const TARGET_LIMIT = 265;
const URL_WEIGHT = 23;

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const URL_RE = /https?:\/\/[^\s)]+/g;

/**
 * Computes X (Twitter) weighted character count:
 * - Every http(s) URL counts as 23 characters
 * - Every emoji grapheme counts as 2 characters
 * - Standard characters, spaces, and line breaks count as 1 character
 */
export function countXWeightedChars(text) {
  let weight = 0;
  let remaining = text;

  const urls = remaining.match(URL_RE) || [];
  for (const url of urls) {
    weight += URL_WEIGHT;
    remaining = remaining.replace(url, '');
  }

  for (const { segment } of segmenter.segment(remaining)) {
    if (EMOJI_RE.test(segment)) {
      weight += 2;
    } else {
      weight += 1;
    }
  }

  return { weight, urlCount: urls.length };
}

function parseTweetBlocks(markdown) {
  const regex = /<!--\s*TWEET:\s*(.+?)\s*-->\s*\n([\s\S]*?)\n<!--\s*\/TWEET\s*-->/g;
  const blocks = [];
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    blocks.push({
      name: match[1].trim(),
      body: match[2].trim()
    });
  }
  return blocks;
}

async function main() {
  const md = await fs.readFile(THREAD_PATH, 'utf8');
  const tweets = parseTweetBlocks(md);

  if (tweets.length === 0) {
    console.error('No <!-- TWEET: ... --> blocks found in social-assets/x-thread.md');
    process.exit(1);
  }

  let hasFailure = false;
  console.log('X Free-Tier 280-Char Validation Report\n======================================');

  for (const tweet of tweets) {
    const { weight, urlCount } = countXWeightedChars(tweet.body);
    const startsWithAt = tweet.body.startsWith('@');
    const passesLimit = weight <= HARD_LIMIT;
    const status = passesLimit && !startsWithAt ? 'PASS' : 'FAIL';
    const safety = weight <= TARGET_LIMIT ? 'within 265 target' : 'near 280 limit';

    if (status === 'FAIL') hasFailure = true;

    console.log(
      `[${status}] ${tweet.name}: ${weight} / ${HARD_LIMIT} weighted chars (${safety}, urls=${urlCount}, startsWith@=${startsWithAt})`
    );
  }

  if (hasFailure) {
    console.error('\nValidation FAILED: at least one tweet exceeds 280 weighted chars or starts with @.');
    process.exit(1);
  }

  console.log('\nAll tweets PASS X free-tier constraints.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
