import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  Megaphone,
  Mail,
  IndianRupee,
  SlidersHorizontal,
  PlugZap,
  LogOut,
  X,
} from 'lucide-react';
import { AdminTab, AdminUser } from '../types/admin';

interface SidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  adminUser: AdminUser;
  onLogout: () => void;
  unreadMailCount: number;
  activeAdsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  adminUser,
  onLogout,
  unreadMailCount,
  activeAdsCount,
  mobileOpen,
  onCloseMobile,
}) => {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }> = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
    {
      id: 'ads',
      label: 'Brand Advertisements',
      icon: Megaphone,
      badge: activeAdsCount,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'mailbox',
      label: 'Brand Inquiry Mail',
      icon: Mail,
      badge: unreadMailCount,
      badgeColor: 'bg-rose-600 text-white border-rose-500',
    },
    { id: 'pricing', label: 'Ad Packages & Billing', icon: IndianRupee },
    { id: 'site-control', label: 'Main Site Controls', icon: SlidersHorizontal },
    { id: 'integration', label: 'Ad Widget & Integration', icon: PlugZap },
  ];

  const handleSelect = (id: AdminTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="h-full flex flex-col bg-white border-r border-slate-200 w-68">
      {/* Brand Header with Sakhi Udaan Logo */}
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-rose-100 shadow-xs p-0.5 flex items-center justify-center shrink-0">
            <img
              src="/sakhi-udaan-logo.png"
              alt="Sakhi Udaan logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900 tracking-tight">Sakhi Udaan</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
              Admin Command
            </p>
          </div>
        </div>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Workspace Status Indicator */}
      <div className="px-4 pt-4">
        <div className="px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-between bg-emerald-50 border-emerald-200 text-emerald-800">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Portal Active
          </span>
          <button
            type="button"
            onClick={() => handleSelect('integration')}
            className="text-[10px] underline hover:text-emerald-950 cursor-pointer"
          >
            Widget
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary" className="flex-1 p-3 space-y-1 overflow-y-auto mt-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm shadow-rose-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>

              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    isActive
                      ? 'bg-white/20 text-white border-white/30'
                      : item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Profile & Logout */}
      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-extrabold text-xs flex items-center justify-center shrink-0">
            SA
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{adminUser.name}</p>
            <p className="text-[10px] text-slate-500 truncate">{adminUser.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside aria-label="Sidebar" className="hidden lg:block shrink-0 h-screen sticky top-0">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={onCloseMobile}
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex"
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
