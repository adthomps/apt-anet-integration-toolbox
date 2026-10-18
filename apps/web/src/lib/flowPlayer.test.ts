import { describe, expect, it } from 'vitest';
import { acceptHostedFlow } from '@/data/flows/acceptHosted';
import { acceptJsFlow } from '@/data/flows/acceptJs';
import { advancePlayer, initialPlayer, PLAYBACK_MS } from './flowPlayer';

describe('walkthrough navigation', () => {
  const flow = acceptHostedFlow;
  it('starts paused, clamps manual navigation and pauses manual step selection', () => {
    let state = initialPlayer(flow);
    expect(state).toEqual({ scenarioId: 'iframe-complete', index: 0, playing: false });
    expect(advancePlayer(flow, state, { type: 'previous' })).toEqual(state);
    state = advancePlayer(flow, state, { type: 'play' });
    state = advancePlayer(flow, state, { type: 'next' });
    expect(state).toMatchObject({ index: 1, playing: false });
    expect(advancePlayer(flow, state, { type: 'select', index: 999 })).toMatchObject({ index: 7, playing: false });
    expect(advancePlayer(flow, state, { type: 'select', index: -5 }).index).toBe(0);
  });
  it('stops playback at completion and cannot play beyond the end', () => {
    let state = advancePlayer(flow, initialPlayer(flow), { type: 'play' });
    expect(PLAYBACK_MS).toBe(4000);
    for (let i = 0; i < 7; i++) state = advancePlayer(flow, state, { type: 'tick' });
    expect(state).toMatchObject({ index: 7, playing: false });
    expect(advancePlayer(flow, state, { type: 'play' })).toEqual(state);
    expect(advancePlayer(flow, state, { type: 'tick' })).toEqual(state);
    expect(advancePlayer(flow, state, { type: 'next' })).toEqual(state);
  });
  it('resets scenario/restart and ignores a tick after pausing', () => {
    let state = advancePlayer(flow, initialPlayer(flow), { type: 'play' });
    state = advancePlayer(flow, state, { type: 'tick' });
    expect(advancePlayer(flow, state, { type: 'restart' })).toEqual(initialPlayer(flow));
    state = advancePlayer(flow, state, { type: 'scenario', id: 'iframe-cancel' });
    expect(state).toEqual({ scenarioId: 'iframe-cancel', index: 0, playing: false });
    expect(advancePlayer(flow, state, { type: 'tick' })).toEqual(state);
    expect(advancePlayer(flow, state, { type: 'scenario', id: 'missing' })).toEqual(state);
  });
  it('keeps both definitions valid and tokenization failure outside the charge path', () => {
    for (const definition of [acceptHostedFlow, acceptJsFlow]) {
      expect(definition.simulated).toBe(true);
      expect(new Set(definition.scenarios.map(item => item.id)).size).toBe(definition.scenarios.length);
      for (const scenario of definition.scenarios) {
        expect(scenario.steps.length).toBeGreaterThan(1);
        expect(new Set(scenario.steps.map(item => item.id)).size).toBe(scenario.steps.length);
        for (const step of scenario.steps) {
          expect(definition.participants.some(actor => actor.id === step.from)).toBe(true);
          expect(definition.participants.some(actor => actor.id === step.to)).toBe(true);
          expect(step.source).not.toBe('');
        }
      }
    }
    const failure = acceptJsFlow.scenarios.find(item => item.id === 'tokenization-error')!;
    expect(failure.steps.some(step => step.endpoint === 'POST /api/process-payment')).toBe(false);
    expect(failure.steps.at(-1)?.status).toBe('error');
  });
});
