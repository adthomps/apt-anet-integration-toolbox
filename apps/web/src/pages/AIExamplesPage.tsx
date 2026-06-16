
import React from 'react';
import { useParams } from 'react-router-dom';
import { aiPromptsContent, methodData } from '@/data';
import AIPromptCard from '@/components/AIPromptCard';
import MethodTopNav from '@/components/MethodTopNav';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, Bot } from 'lucide-react';

const AIExamplesPage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const prompts = aiPromptsContent[methodId ?? '']?.prompts || [];
  const method = methodData[methodId ?? ''];
  const isSaqA = method?.badge?.type === 'saq-a';

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <MethodTopNav activeTab="ai" />

        {/* Title, Badge, Tags, Description */}
        {method && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{method.name} AI Examples</h1>
              <Badge
                variant="outline"
                className={`gap-1 ${isSaqA ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}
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
            {/* AI Examples & Prompts info card */}
            <div className="w-full mt-4">
              <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <Bot className="h-6 w-6 text-blue-500 mt-1" />
                <div>
                  <div className="font-semibold text-base text-foreground">AI Examples & Prompts</div>
                  <div className="text-muted-foreground text-base">Curated prompt templates and AI integration examples for Accept Suite. Use these to accelerate your LLM, Copilot, or automation projects.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {prompts.length === 0 ? (
          <div className="text-muted-foreground">No AI prompts found for this method.</div>
        ) : (
          <div className="space-y-8">
            {prompts.map((prompt: any, i: number) => (
              <AIPromptCard key={i} prompt={prompt} stepNumber={i + 1} isLast={i === prompts.length - 1} rawMarkdown={prompt.rawMarkdown || ''} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIExamplesPage;
