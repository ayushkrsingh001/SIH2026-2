import React from 'react';
import { cn } from './Button';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        {
          'border-transparent bg-primary text-on-primary hover:bg-primary/80': variant === 'default',
          'border-transparent bg-secondary text-on-secondary hover:bg-secondary/80': variant === 'secondary',
          'border-transparent bg-error text-on-error hover:bg-error/80': variant === 'destructive',
          'text-on-surface': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  );
}
