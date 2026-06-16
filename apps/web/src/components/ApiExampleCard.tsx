import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code, Copy, Check, ChevronDown, ChevronUp, AlertTriangle, Lightbulb, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ParsedApiExample, CodeExample } from '@/lib/markdownParser';
import MarkdownRenderer from './MarkdownRenderer';

interface CodeBlockProps {
  code: string;
  label?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, label }) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast({ title: 'Copied to clipboard' });
  };

  return (
    <div className="relative group">
      {label && (
        <div className="text-xs font-medium text-muted-foreground mb-1">{label}</div>
      )}
      <div className="relative">
        <pre className="bg-slate-900 text-slate-100 p-4 pr-20 rounded-lg overflow-x-auto text-sm">
          <code>{code}</code>
        </pre>
        <Button
          variant="outline"
          size="sm"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
};


interface ApiExampleCardProps {
  example: any;
  stepNumber: number;
  isLast: boolean;
}

const ApiExampleCard: React.FC<ApiExampleCardProps> = ({ example, stepNumber, isLast }) => {
  const [expanded, setExpanded] = useState(false);
  const hasCode = !!example.code;
  const hasRichContent = example.sections && Object.keys(example.sections).length > 0;

  // Language color for badge
  const languageColorClass =
    example.language === 'json'
      ? 'bg-green-500/10 text-green-600 border-green-500/30'
      : example.language === 'html'
      ? 'bg-pink-500/10 text-pink-600 border-pink-500/30'
      : example.language === 'xml'
      ? 'bg-purple-500/10 text-purple-600 border-purple-500/30'
      : 'bg-blue-500/10 text-blue-600 border-blue-500/30';

  return (
    <div className="relative flex gap-4 pb-6 last:pb-0">
      {/* Step Number with Connector */}
      <div className="flex flex-col items-center shrink-0">
        <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-md">
          {stepNumber}
        </div>
        {!isLast && (
          <div className="w-0.5 flex-1 bg-border mt-2" />
        )}
      </div>
      {/* Card Content */}
      <Card className="flex-1 shadow-lg border border-border">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-base flex items-center gap-2">
                <Code className="h-4 w-4 text-primary" />
                {example.title}
              </CardTitle>
              <div className="mt-1 text-sm text-muted-foreground">
                <MarkdownRenderer content={example.description} />
              </div>
            </div>
            {example.language && (
              <Badge variant="outline" className={`text-xs px-2 py-1 font-semibold rounded bg-muted/60 border ${languageColorClass}`}>
                {example.language.toUpperCase()}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Code block */}
          {hasCode && <CodeBlock code={example.code} />}
          {/* Rich content sections (if present) */}
          {hasRichContent && (
            <div className="space-y-4">
              {/* When to use */}
              {example.sections.whenToUse && example.sections.whenToUse.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    When to use
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {example.sections.whenToUse.map((item: string, i: number) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Common mistakes */}
              {example.sections.commonMistakes && example.sections.commonMistakes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2 text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                    Common mistakes
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {example.sections.commonMistakes.map((item: string, i: number) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Tips */}
              {example.sections.tips && example.sections.tips.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Tips</div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {example.sections.tips.map((item: string, i: number) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Endpoint */}
              {example.sections.endpoint && (
                <div className="space-y-1">
                  <div className="text-sm font-medium">Endpoint</div>
                  <div className="text-sm text-muted-foreground font-mono bg-muted/50 rounded px-2 py-1 inline-block">
                    {example.sections.endpoint}
                  </div>
                </div>
              )}
              {/* See also */}
              {example.sections.seeAlso && example.sections.seeAlso.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">See also</div>
                  <div className="flex flex-wrap gap-2">
                    {example.sections.seeAlso.map((link: any, i: number) => (
                      <Badge key={i} variant="outline" className="gap-1 text-xs cursor-pointer hover:bg-muted">
                        <ExternalLink className="h-3 w-3" />
                        {link.text}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ApiExampleCard;
