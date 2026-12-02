import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export type LogoVariant = 'red' | 'white' | 'dark' | 'icon' | 'icon-white' | 'submark';
export type LogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'custom';

export interface LogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
  imgClassName?: string;
  withLink?: boolean;
  withTagline?: boolean;
  to?: string;
  alt?: string;
}

const iconSizeClasses: Record<LogoSize, string> = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14',
  custom: 'h-10 w-10',
};

const wordmarkTextClasses: Record<LogoSize, string> = {
  xs: 'text-[17px]',
  sm: 'text-[20px]',
  md: 'text-[22px] sm:text-[25px]',
  lg: 'text-[28px] sm:text-[32px]',
  xl: 'text-[34px] sm:text-[38px]',
  custom: 'text-[22px] sm:text-[25px]',
};

export function Logo({
  variant = 'dark',
  size = 'md',
  className,
  imgClassName,
  withLink = false,
  to = '/',
  alt = 'Bingooo',
}: LogoProps) {
  const isIcon = variant === 'icon' || variant === 'icon-white' || variant === 'submark';
  const isWhite = variant === 'white' || variant === 'icon-white';

  const logoContent = isIcon ? (
    <img
      src="/bingooo-submark.png?v=3"
      alt={alt}
      loading="eager"
      decoding="async"
      className={cn(
        'object-contain select-none shrink-0',
        iconSizeClasses[size],
        isWhite && 'brightness-0 invert',
        imgClassName
      )}
    />
  ) : (
    <span
      className={cn(
        'inline-flex items-baseline font-heading font-extrabold uppercase tracking-[-0.05em] leading-none select-none transition-opacity duration-200',
        wordmarkTextClasses[size],
        isWhite ? 'text-white' : 'text-[#171717]',
        imgClassName
      )}
      aria-label={alt}
    >
      BINGOOO
      <sup className="text-[0.38em] font-semibold tracking-normal ml-[1px] -top-[0.75em]">®</sup>
    </span>
  );

  if (withLink) {
    return (
      <Link
        to={to}
        className={cn(
          'inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-sm group',
          className
        )}
      >
        {logoContent}
      </Link>
    );
  }

  return (
    <div className={cn('inline-flex items-center shrink-0', className)}>
      {logoContent}
    </div>
  );
}
