
import React from 'react';
import { useParams } from 'react-router-dom';
import { guidesContent, methodData } from '@/data';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, BookOpen } from 'lucide-react';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import GuideCard from '@/components/GuideCard';
import MethodTopNav from '@/components/MethodTopNav';
import { Card, CardContent } from '@/components/ui/card';
import RelatedReferenceLinks from '@/components/RelatedReferenceLinks';
// ...existing code...


const GuidePage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const guides = guidesContent[methodId ?? '']?.guides || [];
  const method = methodData[methodId ?? ''];
  const isSaqA = method?.badge?.type === 'saq-a';

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <MethodTopNav activeTab="guides" />

        {/* Title, Badge, Tags, Description */}
        {method && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{method.name} Guides</h1>
              <Badge
                variant="outline"
                className={`gap-1 ${isSaqA ? 'bg-success/10 text-success border-success/30' : 'bg-warning/10 text-warning border-warning/30'}`}
              >
                {isSaqA ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                {method.badge.text}
              </Badge>
            </div>
            <p className="text-muted-foreground max-w-2xl">{method.description}</p>
            {method.tags && (
              <div className="flex gap-2 pt-2">
                {method.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
            {/* Documentation & Guides info card */}
            <div className="w-full">
              <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
                <BookOpen className="h-6 w-6 text-primary mt-1" />
                <div>
                  <div className="font-semibold text-base text-foreground">Documentation & Guides</div>
                  <div className="text-muted-foreground text-base">Step-by-step documentation to help you understand and implement AcceptJS.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <RelatedReferenceLinks methodId={methodId} />

        {/* Guide Cards */}
        {guides.length === 0 ? (
          <div className="text-muted-foreground">No guides found for this method.</div>
        ) : (
          <div className="space-y-0">
            {guides.map((guide: any, i: number) => (
              <GuideCard
                key={i}
                guide={guide}
                stepNumber={i + 1}
                isLast={i === guides.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GuidePage;
