import type { MermaidConfig } from 'mermaid';

// Mermaid owns global configuration: serialize initialize+render, including theme changes.
let renderQueue: Promise<unknown> = Promise.resolve();
let renderNumber = 0;

export function diagramTheme(element: Element): MermaidConfig['themeVariables'] {
  const styles = getComputedStyle(element);
  const color = (token: string) => `hsl(${styles.getPropertyValue(`--${token}`).trim().split(/\s+/).join(', ')})`;
  const surface = color('card'), raised = color('secondary'), text = color('foreground'), line = color('primary');
  return {
    background: surface, mainBkg: surface, primaryColor: surface, primaryTextColor: text,
    primaryBorderColor: line, secondaryColor: raised, secondaryTextColor: text,
    secondaryBorderColor: line, tertiaryColor: raised, tertiaryTextColor: text,
    textColor: text, lineColor: line, actorBkg: surface, actorTextColor: text,
    actorBorder: line, signalColor: line, signalTextColor: text, actorLineColor: line,
    labelBoxBkgColor: raised, labelBoxBorderColor: line, labelTextColor: text,
    loopTextColor: text, noteBkgColor: raised, noteTextColor: text, noteBorderColor: line,
    activationBkgColor: raised, activationBorderColor: line, sequenceNumberColor: text,
  };
}

export function renderDiagram(code: string, themeVariables: MermaidConfig['themeVariables']): Promise<string> {
  const render = renderQueue.then(async () => {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables, securityLevel: 'strict',
      suppressErrorRendering: true,
      sequence: { useMaxWidth: true, mirrorActors: false },
      flowchart: { useMaxWidth: true, htmlLabels: false },
    });
    const { svg } = await mermaid.render(`toolbox-diagram-${++renderNumber}`, code);
    return svg;
  });
  renderQueue = render.catch(() => undefined);
  return render;
}

export function downloadText(content: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
