import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { X, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '../ui/SocialIcons';
import { BINGOOO_COMMUNITY_URL } from '../../lib/social';
import { useUIStore } from '../../store/ui';
import { useCartStore } from '../../store/cart';
import { triggerHaptic } from '../../lib/native/capacitorBridge';

const COMMUNITY_URL = BINGOOO_COMMUNITY_URL;
const STORAGE_KEY = 'bingooo_team_community_v1';
const SHOW_DELAY_MS = 2400;
const SNOOZE_MS = 24 * 60 * 60 * 1000;

const QUIET_ROUTES = [
  '/checkout',
  '/order-success',
  '/payment',
  '/auth',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
];

type InviteRecord = { status: 'joined' | 'dismissed'; at: number };

function readRecord(): InviteRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as InviteRecord) : null;
  } catch {
    return null;
  }
}

function writeRecord(status: InviteRecord['status']) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ status, at: Date.now() }));
  } catch {
    // Storage unavailable
  }
}

function shouldInvite(): boolean {
  const record = readRecord();
  if (!record) return true;
  if (record.status === 'joined') return false;
  return Date.now() - record.at > SNOOZE_MS;
}

export function CommunityInvitePopup() {
  const { pathname } = useLocation();
  const open = useUIStore((s) => s.communityInviteOpen);
  const openInvite = useUIStore((s) => s.openCommunityInvite);
  const closeInvite = useUIStore((s) => s.closeCommunityInvite);
  const joinedRef = useRef(false);
  const wasOpenRef = useRef(false);
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!shouldInvite()) return;
    let retries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const attempt = () => {
      const quiet = QUIET_ROUTES.some((r) => pathRef.current.startsWith(r));
      const ui = useUIStore.getState();
      const busy = ui.mobileMenuOpen || ui.searchModalOpen || useCartStore.getState().drawerOpen;
      if (!quiet && !busy) {
        openInvite();
      } else if (retries++ < 5) {
        timer = setTimeout(attempt, 8000);
      }
    };

    timer = setTimeout(attempt, SHOW_DELAY_MS);
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [openInvite]);

  useEffect(() => {
    if (wasOpenRef.current && !open && !joinedRef.current) {
      writeRecord('dismissed');
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeInvite();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeInvite]);

  const handleJoin = () => {
    joinedRef.current = true;
    writeRecord('joined');
    triggerHaptic('medium');
    closeInvite();
  };

  const handleDismiss = () => {
    triggerHaptic('light');
    closeInvite();
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="community-invite-title"
          className="fixed z-[95] left-3 right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:left-auto md:right-6 md:bottom-6 md:w-[360px] rounded-xl bg-white text-[#111111] border border-[#E5E5E5] shadow-xl font-sans overflow-hidden"
          initial={{ y: 32, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        >
          <div className="bg-[#111111] text-white px-4 py-2 flex items-center justify-between text-[10px] font-mono font-semibold tracking-wider uppercase">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Team Bingooo</span>
            </div>
            <span className="text-neutral-400">WhatsApp VIP</span>
          </div>

          <div className="p-4 sm:p-5 relative">
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close invitation"
              className="absolute right-3 top-3 w-8 h-8 rounded-full border border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors grid place-items-center"
            >
              <X size={14} />
            </button>

            <div className="pr-8">
              <h2 id="community-invite-title" className="m-0 text-xl font-bold tracking-tight text-[#111111]">
                Join Team Bingooo.
              </h2>
              <p className="mt-1 text-xs text-[#737373] leading-relaxed">
                Early drop alerts, release updates, and direct WhatsApp support.
              </p>
            </div>

            <div className="my-3.5 py-2.5 px-3 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] flex flex-col gap-1.5 text-[11px] font-medium text-[#111111]">
              <div className="flex items-center gap-2">
                <Sparkles size={13} className="text-[#111111] shrink-0" />
                <span>Priority Early Drop Access</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={13} className="text-[#111111] shrink-0" />
                <span>Member-Only Releases</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-3.5">
              <a
                href={COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleJoin}
                className="flex-1 min-h-[42px] rounded-full inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#111111] hover:bg-[#262626] text-white font-semibold text-xs tracking-wide transition-colors no-underline"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Join Community</span>
                <ArrowRight size={13} className="shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleDismiss}
                className="py-2 px-3 text-[11px] font-mono font-semibold text-[#737373] hover:text-[#111111] uppercase tracking-wider text-center transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
