import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ShieldCheck, ShieldAlert, ArrowRight, Ban, Code, Copy, Check, Sparkles, FileText, Clipboard, BookOpen, GitBranch, Monitor } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { methodData, apiExamples, aiStarterContent, aiPromptsContent, guidesContent } from '@/data';
import { methodContent } from '@/content';
import { parseDiagramsFromMarkdown } from '@/lib/diagramParser';
import ApiExampleCard from './ApiExampleCard';
import AIPromptCard from './AIPromptCard';
import GuideCard from './GuideCard';
import DiagramCard from './DiagramCard';

// Props for MethodDetailPage component
interface MethodDetailPageProps {
  method: string;
  onBack: () => void;
  onDemo: () => void;
  initialTab?: 'overview' | 'guides' | 'api' | 'ai' | 'diagrams';
}

type TabType = 'overview' | 'guides' | 'api' | 'ai' | 'diagrams' | 'demo';

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast({ title: 'Copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-2 right-2 h-8 gap-1 text-xs"
        onClick={handleCopy}
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
};

// AI Starter Content Component
const AIStarterContent: React.FC<{ method: string }> = ({ method }) => {
  const { toast } = useToast();
  const [copiedAll, setCopiedAll] = useState(false);
  
  const aiData = aiPromptsContent[method];
  const rawPrompts = methodContent[method]?.aiPrompts || [];
  
  if (!aiData || aiData.prompts.length === 0) {
    // Fallback to legacy content if no new prompts
    const legacyData = aiStarterContent[method];
    if (!legacyData) return null;
    
    return (
      <>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium">AI-Ready Implementation Guide</p>
                <p className="text-sm text-muted-foreground">
                  Copy the prompt template and technical specs below to use with your favorite AI assistant.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Prompt Template
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm whitespace-pre-wrap">
              <code>{legacyData.prompt}</code>
            </pre>
          </CardContent>
        </Card>
      </>
    );
  }

  const handleCopyAll = () => {
    const combined = rawPrompts.join('\n\n---\n\n');
    navigator.clipboard.writeText(combined);
    setCopiedAll(true);
    toast({ title: 'All prompts copied to clipboard' });
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <>
      {/* Intro Banner */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium">AI-Ready Implementation Prompts</p>
              <p className="text-sm text-muted-foreground">
                Copy these prompts to use with your favorite AI assistant (ChatGPT, Claude, Copilot, etc.) to get expert guidance on your integration.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Copy All Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleCopyAll}
          className="gap-2"
        >
          {copiedAll ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
          {copiedAll ? 'Copied!' : 'Copy All Prompts'}
        </Button>
      </div>

      {/* AI Prompt Cards */}
      <div className="space-y-0">
        {aiData.prompts.map((prompt, index) => (
          <AIPromptCard
            key={index}
            prompt={prompt}
            stepNumber={index + 1}
            isLast={index === aiData.prompts.length - 1}
            rawMarkdown={rawPrompts[index] || ''}
          />
        ))}
      </div>

      {/* Tips Card */}
      <Card className="bg-muted/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Tips for Best Results</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              <span>Start with the Project Assistant prompt for initial setup guidance</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              <span>Use the Jumpstart Add-on to quickly scaffold your integration</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              <span>When you hit issues, use the Troubleshooter prompt for debugging help</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              <span>Always test in sandbox environment before switching to production</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
};

const MethodDetailPage: React.FC<MethodDetailPageProps> = ({ method, onBack, onDemo, initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const data = methodData[method];
  const apiData = apiExamples[method];

  if (!data) return null;

  const isSaqA = data.badge.type === 'saq-a';

  const handleTabChange = (tab: TabType) => {
    if (tab === 'demo') {
      onDemo();
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          {/* Top row: Back button and Tab Navigation */}
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 -ml-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {/* Tab Navigation - Top Right */}
            <div className="flex bg-muted rounded-lg p-1 shrink-0">
              <Button
                variant={activeTab === 'overview' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleTabChange('overview')}
                className="rounded-md gap-1"
              >
                <FileText className="h-3 w-3" />
                Overview
              </Button>
              <Button
                variant={activeTab === 'guides' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleTabChange('guides')}
                className="rounded-md gap-1"
              >
                <BookOpen className="h-3 w-3" />
                Guides
              </Button>
              <Button
                variant={activeTab === 'api' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleTabChange('api')}
                className="rounded-md gap-1"
              >
                <Code className="h-3 w-3" />
                API Examples
              </Button>
              <Button
                variant={activeTab === 'ai' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleTabChange('ai')}
                className="rounded-md gap-1"
              >
                <Sparkles className="h-3 w-3" />
                AI Starter
              </Button>
              <Button
                variant={activeTab === 'diagrams' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleTabChange('diagrams')}
                className="rounded-md gap-1"
              >
                <GitBranch className="h-3 w-3" />
                Diagrams
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleTabChange('demo')}
                className="rounded-md gap-1"
              >
                <Monitor className="h-3 w-3" />
                Demo
              </Button>
            </div>
          </div>

          {/* Title and Description */}
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">
                {data.name}
                {activeTab === 'api' && ' – API Examples'}
              </h1>
              <Badge 
                variant="outline" 
                className={`gap-1 ${isSaqA ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}
              >
                {isSaqA ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                {data.badge.text}
              </Badge>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              {activeTab === 'guides'
                ? `Step-by-step documentation for ${data.name} integration.`
                : activeTab === 'api' 
                  ? `Practical request/response examples for ${data.name} integration.`
                  : activeTab === 'ai'
                    ? `AI-ready prompts and specs to jumpstart your ${data.name} implementation.`
                    : activeTab === 'diagrams'
                      ? `Visual workflow diagrams for ${data.name} integration architecture.`
                      : data.description
              }
            </p>
            {activeTab === 'overview' && (
              <div className="flex gap-2 pt-2">
                  {data.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
            )}
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* How It Works Banner */}
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 flex-wrap">
                  {data.howItWorks.steps.map((step, index) => (
                    <React.Fragment key={index}>
                      {step.label ? (
                        <div className="flex items-center gap-2 text-sm">
                          <step.icon className="h-4 w-4 text-primary" />
                          <span>{step.label}</span>
                        </div>
                      ) : (
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Integration Architecture (Combined) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Integration Architecture</CardTitle>
                <CardDescription>{data.integrationArchitecture.dataFlow}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Flow Diagram */}
                <div className="bg-muted/50 rounded-lg p-4">
                  <code className="text-sm text-primary font-medium">
                    {data.integrationArchitecture.flow}
                  </code>
                </div>
                
                {/* Components & Steps Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Architecture Components */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-foreground">Components</h4>
                    <div className="grid gap-2">
                      {data.integrationArchitecture.components.map((component, index) => (
                        <div key={index} className="bg-background border rounded-lg p-3 flex items-start gap-3">
                          <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                            <component.icon className="h-4 w-4 text-primary" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-medium text-sm">{component.name}</div>
                            <div className="text-xs text-muted-foreground">{component.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Implementation Steps */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-foreground">Implementation Steps</h4>
                    <ol className="space-y-2 text-sm text-muted-foreground">
                      {data.integrationDetails.map((step, index) => (
                        <li key={index} className="flex gap-2">
                          <span className="text-primary font-medium shrink-0">{index + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
                
                {/* Supported Payment Types */}
                <div className="flex items-center gap-3 pt-2 border-t">
                  <span className="text-sm font-medium text-muted-foreground">Supports:</span>
                  <div className="flex gap-2 flex-wrap">
                    {data.integrationArchitecture.supports.map(item => (
                      <Badge key={item} variant="outline" className={`text-xs ${isSaqA ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}>
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Grid */}
            <div className="grid md:grid-cols-2 gap-6">

              {/* Available Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Available Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {data.availableOptions.map((option, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>{option}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Best Use Cases */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Best Use Cases</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {data.bestUseCases.map((useCase, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span>{useCase}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Security & Compliance */}
            <Card className={data.warnings.length > 0 ? 'border-amber-500/20' : ''}>
              <CardHeader>
                <CardTitle className="text-base">Security & Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {data.securityCompliance.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Warnings (if any) */}
            {data.warnings.length > 0 && (
              <Card className="bg-amber-500/5 border-amber-500/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2 text-amber-600">
                    <Ban className="h-4 w-4" />
                    Do Not Do This
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {data.warnings.map((warning, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-amber-600">•</span>
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {activeTab === 'api' && (
          <>
            {/* Flow Banner */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-primary">Flow:</span>
                  <span className="text-muted-foreground">{apiData?.flow}</span>
                </div>
              </CardContent>
            </Card>

            {/* API Examples with Step Indicators */}
            <div className="relative">
              {apiData?.examples.map((example, index) => (
                <ApiExampleCard
                  key={index}
                  example={example}
                  stepNumber={index + 1}
                  isLast={index === (apiData?.examples.length ?? 0) - 1}
                />
              ))}
            </div>
          </>
        )}

        {activeTab === 'guides' && (
          <>
            {/* Guides Intro Banner */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Documentation & Guides</p>
                    <p className="text-sm text-muted-foreground">
                      Step-by-step documentation to help you understand and implement {data.name}.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guide Cards */}
            <div className="space-y-0">
              {guidesContent[method]?.guides.map((guide, index) => (
                <GuideCard
                  key={index}
                  guide={guide}
                  stepNumber={index + 1}
                  isLast={index === (guidesContent[method]?.guides.length ?? 0) - 1}
                />
              ))}
            </div>
          </>
        )}

        {activeTab === 'ai' && (
          <AIStarterContent method={method} />
        )}

        {activeTab === 'diagrams' && (
          <>
            {/* Diagrams Intro Banner */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <GitBranch className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Integration Flow Diagrams</p>
                    <p className="text-sm text-muted-foreground">
                      Visual workflow diagrams showing how {data.name} integrates with your application. Download as SVG or Markdown.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Diagram Cards */}
            <div className="space-y-0">
              {(() => {
                const rawDiagrams = methodContent[method]?.diagrams || [];
                const parsedDiagrams = parseDiagramsFromMarkdown(rawDiagrams);
                return parsedDiagrams.map((diagram, index) => (
                  <DiagramCard
                    key={index}
                    diagram={diagram}
                    stepNumber={index + 1}
                    isLast={index === parsedDiagrams.length - 1}
                  />
                ));
              })()}
            </div>
          </>
        )}

        {activeTab === 'demo' && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">
                {data.name} Demo
              </h1>
              <Badge
                variant="outline"
                className={`gap-1 ${isSaqA ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}
              >
                {isSaqA ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                {data.badge.text}
              </Badge>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              {`Interactive demo for ${data.name} integration. Test payment flows and debug in sandbox mode.`}
            </p>
            {data.tags && (
              <div className="flex gap-2 pt-2">
                {data.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MethodDetailPage;
