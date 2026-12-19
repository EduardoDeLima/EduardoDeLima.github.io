import type { ArticleRecord, ArticlesCatalogDocument } from '../../domain/entities/Article';

export interface ArticleCatalogRepositoryPort {
  fetchDefault(): Promise<string>;
}

export interface ArticleCatalogParserPort {
  parse(rawJson: string): ArticlesCatalogDocument;
  serialize(doc: ArticlesCatalogDocument): string;
}

export interface RssFeedReaderPort {
  fetchXml(url: string): Promise<string>;
  parseSubstackRss(xml: string, fallbackLabel?: string): readonly ArticleRecord[];
}

export interface ArticleDraftStoragePort {
  loadDrafts(): readonly ArticleRecord[];
  saveDrafts(drafts: readonly ArticleRecord[]): void;
  loadSubstackFeedUrl(): string;
  saveSubstackFeedUrl(url: string): void;
}
