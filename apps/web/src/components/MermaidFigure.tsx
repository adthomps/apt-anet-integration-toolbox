import React, { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { diagramTheme, downloadText, renderDiagram } from '@/lib/diagramRendering';
import { sequenceSummary } from '@/lib/diagramParser';

export default function MermaidFigure({ code, label, closed = true }: { code: string; label: string; closed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const captionId = useId();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ svg: string; status: 'loading' | 'ready' | 'error' }>({ svg: '', status: 'loading' });
  useEffect(() => {
    const observer = new MutationObserver(() => setRevision(value => value + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let cancelled = false;
    setResult({ svg: '', status: 'loading' });
    if (!closed || !code.trim()) { setResult({ svg: '', status: 'error' }); return; }
    renderDiagram(code, diagramTheme(ref.current!)).then(svg => {
      if (!cancelled) setResult({ svg, status: 'ready' });
    }).catch(() => {
      if (!cancelled) setResult({ svg: '', status: 'error' });
    });
    return () => { cancelled = true; };
  }, [code, closed, revision]);
  const filename = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const summary = sequenceSummary(code);
  return <figure className="min-w-0 space-y-3">
    <figcaption id={captionId} className="text-sm font-medium">{label}</figcaption>
    <div ref={ref} tabIndex={0} role="region" aria-label={`${label} scrollable diagram`} className="diagram-surface min-w-0 overflow-x-auto rounded-lg border border-border bg-card p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-busy={result.status === 'loading'}>
      {result.status === 'loading' && <p role="status">Loading diagram…</p>}
      {result.status === 'error' && <div className="space-y-2"><p role="alert">Unable to render this diagram. The source and explanation remain available.</p><Button variant="outline" size="sm" onClick={() => setRevision(value => value + 1)}>Retry diagram</Button></div>}
      {result.status === 'ready' && <div role="img" aria-labelledby={captionId} dangerouslySetInnerHTML={{ __html: result.svg }} />}
    </div>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={result.status !== 'ready'} onClick={() => downloadText(result.svg, `${filename}.svg`, 'image/svg+xml')}>Download SVG</Button>
      <details className="min-w-0 max-w-full text-sm">
        <summary className="cursor-pointer rounded-sm p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Text and Mermaid source</summary>
        {summary.length > 0 && <ol className="list-decimal space-y-2 py-3 pl-6 text-muted-foreground" aria-label="Process description">{summary.map((message, index) => <li key={index}>{message}</li>)}</ol>}
        <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-foreground">{code || 'No Mermaid source in this block.'}</pre>
      </details>
    </div>
  </figure>;
}
