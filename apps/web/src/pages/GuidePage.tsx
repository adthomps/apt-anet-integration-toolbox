
import React from 'react';
import { useParams } from 'react-router-dom';
import { guidesContent, methodData } from '@/data';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, BookOpen, Code2, Ban, Users, Wrench, Settings } from 'lucide-react';
import GuideCard from '@/components/GuideCard';
import MethodTopNav from '@/components/MethodTopNav';
import type { ParsedGuide, GuideCategory } from '@/lib/guideParser';

interface CategoryConfig {
  key: GuideCategory;
  label: string;
  subtitle: string;
  Icon: React.ElementType;
  iconClass: string;
  borderClass: string;
  bgClass: string;
}

const CATEGORIES: CategoryConfig[] = [
  {
    key: 'audience',
    label: 'Audience Guides',
    subtitle: 'For merchants, business users, and stakeholders',
    Icon: Users,
    iconClass: 'text-success',
    borderClass: 'border-success/20',
    bgClass: 'bg-success/5',
  },
  {
    key: 'technical',
    label: 'Technical Guides',
    subtitle: 'For developers and integrators',
    Icon: Code2,
    iconClass: 'text-primary',
    borderClass: 'border-primary/20',
    bgClass: 'bg-primary/5',
  },
  {
    key: 'operations',
    label: 'Operations',
    subtitle: 'Troubleshooting, errors, and support',
    Icon: Settings,
    iconClass: 'text-warning',
    borderClass: 'border-warning/20',
    bgClass: 'bg-warning/5',
  },
];

const GuidePage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const guides: ParsedGuide[] = guidesContent[methodId ?? '']?.guides || [];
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

  // Group guides by category
  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    guides: guides.filter(g => g.category === cat.key),
  })).filter(cat => cat.guides.length > 0);

  // Fall back to flat list if nothing categorized (shouldn't happen after parser update)
  const allCategorized = guides.every(g => g.category);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <MethodTopNav activeTab="guides" />

        {/* Title, Badge, Tags, Description */}
        {method && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{method.name} Guides</h1>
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
            {/* Info banner */}
            <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
              <BookOpen className="h-6 w-6 text-primary mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-base text-foreground">Documentation & Guides</div>
                <div className="text-muted-foreground text-sm">
                  Step-by-step documentation for {method.name}, organised by audience and purpose.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Categorised guide sections */}
        {guides.length === 0 ? (
          <div className="text-muted-foreground">No guides found for this method.</div>
        ) : allCategorized && grouped.length > 0 ? (
          <div className="space-y-10">
            {grouped.map(cat => (
              <section key={cat.key}>
                {/* Category header */}
                <div className={`flex items-center gap-3 rounded-lg border ${cat.borderClass} ${cat.bgClass} px-4 py-3 mb-6`}>
                  <cat.Icon className={`h-5 w-5 shrink-0 ${cat.iconClass}`} />
                  <div>
                    <div className="font-semibold text-sm text-foreground">{cat.label}</div>
                    <div className="text-xs text-muted-foreground">{cat.subtitle}</div>
                  </div>
                  <Badge variant="outline" className="ml-auto text-xs">
                    {cat.guides.length} {cat.guides.length === 1 ? 'guide' : 'guides'}
                  </Badge>
                </div>

                {/* Guide cards for this category */}
                <div className="space-y-0">
                  {cat.guides.map((guide, i) => (
                    <GuideCard
                      key={i}
                      guide={guide}
                      stepNumber={i + 1}
                      isLast={i === cat.guides.length - 1}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          /* Fallback: flat list */
          <div className="space-y-0">
            {guides.map((guide, i) => (
              <GuideCard key={i} guide={guide} stepNumber={i + 1} isLast={i === guides.length - 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GuidePage;
