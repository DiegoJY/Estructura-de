import type { ReactNode } from 'react';
import { cx } from '../../lib/ui';

export function VizButton({
  children,
  onClick,
  disabled,
  variant = 'default',
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'default' | 'primary';
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'primary'
          ? 'bg-accent text-accent-fg hover:opacity-90'
          : 'border border-line bg-panel text-dim hover:bg-hover hover:text-fg',
      )}
    >
      {children}
    </button>
  );
}

export function VizHint({ children }: { children: ReactNode }) {
  return <p className="text-2xs leading-relaxed text-muted">{children}</p>;
}
