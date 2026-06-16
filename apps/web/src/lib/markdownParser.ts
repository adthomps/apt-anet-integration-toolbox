/**
 * Parse markdown content into structured API example format.
 * Supports rich markdown with multiple sections and code blocks.
 */

export interface CodeExample {
  language: 'html' | 'javascript' | 'json' | 'xml';
  code: string;
  label?: string;
}

export interface ParsedApiExample {
  title: string;
  description: string;
  language: 'html' | 'javascript' | 'json' | 'xml';
  code: string;
  // Rich content sections
  sections?: {
    whenToUse?: string[];
    commonMistakes?: string[];
    seeAlso?: { text: string; href: string }[];
    whatThisDoes?: string;
    tips?: string[];
    endpoint?: string;
    minimalRequest?: CodeExample[];
    advancedRequest?: string[];
    response?: string | CodeExample;
  };
}

/**
 * Parse a language string to our supported types
 */
function parseLanguage(lang: string): 'html' | 'javascript' | 'json' | 'xml' {
  const normalized = lang.toLowerCase().trim();
  if (normalized === 'html') return 'html';
  if (normalized === 'js' || normalized === 'javascript') return 'javascript';
  if (normalized === 'json') return 'json';
  if (normalized === 'xml') return 'xml';
  return 'javascript';
}

/**
 * Extract list items from lines (handles markdown list format)
 */
function extractListItems(lines: string[]): string[] {
  return lines
    .map(line => line.trim())
    .filter(line => line.startsWith('- ') || line.startsWith('* '))
    .map(line => line.replace(/^[-*]\s+/, ''));
}

/**
 * Extract links from markdown link format
 */
function extractLinks(lines: string[]): { text: string; href: string }[] {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/;
  return lines
    .map(line => line.trim())
    .filter(line => line.startsWith('- ') || line.startsWith('* '))
    .map(line => {
      const match = line.match(linkRegex);
      if (match) {
        return { text: match[1], href: match[2] };
      }
      return null;
    })
    .filter((item): item is { text: string; href: string } => item !== null);
}

/**
 * Extract all code blocks from a section of lines
 */
function extractCodeBlocks(lines: string[]): CodeExample[] {
  const blocks: CodeExample[] = [];
  let i = 0;
  let currentLabel = '';
  
  while (i < lines.length) {
    const line = lines[i];
    
    // Check for label before code block (e.g., "Sandbox:" or "Production:")
    if (line.trim().endsWith(':') && !line.startsWith('```')) {
      currentLabel = line.trim().replace(/:$/, '');
      i++;
      continue;
    }
    
    if (line.startsWith('```')) {
      const lang = parseLanguage(line.slice(3));
      const codeLines: string[] = [];
      i++;
      
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      
      blocks.push({
        language: lang,
        code: codeLines.join('\n'),
        label: currentLabel || undefined,
      });
      currentLabel = '';
    }
    i++;
  }
  
  return blocks;
}

/**
 * Parse a single markdown file into an API example object.
 * Supports rich format with multiple sections.
 */
