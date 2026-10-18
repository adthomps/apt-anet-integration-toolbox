import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseDiagramMarkdown, parseDiagramsFromMarkdown, sequenceSummary } from './diagramParser';

describe('ordered diagram documents', () => {
  it('preserves headings, both Mermaid blocks, and explanation in source order', () => {
    const md = '# Two flows\r\nIntro\r\n## First\r\n```mermaid\r\nsequenceDiagram\r\nA->>B: first\r\n```\r\nBetween\r\n## Second\r\n```mermaid\r\nflowchart LR\r\nA-->B\r\n```\r\nAfter';
    const parsed = parseDiagramMarkdown(md);
    expect(parsed.rawMarkdown).toBe(md);
    expect(parsed.sections.map(section => section.kind)).toEqual(['markdown', 'mermaid', 'markdown', 'mermaid', 'markdown']);
    expect(parsed.sections[1]).toMatchObject({ label: 'First', content: 'sequenceDiagram\nA->>B: first', closed: true });
    expect(parsed.sections[2].content).toContain('Between\n## Second');
    expect(parsed.sections[3]).toMatchObject({ label: 'Second', content: 'flowchart LR\nA-->B', closed: true });
    expect(parsed.sections[4].content).toContain('After');
  });
  it('retains single-block access, lists and array/record ingestion', () => {
    const md = '# One\n```mermaid\nflowchart LR\nA-->B\n```\n## Key Points\n- Keep this\n## When to Use\n- For reference';
    expect(parseDiagramMarkdown(md)).toMatchObject({ title: 'One', mermaidCode: 'flowchart LR\nA-->B', keyPoints: ['Keep this'], whenToUse: ['For reference'] });
    expect(parseDiagramsFromMarkdown([md])).toEqual(parseDiagramsFromMarkdown({ one: md }));
  });
  it('preserves ordinary fences and flags unclosed or empty Mermaid', () => {
    const parsed = parseDiagramMarkdown('# Fences\n````text\n```mermaid\nexample only\n```\n````\n~~~mermaid\nflowchart LR\nA-->B\n~~~\n```mermaid');
    expect(parsed.sections[0].content).toContain('example only');
    expect(parsed.sections.filter(section => section.kind === 'mermaid')).toHaveLength(2);
    expect(parsed.sections.at(-1)).toMatchObject({ kind: 'mermaid', content: '', closed: false });
    expect(parseDiagramMarkdown('Just prose').sections).toEqual([{ kind: 'markdown', content: 'Just prose' }]);
  });
  it('restores both diagrams from each affected real document', () => {
    for (const file of ['accepthosted/diagrams/02-iframe-vs-redirect.md', 'acceptcustomer/diagrams/01-integration-flow.md']) {
      const parsed = parseDiagramMarkdown(readFileSync(`src/content/${file}`, 'utf8'));
      expect(parsed.sections.filter(section => section.kind === 'mermaid')).toHaveLength(2);
    }
  });
  it('provides readable participant names and branch labels without HTML in a sequence alternative', () => {
    expect(sequenceSummary('sequenceDiagram\nparticipant A as Browser\nparticipant B as Server\nalt Approved\nA->>B: Send<br/>token\nB-->>A: Result')).toEqual(['alt: Approved', 'Browser → Server: Send token', 'Server → Browser: Result']);
  });
});
