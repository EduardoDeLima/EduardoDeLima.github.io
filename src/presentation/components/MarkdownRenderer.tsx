import { Fragment } from 'react';
import {
  parseMarkdownBlocks,
  type InlineToken,
} from '../../domain/services/MarkdownParser';

function renderInlineTokens(tokens: readonly InlineToken[]) {
  return tokens.map((token, idx) => {
    switch (token.kind) {
      case 'bold':
        return (
          <strong key={idx} className="font-semibold text-[#162338]">
            {token.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic">
            {token.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={idx}
            className="rounded bg-[#EFECE6] px-1.5 py-0.5 font-mono text-[0.875em] text-[#162338]"
          >
            {token.value}
          </code>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#162338] underline decoration-[#B88A1E] underline-offset-4 hover:text-[#9A7114]"
          >
            {token.label}
          </a>
        );
      case 'text':
      default:
        return <Fragment key={idx}>{token.value}</Fragment>;
    }
  });
}

export function MarkdownRenderer({ content }: { readonly content: string }) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-5 text-[16px] leading-[1.72] text-[#334155]">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'heading':
            return block.level === 2 ? (
              <h2
                key={index}
                className="pt-4 font-display text-2xl font-bold tracking-tight text-[#162338]"
              >
                {block.text}
              </h2>
            ) : (
              <h3
                key={index}
                className="pt-2 font-display text-xl font-bold text-[#162338]"
              >
                {block.text}
              </h3>
            );
          case 'paragraph':
            return <p key={index}>{renderInlineTokens(block.tokens)}</p>;
          case 'blockquote':
            return (
              <blockquote
                key={index}
                className="rounded-lg border border-[#E2E5EB] bg-[#FAF9F6] px-5 py-4 font-display text-lg italic text-[#162338]"
              >
                {renderInlineTokens(block.tokens)}
              </blockquote>
            );
          case 'list':
            return block.ordered ? (
              <ol key={index} className="list-decimal space-y-2 pl-6">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {renderInlineTokens(item)}
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={index} className="list-disc space-y-2 pl-6">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {renderInlineTokens(item)}
                  </li>
                ))}
              </ul>
            );
          case 'code':
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-lg border border-[#E2E5EB] bg-[#162338] p-4 font-mono text-xs leading-relaxed text-[#F8FAFC]"
              >
                <code>{block.content}</code>
              </pre>
            );
          case 'divider':
            return <hr key={index} className="border-[#E2E5EB]" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
