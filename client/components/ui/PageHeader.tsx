import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  align?: 'center' | 'start';
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  align = 'center',
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap justify-between gap-3 md:gap-4',
        align === 'start' ? 'items-start' : 'items-center',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="font-headline text-[22px] md:text-[24px] leading-[28px] md:leading-[30px] tracking-[-0.4px] font-semibold text-dark-on-surface">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-dark-on-muted mt-0.5">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
