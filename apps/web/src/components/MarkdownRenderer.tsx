import React from 'react';
import CopyButton from '@/components/ui/copy-button';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Shared markdown renderer component that handles:
 * - Bold text (**text**)
 * - Italic text (*text*)
 * - Inline code (`code`)
 * - Code blocks (```lang ... ```)
 * - Unordered lists (- item)
 * - Ordered lists (1. item)
 * - Headers (## and ###)
 * - Links ([text](url))
 * - Paragraphs with proper spacing
 */
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className }) => {
  const safeContent = typeof content === 'string' ? content : '';
  const elements: React.ReactNode[] = [];
  const lines = safeContent.split('\n');
  let i = 0;
  let key = 0;

  const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const inlineElements: React.ReactNode[] = [];
    let remaining = text;
    let inlineKey = 0;

    // Process inline markdown: bold, italic, inline code, links
    while (remaining.length > 0) {
      // Inline code: `code`
      const codeMatch = remaining.match(/^`([^`]+)`/);
      if (codeMatch) {
        inlineElements.push(
          <code 
            key={inlineKey++} 
            className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-primary"
          >
            {codeMatch[1]}
          </code>
        );
        remaining = remaining.slice(codeMatch[0].length);
        continue;
      }

      // Bold: **text**
      const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
      if (boldMatch) {
        inlineElements.push(
          <strong key={inlineKey++} className="font-semibold text-foreground">
            {boldMatch[1]}
          </strong>
        );
        remaining = remaining.slice(boldMatch[0].length);
        continue;
      }

      // Italic: *text* (but not if part of **)
      const italicMatch = remaining.match(/^\*([^*]+)\*/);
      if (italicMatch && !remaining.startsWith('**')) {
        inlineElements.push(
          <em key={inlineKey++}>{italicMatch[1]}</em>
        );
        remaining = remaining.slice(italicMatch[0].length);
        continue;
      }

      // Links: [text](url) — parse manually to avoid regex escaping issues
      if (remaining.startsWith('[')) {
        const closeBracket = remaining.indexOf(']');
        const openParen = remaining.indexOf('(', closeBracket);
        const closeParen = remaining.indexOf(')', openParen);
        if (closeBracket > 0 && openParen === closeBracket + 1 && closeParen > openParen) {
          const text = remaining.slice(1, closeBracket);
          const url = remaining.slice(openParen + 1, closeParen);
          inlineElements.push(
            <a
              key={inlineKey++}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-primary/80"
            >
              {text}
            </a>
          );
          remaining = remaining.slice(closeParen + 1);
          continue;
        }
      }

      // Find next special character or end (avoid regex with escaped bracket)
      const nextSpecial = (() => {
        const specials = ['`', '*', '['];
        const idxs = specials.map(c => remaining.indexOf(c)).filter(i => i >= 0);
        return idxs.length ? Math.min(...idxs) : -1;
      })();
      if (nextSpecial === 0) {
        // Can't parse this special char, move past it
        inlineElements.push(remaining[0]);
        remaining = remaining.slice(1);
      } else if (nextSpecial > 0) {
        inlineElements.push(remaining.slice(0, nextSpecial));
        remaining = remaining.slice(nextSpecial);
      } else {
        // No more special chars
        inlineElements.push(remaining);
        remaining = '';
      }
    }

    return inlineElements;
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Skip empty lines but track for paragraph spacing
    if (!trimmedLine) {
      i++;
      continue;
    }

    // Code blocks: ```lang ... ```
    if (trimmedLine.startsWith('```')) {
      const language = trimmedLine.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i++;
      
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      
      // For display: soft wrap long lines for bash/curl, but keep original for copy
      const code = codeLines.join('\n');
      const isShell = ['bash', 'sh', 'shell', 'zsh'].includes(language) || code.trim().startsWith('curl ');
      // Soft wrap for display only (at 100 chars)
      const wrapLine = (line: string, max = 100) => {
        if (!isShell || line.length <= max) return [line];
        const parts = [];
        let rest = line;
        while (rest.length > max) {
          // Try to break at last space before max
          let idx = rest.lastIndexOf(' ', max);
          if (idx <= 0) idx = max;
          parts.push(rest.slice(0, idx) + ' \u200b'); // zero-width space for soft wrap
          rest = rest.slice(idx).trimStart();
        }
        if (rest) parts.push(rest);
        return parts;
      };
      const displayLines = codeLines.flatMap(l => wrapLine(l));
      elements.push(
        <div key={key++} className="my-3 relative group">
          <div className="absolute top-2 right-2 z-10 opacity-80 group-hover:opacity-100">
            <CopyButton text={code} label="Copy" successLabel="Copied" />
          </div>
          <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
            <code className="font-mono whitespace-pre-wrap break-words">{displayLines.join('\n')}</code>
          </pre>
        </div>
      );
      i++; // Skip closing ```
      continue;
    }

    // Headers: ## and ###
    if (trimmedLine.startsWith('### ')) {
      elements.push(
        <h4 key={key++} className="text-sm font-semibold mt-4 mb-2 text-foreground">
          {renderInlineMarkdown(trimmedLine.slice(4))}
        </h4>
      );
      i++;
      continue;
    }

    if (trimmedLine.startsWith('## ')) {
      elements.push(
        <h3 key={key++} className="text-base font-semibold mt-4 mb-2 text-foreground">
          {renderInlineMarkdown(trimmedLine.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // Unordered list: collect consecutive - or * items
    if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      const listItems: string[] = [];
      
      while (i < lines.length) {
        const currentTrimmed = lines[i].trim();
        if (currentTrimmed.startsWith('- ') || currentTrimmed.startsWith('* ')) {
          listItems.push(currentTrimmed.slice(2));
          i++;
        } else if (!currentTrimmed && i + 1 < lines.length) {
          // Check if next non-empty line continues the list
          const nextNonEmpty = lines.slice(i + 1).find(l => l.trim());
          if (nextNonEmpty && (nextNonEmpty.trim().startsWith('- ') || nextNonEmpty.trim().startsWith('* '))) {
            i++;
          } else {
            break;
          }
        } else {
          break;
        }
      }

      elements.push(
        <ul key={key++} className="my-2 space-y-1 pl-5 list-disc text-sm text-muted-foreground">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list: collect consecutive numbered items
    const orderedMatch = trimmedLine.match(/^(\d+)\.\s+(.+)/);
    if (orderedMatch) {
      const listItems: string[] = [];
      
      while (i < lines.length) {
        const currentTrimmed = lines[i].trim();
        const numMatch = currentTrimmed.match(/^\d+\.\s+(.+)/);
        if (numMatch) {
          listItems.push(numMatch[1]);
          i++;
        } else if (!currentTrimmed && i + 1 < lines.length) {
          // Check if next non-empty line continues the list
          const nextNonEmpty = lines.slice(i + 1).find(l => l.trim());
          if (nextNonEmpty && /^\d+\.\s+/.test(nextNonEmpty.trim())) {
            i++;
          } else {
            break;
          }
        } else {
          break;
        }
      }

      elements.push(
        <ol key={key++} className="my-2 space-y-1 pl-5 list-decimal text-sm text-muted-foreground">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={key++} className="my-2 text-sm text-muted-foreground">
        {renderInlineMarkdown(trimmedLine)}
      </p>
    );
    i++;
  }

  return (
    <div className={cn('markdown-content', className)}>
      {elements}
    </div>
  );
};

export default MarkdownRenderer;
