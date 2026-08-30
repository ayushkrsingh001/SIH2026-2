import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'default';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 disabled:pointer-events-none disabled:scale-100',
          {
            'bg-gradient-to-r from-primary to-primary-container text-on-primary shadow-sm hover:shadow-md hover:opacity-95 hover:shadow-primary/10': variant === 'primary' || variant === 'default',
            'bg-secondary text-on-secondary shadow-sm hover:shadow-md hover:opacity-95': variant === 'secondary',
            'border border-outline text-primary hover:bg-primary/5 hover:border-primary': variant === 'outline',
            'hover:bg-primary/5 text-primary': variant === 'ghost',
            'h-9 px-4 text-xs rounded-lg': size === 'sm',
            'h-11 px-6 text-sm rounded-xl': size === 'md',
            'h-13 px-8 text-base rounded-xl': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
