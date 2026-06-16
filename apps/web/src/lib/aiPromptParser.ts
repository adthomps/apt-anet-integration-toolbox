/**
 * Parse markdown content into structured AI prompt format.
 */

export interface ParsedAIPrompt {
  title: string;
  description: string;
  sections?: {
    youMust?: string[];
    hardRules?: string[];
    tips?: string[];
    commonMistakes?: string[];
    seeAlso?: { text: string; href: string }[];
  };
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
 * Parse a single markdown file into an AI prompt object.
 */
export function parseAIPromptMarkdown(markdown: string): ParsedAIPrompt {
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
  
  // Extract description (content between title and first ##)
  let descriptionEnd = lines.length;
  for (let i = titleLineIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('## ')) {
      descriptionEnd = i;
      break;
    }
  }
  
  const description = lines
    .slice(titleLineIndex + 1, descriptionEnd)
    .map(l => l.trim())
    .filter(l => l)
    .join(' ');
  
  // Build sections object
  const sections: ParsedAIPrompt['sections'] = {};
  
  // You must
  const youMustLines = getSectionLines('you must:').length > 0
    ? getSectionLines('you must:')
    : getSectionLines('you must');
  if (youMustLines.length > 0) {
    sections.youMust = extractListItems(youMustLines);
  }

  // Hard rules
  const hardRulesLines = getSectionLines('hard rules:').length > 0
    ? getSectionLines('hard rules:')
    : getSectionLines('hard rules');
  if (hardRulesLines.length > 0) {
    sections.hardRules = extractListItems(hardRulesLines);
  }

  // Tips
  const tipsLines = getSectionLines('tips:').length > 0
    ? getSectionLines('tips:')
    : getSectionLines('tips');
  if (tipsLines.length > 0) {
    sections.tips = extractListItems(tipsLines);
  }

  // Common mistakes
  const commonMistakesLines = getSectionLines('common mistakes:').length > 0
    ? getSectionLines('common mistakes:')
    : getSectionLines('common mistakes');
  if (commonMistakesLines.length > 0) {
    sections.commonMistakes = extractListItems(commonMistakesLines);
  }

  // See also
  const seeAlsoLines = getSectionLines('see also:').length > 0
    ? getSectionLines('see also:')
    : getSectionLines('see also');
  if (seeAlsoLines.length > 0) {
    sections.seeAlso = extractLinks(seeAlsoLines);
  }
  
  return {
    title,
    description,
    sections: Object.keys(sections).length > 0 ? sections : undefined,
  };
}

/**
 * Parse multiple markdown files into AI prompts array.
 */
export function parseAIPromptsFromMarkdown(markdownFiles: string[]): ParsedAIPrompt[] {
  return markdownFiles.map(parseAIPromptMarkdown);
}
