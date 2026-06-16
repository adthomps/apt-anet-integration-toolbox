import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, ChevronDown, ChevronUp, AlertTriangle, Lightbulb, ExternalLink, Bot, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ParsedAIPrompt } from '@/lib/aiPromptParser';
import MarkdownRenderer from './MarkdownRenderer';

interface AIPromptCardProps {
  prompt: ParsedAIPrompt;
  stepNumber: number;
  isLast: boolean;
  rawMarkdown: string;
}

const AIPromptCard: React.FC<AIPromptCardProps> = ({ prompt, stepNumber, isLast, rawMarkdown }) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const hasRichContent = prompt.sections && Object.keys(prompt.sections).length > 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(rawMarkdown);
    setCopied(true);
    toast({ title: 'Prompt copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative flex gap-4 pb-6 last:pb-0">
      {/* Step Number with Connector */}
      <div className="flex flex-col items-center shrink-0">
        <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
          {stepNumber}
        </div>
        {!isLast && (
          <div className="w-0.5 flex-1 bg-border mt-2" />
        )}
      </div>
      
      {/* Card Content */}
      <Card className="flex-1">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                {prompt.title}
              </CardTitle>
              <CardDescription className="mt-1">
                <MarkdownRenderer content={prompt.description} />
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={handleCopy}
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              {hasRichContent && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(!expanded)}
                  className="gap-1 text-xs"
                >
                  {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  {expanded ? 'Less' : 'More'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Expanded Rich Content */}
          {expanded && prompt.sections && (
            <div className="space-y-4 pb-4 border-b">
              {/* You must */}
              {prompt.sections.youMust && prompt.sections.youMust.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    You must
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {prompt.sections.youMust.map((item, i) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Hard rules */}
              {prompt.sections.hardRules && prompt.sections.hardRules.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-4 w-4" />
                    Hard rules
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {prompt.sections.hardRules.map((item, i) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Tips */}
              {prompt.sections.tips && prompt.sections.tips.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-yellow-600" />
                    Tips
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {prompt.sections.tips.map((item, i) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Common mistakes */}
              {prompt.sections.commonMistakes && prompt.sections.commonMistakes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium flex items-center gap-2 text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                    Common mistakes
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {prompt.sections.commonMistakes.map((item, i) => (
                      <li key={i} className="list-disc"><MarkdownRenderer content={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* See also */}
              {prompt.sections.seeAlso && prompt.sections.seeAlso.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">See also</div>
                  <div className="flex flex-wrap gap-2">
                    {prompt.sections.seeAlso.map((link, i) => (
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
          
          {/* Placeholder for empty content */}
          {!hasRichContent && !prompt.description && (
            <div className="text-sm text-muted-foreground italic">
              Content coming soon.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AIPromptCard;
