import { useState } from 'react';
import { STOREFRONT_URL } from '../lib/api';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { adminLogout } from '../lib/auth';
import { useToast } from './Toast';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Ticket,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Store,
  Palette,
  FolderTree,
  Boxes,
  MessageSquare,
  RotateCcw,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    icon: any;
    label: string;
    end?: boolean;
    badge?: string;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/orders', icon: ShoppingBag, label: 'Orders' },
    ],
  },
  {
    label: 'Catalog & Studio',
    items: [
      { to: '/products', icon: Package, label: 'Products' },
      { to: '/categories', icon: FolderTree, label: 'Categories' },
      { to: '/inventory', icon: Boxes, label: 'Inventory' },
      { to: '/customizer', icon: Palette, label: 'Custom Studio' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/customers', icon: Users, label: 'Customers' },
      { to: '/reviews', icon: MessageSquare, label: 'Reviews' },
      { to: '/returns', icon: RotateCcw, label: 'Returns & Refunds' },
    ],
  },
  {
    label: 'Storefront & Config',
    items: [
      { to: '/coupons', icon: Ticket, label: 'Coupons' },
      { to: '/rewards', icon: Sparkles, label: 'Game & Rewards' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export function AdminLayout() {
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    adminLogout();
    toast.info('Signed Out', 'You have been signed out of admin console.');
    navigate('/login');
  };

  const currentRouteName = () => {
    const p = location.pathname;
    for (const grp of NAV_GROUPS) {
      for (const item of grp.items) {
        if (item.end ? p === item.to : p.startsWith(item.to)) {
          return item.label;
        }
      }
    }
    return 'Management';
  };

  const sidebarW = collapsed ? 'w-[76px]' : 'w-[260px]';

  return (
    <div className="flex min-h-screen bg-[#F3F3F3] text-[#111111] font-sans selection:bg-[#111111] selection:text-white">
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-200"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Minimal Monochrome Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-[#E5E5E5] transition-all duration-200 ease-out
          ${sidebarW}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto shrink-0
        `}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center h-[64px] border-b border-[#E5E5E5] px-4 shrink-0 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed ? (
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-baseline font-sans font-extrabold text-[20px] uppercase tracking-[-0.05em] leading-none text-[#111111] select-none">
                BINGOOO
                <sup className="text-[0.38em] font-semibold tracking-normal ml-[1px] -top-[0.75em]">®</sup>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold uppercase tracking-wider bg-[#F3F3F3] text-[#737373] border border-[#E5E5E5]">
                Admin
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-center w-8 h-8 rounded-full border border-[#E5E5E5] bg-white p-1 shrink-0">
              <img
                src="/bingooo-submark.png?v=3"
                alt="Bingooo"
                className="w-full h-full object-contain select-none"
              />
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex items-center justify-center w-7 h-7 border border-[#E5E5E5] rounded-full bg-white text-[#737373] hover:text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft
              size={14}
              className={`transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="flex lg:hidden items-center justify-center w-8 h-8 border border-[#E5E5E5] rounded-full bg-white text-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto overflow-x-hidden">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div className="px-3 pb-1 text-[10px] font-mono font-semibold tracking-[0.16em] text-[#737373] uppercase">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 no-underline
                      ${collapsed ? 'justify-center px-2' : ''}
                      ${
                        isActive
                          ? 'bg-[#111111] text-white font-semibold'
                          : 'text-[#525252] hover:bg-[#F3F3F3] hover:text-[#111111]'
                      }`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={15} className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className="ml-auto px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-[#F3F3F3] text-[#111111] border border-[#E5E5E5]">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className={`border-t border-[#E5E5E5] p-3 shrink-0 bg-[#FAFAFA] ${collapsed ? 'px-2' : ''}`}>
          {!collapsed && user && (
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-[#E5E5E5] mb-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-[#111111] text-white font-mono font-bold text-xs shrink-0">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#111111] truncate leading-tight">
                  {user.fullName || user.email}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                  <span className="text-[9px] font-mono uppercase tracking-wider text-[#737373] truncate">
                    {user.role?.replace('_', ' ') || 'ADMIN'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className={`flex items-center gap-2 w-full rounded-full px-3 py-2 text-xs font-medium text-[#111111] bg-white border border-[#E5E5E5] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-1' : 'justify-center'
            }`}
            title="Sign out of Admin"
          >
            <LogOut size={14} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between h-[64px] bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] px-4 lg:px-8 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex lg:hidden items-center justify-center w-9 h-9 rounded-full bg-white border border-[#E5E5E5] text-[#111111] hover:border-[#111111] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#737373]">
                Admin
              </span>
              <span className="text-[#D4D4D4]">/</span>
              <span className="text-xs font-semibold text-[#111111] bg-[#F3F3F3] px-3 py-1 rounded-full border border-[#E5E5E5]">
                {currentRouteName()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAFAFA] border border-[#E5E5E5]">
              <span className="w-2 h-2 rounded-full bg-[#111111]" />
              <span className="text-[10px] font-mono font-semibold tracking-wider text-[#525252] uppercase">
                API Online
              </span>
            </div>

            <a
              href={STOREFRONT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] transition-colors no-underline"
            >
              <Store size={13} />
              <span className="hidden xs:inline">Storefront</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
