import { z } from 'zod';
import type { ArticleCatalogParserPort } from '../../application/ports/ArticlePorts';
import {
  ArticleEntity,
  sanitizeExternalUrl,
  type ArticleRecord,
  type ArticlesCatalogDocument,
} from '../../domain/entities/Article';
import { parseSubstackRssXmlCore } from './rssXmlParser.mjs';

const articleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  publishedAt: z.string().min(4),
  source: z.enum(['native', 'substack', 'linkedin', 'academic']),
  sourceLabel: z.string().min(1),
  language: z.string().default('en'),
  tags: z.array(z.string()).default([]),
  externalUrl: z.string().optional(),
  bodyMarkdown: z.string().optional(),
  readMinutes: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
  hidden: z.boolean().optional(),
});

const catalogSchema = z.object({
  schemaVersion: z.literal('1.0.0').default('1.0.0'),
  updatedAt: z.string().default(new Date().toISOString().slice(0, 10)),
  sources: z
    .object({
      substackFeedUrl: z.string().optional(),
      linkedinProfileUrl: z.string().optional(),
    })
    .default({}),
  articles: z.array(articleSchema).default([]),
});

export class ZodArticlesCatalogParser implements ArticleCatalogParserPort {
  public parse(rawJson: string): ArticlesCatalogDocument {
    const parsed = catalogSchema.parse(JSON.parse(rawJson));
    return {
      schemaVersion: parsed.schemaVersion,
      updatedAt: parsed.updatedAt,
      sources: {
        substackFeedUrl: sanitizeExternalUrl(parsed.sources.substackFeedUrl),
        linkedinProfileUrl: sanitizeExternalUrl(parsed.sources.linkedinProfileUrl),
      },
      articles: parsed.articles.map((item) => ArticleEntity.create(item).toRecord()),
    };
  }

  public serialize(doc: ArticlesCatalogDocument): string {
    const cleanedArticles = doc.articles
      .filter((item) => item.source !== 'academic')
      .map(({ isLocalDraft: _ignored, hidden, ...rest }) =>
        hidden === true ? { ...rest, hidden: true } : rest,
      );

    const payload: ArticlesCatalogDocument = {
      schemaVersion: '1.0.0',
      updatedAt: new Date().toISOString().slice(0, 10),
      sources: doc.sources,
      articles: cleanedArticles,
    };
    return `${JSON.stringify(payload, null, 2)}\n`;
  }
}

const defaultParser = new ZodArticlesCatalogParser();

export function parseArticlesCatalog(rawJson: string): ArticlesCatalogDocument {
  return defaultParser.parse(rawJson);
}

export function serializeArticlesCatalog(doc: ArticlesCatalogDocument): string {
  return defaultParser.serialize(doc);
}

export function parseSubstackRssXml(
  xml: string,
  feedLabel = 'Substack',
): readonly ArticleRecord[] {
  return parseSubstackRssXmlCore(xml, feedLabel);
}
