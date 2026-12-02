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

const wordmarkHeightClasses: Record<LogoSize, string> = {
  xs: 'h-5',
  sm: 'h-6',
  md: 'h-7 sm:h-8',
  lg: 'h-9 sm:h-10',
  xl: 'h-11 sm:h-12',
  custom: 'h-7 sm:h-8',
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
    <img
      src="/bingooo-logo.png?v=3"
      alt={alt}
      loading="eager"
      decoding="async"
      className={cn(
        'w-auto object-contain select-none transition-opacity duration-200',
        wordmarkHeightClasses[size],
        isWhite && 'brightness-0 invert',
        imgClassName
      )}
    />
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
