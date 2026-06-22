import React, { useState, useEffect, useRef } from 'react';
// mermaid is large — lazy-load it to keep initial bundle smaller
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Download, Code, Eye, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ParsedDiagram } from '@/lib/diagramParser';

interface DiagramCardProps {
  diagram: ParsedDiagram;
  stepNumber: number;
  isLast: boolean;
}

// We will initialize mermaid when the component first needs it.
const mermaidThemeVariables = {
  background: 'hsl(220, 20%, 8%)',
  mainBkg: 'hsl(220, 18%, 12%)',
  secondBkg: 'hsl(220, 18%, 12%)',
  tertiaryColor: 'hsl(220, 20%, 8%)',
  primaryColor: 'hsl(220, 18%, 12%)',
  primaryTextColor: 'hsl(220, 22%, 92%)',
  primaryBorderColor: 'hsl(220, 78%, 64%)',
  secondaryColor: 'hsl(220, 14%, 18%)',
  secondaryTextColor: 'hsl(220, 22%, 92%)',
  secondaryBorderColor: 'hsl(220, 14%, 24%)',
  tertiaryTextColor: 'hsl(220, 22%, 92%)',
  lineColor: 'hsl(220, 78%, 64%)',
  textColor: 'hsl(220, 22%, 92%)',
  actorBkg: 'hsl(242, 100%, 96%)',
  actorTextColor: 'hsl(220, 20%, 8%)',
  actorBorder: 'hsl(220, 78%, 64%)',
  signalColor: 'hsl(220, 78%, 64%)',
  signalTextColor: 'hsl(220, 85%, 93%)',
  labelBoxBkgColor: 'hsl(220, 18%, 12%)',
  labelBoxBorderColor: 'hsl(220, 70%, 55%)',
  labelTextColor: 'hsl(220, 22%, 92%)',
  loopTextColor: 'hsl(220, 22%, 92%)',
  noteBkgColor: 'hsl(38, 45%, 13%)',
  noteTextColor: 'hsl(38, 100%, 83%)',
  noteBorderColor: 'hsl(38, 92%, 50%)',
  activationBkgColor: 'hsl(220, 14%, 18%)',
  activationBorderColor: 'hsl(220, 78%, 64%)',
  sequenceNumberColor: 'hsl(220, 20%, 8%)',
};

const DiagramCard: React.FC<DiagramCardProps> = ({ diagram, stepNumber, isLast }) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'diagram' | 'raw' | 'markdown'>('diagram');
  const [svgContent, setSvgContent] = useState<string>('');
  const diagramRef = useRef<HTMLDivElement>(null);
  // Use a stable diagramId based on stepNumber and diagram title (safe for Mermaid)
  const diagramId = React.useMemo(() => {
    // Remove spaces and non-alphanumeric for Mermaid id safety
    const safeTitle = diagram.title ? diagram.title.replace(/[^a-zA-Z0-9_-]/g, '') : 'diagram';
    return `diagram-${stepNumber}-${safeTitle}`;
  }, [stepNumber, diagram.title]);

  useEffect(() => {
    let mermaidModule: any = null;
    const renderDiagram = async () => {
      if (viewMode !== 'diagram' || !diagram.mermaidCode) return;
      try {
        if (!mermaidModule) {
          const mod = await import('mermaid');
          mermaidModule = mod && (mod.default ?? mod);
          try {
            mermaidModule.initialize({
              startOnLoad: false,
              theme: 'base',
              themeVariables: mermaidThemeVariables,
              securityLevel: 'strict',
              sequence: {
                actorMargin: 50,
                boxMargin: 10,
                boxTextMargin: 5,
                noteMargin: 10,
                messageMargin: 35,
                mirrorActors: false,
                useMaxWidth: true,
              },
              flowchart: {
                useMaxWidth: true,
                htmlLabels: true,
              },
            });
          } catch (initErr) {
            // ignore init errors if already initialized
          }
        }
        const { svg } = await mermaidModule.render(diagramId, diagram.mermaidCode);
        setSvgContent(svg);
      } catch (error) {
        console.error('Mermaid render error:', error);
        setSvgContent('<p class="text-destructive">Failed to render diagram</p>');
      }
    };

    renderDiagram();
  }, [diagram.mermaidCode, diagramId, viewMode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(diagram.mermaidCode);
    setCopied(true);
    toast({ title: 'Mermaid code copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSVG = () => {
    if (!svgContent) return;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${diagram.title.toLowerCase().replace(/\s+/g, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: 'SVG downloaded' });
  };

  const handleDownloadMD = () => {
    const blob = new Blob([diagram.rawMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${diagram.title.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: 'Markdown downloaded' });
  };

  // Defensive: ensure keyPoints and whenToUse are arrays
  const keyPoints = Array.isArray(diagram.keyPoints) ? diagram.keyPoints : [];
  const whenToUse = Array.isArray(diagram.whenToUse) ? diagram.whenToUse : [];

  return (
    <div className="relative flex gap-4">
      {/* Step indicator with connecting line */}
      <div className="flex flex-col items-center">
        <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0 z-10">
          {stepNumber}
        </div>
        {!isLast && (
          <div className="w-0.5 bg-border flex-1 -mb-4" />
        )}
      </div>

      {/* Card content */}
      <Card className="flex-1 mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <CardTitle className="text-lg">{diagram.title}</CardTitle>
              <CardDescription>{diagram.description}</CardDescription>
            </div>
            <Badge variant="outline" className="shrink-0 gap-1">
              <FileText className="h-3 w-3" />
              Diagram
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* View Mode Toggle */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex bg-muted rounded-lg p-1">
              <Button
                variant={viewMode === 'diagram' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('diagram')}
                className="gap-1"
              >
                <Eye className="h-3 w-3" />
                Diagram
              </Button>
              <Button
                variant={viewMode === 'raw' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('raw')}
                className="gap-1"
              >
                <Code className="h-3 w-3" />
                Mermaid
              </Button>
              <Button
                variant={viewMode === 'markdown' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('markdown')}
                className="gap-1"
              >
                <FileText className="h-3 w-3" />
                Markdown
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="gap-1"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadSVG}
                className="gap-1"
                disabled={!svgContent || viewMode !== 'diagram'}
              >
                <Download className="h-3 w-3" />
                SVG
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadMD}
                className="gap-1"
              >
                <Download className="h-3 w-3" />
                MD
              </Button>
            </div>
          </div>

          {/* Content Area */}
          {viewMode === 'diagram' && (
            <div 
              ref={diagramRef}
              className="diagram-surface bg-card border border-border rounded-lg p-4 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          )}

          {viewMode === 'raw' && (
            <pre className="bg-muted text-foreground p-4 rounded-lg overflow-x-auto text-sm">
              <code>{diagram.mermaidCode}</code>
            </pre>
          )}

          {viewMode === 'markdown' && (
            <pre className="bg-muted text-foreground p-4 rounded-lg overflow-x-auto text-sm whitespace-pre-wrap">
              <code>{diagram.rawMarkdown}</code>
            </pre>
          )}

          {/* Key Points & When to Use */}
          {(keyPoints.length > 0 || whenToUse.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 pt-2 border-t">
              {keyPoints.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Key Points</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {whenToUse.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">When to Use</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {whenToUse.map((use, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DiagramCard;
