export type ArticleSource = 'native' | 'substack' | 'linkedin' | 'academic';

export interface ArticleRecord {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly publishedAt: string; // ISO YYYY-MM-DD or YYYY
  readonly source: ArticleSource;
  readonly sourceLabel: string;
  readonly language: string; // 'en' | 'pt-BR' | 'es' | 'fr'
  readonly tags: readonly string[];
  readonly externalUrl?: string;
  readonly bodyMarkdown?: string;
  readonly readMinutes: number;
  readonly featured?: boolean;
  readonly hidden?: boolean;
  readonly isLocalDraft?: boolean;
}

export interface ArticleDraftInput {
  readonly title: string;
  readonly source: Exclude<ArticleSource, 'academic'>;
  readonly sourceLabel: string;
  readonly excerpt: string;
  readonly publishedAt: string;
  readonly language: string;
  readonly tags: readonly string[];
  readonly externalUrl?: string;
  readonly bodyMarkdown?: string;
}

export interface ArticlesCatalogDocument {
  readonly schemaVersion: '1.0.0';
  readonly updatedAt: string;
  readonly sources: {
    readonly substackFeedUrl?: string;
    readonly linkedinProfileUrl?: string;
  };
  readonly articles: readonly ArticleRecord[];
}

export function sanitizeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function slugifyArticleTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || 'untitled-article';
}

export function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatArticleDate(isoDate: string, locale: string): string {
  if (/^\d{4}$/.test(isoDate.trim())) {
    return isoDate.trim();
  }
  const parsed = new Date(`${isoDate.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

const DEFAULT_SOURCE_LABEL: Record<ArticleSource, string> = {
  native: 'Notebook',
  substack: 'Substack',
  linkedin: 'LinkedIn',
  academic: 'Research',
};

/**
 * Immutable DDD entity enforcing invariants for articles, essays, and curated posts.
 */
export class ArticleEntity {
  public readonly props: ArticleRecord;

  private constructor(props: ArticleRecord) {
    this.props = Object.freeze({
      ...props,
      tags: Object.freeze([...props.tags]),
    });
  }

  public static create(raw: Omit<ArticleRecord, 'slug' | 'readMinutes'> & {
    readonly slug?: string;
    readonly readMinutes?: number;
  }): ArticleEntity {
    const title = raw.title.trim();
    const excerpt = raw.excerpt.trim();
    const id = raw.id.trim();
    if (!id) {
      throw new Error('Article ID is required.');
    }
    if (!title) {
      throw new Error('Article title is required.');
    }
    if (!excerpt) {
      throw new Error('Article excerpt is required.');
    }

    const sanitizedExternalUrl = sanitizeExternalUrl(raw.externalUrl);
    if (raw.source !== 'native' && raw.externalUrl && !sanitizedExternalUrl) {
      throw new Error('External post URL must use http:// or https://.');
    }

    const bodyMarkdown = raw.bodyMarkdown?.trim() || undefined;
    const slug = raw.slug?.trim() || slugifyArticleTitle(title);
    const readMinutes =
      raw.readMinutes && raw.readMinutes > 0
        ? Math.round(raw.readMinutes)
        : estimateReadMinutes(bodyMarkdown ?? `${title} ${excerpt}`);

    const tags = [...new Set(raw.tags.map((tag) => tag.trim()).filter(Boolean))];
    const publishedAt = raw.publishedAt.trim() || new Date().toISOString().slice(0, 10);

    return new ArticleEntity({
      id,
      slug,
      title,
      excerpt,
      publishedAt,
      source: raw.source,
      sourceLabel: raw.sourceLabel.trim() || DEFAULT_SOURCE_LABEL[raw.source],
      language: raw.language.trim() || 'en',
      tags,
      externalUrl: sanitizedExternalUrl,
      bodyMarkdown,
      readMinutes,
      featured: raw.featured,
      hidden: raw.hidden === true ? true : undefined,
      isLocalDraft: raw.isLocalDraft,
    });
  }

  public static createDraft(input: ArticleDraftInput, nowMs = Date.now()): ArticleEntity {
    const safeUrl = sanitizeExternalUrl(input.externalUrl);
    if (input.source !== 'native' && !safeUrl) {
      throw new Error('Include a valid https:// or http:// URL for LinkedIn or Substack posts.');
    }

    const slug = slugifyArticleTitle(input.title);
    return ArticleEntity.create({
      id: `draft-${nowMs}-${slug.slice(0, 20)}`,
      slug,
      title: input.title,
      excerpt: input.excerpt,
      publishedAt: input.publishedAt || new Date(nowMs).toISOString().slice(0, 10),
      source: input.source,
      sourceLabel: input.sourceLabel || DEFAULT_SOURCE_LABEL[input.source],
      language: input.language || 'en',
      tags: input.tags,
      externalUrl: safeUrl,
      bodyMarkdown: input.source === 'native' ? input.bodyMarkdown : undefined,
      isLocalDraft: true,
    });
  }

  public isHidden(): boolean {
    return this.props.hidden === true;
  }

  public toRecord(): ArticleRecord {
    return this.props;
  }
}
