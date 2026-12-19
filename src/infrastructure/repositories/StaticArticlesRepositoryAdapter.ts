import type { ArticleCatalogRepositoryPort } from '../../application/ports/ArticlePorts';

export class StaticArticlesRepositoryAdapter implements ArticleCatalogRepositoryPort {
  constructor(private readonly defaultPath: string) {}

  public async fetchDefault(): Promise<string> {
    const response = await fetch(this.defaultPath, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Unable to load articles index (HTTP ${response.status}).`);
    }
    return response.text();
  }
}
