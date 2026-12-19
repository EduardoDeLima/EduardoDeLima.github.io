import type { RssFeedReaderPort } from '../../application/ports/ArticlePorts';
import type { ArticleRecord } from '../../domain/entities/Article';
import { parseSubstackRssXmlCore } from '../parsers/rssXmlParser.mjs';

export class FetchRssFeedAdapter implements RssFeedReaderPort {
  public async fetchXml(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Feed responded with HTTP ${response.status}.`);
    }
    return response.text();
  }

  public parseSubstackRss(xml: string, fallbackLabel = 'Substack'): readonly ArticleRecord[] {
    return parseSubstackRssXmlCore(xml, fallbackLabel);
  }
}
