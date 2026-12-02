import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  X,
  Package,
  ChevronRight,
  Phone,
  Eye,
  Ruler,
} from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useCartStore } from '../../store/cart';
import { useAuthStore } from '../../store/auth';
import { useUIStore } from '../../store/ui';
import { Logo } from '../ui/Logo';
import { WhatsAppIcon } from '../ui/SocialIcons';
import { getWhatsAppUrl } from '../../lib/social';
import { triggerHaptic } from '../../lib/native/capacitorBridge';
import { preloadRouteChunk } from '../../lib/utils/preloader';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Men', href: '/shop?category=men' },
  { label: 'Women', href: '/shop?category=women' },
  { label: 'Custom Studio', href: '/customize' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const categoryShortcuts = [
  { label: 'T-Shirts', spec: '240+ GSM', sub: 'Oversized & Heavy', href: '/category/t-shirts' },
  { label: 'Hoodies', spec: '430 GSM', sub: 'Boxy Fleece', href: '/category/hoodies' },
  { label: 'Shirts', spec: 'RELAXED', sub: 'Everyday Cut', href: '/category/shirts' },
  { label: 'Custom Studio', spec: 'DTF', sub: 'Custom Print', href: '/customize' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);
  const openMobileMenu = useUIStore((s) => s.openMobileMenu);
  const closeMobileMenu = useUIStore((s) => s.closeMobileMenu);
  const openSearchModal = useUIStore((s) => s.openSearchModal);
  const location = useLocation();

  const itemCount = useCartStore((s) => s.itemCount);
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, location.search, closeMobileMenu]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileMenu();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen, closeMobileMenu]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-200 border-b border-[#E7E7E7]',
        isScrolled
          ? 'bg-white/92 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.06)]'
          : 'bg-[#F3F3F3]/95 backdrop-blur-sm'
      )}
    >
      {/* ─── Whisper-Clean Top Utility Bar ─── */}
      <div className="border-b border-[#EAEAEA] text-[#737373]">
        <div className="container-bingooo min-h-[30px] flex items-center justify-between text-[11px] font-medium select-none py-1">
          <span className="truncate">
            Free Pan-India Delivery on Prepaid Orders &middot;{' '}
            <Link to="/customize" className="text-[#171717] hover:underline underline-offset-2">
              Custom Studio
            </Link>
          </span>

          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <a
              href={getWhatsAppUrl('Hi Bingooo, I would like to inquire about a bulk order for custom apparel.')}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#171717] transition-colors inline-flex items-center gap-1"
            >
              <span>Bulk Orders</span>
            </a>
            <span className="text-[#D4D4D4]">/</span>
            <Link to="/track-order" className="hover:text-[#171717] transition-colors">
              Track Order
            </Link>
            <span className="text-[#D4D4D4]">/</span>
            <Link to="/faq" className="hover:text-[#171717] transition-colors">
              Help
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Main Header ─── */}
      <nav className="h-[60px] md:h-[66px] flex items-center relative z-40">
        <div className="container-bingooo flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center hover:opacity-80 transition-opacity shrink-0"
            aria-label="Bingooo Home"
          >
            <img
              src="/bingooo-logo.png?v=3"
              alt="Bingooo"
              className="h-6 sm:h-7 w-auto object-contain select-none"
            />
          </Link>

          <div className="hidden md:flex items-center gap-6 lg:gap-7">
            {navLinks.map((link) => {
              const isRoot = link.href === '/';
              const isActive = isRoot
                ? location.pathname === '/'
                : link.href.includes('?')
                  ? location.pathname === link.href.split('?')[0] && location.search === `?${link.href.split('?')[1]}`
                  : location.pathname === link.href;

              return (
                <Link
                  key={link.label}
                  to={link.href}
                  onMouseEnter={() => preloadRouteChunk(link.href)}
                  onTouchStart={() => preloadRouteChunk(link.href)}
                  className={cn(
                    'py-1.5 text-[12.5px] font-medium transition-colors relative',
                    isActive
                      ? 'text-[#171717] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#171717]'
                      : 'text-[#737373] hover:text-[#171717]'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => {
                triggerHaptic('light');
                openSearchModal();
              }}
              className="w-8 h-8 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-[15px] h-[15px] stroke-[1.75]" />
            </button>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              onMouseEnter={() => preloadRouteChunk('/account')}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[#E5E5E5] items-center justify-center text-[#171717] hover:border-[#171717] transition-colors"
              aria-label={isAuthenticated ? 'Account' : 'Login'}
            >
              <User className="w-[15px] h-[15px] stroke-[1.75]" />
            </Link>

            <Link
              to="/account/wishlist"
              onClick={() => triggerHaptic('light')}
              onMouseEnter={() => preloadRouteChunk('/account')}
              className="w-8 h-8 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#171717] hover:border-[#171717] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[15px] h-[15px] stroke-[1.75]" />
            </Link>

            <button
              onClick={() => {
                triggerHaptic('light');
                openCartDrawer();
              }}
              onMouseEnter={() => preloadRouteChunk('/cart')}
              className="relative w-8 h-8 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingBag className="w-[15px] h-[15px] stroke-[1.75]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-[#171717] text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                triggerHaptic('light');
                openMobileMenu();
              }}
              className="md:hidden w-8 h-8 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ─── Mobile Slide-Over Drawer ─── */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <>
                <m.div
                  key="mobile-nav-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={closeMobileMenu}
                  onTouchMove={(e) => e.preventDefault()}
                  className="fixed inset-0 z-[9998] bg-black/35 backdrop-blur-xs md:hidden"
                  aria-hidden="true"
                />

                <m.div
                  key="mobile-nav-drawer"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }}
                  className="fixed top-0 bottom-0 left-0 z-[9999] w-[88vw] max-w-[360px] h-[100dvh] max-h-[100dvh] bg-white border-r border-[#E5E5E5] shadow-2xl flex flex-col overflow-hidden md:hidden overscroll-contain"
                  role="dialog"
                  aria-label="Mobile Navigation"
                >
                  <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#F3F3F3] shrink-0">
                    <Logo variant="dark" size="sm" withTagline={false} />
                    <button
                      onClick={() => {
                        triggerHaptic('light');
                        closeMobileMenu();
                      }}
                      className="w-8 h-8 rounded-full border border-[#E5E5E5] bg-white hover:bg-[#171717] hover:text-white flex items-center justify-center text-[#171717] transition-colors cursor-pointer"
                      aria-label="Close menu"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex-1 px-4 py-4 space-y-5 overflow-y-auto text-left overscroll-contain no-scrollbar">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        closeMobileMenu();
                        openSearchModal();
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] text-xs text-[#737373] font-sans hover:border-[#171717] transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Search size={14} className="text-[#171717]" />
                        <span>Search tees, hoodies, fits...</span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-[#737373] bg-white border border-[#E5E5E5] px-1.5 py-0.5 rounded-full">
                        ⌘K
                      </span>
                    </button>

                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#737373] block px-1 mb-2">
                        Explore
                      </span>
                      {navLinks.map((link) => (
                        <Link
                          key={link.label}
                          to={link.href}
                          onClick={closeMobileMenu}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F3F3F3] text-[#171717] font-medium text-sm transition-colors group"
                        >
                          <span>{link.label}</span>
                          <ChevronRight size={15} className="text-[#737373] group-hover:text-[#171717] group-hover:translate-x-0.5 transition-all" />
                        </Link>
                      ))}
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[#E5E5E5]">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#737373] block px-1">
                        Fits
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {categoryShortcuts.map((cat) => (
                          <Link
                            key={cat.label}
                            to={cat.href}
                            onClick={() => {
                              triggerHaptic('light');
                              closeMobileMenu();
                            }}
                            className="p-2.5 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] hover:border-[#171717] transition-all flex flex-col justify-between group"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-[#171717]">
                                {cat.label}
                              </span>
                              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-white border border-[#E5E5E5] text-[#737373]">
                                {cat.spec}
                              </span>
                            </div>
                            <span className="text-[10px] text-[#737373] mt-1 leading-tight">
                              {cat.sub}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 pt-3 border-t border-[#E5E5E5]">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#737373] block px-1 mb-1">
                        Support
                      </span>
                      <Link
                        to="/size-guide"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Ruler size={14} className="text-[#737373]" />
                          <span>Size &amp; Fit Guide</span>
                        </div>
                        <ChevronRight size={13} className="text-[#737373]" />
                      </Link>
                      <Link
                        to="/track-order"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Package size={14} className="text-[#737373]" />
                          <span>Track Order</span>
                        </div>
                        <ChevronRight size={13} className="text-[#737373]" />
                      </Link>
                      <Link
                        to="/about"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Eye size={14} className="text-[#737373]" />
                          <span>About</span>
                        </div>
                        <ChevronRight size={13} className="text-[#737373]" />
                      </Link>
                      <Link
                        to="/contact"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#171717] hover:bg-[#F3F3F3] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Phone size={14} className="text-[#737373]" />
                          <span>Contact Us</span>
                        </div>
                        <ChevronRight size={13} className="text-[#737373]" />
                      </Link>
                    </div>

                    <div className="pt-3 border-t border-[#E5E5E5]">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={isAuthenticated ? '/account' : '/login'}
                          onClick={closeMobileMenu}
                          className="flex items-center justify-center gap-2 p-2.5 rounded-full bg-white border border-[#E5E5E5] text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors"
                        >
                          <User size={14} />
                          <span>{isAuthenticated ? 'Account' : 'Sign In'}</span>
                        </Link>
                        <Link
                          to="/account/wishlist"
                          onClick={closeMobileMenu}
                          className="flex items-center justify-center gap-2 p-2.5 rounded-full bg-white border border-[#E5E5E5] text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors"
                        >
                          <Heart size={14} />
                          <span>Wishlist</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div
                    className="p-3.5 border-t border-[#E5E5E5] bg-[#F3F3F3] space-y-2 text-left shrink-0"
                    style={{ paddingBottom: 'max(14px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}
                  >
                    <a
                      href={getWhatsAppUrl('Hi Bingooo, I would like to inquire about your apparel.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#191919] hover:bg-[#333333] text-white text-xs font-medium tracking-wide transition-colors cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>WhatsApp Support</span>
                    </a>
                    <div className="text-center text-[10px] font-medium tracking-[0.14em] uppercase text-[#737373]">
                      Bingooo
                    </div>
                  </div>
                </m.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
