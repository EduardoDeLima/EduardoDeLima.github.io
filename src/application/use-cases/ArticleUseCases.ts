import {
  ArticleEntity,
  sanitizeExternalUrl,
  type ArticleDraftInput,
  type ArticleRecord,
  type ArticlesCatalogDocument,
} from '../../domain/entities/Article';
import { ArticleCatalogService } from '../../domain/services/ArticleCatalogService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type {
  ArticleCatalogParserPort,
  ArticleCatalogRepositoryPort,
  ArticleDraftStoragePort,
  RssFeedReaderPort,
} from '../ports/ArticlePorts';

export class LoadArticlesCatalogUseCase {
  constructor(
    private readonly repository: ArticleCatalogRepositoryPort,
    private readonly parser: ArticleCatalogParserPort,
  ) {}

  public async execute(): Promise<ArticlesCatalogDocument> {
    const raw = await this.repository.fetchDefault();
    return this.parser.parse(raw);
  }
}

export class SaveArticleDraftUseCase {
  constructor(private readonly storage: ArticleDraftStoragePort) {}

  public execute(
    existingDrafts: readonly ArticleRecord[],
    input: ArticleDraftInput,
  ): { readonly created: ArticleRecord; readonly drafts: readonly ArticleRecord[] } {
    const created = ArticleEntity.createDraft(input).toRecord();
    const drafts = [created, ...existingDrafts];
    this.storage.saveDrafts(drafts);
    return { created, drafts };
  }
}

export class RemoveArticleDraftUseCase {
  constructor(private readonly storage: ArticleDraftStoragePort) {}

  public execute(
    existingDrafts: readonly ArticleRecord[],
    draftId: string,
  ): readonly ArticleRecord[] {
    const drafts = existingDrafts.filter((item) => item.id !== draftId);
    this.storage.saveDrafts(drafts);
    return drafts;
  }
}

export interface ImportSubstackResult {
  readonly importedCount: number;
  readonly addedCount: number;
  readonly drafts: readonly ArticleRecord[];
  readonly feedUrl: string;
}

export class ImportSubstackFeedUseCase {
  constructor(
    private readonly rssReader: RssFeedReaderPort,
    private readonly storage: ArticleDraftStoragePort,
  ) {}

  public async execute(
    rawUrl: string,
    existingDrafts: readonly ArticleRecord[],
  ): Promise<ImportSubstackResult> {
    const safeFeedUrl = sanitizeExternalUrl(rawUrl);
    if (!safeFeedUrl) {
      throw new Error(
        'Enter a valid https:// Substack RSS URL (for example, https://yourname.substack.com/feed).',
      );
    }

    this.storage.saveSubstackFeedUrl(safeFeedUrl);
    const xml = await this.rssReader.fetchXml(safeFeedUrl);
    const items = this.rssReader.parseSubstackRss(xml, 'Substack');
    if (items.length === 0) {
      throw new Error('Feed loaded, but no RSS items were found.');
    }

    const existingIds = new Set(existingDrafts.map((item) => item.id));
    const newlyAdded = items
      .filter((item) => !existingIds.has(item.id))
      .map((item) => ({ ...item, isLocalDraft: true }));

    const drafts = [...newlyAdded, ...existingDrafts];
    this.storage.saveDrafts(drafts);

    return {
      importedCount: items.length,
      addedCount: newlyAdded.length,
      drafts,
      feedUrl: safeFeedUrl,
    };
  }
}

export class ExportArticlesCatalogUseCase {
  constructor(private readonly parser: ArticleCatalogParserPort) {}

  public execute(params: {
    readonly canonicalCatalog: ArticlesCatalogDocument | null;
    readonly localDrafts: readonly ArticleRecord[];
    readonly locale: LocaleCode;
    readonly substackFeedUrl?: string;
    readonly fallbackLinkedinUrl?: string;
  }): string {
    const mergedArticles = ArticleCatalogService.mergeCatalog(
      params.canonicalCatalog?.articles ?? [],
      params.localDrafts,
      null,
      params.locale,
      { includeHidden: true },
    ).filter((item) => item.source !== 'academic');

    return this.parser.serialize({
      schemaVersion: '1.0.0',
      updatedAt: new Date().toISOString().slice(0, 10),
      sources: {
        substackFeedUrl:
          sanitizeExternalUrl(params.substackFeedUrl) ??
          params.canonicalCatalog?.sources.substackFeedUrl,
        linkedinProfileUrl:
          params.canonicalCatalog?.sources.linkedinProfileUrl ?? params.fallbackLinkedinUrl,
      },
      articles: mergedArticles,
    });
  }
}
