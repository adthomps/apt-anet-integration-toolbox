/**
 * Parse markdown content into structured guide format.
 * Preserves raw markdown for full rendering.
 */

export type GuideCategory = 'audience' | 'technical' | 'operations';

/** Strip YAML front-matter and return { body, frontMatter } */
function splitFrontMatter(markdown: string): { body: string; type?: string } {
  const fm = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!fm) return { body: markdown };
  const typeMatch = fm[1].match(/^type:\s*["']?(\w+)["']?/m);
  return { body: markdown.slice(fm[0].length), type: typeMatch?.[1] };
}

/** Infer category from YAML type field or guide title. */
function inferCategory(title: string, fmType?: string): GuideCategory {
  const type = (fmType ?? '').toLowerCase();
  const t = title.toLowerCase();
  const audienceTypes = ['merchant', 'user', 'business', 'bank', 'partner', 'acquirer', 'stakeholder'];
  const operationsTypes = ['operations', 'launch', 'checklist', 'support', 'monitoring'];
  if (audienceTypes.some(k => type === k)) return 'audience';
  if (operationsTypes.some(k => type === k)) return 'operations';
  if (/merchant|user guide|business guide|bank|acquirer|partner guide|stakeholder/.test(t)) return 'audience';
  if (/troubleshoot|faq|faqs|errors?|operations|launch readiness|checklist|support|monitoring/.test(t)) return 'operations';
  return 'technical';
}

export interface ParsedGuide {
  title: string;
  description: string;
  rawMarkdown: string; // Full raw markdown content for rendering
  category: GuideCategory;
  sections?: {
    whenToUse?: string[];
    whatYouMustDo?: string[];
    coreFlow?: string[];
    content?: string;
  };
}

/**
 * Extract list items from lines (handles markdown list format)
 */
function extractListItems(lines: string[]): string[] {
  return lines
    .map(line => line.trim())
    .filter(line => line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line))
    .map(line => line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, ''));
}

/**
 * Get content after title (everything except the # title line)
 */
function getContentAfterTitle(markdown: string): string {
  const lines = markdown.trim().split('\n');
  let titleLineIndex = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('# ')) {
      titleLineIndex = i;
      break;
    }
  }
  
  if (titleLineIndex === -1) return markdown;
  
  // Return everything after the title line, skipping empty lines immediately after
  const afterTitle = lines.slice(titleLineIndex + 1);
  const firstNonEmptyIndex = afterTitle.findIndex(l => l.trim());
  if (firstNonEmptyIndex === -1) return '';
  
  return afterTitle.slice(firstNonEmptyIndex).join('\n');
}

/**
 * Parse a single markdown file into a guide object.
 */
export function parseGuideMarkdown(raw: string): ParsedGuide {
  const { body: stripped, type: fmType } = splitFrontMatter(raw);
  const markdown = stripped;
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
  
  // Extract description (first paragraph after title, up to first ## or empty line block)
  let descriptionEnd = lines.length;
  let foundNonEmpty = false;
  
  for (let i = titleLineIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('## ')) {
      descriptionEnd = i;
      break;
    }
    if (line) {
      foundNonEmpty = true;
    } else if (foundNonEmpty) {
      // Found empty line after content - this ends the description
      descriptionEnd = i;
      break;
    }
  }
  
  const description = lines
    .slice(titleLineIndex + 1, descriptionEnd)
    .map(l => l.trim())
    .filter(l => l)
    .join(' ');
  
  // Build sections object (for backward compatibility)
  const sections: ParsedGuide['sections'] = {};
  
  // When to use
  const whenToUseLines = getSectionLines('when to use accept.js (custom fields)');
  if (whenToUseLines.length > 0) {
    sections.whenToUse = extractListItems(whenToUseLines);
  }
  
  // What you must do
  const whatYouMustDoLines = getSectionLines('what you still must do (server-side)');
  if (whatYouMustDoLines.length > 0) {
    sections.whatYouMustDo = extractListItems(whatYouMustDoLines);
  }
  
  // Core flow
  const coreFlowLines = getSectionLines('core flow');
  if (coreFlowLines.length > 0) {
    sections.coreFlow = extractListItems(coreFlowLines);
  }
  
  // General content (for simple guides)
  if (Object.keys(sections).length === 0 && sectionOrder.length > 0) {
    const allSectionContent = sectionOrder.map(name => {
      const sectionLines = getSectionLines(name);
      return `**${name.charAt(0).toUpperCase() + name.slice(1)}:**\n${sectionLines.join('\n')}`;
    }).join('\n\n');
    sections.content = allSectionContent;
  }
  
  // Get raw markdown content (everything after title for rendering)
  const rawMarkdown = getContentAfterTitle(markdown);
  
  return {
    title,
    description,
    rawMarkdown,
    category: inferCategory(title, fmType),
    sections: Object.keys(sections).length > 0 ? sections : undefined,
  };
}

/**
 * Parse multiple markdown files into guides array.
 */
export function parseGuidesFromMarkdown(markdownFiles: string[]): ParsedGuide[] {
  return markdownFiles.map(parseGuideMarkdown);
}
