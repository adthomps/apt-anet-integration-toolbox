
import React from 'react';
import { useParams } from 'react-router-dom';
import { methodContent } from '@/content';
import { methodData } from '@/data';
import { parseDiagramsFromMarkdown } from '@/lib/diagramParser';
import MethodTopNav from '@/components/MethodTopNav';
import { Badge } from '@/components/ui/badge';
import { Share2 } from 'lucide-react';
import { getBadgeClass, getBadgeIcon } from '@/lib/badge';
import DiagramCard from '@/components/DiagramCard';
import FlowWalkthrough from '@/components/FlowWalkthrough';
import { acceptHostedFlow } from '@/data/flows/acceptHosted';
import { acceptJsFlow } from '@/data/flows/acceptJs';

const DiagramsPage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const diagramsRaw = methodContent[methodId ?? '']?.diagrams || [];
  const diagrams = parseDiagramsFromMarkdown(diagramsRaw);
  const method = methodData[methodId ?? ''];
  const badgeType = method?.badge?.type;
  const badgeClass = getBadgeClass(badgeType);
  const BadgeIcon = getBadgeIcon(badgeType);
  const flow = methodId === 'accepthosted' ? acceptHostedFlow : methodId === 'acceptjs' ? acceptJsFlow : undefined;

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto min-w-0 space-y-6">
        <MethodTopNav activeTab="diagrams" />

        {/* Title, Badge, Tags, Description */}
        {method && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{method.name} Diagrams</h1>
              <Badge variant="outline" className={`gap-1 ${badgeClass}`}>
                <BadgeIcon className="h-3 w-3" />
                {method.badge.text}
              </Badge>
            </div>
            <p className="text-muted-foreground max-w-2xl">{method.description}</p>
            {method.tags && (
              <div className="flex gap-2 flex-wrap pt-2">
                {method.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
            {/* Integration Diagrams info card */}
            <div className="w-full mt-4">
              <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
                <Share2 className="h-6 w-6 text-primary mt-1" />
                <div>
                  <div className="font-semibold text-base text-foreground">Integration Diagrams</div>
                  <div className="text-muted-foreground text-base">Visualize the payment flow and integration steps for {method.name}. Use these diagrams to understand architecture and data movement.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {flow && <FlowWalkthrough key={methodId} flow={flow} />}

        {diagrams.length === 0 ? (
          <div className="text-muted-foreground">No diagrams found for this method.</div>
        ) : (
          <div className="space-y-0">
            {diagrams.map((diagram, i) => (
              <DiagramCard
                key={i}
                diagram={diagram}
                stepNumber={i + 1}
                isLast={i === diagrams.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default DiagramsPage;
