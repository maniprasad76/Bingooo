import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Heart, ShoppingBag, User } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useCartStore } from '../../store/cart';
import { useUIStore } from '../../store/ui';
import { triggerHaptic } from '../../lib/native/capacitorBridge';

export function MobileNav() {
  const location = useLocation();
  const itemCount = useCartStore((s) => s.itemCount);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);

  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (
      path.startsWith('/shop') ||
      path.startsWith('/category') ||
      path.startsWith('/product') ||
      path.startsWith('/collection')
    ) {
      return 'shop';
    }
    if (path.startsWith('/wishlist')) return 'wishlist';
    if (path.startsWith('/cart') || path.startsWith('/checkout')) return 'bag';
    if (
      path.startsWith('/account') ||
      path.startsWith('/login') ||
      path.startsWith('/signup')
    ) {
      return 'profile';
    }
    return '';
  };

  const activeTab = getActiveTab();

  const navItems = [
    { id: 'home', label: 'Home', href: '/', icon: Home },
    { id: 'shop', label: 'Shop', href: '/shop', icon: LayoutGrid },
    { id: 'wishlist', label: 'Wishlist', href: '/wishlist', icon: Heart },
    { id: 'bag', label: 'Bag', onClick: openDrawer, icon: ShoppingBag, badge: itemCount },
    { id: 'profile', label: 'Account', href: '/account', icon: User },
  ];

  if (mobileMenuOpen) {
    return null;
  }

  return (
    <nav
      className="fixed left-1/2 -translate-x-1/2 z-40 w-[calc(100%-28px)] max-w-[364px] md:hidden select-none pointer-events-none"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
      aria-label="Mobile Navigation"
    >
      <div className="pointer-events-auto h-14 w-full bg-white/95 backdrop-blur-xl border border-[#E5E5E5] rounded-full px-2 py-1.5 flex items-center justify-between shadow-[0_10px_28px_rgba(0,0,0,0.08)]">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          const buttonContent = (
            <m.div
              whileTap={{ scale: 0.9 }}
              className={cn(
                'relative flex h-11 w-full items-center justify-center rounded-full transition-colors duration-150',
                isActive ? 'text-[#111111]' : 'text-[#737373] hover:text-[#111111]'
              )}
            >
              {isActive && (
                <m.div
                  layoutId="mobile-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F5F5F5] border border-[#E5E5E5]"
                />
              )}

              <div className="relative flex items-center justify-center">
                <Icon
                  size={19}
                  className={cn(
                    'transition-all duration-150',
                    isActive ? 'stroke-[2.2]' : 'stroke-[1.75]'
                  )}
                />

                {item.id === 'bag' && (
                  <AnimatePresence>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <m.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                        className="absolute -top-1.5 -right-2 flex h-[17px] min-w-[17px] px-1 items-center justify-center rounded-full bg-[#111111] text-[9px] font-bold text-white font-mono"
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </m.span>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {isActive && (
                <m.span
                  layoutId="mobile-nav-dot"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  className="absolute bottom-1 w-1 h-1 rounded-full bg-[#111111]"
                />
              )}
            </m.div>
          );

          if (item.onClick) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  item.onClick!();
                }}
                className="relative flex-1 h-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-full"
                aria-label={item.label}
                title={item.label}
              >
                {buttonContent}
              </button>
            );
          }

          return (
            <Link
              key={item.id}
              to={item.href!}
              onClick={() => triggerHaptic('selection')}
              className="relative flex-1 h-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-full"
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {buttonContent}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
