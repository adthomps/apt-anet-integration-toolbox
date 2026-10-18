export type DiagramSection =
  | { kind: 'markdown'; content: string }
  | { kind: 'mermaid'; content: string; label: string; closed: boolean };

export interface ParsedDiagram {
  title: string;
  description: string;
  /** Single-block compatibility; new consumers use sections. */
  mermaidCode: string;
  keyPoints: string[];
  whenToUse: string[];
  rawMarkdown: string;
  sections: DiagramSection[];
}

/** Preserve every fence and the prose between them, including ordinary code fences. */
export function parseDiagramMarkdown(markdown: string): ParsedDiagram {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const title = lines.find(line => /^# /.test(line))?.slice(2).trim() || 'Integration diagram';
  const sections: DiagramSection[] = [];
  let prose: string[] = [];
  let heading = title;
  const flush = () => {
    if (prose.some(line => line.trim())) sections.push({ kind: 'markdown', content: prose.join('\n') });
    prose = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (!fence) {
      if (/^#{1,6} /.test(line)) heading = line.replace(/^#{1,6} /, '').trim();
      prose.push(line);
      continue;
    }
    const isMermaid = fence[2].trim() === 'mermaid';
    const closing = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
    const content: string[] = [];
    let closed = false;
    if (isMermaid) flush();
    else prose.push(line);
    while (++i < lines.length) {
      if (closing.test(lines[i])) { closed = true; break; }
      content.push(lines[i]);
    }
    if (isMermaid) sections.push({ kind: 'mermaid', content: content.join('\n'), label: heading, closed });
    else prose.push(...content, ...(closed ? [lines[i]] : []));
  }
  flush();
  const firstDiagram = sections.find(section => section.kind === 'mermaid');
  const list = (name: string) => {
    const section = markdown.split(new RegExp(`## ${name}\\s*\\r?\\n`, 'i'))[1]?.split(/\r?\n## /)[0] || '';
    return section.split(/\r?\n/).filter(line => line.startsWith('- ')).map(line => line.slice(2));
  };
  return { title, description: '', mermaidCode: firstDiagram?.content || '',
    keyPoints: list('Key Points'), whenToUse: list('When to Use'), rawMarkdown: markdown, sections };
}

export function parseDiagramsFromMarkdown(files: string[] | Record<string, string>): ParsedDiagram[] {
  return (Array.isArray(files) ? files : Object.values(files ?? {})).map(parseDiagramMarkdown);
}

/** Readable sequence alternative; it is an explanation, never an executable Mermaid parser. */
export function sequenceSummary(code: string): string[] {
  const actors: Record<string, string> = {};
  const lines = code.split('\n').map(line => line.trim());
  for (const line of lines) {
    const actor = /^participant\s+(\w+)(?:\s+as\s+(.+))?$/.exec(line);
    if (actor) actors[actor[1]] = actor[2] || actor[1];
  }
  return lines.flatMap(line => {
    const message = /^(\w+)\s*--?>>?\s*(\w+)\s*:\s*(.+)$/.exec(line);
    if (message) return [`${actors[message[1]] || message[1]} → ${actors[message[2]] || message[2]}: ${message[3].replace(/<br\s*\/?\s*>/gi, ' ')}`];
    const branch = /^(alt|else|opt|loop|par|and)\s+(.+)$/.exec(line);
    return branch ? [`${branch[1]}: ${branch[2]}`] : [];
  });
}
