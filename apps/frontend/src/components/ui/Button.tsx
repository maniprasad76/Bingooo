import { forwardRef, type ReactNode } from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';
import { triggerHaptic } from '../../lib/native/capacitorBridge';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  animateInteraction?: boolean;
  children?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0F3540] text-white hover:bg-[#0B2831] border border-[#0F3540] shadow-sm hover:shadow-md',
  secondary:
    'bg-white text-[#171717] border border-[#DDD3C5] hover:bg-[#FAF6EE] hover:border-[#0F3540] shadow-sm',
  outline:
    'border border-[#0F3540] text-[#0F3540] bg-transparent hover:bg-[#0F3540] hover:text-white',
  ghost:
    'text-[#171717] hover:text-[#0F3540] hover:bg-[#0F3540]/5',
  danger:
    'bg-[#E6321C] text-white border border-[#E6321C] shadow-sm hover:bg-[#c52613]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-xs font-bold gap-1.5 rounded-full',
  md: 'h-10 px-5 text-xs font-bold gap-2 rounded-full',
  lg: 'h-11 px-6 text-[13px] font-bold gap-2 rounded-full',
  xl: 'h-12 sm:h-[52px] px-7 text-sm font-bold gap-2.5 rounded-full',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading,
      fullWidth,
      disabled,
      animateInteraction = true,
      whileHover,
      whileTap,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <m.button
        ref={ref}
        whileHover={
          disabled || loading || !animateInteraction
            ? undefined
            : (whileHover ?? { scale: 1.015 })
        }
        whileTap={
          disabled || loading || !animateInteraction
            ? undefined
            : (whileTap ?? { scale: 0.975 })
        }
        transition={{ type: 'spring', stiffness: 450, damping: 25 }}
        className={cn(
          'inline-flex items-center justify-center font-sans font-semibold tracking-wide',
          'transition-colors duration-200',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6321C]',
          'disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className,
        )}
        disabled={disabled || loading}
        onClick={(e) => {
          if (animateInteraction && !disabled && !loading) {
            triggerHaptic('light');
          }
          props.onClick?.(e);
        }}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </m.button>
    );
  },
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps };
