import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { ParsedDiagram } from '@/lib/diagramParser';
import { downloadText } from '@/lib/diagramRendering';
import MermaidFigure from './MermaidFigure';
import MarkdownRenderer from './MarkdownRenderer';

export default function DiagramCard({ diagram, stepNumber }: { diagram: ParsedDiagram; stepNumber: number; isLast: boolean }) {
  const { toast } = useToast();
  const [mode, setMode] = useState<'diagram' | 'source' | 'markdown'>('diagram');
  const mermaid = diagram.sections.filter(section => section.kind === 'mermaid');
  const source = mermaid.map(section => '```mermaid\n' + section.content + '\n```').join('\n\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(mermaid.length === 1 ? mermaid[0].content : source); toast({ title: 'Mermaid code copied to clipboard' }); }
    catch { toast({ title: 'Copy unavailable. Select the source text to copy it.', variant: 'destructive' }); }
  };
  return <Card className="mb-4 min-w-0" data-diagram-document>
    <CardHeader><h2 className="text-lg font-semibold">{stepNumber}. {diagram.title}</h2></CardHeader>
    <CardContent className="min-w-0 space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['diagram', 'source', 'markdown'] as const).map(view => <Button key={view} size="sm" variant={mode === view ? 'secondary' : 'outline'} aria-pressed={mode === view} onClick={() => setMode(view)}>{view === 'source' ? 'Mermaid' : view === 'markdown' ? 'Markdown' : 'Diagram'}</Button>)}
        <Button size="sm" variant="outline" onClick={copy} disabled={!mermaid.length}>Copy Mermaid</Button>
        <Button size="sm" variant="outline" onClick={() => downloadText(diagram.rawMarkdown, `${diagram.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`, 'text/markdown')}>Download MD</Button>
      </div>
      {mode !== 'diagram' ? <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-4 text-sm text-foreground"><code>{mode === 'source' ? source : diagram.rawMarkdown}</code></pre> : diagram.sections.map((section, index) => section.kind === 'mermaid'
        ? <MermaidFigure key={index} code={section.content} closed={section.closed} label={`${section.label} — diagram ${diagram.sections.slice(0, index + 1).filter(item => item.kind === 'mermaid').length}`} />
        : <MarkdownRenderer key={index} className="min-w-0 break-words [&_code]:text-foreground [&_a]:text-foreground" content={index === 0 ? section.content.replace(/^# [^\n]*\n?/, '') : section.content} />)}
    </CardContent>
  </Card>;
}
