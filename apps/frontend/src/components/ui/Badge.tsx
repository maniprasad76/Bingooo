import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export type BadgeVariant = 'default' | 'accent' | 'success' | 'danger' | 'outline';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[#0F3540] text-white border border-[#0F3540]',
  accent: 'bg-[#E6321C] text-white border border-[#E6321C]',
  success: 'bg-[#238636] text-white border border-[#238636]',
  danger: 'bg-[#C62828] text-white border border-[#C62828]',
  outline: 'border border-[#DDD3C5] text-[#171717] bg-white',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2.5 py-0.5 text-[10px] tracking-wide font-semibold',
  md: 'px-3 py-0.5 text-[11px] tracking-wide font-semibold',
  lg: 'px-3.5 py-1 text-xs tracking-wide font-bold',
};

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-semibold select-none',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
