import { cn } from '../../utils/cn';

export type StatusDotTone = 'profit' | 'loss' | 'muted' | 'gold';

const TONE_CLASSES: Record<StatusDotTone, string> = {
  profit: 'bg-profit',
  loss: 'bg-loss',
  muted: 'bg-dark-on-muted/60',
  gold: 'bg-master-gold',
};

export interface StatusDotProps {
  tone?: StatusDotTone;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusDot({ tone = 'muted', size = 'sm', className }: StatusDotProps) {
  return (
    <span
      className={cn(
        'rounded-full shrink-0 inline-block',
        size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2',
        TONE_CLASSES[tone],
        className,
      )}
      aria-hidden="true"
    />
  );
}
