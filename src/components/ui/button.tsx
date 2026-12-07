import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--esp)] text-[var(--gold)] shadow-[0_4px_14px_color-mix(in_srgb,var(--sh)_24%,transparent)] hover:brightness-110',
        secondary:
          'bg-white text-[var(--keyInk)] shadow-[0_4px_14px_color-mix(in_srgb,var(--sh)_16%,transparent)] hover:bg-white/90',
        outline:
          'border border-[color-mix(in_srgb,var(--ink)_22%,transparent)] bg-transparent text-[var(--ink)] hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]',
        ghost:
          'text-[var(--ink)] hover:bg-[color-mix(in_srgb,var(--ink)_10%,transparent)]',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-8 rounded-lg px-3.5 text-xs',
        lg: 'h-12 rounded-2xl px-7 text-base',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
