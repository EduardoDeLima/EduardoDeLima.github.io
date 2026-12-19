import type { ArticleRecord } from '../../domain/entities/Article';

export function stripXmlTags(input: string): string;
export function extractXmlTag(block: string, tag: string): string;
export function extractRssChannelTitle(xml: string, fallback?: string): string;
export function parseSubstackRssXmlCore(
  xml: string,
  feedLabel?: string,
): readonly ArticleRecord[];
