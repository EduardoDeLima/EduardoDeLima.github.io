import type { ArticleDraftStoragePort } from '../../application/ports/ArticlePorts';
import type { ArticleRecord } from '../../domain/entities/Article';

const DRAFTS_STORAGE_KEY = 'carlos_cv_studio_article_drafts_v1';
const SUBSTACK_URL_KEY = 'carlos_cv_studio_substack_url_v1';

export class LocalStorageArticlesAdapter implements ArticleDraftStoragePort {
  public loadDrafts(): readonly ArticleRecord[] {
    try {
      const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ArticleRecord[]) : [];
    } catch {
      return [];
    }
  }

  public saveDrafts(drafts: readonly ArticleRecord[]): void {
    try {
      window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota or storage restriction failures cleanly
    }
  }

  public loadSubstackFeedUrl(): string {
    try {
      return window.localStorage.getItem(SUBSTACK_URL_KEY) ?? '';
    } catch {
      return '';
    }
  }

  public saveSubstackFeedUrl(url: string): void {
    try {
      window.localStorage.setItem(SUBSTACK_URL_KEY, url.trim());
    } catch {
      // Ignore quota or storage restriction failures cleanly
    }
  }
}
