import { useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi } from 'lucide-react';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useQueryClient } from '@tanstack/react-query';
import { triggerHaptic } from '../../lib/native/capacitorBridge';

export function OfflineBanner() {
  const { isOnline, wasOffline, resetWasOffline } = useNetworkStatus();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOnline && wasOffline) {
      triggerHaptic('medium');
      queryClient.invalidateQueries();
      const timer = setTimeout(() => {
        resetWasOffline();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline, queryClient, resetWasOffline]);

  return (
    <AnimatePresence>
      {!isOnline && (
        <m.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-[#111111] text-white border-b border-neutral-800 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 z-50 sticky top-0"
        >
          <WifiOff size={14} className="shrink-0" />
          <span>You are currently offline. Showing cached collection.</span>
        </m.div>
      )}

      {isOnline && wasOffline && (
        <m.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-[#262626] text-white px-4 py-2 text-xs font-mono flex items-center justify-center gap-2 z-50 sticky top-0"
        >
          <Wifi size={14} className="shrink-0" />
          <span>Back online. Synced latest catalog.</span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
