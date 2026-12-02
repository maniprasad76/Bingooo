import { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useUIStore } from '../../store/ui';
import {
  WhatsAppIcon,
  InstagramIcon,
  EmailIcon,
  YouTubeIcon,
  XTwitterIcon,
} from './SocialIcons';
import {
  BINGOOO_INSTAGRAM_URL,
  BINGOOO_EMAIL_SUPPORT,
  BINGOOO_YOUTUBE_URL,
  BINGOOO_TWITTER_URL,
  BINGOOO_COMMUNITY_URL,
  getWhatsAppUrl,
} from '../../lib/social';

interface SocialItem {
  id: string;
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SOCIAL_ITEMS: SocialItem[] = [
  {
    id: 'community',
    name: 'VIP Community',
    href: BINGOOO_COMMUNITY_URL,
    icon: WhatsAppIcon,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    href: getWhatsAppUrl('Hi Bingooo, I would like to inquire about your apparel collection and custom designs.'),
    icon: WhatsAppIcon,
  },
  {
    id: 'email',
    name: 'Email Us',
    href: `mailto:${BINGOOO_EMAIL_SUPPORT}?subject=Inquiry%20from%20Bingooo%20Store`,
    icon: EmailIcon,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    href: BINGOOO_INSTAGRAM_URL,
    icon: InstagramIcon,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    href: BINGOOO_YOUTUBE_URL,
    icon: YouTubeIcon,
  },
  {
    id: 'twitter',
    name: 'Twitter (X)',
    href: BINGOOO_TWITTER_URL,
    icon: XTwitterIcon,
  },
];

export function SocialFab() {
  const [isOpen, setIsOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);

  const [menuWasOpen, setMenuWasOpen] = useState(mobileMenuOpen);
  if (mobileMenuOpen !== menuWasOpen) {
    setMenuWasOpen(mobileMenuOpen);
    if (mobileMenuOpen) setIsOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (mobileMenuOpen) {
    return null;
  }

  return (
    <div
      ref={fabRef}
      className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-40 flex flex-col items-end pointer-events-auto select-none font-sans"
    >
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              open: {
                transition: { staggerChildren: 0.04, staggerDirection: -1 },
              },
              closed: {
                transition: { staggerChildren: 0.02, staggerDirection: 1 },
              },
            }}
            className="flex flex-col items-end gap-2.5 mb-3"
          >
            {SOCIAL_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <m.div
                  key={item.id}
                  variants={{
                    open: { opacity: 1, y: 0, scale: 1 },
                    closed: { opacity: 0, y: 12, scale: 0.85 },
                  }}
                  transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                  className="flex items-center gap-2.5 group"
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.name}`}
                    className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] flex items-center justify-center shadow-md transition-all duration-150"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                </m.div>
              );
            })}
          </m.div>
        )}
      </AnimatePresence>

      <div className="relative group">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close social channels' : 'Open social channels'}
          className={`w-12 h-12 rounded-full flex items-center justify-center border shadow-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:outline-none ${
            isOpen
              ? 'bg-white text-[#111111] border-[#111111]'
              : 'bg-[#111111] hover:bg-[#262626] text-white border-[#111111]'
          }`}
        >
          <m.div
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 20 }}
            className="flex items-center justify-center"
          >
            {isOpen ? (
              <X className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Plus className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            )}
          </m.div>
        </button>
      </div>
    </div>
  );
}
