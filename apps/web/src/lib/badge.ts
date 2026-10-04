import { Ban, Code2, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react';
import type { MethodBadge } from '@/data/types';

// One source for method badge styling, so every page shows a badge the same way.

export function getBadgeClass(type?: MethodBadge['type']): string {
  if (type === 'saq-a') return 'bg-success/10 text-success border-success/30';
  if (type === 'saq-aep') return 'bg-warning/10 text-warning border-warning/30';
  if (type === 'api-protocol') return 'bg-primary/10 text-primary border-primary/30';
  return 'bg-muted text-muted-foreground border-muted-foreground/30';
}

export function getBadgeIcon(type?: MethodBadge['type']): LucideIcon {
  if (type === 'saq-a') return ShieldCheck;
  if (type === 'saq-aep') return ShieldAlert;
  if (type === 'api-protocol') return Code2;
  return Ban;
}
