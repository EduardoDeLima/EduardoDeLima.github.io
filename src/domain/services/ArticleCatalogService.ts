import type { Curriculum } from '../entities/Curriculum';
import type { ArticleRecord, ArticleSource } from '../entities/Article';
import { sanitizeExternalUrl, slugifyArticleTitle } from '../entities/Article';
import type { LocaleCode } from '../value-objects/LocaleCode';

export type ArticleSourceFilter = 'all' | ArticleSource;

export interface ArticleFilterSpec {
  readonly source: ArticleSourceFilter;
  readonly query: string;
}

export interface ArticleSourceCounts {
  readonly all: number;
  readonly native: number;
  readonly substack: number;
  readonly linkedin: number;
  readonly academic: number;
}

export interface MergeCatalogOptions {
  readonly includeHidden?: boolean;
}

export class ArticleCatalogService {
  public static deriveFromPublications(
    curriculum: Curriculum | null,
    locale: LocaleCode,
  ): readonly ArticleRecord[] {
    if (!curriculum) return [];
    return curriculum.publications.map((pub) => {
      const title = pub.title.resolve(locale);
      const venue = pub.venue.resolve(locale);
      const kind = pub.kind.resolve(locale);
      const tags = pub.workAreaIds
        .map((id) => curriculum.getWorkAreaById(id)?.name.resolve(locale))
        .filter((name): name is string => Boolean(name));

      const safeUrl = sanitizeExternalUrl(pub.url);

      return {
        id: `pub-${pub.id}`,
        slug: slugifyArticleTitle(title),
        title,
        excerpt: `${kind} · ${venue}. ${pub.authors}.`,
        publishedAt: `${pub.year}`,
        source: ArticleCatalogService.inferSourceFromUrl(safeUrl),
        sourceLabel: venue,
        language: locale,
        tags,
        externalUrl: safeUrl,
        readMinutes: 6,
      };
    });
  }

  public static inferSourceFromUrl(safeUrl?: string): ArticleSource {
    if (!safeUrl) return 'academic';
    try {
      const host = new URL(safeUrl).hostname.toLowerCase();
      if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) {
        return 'linkedin';
      }
      if (host === 'substack.com' || host.endsWith('.substack.com')) {
        return 'substack';
      }
    } catch {
      return 'academic';
    }
    return 'academic';
  }

  public static mergeCatalog(
    canonicalArticles: readonly ArticleRecord[],
    localDrafts: readonly ArticleRecord[],
    curriculum: Curriculum | null,
    locale: LocaleCode,
    options?: MergeCatalogOptions,
  ): readonly ArticleRecord[] {
    const academic = ArticleCatalogService.deriveFromPublications(curriculum, locale);
    const seenIds = new Set<string>();
    const combined: ArticleRecord[] = [];

    for (const item of [...localDrafts, ...canonicalArticles, ...academic]) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      combined.push(item);
    }

    const filtered =
      options?.includeHidden === true
        ? combined
        : combined.filter((item) => item.hidden !== true);

    return [...filtered].sort((a, b) =>
      ArticleCatalogService.compareDatesDesc(a.publishedAt, b.publishedAt),
    );
  }

  public static countBySource(articles: readonly ArticleRecord[]): ArticleSourceCounts {
    const counts = {
      all: articles.length,
      native: 0,
      substack: 0,
      linkedin: 0,
      academic: 0,
    };
    for (const item of articles) {
      counts[item.source] += 1;
    }
    return counts;
  }

  public static filter(
    articles: readonly ArticleRecord[],
    spec: ArticleFilterSpec,
  ): readonly ArticleRecord[] {
    const normalizedQuery = spec.query.trim().toLowerCase();
    return articles.filter((item) => {
      if (spec.source !== 'all' && item.source !== spec.source) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        item.title,
        item.excerpt,
        item.sourceLabel,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }

  private static compareDatesDesc(a: string, b: string): number {
    const normA = /^\d{4}$/.test(a) ? `${a}-01-01` : a.slice(0, 10);
    const normB = /^\d{4}$/.test(b) ? `${b}-01-01` : b.slice(0, 10);
    return normB.localeCompare(normA);
  }
}
