import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, BookOpen, Code, Sparkles, GitBranch, Monitor } from 'lucide-react';
import { methodData, apiExamples, aiPromptsContent } from '@/data';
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
  const navigate = useNavigate();
  const { methodId } = useParams<{ methodId: string }>();
  const key = methodId ?? '';

  const method = methodData[key];
  const hasDemo = method ? (method as any).hasDemo !== false : true;

  // Only show a tab when the method actually has content for it — an empty
  // "No API examples found for this method" page is a documentation gap, not
  // a real view, so the button for it is hidden rather than shown broken.
  const hasApiExamples = contentLength(apiExamples[key]?.examples) > 0;
  const hasAiExamples = contentLength(aiPromptsContent[key]?.prompts) > 0;
  const hasDiagrams = contentLength(methodContent[key]?.diagrams) > 0;

  const tabAvailability: Record<string, boolean> = {
    overview: true,
    guides: true,
    api: hasApiExamples,
    ai: hasAiExamples,
    diagrams: hasDiagrams,
    demo: hasDemo,
  };

  const visibleTabs = tabConfig.filter(t => tabAvailability[t.key] !== false);

  const handleTab = (tab: string) => {
    if (!methodId) return;
    if (tab === 'demo') {
      navigate(`/demo/${methodId}`);
    } else {
      navigate(`${tabConfig.find(t => t.key === tab)?.path}${methodId}`);
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-1 -ml-2">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      <div className="flex bg-muted rounded-lg p-1 shrink-0">
        {visibleTabs.map(tab => (
          <Button
            key={tab.key}
            variant={activeTab === tab.key ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => handleTab(tab.key)}
            className="rounded-md gap-1"
          >
            <tab.icon className="h-3 w-3" />
            {tab.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default MethodTopNav;
