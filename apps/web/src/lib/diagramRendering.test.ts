import { describe, expect, it, vi } from 'vitest';
const calls = vi.hoisted(() => ({ initialize: vi.fn(), render: vi.fn() }));
vi.mock('mermaid', () => ({ default: calls }));
import { diagramTheme, renderDiagram } from './diagramRendering';

describe('serialized Mermaid rendering', () => {
  it('keeps theme initialization paired with its render and gives each render a unique ID', async () => {
    const events: string[] = [];
    calls.initialize.mockImplementation(config => events.push(config.themeVariables.textColor));
    calls.render.mockImplementation(async (id: string, code: string) => { events.push(code); await Promise.resolve(); return { svg: `<svg id="${id}"/>` }; });
    const result = await Promise.all([renderDiagram('first', { textColor: 'dark' }), renderDiagram('second', { textColor: 'light' })]);
    expect(events).toEqual(['dark', 'first', 'light', 'second']);
    expect(result[0]).not.toBe(result[1]);
    expect(calls.initialize).toHaveBeenLastCalledWith(expect.objectContaining({ securityLevel: 'strict', startOnLoad: false, suppressErrorRendering: true }));
  });
  it('recovers after a malformed diagram instead of poisoning later renders', async () => {
    calls.render.mockRejectedValueOnce(new Error('syntax')).mockResolvedValueOnce({ svg: '<svg/>' });
    await expect(renderDiagram('invalid', {})).rejects.toThrow('syntax');
    await expect(renderDiagram('valid', {})).resolves.toBe('<svg/>');
  });
  it('uses the actual inherited semantic tokens', () => {
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: (name: string) => name === '--foreground' ? '220 10% 95%' : '220 18% 12%' }));
    try { expect(diagramTheme({} as Element)).toMatchObject({ actorTextColor: 'hsl(220, 10%, 95%)', actorBkg: 'hsl(220, 18%, 12%)' }); }
    finally { vi.unstubAllGlobals(); }
  });
});
