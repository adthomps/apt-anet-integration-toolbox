
import React from 'react';
import { useParams } from 'react-router-dom';
import { apiExamples, methodData } from '@/data';
import ApiExampleCard from '@/components/ApiExampleCard';
import MethodTopNav from '@/components/MethodTopNav';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, Code2, Ban } from 'lucide-react';

const ApiExamplesPage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const examples = apiExamples[methodId ?? '']?.examples || [];
  const flow = apiExamples[methodId ?? '']?.flow || '';
  const method = methodData[methodId ?? ''];
  const badgeType = method?.badge?.type;
  const badgeClass =
    badgeType === 'saq-a' ? 'bg-success/10 text-success border-success/30' :
    badgeType === 'saq-aep' ? 'bg-warning/10 text-warning border-warning/30' :
    badgeType === 'api-protocol' ? 'bg-primary/10 text-primary border-primary/30' :
    'bg-muted text-muted-foreground border-muted-foreground/30';
  const BadgeIcon =
    badgeType === 'saq-a' ? ShieldCheck :
    badgeType === 'saq-aep' ? ShieldAlert :
    badgeType === 'api-protocol' ? Code2 : Ban;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <MethodTopNav activeTab="api" />

        {/* Title, Badge, Tags, Description */}
        {method && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{method.name} API Examples</h1>
              <Badge variant="outline" className={`gap-1 ${badgeClass}`}>
                <BadgeIcon className="h-3 w-3" />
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
          </div>
        )}

        {/* API Examples Intro Banner */}
        <div className="mb-2">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex items-center gap-3">
            <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary">
              <span className="text-lg font-bold">&lt;/&gt;</span>
            </span>
            <div>
              <div className="text-sm font-medium">API Examples</div>
              <div className="text-sm text-muted-foreground">Practical request/response examples for {method?.name ?? 'this method'} integration.</div>
            </div>
          </div>
        </div>

        {/* Flow Banner */}
        {flow && (
          <div className="rounded-xl border border-primary/20 bg-primary/10 p-4 mb-4 flex items-center gap-2 shadow-sm">
            <span className="font-semibold text-primary text-base">Flow:</span>
            <span className="text-primary text-base ml-2">{flow}</span>
          </div>
        )}


        {/* API Example Cards */}
        {examples.length === 0 ? (
          <div className="text-muted-foreground">No API examples found for this method.</div>
        ) : (
          <div className="space-y-0">
            {examples.map((example: any, i: number) => (
              <ApiExampleCard key={i} example={example} stepNumber={i + 1} isLast={i === examples.length - 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiExamplesPage;
