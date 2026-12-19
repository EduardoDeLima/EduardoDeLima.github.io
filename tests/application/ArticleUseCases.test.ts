import { describe, expect, it, vi } from 'vitest';
import type {
  ArticleCatalogParserPort,
  ArticleCatalogRepositoryPort,
  ArticleDraftStoragePort,
  RssFeedReaderPort,
} from '../../src/application/ports/ArticlePorts';
import {
  ExportArticlesCatalogUseCase,
  ImportSubstackFeedUseCase,
  LoadArticlesCatalogUseCase,
  RemoveArticleDraftUseCase,
  SaveArticleDraftUseCase,
} from '../../src/application/use-cases/ArticleUseCases';
import {
  ArticleEntity,
  type ArticleRecord,
  type ArticlesCatalogDocument,
} from '../../src/domain/entities/Article';

class InMemoryDraftStorage implements ArticleDraftStoragePort {
  public drafts: readonly ArticleRecord[] = [];
  public substackFeedUrl = '';

  public loadDrafts(): readonly ArticleRecord[] {
    return this.drafts;
  }

  public saveDrafts(drafts: readonly ArticleRecord[]): void {
    this.drafts = drafts;
  }

  public loadSubstackFeedUrl(): string {
    return this.substackFeedUrl;
  }

  public saveSubstackFeedUrl(url: string): void {
    this.substackFeedUrl = url;
  }
}

function makeSampleArticle(overrides: Partial<ArticleRecord> = {}): ArticleRecord {
  return {
    id: 'art-1',
    slug: 'sample-essay',
    title: 'Sample Essay',
    excerpt: 'Concise summary of the essay.',
    publishedAt: '2026-03-01',
    source: 'native',
    sourceLabel: 'Notebook',
    language: 'en',
    tags: ['architecture'],
    bodyMarkdown: '# Hello\n\nBody text.',
    readMinutes: 1,
    ...overrides,
  };
}

describe('ArticleEntity invariants', () => {
  it('creates an immutable entity with deduplicated tags and computed slug/readMinutes', () => {
    const entity = ArticleEntity.create({
      id: '  essay-01  ',
      title: '  Hexagonal Architecture in Practice  ',
      excerpt: '  Keeping domain boundaries pure.  ',
      publishedAt: '2026-05-10',
      source: 'native',
      sourceLabel: '',
      language: '',
      tags: [' ddd ', 'clean-code', 'ddd', ''],
      bodyMarkdown: 'word '.repeat(400),
    });

    const record = entity.toRecord();
    expect(record.id).toBe('essay-01');
    expect(record.title).toBe('Hexagonal Architecture in Practice');
    expect(record.slug).toBe('hexagonal-architecture-in-practice');
    expect(record.sourceLabel).toBe('Notebook');
    expect(record.language).toBe('en');
    expect(record.tags).toEqual(['ddd', 'clean-code']);
    expect(record.readMinutes).toBe(2);
    expect(Object.isFrozen(record)).toBe(true);
    expect(Object.isFrozen(record.tags)).toBe(true);
  });

  it('rejects empty id, title, or excerpt', () => {
    expect(() =>
      ArticleEntity.create({
        id: '  ',
        title: 'Valid',
        excerpt: 'Valid',
        publishedAt: '2026-05-10',
        source: 'native',
        sourceLabel: 'Notebook',
        language: 'en',
        tags: [],
      }),
    ).toThrow('Article ID is required.');

    expect(() =>
      ArticleEntity.create({
        id: 'a1',
        title: '',
        excerpt: 'Valid',
        publishedAt: '2026-05-10',
        source: 'native',
        sourceLabel: 'Notebook',
        language: 'en',
        tags: [],
      }),
    ).toThrow('Article title is required.');

    expect(() =>
      ArticleEntity.create({
        id: 'a1',
        title: 'Valid',
        excerpt: '   ',
        publishedAt: '2026-05-10',
        source: 'native',
        sourceLabel: 'Notebook',
        language: 'en',
        tags: [],
      }),
    ).toThrow('Article excerpt is required.');
  });

  it('rejects non-http(s) external URLs for external posts', () => {
    expect(() =>
      ArticleEntity.create({
        id: 'ext-1',
        title: 'External Post',
        excerpt: 'Summary',
        publishedAt: '2026-05-10',
        source: 'substack',
        sourceLabel: 'Substack',
        language: 'en',
        tags: [],
        externalUrl: 'javascript:alert(1)',
      }),
    ).toThrow('External post URL must use http:// or https://.');
  });

  it('requires a valid http(s) URL for non-native drafts and strips bodyMarkdown', () => {
    expect(() =>
      ArticleEntity.createDraft({
        title: 'LinkedIn Note',
        source: 'linkedin',
        sourceLabel: 'LinkedIn',
        excerpt: 'Short summary',
        publishedAt: '2026-05-10',
        language: 'en',
        tags: ['leadership'],
        externalUrl: 'ftp://invalid.example.com',
      }),
    ).toThrow('Include a valid https:// or http:// URL for LinkedIn or Substack posts.');

    const linkedinDraft = ArticleEntity.createDraft(
      {
        title: 'LinkedIn Note',
        source: 'linkedin',
        sourceLabel: 'LinkedIn',
        excerpt: 'Short summary',
        publishedAt: '2026-05-10',
        language: 'en',
        tags: ['leadership'],
        externalUrl: 'https://linkedin.com/posts/example',
        bodyMarkdown: 'Should be ignored for non-native drafts',
      },
      1700000000000,
    ).toRecord();

    expect(linkedinDraft.id).toBe('draft-1700000000000-linkedin-note');
    expect(linkedinDraft.isLocalDraft).toBe(true);
    expect(linkedinDraft.bodyMarkdown).toBeUndefined();
    expect(linkedinDraft.externalUrl).toBe('https://linkedin.com/posts/example');
    expect(linkedinDraft.hidden).toBeUndefined();
  });

  it('normalizes hidden flag and exposes isHidden()', () => {
    const activeEntity = ArticleEntity.create({
      id: 'active-1',
      title: 'Active Post',
      excerpt: 'Summary',
      publishedAt: '2026-05-10',
      source: 'native',
      sourceLabel: 'Notebook',
      language: 'en',
      tags: [],
      hidden: false,
    });
    expect(activeEntity.isHidden()).toBe(false);
    expect(activeEntity.toRecord().hidden).toBeUndefined();

    const hiddenEntity = ArticleEntity.create({
      id: 'hidden-1',
      title: 'Hidden Canonical Essay',
      excerpt: 'Kept deactivated in source file.',
      publishedAt: '2026-05-10',
      source: 'native',
      sourceLabel: 'Notebook',
      language: 'en',
      tags: [],
      hidden: true,
    });
    expect(hiddenEntity.isHidden()).toBe(true);
    expect(hiddenEntity.toRecord().hidden).toBe(true);
  });
});

