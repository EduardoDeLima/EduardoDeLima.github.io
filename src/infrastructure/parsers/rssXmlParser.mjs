/**
 * Zero-dependency Substack/RSS XML parser shared by both the browser app
 * (via ArticlesParser / FetchRssFeedAdapter) and the Node sync script (scripts/sync-substack.mjs).
 */

export function stripXmlTags(input) {
  return String(input ?? '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractXmlTag(block, tag) {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = regex.exec(String(block ?? ''));
  return match ? stripXmlTags(match[1]) : '';
}

function slugifyRssTitle(text) {
  return (
    String(text ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'post'
  );
}

function sanitizeHttpUrl(raw) {
  if (!raw) return undefined;
  try {
    const parsed = new URL(String(raw).trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function extractRssChannelTitle(xml, fallback = 'Substack') {
  const header = String(xml ?? '').split('<item')[0] ?? String(xml ?? '');
  return extractXmlTag(header, 'title') || fallback;
}

export function parseSubstackRssXmlCore(xml, feedLabel) {
  const resolvedLabel = feedLabel || extractRssChannelTitle(xml, 'Substack');
  const items = [];
  const matches = String(xml ?? '').matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi);

  for (const match of matches) {
    const block = match[1];
    const title = extractXmlTag(block, 'title');
    const link = sanitizeHttpUrl(extractXmlTag(block, 'link'));
    const description = extractXmlTag(block, 'description');
    const pubDateRaw = extractXmlTag(block, 'pubDate');
    if (!title || !link) continue;

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString().slice(0, 10)
      : parsedDate.toISOString().slice(0, 10);

    const slug = slugifyRssTitle(title);
    const words = (description || title).split(/\s+/).filter(Boolean).length;

    items.push({
      id: `substack-${slug}`,
      slug,
      title,
      excerpt:
        description.length > 220 ? `${description.slice(0, 217).trimEnd()}…` : description || title,
      publishedAt,
      source: 'substack',
      sourceLabel: resolvedLabel,
      language: 'en',
      tags: ['Substack'],
      externalUrl: link,
      readMinutes: Math.max(1, Math.round(words / 200)),
    });
  }

  return items;
}
