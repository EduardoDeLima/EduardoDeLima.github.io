import { sanitizeExternalUrl } from '../entities/Article';

export type InlineToken =
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'bold'; readonly value: string }
  | { readonly kind: 'italic'; readonly value: string }
  | { readonly kind: 'code'; readonly value: string }
  | { readonly kind: 'link'; readonly label: string; readonly href: string };

export type MarkdownBlock =
  | { readonly kind: 'heading'; readonly level: 2 | 3; readonly text: string }
  | { readonly kind: 'paragraph'; readonly tokens: readonly InlineToken[] }
  | { readonly kind: 'blockquote'; readonly tokens: readonly InlineToken[] }
  | { readonly kind: 'list'; readonly ordered: boolean; readonly items: readonly (readonly InlineToken[])[] }
  | { readonly kind: 'code'; readonly language: string; readonly content: string }
  | { readonly kind: 'divider' };

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

export function parseInlineMarkdown(input: string): readonly InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;

  for (const match of input.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      tokens.push({ kind: 'text', value: input.slice(cursor, index) });
    }

    const segment = match[0];
    if (segment.startsWith('**') && segment.endsWith('**')) {
      tokens.push({ kind: 'bold', value: segment.slice(2, -2) });
    } else if (segment.startsWith('`') && segment.endsWith('`')) {
      tokens.push({ kind: 'code', value: segment.slice(1, -1) });
    } else if (segment.startsWith('*') && segment.endsWith('*')) {
      tokens.push({ kind: 'italic', value: segment.slice(1, -1) });
    } else if (segment.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(segment);
      const safeHref = linkMatch ? sanitizeExternalUrl(linkMatch[2]) : undefined;
      if (linkMatch && safeHref) {
        tokens.push({ kind: 'link', label: linkMatch[1], href: safeHref });
      } else {
        tokens.push({ kind: 'text', value: linkMatch ? linkMatch[1] : segment });
      }
    }

    cursor = index + segment.length;
  }

  if (cursor < input.length) {
    tokens.push({ kind: 'text', value: input.slice(cursor) });
  }
  return tokens;
}

export function parseMarkdownBlocks(markdown: string): readonly MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ kind: 'code', language, content: codeLines.join('\n') });
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ kind: 'divider' });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ kind: 'heading', level: 3, text: trimmed.slice(4).trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
      blocks.push({
        kind: 'heading',
        level: 2,
        text: trimmed.replace(/^#{1,2}\s+/, '').trim(),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({
        kind: 'blockquote',
        tokens: parseInlineMarkdown(quoteLines.join(' ')),
      });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: (readonly InlineToken[])[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, '')));
        i += 1;
      }
      blocks.push({ kind: 'list', ordered: false, items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: (readonly InlineToken[])[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ kind: 'list', ordered: true, items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('> ') &&
      !lines[i].trim().startsWith('```') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({
      kind: 'paragraph',
      tokens: parseInlineMarkdown(paragraphLines.join(' ')),
    });
  }

  return blocks;
}
