import React, { useEffect, useId, useReducer, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, CircleAlert, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { advancePlayer, initialPlayer, PLAYBACK_MS, type FlowDefinition, type PlayerAction, type PlayerState } from '@/lib/flowPlayer';

export default function FlowWalkthrough({ flow }: { flow: FlowDefinition }) {
  const id = useId();
  const [state, dispatch] = useReducer((state: PlayerState, action: PlayerAction) => advancePlayer(flow, state, action), flow, initialPlayer);
  const [technical, setTechnical] = useState(false);
  const scenario = flow.scenarios.find(item => item.id === state.scenarioId)!;
  const step = scenario.steps[state.index];
  const end = state.index === scenario.steps.length - 1;
  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), PLAYBACK_MS);
    return () => window.clearTimeout(timer);
  }, [state.playing, state.index, state.scenarioId]);
  const participant = (actorId: string) => flow.participants.find(actor => actor.id === actorId)!;
  const StatusIcon = step.status === 'success' ? CheckCircle2 : CircleAlert;
  return <Card className="min-w-0 border-primary/40" data-walkthrough>
    <CardHeader className="space-y-3">
      <div className="flex flex-wrap items-center gap-3"><Badge variant="outline">Simulated · no payment execution</Badge><span className="text-xs text-muted-foreground">Interactive learning</span></div>
      <h2 id={`${id}-title`} className="text-xl font-semibold">{flow.title}</h2>
      <p className="text-sm text-muted-foreground">Follow each message, then inspect its implementation. These local scenarios send no requests and collect no payment data.</p>
    </CardHeader>
    <CardContent className="min-w-0 space-y-5">
      <section aria-labelledby={`${id}-title`} className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full min-w-0 space-y-2 sm:w-auto sm:flex-1"><label htmlFor={`${id}-scenario`} className="block text-sm font-medium">Scenario</label>
            <select id={`${id}-scenario`} className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={state.scenarioId} onChange={event => dispatch({ type: 'scenario', id: event.target.value })}>
              {flow.scenarios.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Detail level">
            <Button size="sm" variant={!technical ? 'secondary' : 'outline'} aria-pressed={!technical} onClick={() => setTechnical(false)}>Overview</Button>
            <Button size="sm" variant={technical ? 'secondary' : 'outline'} aria-pressed={technical} onClick={() => setTechnical(true)}>Technical</Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{scenario.summary}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" disabled={state.index === 0} onClick={() => dispatch({ type: 'previous' })}>Previous</Button>
          <Button size="sm" disabled={end} onClick={() => dispatch({ type: state.playing ? 'pause' : 'play' })}>{state.playing ? <Pause aria-hidden className="mr-1 h-4 w-4" /> : <Play aria-hidden className="mr-1 h-4 w-4" />}{state.playing ? 'Pause' : 'Play'}</Button>
          <Button size="sm" variant="outline" disabled={end} onClick={() => dispatch({ type: 'next' })}>Next</Button>
          <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'restart' })}><RotateCcw aria-hidden className="mr-1 h-4 w-4" />Restart</Button>
          <span className="text-xs text-muted-foreground">4 seconds per step · {state.playing ? 'Playing' : end ? 'End of scenario' : 'Paused'}</span>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="text-sm font-medium" data-flow-progress>Step {state.index + 1} of {scenario.steps.length}: {step.title}</p>
        <div className="grid min-w-0 gap-5 lg:grid-cols-5">
          <ol aria-label="Walkthrough steps" className="min-w-0 space-y-2 lg:col-span-2">
            {scenario.steps.map((item, index) => <li key={item.id}>
              <button type="button" aria-current={state.index === index ? 'step' : undefined} onClick={() => dispatch({ type: 'select', index })}
                className={`flex w-full items-start gap-3 rounded-md border p-3 text-left text-sm transition-colors duration-fast motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${state.index === index ? 'border-primary bg-card text-foreground' : 'border-border bg-background text-muted-foreground hover:text-foreground'}`}>
                <span className="shrink-0 font-mono" aria-hidden>{String(index + 1).padStart(2, '0')}</span><span>{item.title}</span>
              </button>
            </li>)}
          </ol>
          <div className="min-w-0 space-y-4 lg:col-span-3" data-flow-inspector>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">{step.kind === 'local' ? 'Local action' : `${step.kind} direction`}</p>
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                {[step.from, step.to].map((actorId, index) => <React.Fragment key={index}>
                  {index === 1 && <><ArrowDown aria-hidden className="mx-auto h-5 w-5 text-primary sm:hidden" /><ArrowRight aria-hidden className="hidden h-5 w-5 shrink-0 text-primary sm:block" /><span className="sr-only">sends to</span></>}
                  <div className="min-w-0 flex-1 rounded-md border border-border bg-card p-3"><div className="break-words text-sm font-semibold">{participant(actorId).name}</div><div className="mt-1 text-xs text-muted-foreground">{participant(actorId).boundary}</div></div>
                </React.Fragment>)}
              </div>
            </div>
            <div className="space-y-3 rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center gap-2"><StatusIcon aria-hidden className="h-4 w-4" /><Badge variant="outline">Simulated {step.status}</Badge></div>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.overview}</p>
              <details key={`${state.scenarioId}-${step.id}-${technical}`} open={technical} className="min-w-0 text-sm">
                <summary className="cursor-pointer rounded-sm py-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Implementation details</summary>
                <div className="min-w-0 space-y-3 pt-2"><p>{step.technical}</p>
                  {step.endpoint && <p className="break-words rounded-md bg-muted p-3 font-mono text-xs text-foreground">{step.endpoint}</p>}
                  {step.example && <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs text-foreground">{step.example}</pre>}
                  <p className="break-words text-xs text-muted-foreground">Evidence: {step.source}</p>
                </div>
              </details>
            </div>
          </div>
        </div>
        <aside className="space-y-2 rounded-lg border border-dashed border-border bg-background p-4" aria-label="Independent notifications">
          <h3 className="text-sm font-semibold">{flow.notification.title}</h3>
          <p className="text-sm text-muted-foreground">{flow.notification.description}</p>
          <p className="text-xs text-muted-foreground">Illustrative integration guidance · independent of playback order</p>
          {technical && <p className="break-words text-xs text-muted-foreground">Evidence: {flow.notification.source}</p>}
        </aside>
        <nav aria-label="Walkthrough evidence" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">{flow.references.map(reference => <a key={reference.href} href={reference.href} className="rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...(reference.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{reference.label}</a>)}</nav>
      </section>
    </CardContent>
  </Card>;
}
