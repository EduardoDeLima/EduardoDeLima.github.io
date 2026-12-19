import fs from 'node:fs/promises';
import path from 'node:path';
import {
  extractRssChannelTitle,
  parseSubstackRssXmlCore,
} from '../src/infrastructure/parsers/rssXmlParser.mjs';

/**
 * Fetches a public Substack RSS feed and merges new posts into public/articles-data.json.
 * Usage:
 *   SUBSTACK_FEED_URL="https://yourname.substack.com/feed" node scripts/sync-substack.mjs
 * Or pass the URL as the first CLI argument.
 */
const CATALOG_PATH = path.resolve('public/articles-data.json');

function validateFeedUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl).trim());
  } catch {
    throw new Error('Feed URL must be a valid HTTPS URL.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Feed URL must use https://.');
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const isBlockedHost =
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.startsWith('127.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80:');

  if (isBlockedHost) {
    throw new Error(`Refusing to fetch private or local host: ${parsed.hostname}`);
  }

  return parsed.toString();
}

async function main() {
  const rawCatalog = await fs.readFile(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(rawCatalog);
  const rawFeedUrl =
    process.argv[2] || process.env.SUBSTACK_FEED_URL || catalog.sources?.substackFeedUrl;

  if (!rawFeedUrl) {
    console.log(
      'No Substack RSS URL configured. Pass one as an argument or set sources.substackFeedUrl.',
    );
    return;
  }

  const feedUrl = validateFeedUrl(rawFeedUrl);
  const response = await fetch(feedUrl, {
    redirect: 'error',
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch RSS feed (${response.status}): ${feedUrl}`);
  }

  const xml = await response.text();
  const channelTitle = extractRssChannelTitle(xml, 'Substack');
  const fetched = parseSubstackRssXmlCore(xml, channelTitle);

  const byId = new Map(catalog.articles.map((article) => [article.id, article]));
  let added = 0;
  for (const post of fetched) {
    if (!byId.has(post.id)) {
      added += 1;
    }
    byId.set(post.id, post);
  }

  const updated = {
    schemaVersion: '1.0.0',
    updatedAt: new Date().toISOString().slice(0, 10),
    sources: {
      ...catalog.sources,
      substackFeedUrl: feedUrl,
    },
    articles: [...byId.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  };

  await fs.writeFile(CATALOG_PATH, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
  console.log(`Synced ${fetched.length} Substack items (${added} new) into public/articles-data.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
