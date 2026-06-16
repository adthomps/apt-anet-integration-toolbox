// Diagram markdown parser

export interface ParsedDiagram {
  title: string;
  description: string;
  mermaidCode: string;
  keyPoints: string[];
  whenToUse: string[];
  rawMarkdown: string;
}

/**
 * Parse a diagram markdown file into structured data
 */
export function parseDiagramMarkdown(markdown: string): ParsedDiagram {
  const lines = markdown.split('\n');
  
  let title = '';
  let description = '';
  let mermaidCode = '';
  const keyPoints: string[] = [];
  const whenToUse: string[] = [];
  
  let currentSection = '';
  let inMermaidBlock = false;
  let mermaidLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Title (# heading)
    if (trimmed.startsWith('# ') && !title) {
      title = trimmed.replace('# ', '');
      continue;
    }
    
    // Section headers
    if (trimmed.startsWith('## ')) {
      currentSection = trimmed.replace('## ', '').toLowerCase();
      continue;
    }
    
    // Mermaid code block
    if (trimmed === '```mermaid') {
      inMermaidBlock = true;
      continue;
    }
    
    if (inMermaidBlock) {
      if (trimmed === '```') {
        inMermaidBlock = false;
        mermaidCode = mermaidLines.join('\n');
        mermaidLines = [];
      } else {
        mermaidLines.push(line);
      }
      continue;
    }
    
    // Description (text after title, before first section)
    if (!currentSection && title && trimmed && !trimmed.startsWith('#')) {
      if (description) {
        description += ' ' + trimmed;
      } else {
        description = trimmed;
      }
      continue;
    }
    
    // List items in sections
    if (trimmed.startsWith('- ')) {
      const content = trimmed.replace(/^- \*\*([^*]+)\*\*:?\s*/, '$1: ').replace(/^- /, '');
      
      if (currentSection === 'key points') {
        keyPoints.push(content);
      } else if (currentSection === 'when to use') {
        whenToUse.push(content);
      }
    }
  }
  
  return {
    title,
    description,
    mermaidCode,
    keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
    whenToUse: Array.isArray(whenToUse) ? whenToUse : [],
    rawMarkdown: markdown,
  };
}

/**
 * Parse multiple diagram markdown files
 */
export function parseDiagramsFromMarkdown(markdownFiles: string[] | Record<string, string>): ParsedDiagram[] {
  const files = Array.isArray(markdownFiles) ? markdownFiles : Object.values(markdownFiles ?? {});
  return files.map(parseDiagramMarkdown);
}
