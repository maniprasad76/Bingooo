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
  default: 'bg-[#111111] text-white border border-[#111111]',
  accent: 'bg-[#111111] text-white border border-[#111111]',
  success: 'bg-[#F5F5F5] text-[#111111] border border-[#D4D4D4]',
  danger: 'bg-white text-[#111111] border border-[#111111]',
  outline: 'border border-[#E5E5E5] text-[#111111] bg-white',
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
