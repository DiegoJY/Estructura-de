import type { TopicMeta } from '../data/topics';

export interface ColorClasses {
  text: string;
  bg: string;
  border: string;
  dot: string;
}

/**
 * Clases Tailwind ESTÁTICAS por color semántico.
 * Deben ser literales para que el compilador de Tailwind las detecte.
 */
export const COLOR_CLASSES: Record<TopicMeta['color'], ColorClasses> = {
  accent: { text: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/40', dot: 'bg-accent' },
  ok: { text: 'text-ok', bg: 'bg-ok/10', border: 'border-ok/40', dot: 'bg-ok' },
  warn: { text: 'text-warn', bg: 'bg-warn/10', border: 'border-warn/40', dot: 'bg-warn' },
  purple: { text: 'text-purple', bg: 'bg-purple/10', border: 'border-purple/40', dot: 'bg-purple' },
  danger: { text: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/40', dot: 'bg-danger' },
  dim: { text: 'text-dim', bg: 'bg-dim/10', border: 'border-line', dot: 'bg-dim' },
};

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
