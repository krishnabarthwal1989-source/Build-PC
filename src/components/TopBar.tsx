import React from 'react';
import {
  Bell,
  CheckCircle2,
  Cpu,
  Globe,
  HardDrive,
  Loader2,
  MapPin,
  MemoryStick,
  MonitorCog,
  Newspaper,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import { ComponentSlotKey, LanguageCode } from '../types/pc.ts';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

export type NavTabId =
  | 'use_budget'
  | 'build_prices'
  | 'nearby_shops'
  | 'news_radar'
  | 'shopkeeper_care';

interface TopBarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  activeRailSlot?: ComponentSlotKey | null;
  onJumpToSlot?: (slot: ComponentSlotKey) => void;
  comingSoonVotes?: number;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenAuthModal: () => void;
  onOpenBellDrawer: () => void;
  onOpenAdmin: () => void;
  adminOpen: boolean;
  unreadBellCount: number;
  cloudSaveStatus?: 'idle' | 'saving' | 'saved';
  hideMobileBottomNav?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  activeRailSlot = null,
  onJumpToSlot,
  comingSoonVotes = 0,
  language,
  onChangeLanguage,
  onOpenAuthModal,
  onOpenBellDrawer,
  onOpenAdmin,
  adminOpen,
  unreadBellCount,
  cloudSaveStatus = 'idle',
  hideMobileBottomNav = false,
}) => {
  const { profile, isPro } = useAuth();
  const t = UI_TRANSLATIONS[language];

  const mobileNavItems: Array<{
    id: NavTabId;
    label: string;
    mobileLabel?: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'use_budget',
      label: t.navUseBudget,
      mobileLabel: 'Builder',
      icon: <SlidersHorizontal className="w-5 h-5" strokeWidth={1.9} />,
    },
    {
      id: 'build_prices',
      label: t.navBuildPrices,
      mobileLabel: 'Parts',
      icon: <Cpu className="w-5 h-5" strokeWidth={1.9} />,
    },
    {
      id: 'nearby_shops',
      label: t.navNearbyShops,
      mobileLabel: 'Soon',
      icon: <MapPin className="w-5 h-5" strokeWidth={1.9} />,
      badge: comingSoonVotes,
    },
    {
      id: 'news_radar',
      label: t.navNewsRadar,
      mobileLabel: 'News',
      icon: <Newspaper className="w-5 h-5" strokeWidth={1.9} />,
    },
    {
      id: 'shopkeeper_care',
      label: t.navShopkeeperCare,
      mobileLabel: 'Slip',
      icon: <ShieldCheck className="w-5 h-5" strokeWidth={1.9} />,
    },
  ];

  const desktopRailItems: Array<{
    key: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    badge?: string;
    onClick: () => void;
  }> = [
    {
      key: 'builder',
      label: 'Builder',
      icon: <SlidersHorizontal className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && (activeTab === 'use_budget' || (activeTab === 'build_prices' && !activeRailSlot)),
      onClick: () => onSelectTab('use_budget'),
    },
    {
      key: 'cpu',
      label: 'CPU',
      icon: <Cpu className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'build_prices' && activeRailSlot === 'cpu',
      onClick: () => (onJumpToSlot ? onJumpToSlot('cpu') : onSelectTab('build_prices')),
    },
    {
      key: 'gpu',
      label: 'GPU',
      icon: <MonitorCog className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'build_prices' && activeRailSlot === 'gpu',
      onClick: () => (onJumpToSlot ? onJumpToSlot('gpu') : onSelectTab('build_prices')),
    },
    {
      key: 'ram',
      label: 'RAM',
      icon: <MemoryStick className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'build_prices' && activeRailSlot === 'ram',
      onClick: () => (onJumpToSlot ? onJumpToSlot('ram') : onSelectTab('build_prices')),
    },
    {
      key: 'parts_all',
      label: 'Parts',
      icon: <HardDrive className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'build_prices' && !['cpu', 'gpu', 'ram'].includes(activeRailSlot || ''),
      onClick: () => onSelectTab('build_prices'),
    },
    {
      key: 'coming_soon',
      label: 'Coming Soon',
      icon: <MapPin className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'nearby_shops',
      badge: String(comingSoonVotes),
      onClick: () => onSelectTab('nearby_shops'),
    },
    {
      key: 'news',
      label: 'News',
      icon: <Newspaper className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'news_radar',
      onClick: () => onSelectTab('news_radar'),
    },
    {
      key: 'slip',
      label: 'Slip & Care',
      icon: <ShieldCheck className="w-5 h-5" strokeWidth={1.85} />,
      active: !adminOpen && activeTab === 'shopkeeper_care',
      onClick: () => onSelectTab('shopkeeper_care'),
    },
  ];

  return (
    <>
      {/* Top Frosted-Glass Header Bar (relative on mobile so keyboard has room; sticky on desktop) */}
      <header className="relative xl:sticky xl:top-0 z-40 bg-[#0F111A]/55 backdrop-blur-xl border-b border-white/15 no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo: Glowing Blue-Purple Microchip Icon + Bold White RigMitra */}
          <button
            type="button"
            onClick={() => onSelectTab('use_budget')}
            className="flex items-center gap-2.5 text-left group shrink-0 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/35 via-indigo-500/40 to-fuchsia-500/35 border border-indigo-400/40 shadow-[0_0_24px_rgba(99,102,241,0.38)] flex items-center justify-center group-hover:scale-105 transition">
              <Cpu className="w-5 h-5 text-white drop-shadow-[0_0_8px_rgba(165,180,252,0.8)]" strokeWidth={2.1} />
            </div>
            <div className="leading-tight">
              <div className="font-display font-extrabold text-white text-lg sm:text-xl tracking-tight">
                RigMitra
              </div>
              <span className="hidden sm:block text-[11px] text-slate-400 font-medium">
                Indian PC Builder &amp; Price Guide
              </span>
            </div>
          </button>

          {/* Right Controls: Live Email Auto-Save Status, Pill Language Selector, Admin, Bell, Build Pass, Account */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Live Email-Linked Cloud Auto-Save Status (Emerald #34D399) */}
            {profile && (
              <div
                title={`Auto-saved to ${profile.email}`}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[#34D399] text-[11px] font-semibold max-w-[220px]"
              >
                {cloudSaveStatus === 'saving' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#34D399] shrink-0" strokeWidth={2} />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" strokeWidth={2} />
                )}
                <span className="truncate">
                  {cloudSaveStatus === 'saving' ? 'Saving...' : `Saved · ${profile.email}`}
                </span>
              </div>
            )}

            {/* Pill-Shaped Frosted Dark-Glass Language Selector */}
            <label className="relative flex items-center bg-white/[0.07] hover:bg-white/[0.11] border border-white/[0.12] rounded-full px-3 sm:px-3.5 py-1.5 text-xs text-slate-100 transition shrink-0 cursor-pointer">
              <Globe className="w-4 h-4 text-indigo-300 mr-1.5 shrink-0" strokeWidth={2} />
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                className="bg-transparent font-semibold text-white focus:outline-none cursor-pointer pr-1 text-xs"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#0B0D16] text-white">
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Admin Console Button */}
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin Price Sync & Sponsor Console"
              title="Admin Console (Force Sync, Price Override, Sponsors & Leads)"
              className={`inline-flex items-center justify-center p-2 rounded-full border transition shrink-0 cursor-pointer ${
                adminOpen
                  ? 'bg-indigo-500/30 border-indigo-400/50 text-white shadow-[0_0_16px_rgba(99,102,241,0.35)]'
                  : 'bg-white/[0.06] border-white/[0.10] text-slate-200 hover:bg-white/[0.12] hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" strokeWidth={2} />
            </button>

            {/* Notification Bell Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenBellDrawer}
              aria-label="Price Drop Notifications"
              className="relative p-2 rounded-full border border-white/[0.10] bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white transition shrink-0 cursor-pointer"
            >
              <Bell className="w-4 h-4" strokeWidth={2} />
              {unreadBellCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center font-mono-num shadow-[0_0_10px_rgba(244,63,94,0.65)]">
                  {unreadBellCount}
                </span>
              )}
            </button>

            {/* Build Pass ₹99 Pill */}
            {isPro ? (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[#34D399] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-emerald-500/20 transition"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                <span>Build Pass Active</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-400/15 hover:bg-indigo-400/25 border border-indigo-300/30 text-indigo-100 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-indigo-300" strokeWidth={2} />
                <span>Build Pass · ₹99</span>
              </button>
            )}

            {/* Sign-In / Account Pill */}
            <button
              type="button"
              onClick={onOpenAuthModal}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                profile
                  ? 'bg-white/[0.08] text-white border-white/[0.14] hover:bg-white/[0.14]'
                  : 'bg-gradient-to-r from-blue-600/80 to-indigo-600/80 hover:from-blue-500/90 hover:to-indigo-500/90 text-white border-indigo-400/40 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
              }`}
            >
              <User className="w-4 h-4" strokeWidth={2} />
              <span className="max-w-[92px] truncate">
                {profile ? profile.displayName || profile.email.split('@')[0] : 'Sign In'}
              </span>
            </button>
          </div>
        </div>

        {/* Compact Live Cloud-Saved Strip on Mobile/Tablet (scrolls away naturally because header is relative) */}
        {profile && (
          <div className="lg:hidden bg-emerald-500/10 border-t border-emerald-400/20 px-3 py-1 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#34D399]">
            {cloudSaveStatus === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#34D399]" strokeWidth={2} />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" strokeWidth={2} />
            )}
            <span className="truncate">
              {cloudSaveStatus === 'saving'
                ? `Syncing changes to ${profile.email}...`
                : `✓ Auto-saved to ${profile.email}`}
            </span>
          </div>
        )}
      </header>

      {/* Desktop / Large Tablet Slim Left Vertical Glass Rail (w-20) */}
      <aside
        aria-label="Primary sidebar navigation"
        className="hidden xl:flex fixed left-0 top-16 bottom-0 w-20 z-30 bg-[#0F111A]/50 backdrop-blur-xl border-r border-white/15 flex-col items-center py-4 gap-1.5 overflow-y-auto no-print"
      >
        {desktopRailItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            className={`relative w-[66px] flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border transition cursor-pointer ${
              item.active
                ? 'bg-indigo-500/20 border-indigo-400/40 text-white shadow-[0_0_20px_rgba(99,102,241,0.25)]'
                : 'bg-transparent border-transparent text-slate-400 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.08]'
            }`}
          >
            {item.badge !== undefined && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/40 text-[9px] font-bold text-fuchsia-200 font-mono-num flex items-center justify-center">
                {item.badge}
              </span>
            )}
            <span className={item.active ? 'text-indigo-300' : ''}>{item.icon}</span>
            <span className="text-[10px] font-semibold leading-tight text-center truncate max-w-full">
              {item.label}
            </span>
          </button>
        ))}
      </aside>

      {/* Mobile & Tablet Clean Bottom Glass Tab Bar (Auto-hides while typing) */}
      {!hideMobileBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="xl:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0F111A]/75 backdrop-blur-xl border-t border-white/15 px-1.5 py-1.5 no-print"
        >
          <div className="grid grid-cols-5 gap-1 max-w-2xl mx-auto">
            {mobileNavItems.map((item) => {
              const active = !adminOpen && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-500/20 border-indigo-400/40 text-white'
                      : 'bg-transparent border-transparent text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {item.badge !== undefined && (
                    <span className="absolute top-0.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/40 text-[9px] font-bold text-fuchsia-200 font-mono-num flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                  <span className={active ? 'text-indigo-300' : ''}>{item.icon}</span>
                  <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full">
                    {item.mobileLabel || item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
