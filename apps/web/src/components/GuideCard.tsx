import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import type { ParsedGuide } from '@/lib/guideParser';
import MarkdownRenderer from './MarkdownRenderer';

interface GuideCardProps {
  guide: ParsedGuide;
  stepNumber: number;
  isLast: boolean;
}

const GuideCard: React.FC<GuideCardProps> = ({ guide, stepNumber, isLast }) => {
  const [expanded, setExpanded] = useState(false);
  const hasContent = guide.rawMarkdown && guide.rawMarkdown.trim().length > 0;
  const isPlaceholder = guide.rawMarkdown?.trim() === 'Content coming soon.';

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
      <Card className="min-w-0 flex-1">
        <CardHeader className="pb-2">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base flex items-start gap-2">
                <BookOpen aria-hidden className="h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 break-words">{guide.title}</span>
              </CardTitle>
              {!expanded && guide.description && (
                <CardDescription className="mt-1 line-clamp-2">
                  {guide.description}
                </CardDescription>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hasContent && !isPlaceholder && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(!expanded)}
                  className="scroll-mt-20 gap-1 text-xs"
                  aria-expanded={expanded}
                >
                  {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  {expanded ? 'Collapse' : 'Expand'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        {expanded && (
          <CardContent className="pt-0">
            {hasContent ? (
              isPlaceholder ? (
                <p className="text-sm text-muted-foreground italic">
                  Content coming soon.
                </p>
              ) : (
                <MarkdownRenderer content={guide.rawMarkdown} />
              )
            ) : (
              <p className="text-sm text-muted-foreground italic">
                Content coming soon.
              </p>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default GuideCard;
