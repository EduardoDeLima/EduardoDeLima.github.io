import { describe, expect, it } from 'vitest';
import rawArticles from '../../public/articles-data.json';
import rawCv from '../../public/cv-data.json';
import {
  sanitizeExternalUrl,
  slugifyArticleTitle,
  type ArticleRecord,
} from '../../src/domain/entities/Article';
import { ArticleCatalogService } from '../../src/domain/services/ArticleCatalogService';
import { parseMarkdownBlocks } from '../../src/domain/services/MarkdownParser';
import {
  parseArticlesCatalog,
  parseSubstackRssXml,
  serializeArticlesCatalog,
} from '../../src/infrastructure/parsers/ArticlesParser';
import { CompositeCurriculumParser } from '../../src/infrastructure/parsers/CompositeCurriculumParser';

describe('Articles Domain & Parsers', () => {
  it('validates canonical public/articles-data.json cleanly', () => {
    const doc = parseArticlesCatalog(JSON.stringify(rawArticles));
    expect(doc.schemaVersion).toBe('1.0.0');
    expect(doc.articles.length).toBeGreaterThanOrEqual(1);
    expect(doc.articles[0].source).toBe('native');
    expect(doc.articles[0].bodyMarkdown).toBeTruthy();
    expect(doc.articles[0].hidden).toBe(true);

    const publicView = ArticleCatalogService.mergeCatalog(doc.articles, [], null, 'en');
    expect(publicView).toHaveLength(0);

    const withHidden = ArticleCatalogService.mergeCatalog(doc.articles, [], null, 'en', {
      includeHidden: true,
    });
    expect(withHidden).toHaveLength(1);

    const serialized = serializeArticlesCatalog(doc);
    const reparsed = parseArticlesCatalog(serialized);
    expect(reparsed.articles.length).toBe(doc.articles.length);
    expect(reparsed.articles[0].hidden).toBe(true);
  });

  it('sanitizes URLs and strips unsafe schemes in markdown links', () => {
    expect(sanitizeExternalUrl('https://example.com/post')).toBe('https://example.com/post');
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeUndefined();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(slugifyArticleTitle('Pipelines & Data Governance: 2026!')).toBe(
      'pipelines-data-governance-2026',
    );

    const blocks = parseMarkdownBlocks(
      '## Heading\n\nRead [safe](https://example.com) and [bad](javascript:alert(1)).\n\n- Item A\n- Item B',
    );
    expect(blocks[0].kind).toBe('heading');
    expect(blocks[1].kind).toBe('paragraph');
    if (blocks[1].kind === 'paragraph') {
      const links = blocks[1].tokens.filter((t) => t.kind === 'link');
      expect(links).toHaveLength(1);
      expect(links[0].kind === 'link' && links[0].href).toBe('https://example.com/');
    }
    expect(blocks[2].kind).toBe('list');
  });

  it('parses Substack RSS XML feeds cleanly into article records', () => {
    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel><title>Engineering Notes</title>
        <item>
          <title><![CDATA[Designing Reliable ETL Pipelines]]></title>
          <link>https://example.substack.com/p/etl-pipelines</link>
          <description><![CDATA[<p>Lessons on Oracle Autonomous DB and Python pipelines.</p>]]></description>
          <pubDate>Thu, 10 Dec 2026 12:00:00 GMT</pubDate>
        </item>
      </channel></rss>`;

    const items = parseSubstackRssXml(sampleXml, 'Engineering Notes');
    expect(items).toHaveLength(1);
    expect(items[0].source).toBe('substack');
    expect(items[0].publishedAt).toBe('2026-12-10');
    expect(items[0].externalUrl).toBe('https://example.substack.com/p/etl-pipelines');
    expect(items[0].excerpt).not.toContain('<p>');
  });

  it('filters, counts, and sorts merged articles newest first', () => {
    const items: readonly ArticleRecord[] = [
      {
        id: 'a-old',
        slug: 'old-note',
        title: 'Legacy Systems Note',
        excerpt: 'Older systems reflection',
        publishedAt: '2022',
        source: 'academic',
        sourceLabel: 'IEEE',
        language: 'en',
        tags: ['Security'],
        readMinutes: 5,
      },
      {
        id: 'a-new',
        slug: 'new-post',
        title: 'Modern Python Pipelines',
        excerpt: 'Scaling ETL with Python',
        publishedAt: '2026-12-19',
        source: 'linkedin',
        sourceLabel: 'LinkedIn',
        language: 'en',
        tags: ['Python'],
        readMinutes: 2,
      },
    ];

    const sorted = ArticleCatalogService.mergeCatalog(items, [], null, 'en');
    expect(sorted[0].id).toBe('a-new');

    const counts = ArticleCatalogService.countBySource(sorted);
    expect(counts.all).toBe(2);
    expect(counts.linkedin).toBe(1);
    expect(counts.academic).toBe(1);

    const filtered = ArticleCatalogService.filter(sorted, { source: 'all', query: 'python' });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('a-new');
  });

  it('excludes articles marked hidden in source data unless explicitly requested for export', () => {
    const visibleItem: ArticleRecord = {
      id: 'visible-1',
      slug: 'visible-post',
      title: 'Visible Post',
      excerpt: 'Shown publicly.',
      publishedAt: '2026-12-10',
      source: 'native',
      sourceLabel: 'Notebook',
      language: 'en',
      tags: [],
      readMinutes: 2,
    };
    const hiddenItem: ArticleRecord = {
      id: 'hidden-1',
      slug: 'hidden-post',
      title: 'Hidden Post',
      excerpt: 'Deactivated in canonical source file.',
      publishedAt: '2026-12-18',
      source: 'native',
      sourceLabel: 'Notebook',
      language: 'en',
      tags: [],
      hidden: true,
      readMinutes: 3,
    };

    const publicCatalog = ArticleCatalogService.mergeCatalog(
      [visibleItem, hiddenItem],
      [],
      null,
      'en',
    );
    expect(publicCatalog.map((a) => a.id)).toEqual(['visible-1']);

    const exportCatalog = ArticleCatalogService.mergeCatalog(
      [visibleItem, hiddenItem],
      [],
      null,
      'en',
      { includeHidden: true },
    );
    expect(exportCatalog.map((a) => a.id)).toEqual(['hidden-1', 'visible-1']);
  });

  it('classifies CV publications by URL hostname so LinkedIn and Substack articles are categorized accurately', () => {
    expect(
      ArticleCatalogService.inferSourceFromUrl(
        'https://www.linkedin.com/pulse/5-game-changing-tips-debugging-jupyter-notebooks-de-lima-joaquim-agcjf',
      ),
    ).toBe('linkedin');
    expect(
      ArticleCatalogService.inferSourceFromUrl('https://author.substack.com/p/notes'),
    ).toBe('substack');
    expect(
      ArticleCatalogService.inferSourceFromUrl('https://evil.example.com/?ref=linkedin.com'),
    ).toBe('academic');
    expect(ArticleCatalogService.inferSourceFromUrl(undefined)).toBe('academic');

    const curriculum = new CompositeCurriculumParser().parse(JSON.stringify(rawCv), 'json');
    const derived = ArticleCatalogService.deriveFromPublications(curriculum, 'en');
    const counts = ArticleCatalogService.countBySource(derived);

    expect(counts.linkedin).toBe(1);
    expect(counts.academic).toBe(5);
    expect(derived.find((a) => a.id === 'pub-pub-jupyter-debugging')?.source).toBe('linkedin');
  });
});
