import React, { useEffect, useState, useCallback } from 'react';
import { Markdown } from '@/lib/markdown';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import CopyButton from '@/components/ui/copy-button';

interface Props { method: string }

const AIStarterContent: React.FC<Props> = ({ method }) => {
  const [content, setContent] = useState<{ prompt?: string; specs?: string }>({ prompt: '', specs: '' });
  const [aiList, setAiList] = useState<Array<{ id: string; path?: string; title: string; displayTitle?: string; fullTitle?: string }>>([]);
  const [selectedAiId, setSelectedAiId] = useState<string | null>(null);
  

  // Friendly display name for the method
  const getDisplayName = (m?: string) => {
    if (!m) return 'this method';
    const key = m.toLowerCase();
    const map: Record<string, string> = {
      acceptui: 'AcceptUI',
      accepthosted: 'Accept Hosted',
      acceptjs: 'AcceptJS',
      acceptcustomer: 'Accept Customer',
    };
    return map[key] || m;
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Prefer ai-prompts exported from src/content/<method>/index.ts
        const contentMod = await import(`../content/${method}/index.ts`);
        if (contentMod && contentMod.aiPrompts && contentMod.aiPrompts.length) {
          const list = await Promise.all((contentMod.aiPrompts as any[]).map(async (a) => {
              try {
                const md = await a.load();
                const txt = md && (md.default ?? md);
                let title = a.id || a.path || '';
                if (txt) {
                  const fmMatch = String(txt).match(/^\s*---\s*([\s\S]*?)\s*---/);
                  if (fmMatch) {
                    const fm = fmMatch[1];
                    const t = fm.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|([^\n]+))/m);
                    if (t) title = (t[1] || t[2] || t[3] || title).trim();
                  }
                }
                return { id: a.id || a.path || title, path: a.path, title };
              } catch (e) {
                return { id: a.id || a.path || '', path: a.path, title: String(a.id || a.path).split('/').pop() };
              }
            }));

            // short label generator
            const shortLabel = (s?: string) => {
              const st = (s || '').toLowerCase();
              if (st.includes('starter') || st.includes('prompt')) return 'Starter';
              if (st.includes('spec')) return 'Specs';
              if (st.includes('template')) return 'Template';
              if (st.includes('example')) return 'Example';
                 const parts = String(s || '').split(new RegExp('[/_.\\s-]+')).filter(Boolean);
              const last = parts.length ? parts[parts.length - 1] : String(s || 'Prompt');
              return String(last).replace(/(^|\s)\S/, (m) => m.toUpperCase());
            };

            // Build display titles and ensure uniqueness (fallback to filename if titles duplicate)
            const preliminary = list.map(i => ({ ...i, displayTitle: shortLabel(i.title || i.id || i.path), fullTitle: i.title || i.id || i.path }));
            const counts: Record<string, number> = {};
            for (const d of preliminary) counts[d.displayTitle] = (counts[d.displayTitle] || 0) + 1;
            const display = preliminary.map(d => {
              let title = d.displayTitle;
              // Prefer semantic names when possible
              const raw = (d.fullTitle || d.id || d.path || '').toString().toLowerCase();
              if (/assistant/.test(raw)) title = 'Assistant';
              else if (/addon|project|jumpstart/.test(raw)) title = 'Addon';
              else if (/troubleshoot|troubleshooter|debugger/.test(raw)) title = 'Troubleshooter';

              if (counts[d.displayTitle] > 1) {
                // use filename (last path segment) as a clearer fallback
                  const parts = String(d.id || d.path || d.fullTitle).split(new RegExp('[\\/]')).filter(Boolean);
                  const basename = parts.length ? parts[parts.length - 1].replace(/\.md$/i, '') : d.displayTitle;
                return { ...d, displayTitle: shortLabel(basename), fullTitle: d.fullTitle };
              }
              return { ...d, displayTitle: title, fullTitle: d.fullTitle };
            });
            if (mounted) {
              setAiList(display as any);
              if (display.length) setSelectedAiId(display[0].id);
            }
        }
      } catch (e) {
        // ignore import errors — no fallback; rely on content files only
      }
    })();
    return () => { mounted = false; };
  }, [method]);

  // load selected AI markdown when selectedAiId changes (prefer content module entries)
  useEffect(() => {
    if (!selectedAiId) return;
    let cancelled = false;
    (async () => {
      try {
        // clear current content while loading a new selection to avoid showing stale text
        if (!cancelled) setContent({ prompt: '', specs: '' });
        const contentMod = await import(`../content/${method}/index.ts`);
        if (contentMod && contentMod.aiPrompts && contentMod.aiPrompts.length) {
          const entry = (contentMod.aiPrompts as any[]).find((x: any) => (x.id === selectedAiId || x.path?.endsWith(selectedAiId) || (x.id || x.path || '').toString() === selectedAiId));
            if (entry) {
              const md = await entry.load();
              const text = md && (md.default ?? md);
              if (!cancelled && text) {
                // set the combined content so existing parsing/extraction logic can run
                setContent({ prompt: String(text), specs: '' });
                return;
              }
          }
        }
      } catch (e) {
        // ignore — if import fails, do nothing
      }
    })();
    return () => { cancelled = true; };
  }, [selectedAiId, method]);
  const [docPrompt, setDocPrompt] = useState<string | null>(null);
  const [docSpecs, setDocSpecs] = useState<string | null>(null);
  const [docTips, setDocTips] = useState<string | null>(null);
  const [parsedSectionsState, setParsedSectionsState] = useState<Record<string, string> | null>(null);
  const [extractedState, setExtractedState] = useState<{ prompt: string; specs: string; tips: string } | null>(null);

  const SnippetCard: React.FC<{ title: string; description?: string; md: string | null; textFallback?: string }> = ({ title, description, md, textFallback }) => (
    <Card className="relative">
      <div className="absolute right-3 top-3 z-10">
        <CopyButton text={textFallback || (md || '')} />
      </div>
      <CardHeader>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {description && <CardDescription className="text-sm">{description}</CardDescription>}
        </div>
      </CardHeader>
          <CardContent>
        <div>
          <div className="prose prose-sm max-w-none break-words bg-muted/5 p-3 rounded">
            {/* Strip a leading H1/H2 from docs so the card title doesn't duplicate the content's top heading */}
            {(() => {
              const raw = md || (textFallback || '');
              const processed = typeof raw === 'string' ? raw.replace(/^\s*#{1,2}\s.*(?:\r?\n)+/, '') : raw;
              return <Markdown>{processed}</Markdown>;
            })()}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Helper: resolve a section from parsed sections or fallback sources
  const resolveSectionText = (
    parsed: Record<string, string> | null,
    keys: string[],
    ...fallbacks: Array<string | null | undefined>
  ) => {
    if (parsed) {
      for (const k of keys) {
        const key = (k || '').toLowerCase().trim();
        if (!key) continue;
        if (parsed[key]) return parsed[key];
        const compact = key.replace(/\s+/g, '');
        if (parsed[compact]) return parsed[compact];
        const normalized = key.replace(/[^\w\s]/g, '').trim().toLowerCase();
        if (parsed[normalized]) return parsed[normalized];
      }
    }
    for (const f of fallbacks) {
      if (f) return f;
    }
    return '';
  };

  // simple markdown section parser
  const parseSections = useCallback((md: string | null) => {
    if (!md) return null;
    // Remove YAML front-matter if present so headings are parsed correctly
    const cleaned = md.replace(/^---[\s\S]*?---\s*/m, '');
    const sections: Record<string, string> = {};
    const lines = cleaned.split(/\r?\n/);
    let current = 'body';
    let buffer: string[] = [];

    const pushBuffer = (cur: string) => {
      if (!buffer.length) return;
      const text = buffer.join('\n').trim();
      const key = (cur || 'body').toLowerCase();
      // store the raw heading key — prefer the first occurrence to avoid later duplicates overwriting earlier content
      if (!sections[key]) sections[key] = text;
      // also store a normalized key (strip em-dash suffixes and punctuation)
      const normalized = cur
        // strip anything after em dash, en dash, or hyphen when present
        .replace(/\s*[—–-].*$/u, '')
        .replace(/[^\w\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      if (normalized && normalized !== key && !sections[normalized]) sections[normalized] = text;
      // and a compact key without spaces to support lookups like 'projectstarter'
      const compact = normalized.replace(/\s+/g, '');
      if (compact && compact !== normalized && !sections[compact]) sections[compact] = text;
      // additionally, if heading is of the form "Left — Right" or "Left - Right", store the right side and "left right"
      const parts = cur.split(/\s*[—–-]\s*/u);
      if (parts.length > 1) {
        const left = parts[0].trim().toLowerCase();
        const right = parts.slice(1).join(' ').trim().toLowerCase();
        const rightNorm = right.replace(/[^\w\s]/gu, '').replace(/\s+/g, ' ').trim();
        const joined = `${left} ${rightNorm}`.replace(/\s+/g, ' ').trim();
        if (rightNorm && !sections[rightNorm]) sections[rightNorm] = text;
        if (joined && !sections[joined]) sections[joined] = text;
      }
    };

    for (const line of lines) {
      // Treat H1/H2 as section separators; keep H3+ as subsection content
      const m = line.match(/^#{1,2}\s*(.+)/);
      if (m) {
        pushBuffer(current);
        current = m[1].toLowerCase().trim();
        buffer = [];
      } else {
        buffer.push(line);
      }
    }
    pushBuffer(current);
    return sections;
  }, []);

  // Fallback: extract a section by matching an H2 that contains a keyword (case-insensitive)
  const extractSectionByHeading = useCallback((md: string | null, keywords: string[]) => {
    if (!md) return '';
    const cleaned = md.replace(/^---[\s\S]*?---\s*/m, '');
    // Build a regex that matches an H2 where the heading line contains any keyword, properly escaping backslashes
    const kw = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      const headingRe = new RegExp(`(^|\\n)##\\s*[^\\n]*(${kw})[^\\n]*\\n`, 'i');
    const m = headingRe.exec(cleaned);
    if (!m || m.index == null) return '';
    const start = m.index + (m[1] ? m[1].length : 0);
    // Find the next H2 after start
    const rest = cleaned.slice(start + (m[0].length - (m[1] ? m[1].length : 0)));
    const nextH2 = /(\n)##\s+/g; // search within rest
    const n = nextH2.exec(rest);
    const endOffset = n ? n.index + (m[0].length - (m[1] ? m[1].length : 0)) : cleaned.length - start;
    const section = cleaned.slice(start, start + endOffset).trim();
    // Strip the leading H2 heading line to avoid duplicating card title
    const out = section.replace(/^##\s*[^\n]*\n/, '').trim();
    return out;
  }, []);

  // Convenience: attempt to extract prompt/specs/tips explicitly from combined markdown
  const extractPromptSpecsTips = useCallback((md: string | null) => {
    if (!md) return { prompt: '', specs: '', tips: '' };
      const prompt = extractSectionByHeading(md, ['prompt']) || '';
      let specs = extractSectionByHeading(md, ['specs']) || '';
      const tips = extractSectionByHeading(md, ['tips', 'tips for best results', 'best results']) || '';
    // If prompt is empty, as a last resort take everything up to the specs heading
    let finalPrompt = prompt;
    if (!finalPrompt) {
      const m = md.match(/(^|\n)##\s*[^\n]*\b(specs?)\b[^\n]*\n/i);
      if (m && m.index != null) {
        const start = 0;
        const end = m.index;
        const candidate = md.slice(start, end).replace(/^#.*\n/, '').trim();
        if (candidate) finalPrompt = candidate;
      }
    }

    // Final fallback: if there's still no explicit prompt, use the whole cleaned document
    if (!finalPrompt) {
      const cleaned = md.replace(/^---[\s\S]*?---\s*/m, '').replace(/^#.*\n/, '').trim();
      if (cleaned) finalPrompt = cleaned;
    }

    // If specs are empty, support a simple document separator (`--`) to split prompt vs specs
    if (!specs) {
      const sepMatch = md.match(/\n--\s*\n/);
      if (sepMatch && sepMatch.index != null) {
        const sepIdx = sepMatch.index;
        const before = md.slice(0, sepIdx).replace(/^#.*\n/, '').trim();
        const after = md.slice(sepIdx + sepMatch[0].length).trim();
        if (before && !finalPrompt) finalPrompt = before;
        if (after) specs = after;
      }
    }
    return { prompt: finalPrompt || '', specs, tips };
  }, [extractSectionByHeading]);

  // Use the content returned by selected ai-prompts file as the canonical source
  React.useEffect(() => {
    const raw = content?.prompt;
    if (!raw) {
      setDocPrompt(content?.prompt || null);
      setDocSpecs(content?.specs || null);
      setDocTips(null);
      return;
    }

    // Try robust extraction: parse sections and also run targeted H2 extraction for prompt/specs/tips
    const sections = parseSections(raw);
    const extracted = extractPromptSpecsTips(raw);
    // Persist parsed/extracted results for on-page debug rendering
    setParsedSectionsState(sections);
    setExtractedState(extracted);

    // Prefer parsed sections first, then explicit extraction, then content.* fallbacks
    let promptSection = resolveSectionText(
      sections,
      ['ai starter — prompt', 'ai starter - prompt', 'ai starter prompt', 'starter — prompt', 'starter - prompt', 'prompt', 'body'],
      extracted.prompt || raw
    );

    let specsSection = resolveSectionText(
      sections,
      ['ai starter — specs', 'ai starter - specs', 'ai starter specs', 'starter — specs', 'starter - specs', 'specs'],
      content?.specs || extracted.specs || ''
    );

    if (!specsSection || !specsSection.trim()) {
      // final fallback: use explicit extraction
      specsSection = specsSection || extracted.specs || '';
    }

    // If the parsed section is suspiciously short (e.g. only an opening code-fence) prefer the explicit H2 extraction result
    const looksLikeFenceOnly = (s: string | null | undefined) => {
      if (!s) return false;
      const t = s.trim();
      if (t === '```' || t.startsWith('```') && t.length < 8) return true;
      // also treat extremely short sections as unreliable
      if (t.length > 0 && t.length < 30) return true;
      return false;
    };

    if (looksLikeFenceOnly(specsSection) && extracted.specs && extracted.specs.trim().length > (specsSection || '').trim().length) {
      specsSection = extracted.specs;
    }
    if (looksLikeFenceOnly(promptSection) && extracted.prompt && extracted.prompt.trim().length > (promptSection || '').trim().length) {
      // prefer extracted prompt when parsed prompt is too small
      promptSection = extracted.prompt;
    }

    const tipsSection = (sections && (sections['tips'] || sections['tips for best results'])) || extracted.tips || null;

    setDocPrompt(promptSection || raw);
    setDocSpecs(specsSection || content?.specs || null);
    setDocTips(tipsSection || null);
  }, [content, extractPromptSpecsTips, method, parseSections]);

  // Info banner (show on AI tab whether content exists or not)
  const infoBanner = (
    <Card className="bg-primary/5 border-primary/20">
      <CardContent className="py-4">
        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-primary">AI-Ready Implementation Guide</span>
            <span className="text-muted-foreground">Copy the prompt template and technical specs below for {getDisplayName(method)} to jumpstart your integration.</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Determine whether we actually have any AI content to show (based on discovered files)
  const hasAnyAI = Boolean(aiList && aiList.length > 0);
  
  

  if (!hasAnyAI) return (
    <div className="space-y-4">
      {infoBanner}
      <Card className="border-amber-300/20">
        <CardHeader>
          <CardTitle className="text-sm text-amber-600">Documentation Not Found</CardTitle>
          <CardDescription>No AI starter content found in src/content/{method}/ai-prompts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div>Create the AI prompt files under:</div>
            <div className="flex items-center gap-2">
              <pre className="p-2 bg-muted rounded text-xs">src/content/{method}/ai-prompts/aistarter.md</pre>
              <div className="ml-2">
                <CopyButton text={`src/content/${method}/ai-prompts/aistarter.md`} />
              </div>
            </div>
            <div className="text-xs text-muted-foreground">Tip: copy the path and create a markdown file with frontmatter, for example:
              <div className="mt-2">
                <pre className="p-2 bg-muted rounded text-xs">---\ntitle: AI Starter\n---\n\n# AI Starter\n\nProvide a prompt and any specs under headings like 'Prompt' and 'Specs'.</pre>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  

  // Build method-specific tips merged with general best practices
  const methodKey = (method || '').toLowerCase();
  const baseTips: string[] = [
    'Modify the prompt to match your specific tech stack (e.g., replace "Supabase" with your backend)',
    'Add any additional requirements or constraints specific to your project',
    'Always test in sandbox environment before switching to production URLs',
  ];
  const extraByMethod: Record<string, string[]> = {
    acceptui: [
      'Load AcceptUI v3 script and register window.acceptUIResponseHandler',
      'Preserve the hidden fields dataValue and dataDescriptor when posting to your backend',
    ],
    accepthosted: [
      'Request a token from your backend (POST /accept-hosted-token) and submit a hidden form to the Authorize.net payment URL',
      'Pick a display mode (redirect, lightbox, iframe) and use iFrameCommunicator.html for iframe messaging',
    ],
    acceptjs: [
      'Tokenize cards in the browser with Accept.js; never send raw PAN to your server',
      'Post opaqueData to your backend (e.g., /process-payment) to create the transaction',
    ],
    acceptcustomer: [
      'Use Customer Profiles and Payment Profile IDs instead of storing card data directly',
      'Manage profiles via backend APIs; store only tokens/IDs, not sensitive data',
    ],
  };
  const tips = [...baseTips, ...((extraByMethod[methodKey] as string[]) || [])];
  // If the docs provided a tips section, prefer rendering that above the generated tips
  const renderTipsAsMarkdown = Boolean(docTips && docTips.trim());

  

  return (
    <div className="space-y-4"> 
      {/* Info banner, matches style of Docs/API banners */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium text-primary">AI-Ready Implementation Guide</span>
              <span className="text-muted-foreground">Copy the prompt template and technical specs below for {getDisplayName(method)} to jumpstart your integration.</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/5">
        <CardHeader className="py-3">
          <CardTitle className="text-base">Tips for Best Results</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {renderTipsAsMarkdown ? (
            <div className="prose prose-sm max-w-none break-words bg-muted/5 p-3 rounded"><Markdown>{docTips || ''}</Markdown></div>
          ) : (
            <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
              {tips.map((t, i) => (<li key={i}>{t}</li>))}
            </ul>
          )}
        </CardContent>
      </Card>

      

      

      {/* Render selected AI prompt using same layout as API examples */}
      {aiList.length > 0 && (
        <div className="space-y-4">
          <Card>
            <CardContent>
              <div className="flex gap-2 items-center mb-3">
                <span className="text-sm text-muted-foreground">View:</span>
                <div className="flex gap-2">
                  {aiList.map(a => (
                    <Button key={a.id} title={a.fullTitle} size="sm" variant={selectedAiId === a.id ? 'secondary' : 'ghost'} onClick={() => setSelectedAiId(a.id)}>{(a as any).displayTitle || a.title}</Button>
                  ))}
                </div>
              </div>

              <div>
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-4">
                      </div>
                  </CardHeader>
                  <CardContent>
                    <div id="ai-md-container" className="prose prose-sm max-w-none dark:prose-invert">
                      <Markdown>{docPrompt || content.prompt || '<p>Loading...</p>'}</Markdown>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

        </div>
      )}

    </div>
  );
};

export default AIStarterContent;