export function parseApiExampleMarkdown(markdown: string): ParsedApiExample {
  const lines = markdown.trim().split('\n');
  
  // Extract title (first # heading)
  let title = '';
  let titleLineIndex = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      titleLineIndex = i;
      break;
    }
  }
  
  // Find all ## headings and their content
  const sectionMap: Record<string, { startLine: number; endLine: number }> = {};
  const sectionOrder: string[] = [];
  
  for (let i = titleLineIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('## ')) {
      const sectionName = line.slice(3).trim().toLowerCase();
      sectionOrder.push(sectionName);
      sectionMap[sectionName] = { startLine: i + 1, endLine: lines.length };
      
      // Update previous section's end line
      if (sectionOrder.length > 1) {
        const prevSection = sectionOrder[sectionOrder.length - 2];
        sectionMap[prevSection].endLine = i;
      }
    }
  }
  
  // Helper to get section lines
  const getSectionLines = (sectionName: string): string[] => {
    const section = sectionMap[sectionName];
    if (!section) return [];
    return lines.slice(section.startLine, section.endLine);
  };
  
  // Extract description (content between title and first ## or first ```)
  let descriptionEnd = lines.length;
  for (let i = titleLineIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('## ') || line.startsWith('```')) {
      descriptionEnd = i;
      break;
    }
  }
  
  const description = lines
    .slice(titleLineIndex + 1, descriptionEnd)
    .map(l => l.trim())
    .filter(l => l)
    .join(' ');
  
  // Extract code blocks for minimal request section (for main code display)
  const minimalRequestLines = getSectionLines('minimal request');
  const codeBlocks = extractCodeBlocks(minimalRequestLines);
  
  // Fallback: look for any code block in the document
  let primaryCode = '';
  let primaryLanguage: 'html' | 'javascript' | 'json' | 'xml' = 'html';
  
  if (codeBlocks.length > 0) {
    primaryCode = codeBlocks[0].code;
    primaryLanguage = codeBlocks[0].language;
  } else {
    // Look for any code block in the entire document
    const allCodeBlocks = extractCodeBlocks(lines);
    if (allCodeBlocks.length > 0) {
      primaryCode = allCodeBlocks[0].code;
      primaryLanguage = allCodeBlocks[0].language;
    }
  }
  
  // Build sections object
  const sections: ParsedApiExample['sections'] = {};
  
  // When to use
  const whenToUseLines = getSectionLines('when to use');
  if (whenToUseLines.length > 0) {
    sections.whenToUse = extractListItems(whenToUseLines);
  }
  
  // Common mistakes
  const commonMistakesLines = getSectionLines('common mistakes');
  if (commonMistakesLines.length > 0) {
    sections.commonMistakes = extractListItems(commonMistakesLines);
  }
  
  // See also
  const seeAlsoLines = getSectionLines('see also');
  if (seeAlsoLines.length > 0) {
    sections.seeAlso = extractLinks(seeAlsoLines);
  }
  
  // What this does
  const whatThisDoesLines = getSectionLines('what this does');
  if (whatThisDoesLines.length > 0) {
    sections.whatThisDoes = whatThisDoesLines.map(l => l.trim()).filter(l => l).join(' ');
  }
  
  // Tips
  const tipsLines = getSectionLines('tips');
  if (tipsLines.length > 0) {
    sections.tips = extractListItems(tipsLines);
  }
  
  // Endpoint
  const endpointLines = getSectionLines('endpoint');
  if (endpointLines.length > 0) {
    sections.endpoint = endpointLines.map(l => l.trim()).filter(l => l).join(' ');
  }
  
  // Minimal Request (with all code blocks)
  if (codeBlocks.length > 0) {
    sections.minimalRequest = codeBlocks;
  }
  
  // Advanced request
  const advancedLines = getSectionLines('optional/advanced request additions');
  if (advancedLines.length > 0) {
    sections.advancedRequest = extractListItems(advancedLines);
  }
  
  // Response
  const responseLines = getSectionLines('response');
  if (responseLines.length > 0) {
    const responseCodeBlocks = extractCodeBlocks(responseLines);
    if (responseCodeBlocks.length > 0) {
      sections.response = responseCodeBlocks[0];
    } else {
      sections.response = responseLines.map(l => l.trim()).filter(l => l).join(' ');
    }
  }
  
  return {
    title,
    description,
    language: primaryLanguage,
    code: primaryCode,
    sections: Object.keys(sections).length > 0 ? sections : undefined,
  };
}

/**
 * Parse multiple markdown files into API examples array.
 */
export function parseApiExamplesFromMarkdown(markdownFiles: string[]): ParsedApiExample[] {
  return markdownFiles.map(parseApiExampleMarkdown);
}
