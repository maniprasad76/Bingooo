import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export function PhonePeIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      {...props}
    >
      <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
        <circle cx="18" cy="18" r="18" fill="#5F259F" />
        {/* Devanagari 'पे' emblem */}
        <path
          d="M10.5 13.5H25.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M21 13.2L15.2 8.2"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M13.5 13.5V19.6C13.5 22.4 15.4 24 18.1 24C20 24 21.4 23.1 22.3 21.6"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 13.5V26.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function GPayIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 rounded-xl border border-[#E5E5E5] bg-white p-1.5',
        className
      )}
      aria-hidden="true"
      {...props}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    </span>
  );
}

export function PaytmIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 rounded-xl border border-[#E5E5E5] bg-white px-2',
        className
      )}
      aria-hidden="true"
      {...props}
    >
      <svg viewBox="0 0 54 22" className="w-full h-full">
        <text
          x="27"
          y="14"
          textAnchor="middle"
          fontFamily="Manrope, system-ui, -apple-system, sans-serif"
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="-0.03em"
        >
          <tspan fill="#002970">Pay</tspan>
          <tspan fill="#00BAF2">tm</tspan>
        </text>
        <rect x="8" y="17.5" width="22" height="2" rx="1" fill="#002970" />
        <rect x="30" y="17.5" width="16" height="2" rx="1" fill="#00BAF2" />
      </svg>
    </span>
  );
}

export function UpiBadgeIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 rounded-xl border border-[#E5E5E5] bg-white px-2',
        className
      )}
      aria-hidden="true"
      {...props}
    >
      <svg viewBox="0 0 56 22" className="w-full h-full" fill="none">
        <text
          x="6"
          y="16"
          fill="#171717"
          fontFamily="Manrope, system-ui, -apple-system, sans-serif"
          fontSize="13.5"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="-0.02em"
        >
          UPI
        </text>
        {/* Iconic NPCI double-chevron */}
        <path d="M35.5 4.5L41.5 11L35.5 17.5H39.2L45.2 11L39.2 4.5H35.5Z" fill="#0E8A42" />
        <path d="M40.5 4.5L46.5 11L40.5 17.5H44.2L50.2 11L44.2 4.5H40.5Z" fill="#F47920" />
      </svg>
    </span>
  );
}

export const GooglePayIcon = GPayIcon;
export const UpiIcon = UpiBadgeIcon;
