export interface FlowParticipant { id: string; name: string; boundary: string }
export interface FlowReference { label: string; href: string }
export interface FlowStep {
  id: string;
  from: string;
  to: string;
  title: string;
  overview: string;
  technical: string;
  kind: 'request' | 'response' | 'local';
  status: 'processing' | 'success' | 'warning' | 'error' | 'pending' | 'cancelled';
  endpoint?: string;
  example?: string;
  source: string;
}
export interface FlowScenario { id: string; label: string; summary: string; steps: FlowStep[] }
export interface FlowDefinition {
  id: string;
  title: string;
  simulated: true;
  participants: FlowParticipant[];
  scenarios: FlowScenario[];
  references: FlowReference[];
  notification: { title: string; description: string; source: string };
}
export interface PlayerState { scenarioId: string; index: number; playing: boolean }
export type PlayerAction =
  | { type: 'scenario'; id: string }
  | { type: 'select'; index: number }
  | { type: 'play' | 'pause' | 'restart' | 'next' | 'previous' | 'tick' };
export const PLAYBACK_MS = 4000;
export function initialPlayer(flow: FlowDefinition): PlayerState {
  return { scenarioId: flow.scenarios[0].id, index: 0, playing: false };
}
export function advancePlayer(flow: FlowDefinition, state: PlayerState, action: PlayerAction): PlayerState {
  const scenario = flow.scenarios.find(item => item.id === state.scenarioId)!;
  const end = scenario.steps.length - 1;
  switch (action.type) {
    case 'scenario': return flow.scenarios.some(item => item.id === action.id) ? { scenarioId: action.id, index: 0, playing: false } : state;
    case 'restart': return { ...state, index: 0, playing: false };
    case 'play': return { ...state, playing: state.index < end };
    case 'pause': return { ...state, playing: false };
    case 'select': return { ...state, index: Math.max(0, Math.min(end, action.index)), playing: false };
    case 'previous': return { ...state, index: Math.max(0, state.index - 1), playing: false };
    case 'next': return { ...state, index: Math.min(end, state.index + 1), playing: false };
    case 'tick': {
      if (!state.playing) return state;
      const index = Math.min(end, state.index + 1);
      return { ...state, index, playing: index < end };
    }
  }
}
