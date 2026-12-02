import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export function PhonePeIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border border-[#E5E5E5] bg-white px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-[#111111] uppercase',
        className
      )}
      {...props}
    >
      PhonePe
    </span>
  );
}

export function GPayIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border border-[#E5E5E5] bg-white px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-[#111111] uppercase',
        className
      )}
      {...props}
    >
      G Pay
    </span>
  );
}

export function PaytmIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border border-[#E5E5E5] bg-white px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-[#111111] uppercase',
        className
      )}
      {...props}
    >
      Paytm
    </span>
  );
}

export function UpiBadgeIcon({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded border border-[#111111] bg-[#111111] px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-white uppercase',
        className
      )}
      {...props}
    >
      UPI
    </span>
  );
}

export const GooglePayIcon = GPayIcon;
export const UpiIcon = UpiBadgeIcon;
