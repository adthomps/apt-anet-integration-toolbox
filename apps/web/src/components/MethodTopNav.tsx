import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, BookOpen, Code, Sparkles, GitBranch, Monitor } from 'lucide-react';
import { methodData } from '@/data';
import { apiExamples, aiPromptsContent } from '@/data/content';
import { methodContent } from '@/content';

interface MethodTopNavProps {
  activeTab: 'overview' | 'guides' | 'api' | 'ai' | 'diagrams' | 'demo';
}

const tabConfig = [
  { key: 'overview', label: 'Overview', icon: FileText, path: '/overview/' },
  { key: 'guides', label: 'Guides', icon: BookOpen, path: '/guides/' },
  { key: 'api', label: 'API Examples', icon: Code, path: '/api/' },
  { key: 'ai', label: 'AI Examples', icon: Sparkles, path: '/ai/' },
  { key: 'diagrams', label: 'Diagrams', icon: GitBranch, path: '/diagrams/' },
  { key: 'demo', label: 'Demo', icon: Monitor, path: '/demo/' },
];

function contentLength(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === 'object') return Object.values(value).length;
  return 0;
}

const MethodTopNav: React.FC<MethodTopNavProps> = ({ activeTab }) => {
  const { methodId } = useParams<{ methodId: string }>();
  const key = methodId ?? '';

  const method = methodData[key];
  const hasDemo = method ? method.hasDemo !== false : true;

  // Only show a tab when the method actually has content for it — an empty
  // "No API examples found for this method" page is a documentation gap, not
  // a real view, so the tab for it is hidden rather than shown broken.
  const tabAvailability: Record<string, boolean> = {
    overview: true,
    guides: true,
    api: contentLength(apiExamples[key]?.examples) > 0,
    ai: contentLength(aiPromptsContent[key]?.prompts) > 0,
    diagrams: contentLength(methodContent[key]?.diagrams) > 0,
    demo: hasDemo,
  };

  const visibleTabs = tabConfig.filter((t) => tabAvailability[t.key] !== false);

  return (
    <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6">
      <Button asChild variant="ghost" size="sm" className="gap-1 -ml-2">
        <Link to="/">
          <ArrowLeft aria-hidden className="h-4 w-4" />
          All methods
        </Link>
      </Button>
      {methodId && (
        <nav aria-label={`${method?.name ?? 'Method'} sections`} className="max-w-full overflow-x-auto">
          <div className="flex bg-muted rounded-lg p-1 w-max">
            {visibleTabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Button
                  key={tab.key}
                  asChild
                  variant={active ? 'secondary' : 'ghost'}
                  size="sm"
                  className="rounded-md gap-1"
                >
                  <Link to={`${tab.path}${methodId}`} aria-current={active ? 'page' : undefined}>
                    <tab.icon aria-hidden className="h-3 w-3" />
                    {tab.label}
                  </Link>
                </Button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};

export default MethodTopNav;
