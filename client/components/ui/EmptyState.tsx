import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface EmptyStateProps {
  children: ReactNode;
  className?: string;
}

export function EmptyState({ children, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-md bg-dark-surface border border-dark-border px-5 py-8 text-center text-[13px] text-dark-on-muted',
        className,
      )}
    >
      {children}
    </div>
  );
}