describe('Article application use cases', () => {
  it('loads and parses the canonical articles catalog', async () => {
    const doc: ArticlesCatalogDocument = {
      schemaVersion: '1.0.0',
      updatedAt: '2026-05-10',
      sources: {},
      articles: [makeSampleArticle()],
    };
    const repository: ArticleCatalogRepositoryPort = {
      fetchDefault: vi.fn().mockResolvedValue('{"raw":true}'),
    };
    const parser: ArticleCatalogParserPort = {
      parse: vi.fn().mockReturnValue(doc),
      serialize: vi.fn(),
    };

    const useCase = new LoadArticlesCatalogUseCase(repository, parser);
    const result = await useCase.execute();

    expect(repository.fetchDefault).toHaveBeenCalledTimes(1);
    expect(parser.parse).toHaveBeenCalledWith('{"raw":true}');
    expect(result).toEqual(doc);
  });

  it('saves and removes local article drafts via storage port', () => {
    const storage = new InMemoryDraftStorage();
    const saveUseCase = new SaveArticleDraftUseCase(storage);
    const removeUseCase = new RemoveArticleDraftUseCase(storage);

    const existing = [makeSampleArticle({ id: 'existing-1', isLocalDraft: true })];
    const saved = saveUseCase.execute(existing, {
      title: 'New Essay',
      source: 'native',
      sourceLabel: 'Notebook',
      excerpt: 'An excerpt for the new essay.',
      publishedAt: '2026-05-12',
      language: 'en',
      tags: ['tdd'],
      bodyMarkdown: 'Content here',
    });

    expect(saved.drafts).toHaveLength(2);
    expect(saved.drafts[0].id).toBe(saved.created.id);
    expect(storage.drafts).toEqual(saved.drafts);

    const afterRemove = removeUseCase.execute(saved.drafts, saved.created.id);
    expect(afterRemove).toEqual(existing);
    expect(storage.drafts).toEqual(existing);
  });

  it('imports Substack RSS items, deduplicates by id, and validates URL/items', async () => {
    const storage = new InMemoryDraftStorage();
    const duplicate = makeSampleArticle({
      id: 'sub-1',
      source: 'substack',
      sourceLabel: 'Substack',
      externalUrl: 'https://example.substack.com/p/one',
    });
    const fresh = makeSampleArticle({
      id: 'sub-2',
      source: 'substack',
      sourceLabel: 'Substack',
      externalUrl: 'https://example.substack.com/p/two',
    });

    const rssReader: RssFeedReaderPort = {
      fetchXml: vi.fn().mockResolvedValue('<rss></rss>'),
      parseSubstackRss: vi.fn().mockReturnValue([duplicate, fresh]),
    };

    const useCase = new ImportSubstackFeedUseCase(rssReader, storage);

    await expect(useCase.execute('not-a-url', [])).rejects.toThrow(
      'Enter a valid https:// Substack RSS URL',
    );

    const imported = await useCase.execute('https://example.substack.com/feed', [duplicate]);
    expect(storage.substackFeedUrl).toBe('https://example.substack.com/feed');
    expect(imported.importedCount).toBe(2);
    expect(imported.addedCount).toBe(1);
    expect(imported.drafts).toHaveLength(2);
    expect(imported.drafts[0].id).toBe('sub-2');
    expect(imported.drafts[0].isLocalDraft).toBe(true);

    const emptyReader: RssFeedReaderPort = {
      fetchXml: vi.fn().mockResolvedValue('<rss></rss>'),
      parseSubstackRss: vi.fn().mockReturnValue([]),
    };
    const emptyUseCase = new ImportSubstackFeedUseCase(emptyReader, storage);
    await expect(emptyUseCase.execute('https://example.substack.com/feed', [])).rejects.toThrow(
      'Feed loaded, but no RSS items were found.',
    );
  });

  it('exports merged canonical + draft catalog and excludes academic items', () => {
    const serializedSpy = vi.fn().mockImplementation((doc: ArticlesCatalogDocument) => JSON.stringify(doc));
    const parser: ArticleCatalogParserPort = {
      parse: vi.fn(),
      serialize: serializedSpy,
    };

    const canonicalCatalog: ArticlesCatalogDocument = {
      schemaVersion: '1.0.0',
      updatedAt: '2026-04-01',
      sources: { linkedinProfileUrl: 'https://linkedin.com/in/example' },
      articles: [
        makeSampleArticle({ id: 'canonical-1', source: 'native' }),
        makeSampleArticle({ id: 'acad-1', source: 'academic', sourceLabel: 'Research' }),
      ],
    };
    const localDraft = makeSampleArticle({
      id: 'draft-1',
      source: 'linkedin',
      sourceLabel: 'LinkedIn',
      externalUrl: 'https://linkedin.com/posts/1',
      isLocalDraft: true,
    });

    const useCase = new ExportArticlesCatalogUseCase(parser);
    const output = useCase.execute({
      canonicalCatalog,
      localDrafts: [localDraft],
      locale: 'en',
      substackFeedUrl: 'https://example.substack.com/feed',
    });

    const parsed = JSON.parse(output) as ArticlesCatalogDocument;
    expect(parsed.schemaVersion).toBe('1.0.0');
    expect(parsed.sources.substackFeedUrl).toBe('https://example.substack.com/feed');
    expect(parsed.sources.linkedinProfileUrl).toBe('https://linkedin.com/in/example');
    expect(parsed.articles.map((a) => a.id)).toContain('canonical-1');
    expect(parsed.articles.map((a) => a.id)).toContain('draft-1');
    expect(parsed.articles.map((a) => a.id)).not.toContain('acad-1');
  });

  it('preserves canonical hidden articles during export so they are not accidentally dropped', () => {
    const parser: ArticleCatalogParserPort = {
      parse: vi.fn(),
      serialize: vi.fn().mockImplementation((doc: ArticlesCatalogDocument) => JSON.stringify(doc)),
    };

    const canonicalCatalog: ArticlesCatalogDocument = {
      schemaVersion: '1.0.0',
      updatedAt: '2026-04-01',
      sources: {},
      articles: [
        makeSampleArticle({ id: 'canonical-hidden', hidden: true }),
        makeSampleArticle({ id: 'canonical-active' }),
      ],
    };

    const useCase = new ExportArticlesCatalogUseCase(parser);
    const output = useCase.execute({
      canonicalCatalog,
      localDrafts: [],
      locale: 'en',
    });

    const parsed = JSON.parse(output) as ArticlesCatalogDocument;
    expect(parsed.articles).toHaveLength(2);
    expect(parsed.articles.find((a) => a.id === 'canonical-hidden')?.hidden).toBe(true);
    expect(parsed.articles.find((a) => a.id === 'canonical-active')?.hidden).toBeUndefined();
  });
});
