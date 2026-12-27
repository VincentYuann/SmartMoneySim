import type { NavTab } from '../types';
import { TuxedoCatIcon } from './ui/TuxedoCatIcon';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  sessionLocked: boolean;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  sessionLocked,
}: SidebarProps) {
  const navBtnClass = (tab: NavTab) =>
    `relative w-full flex items-center gap-2 px-2.5 py-2 rounded text-[12px] font-semibold tracking-[0.1px] transition-colors text-left cursor-pointer ${
      activeTab === tab
        ? 'bg-dark-surface-high text-dark-on-surface before:content-[""] before:absolute before:left-0 before:inset-y-1.5 before:w-[2px] before:rounded-r-full before:bg-brand-blue'
        : 'text-dark-on-muted hover:text-dark-on-surface hover:bg-dark-surface-high'
    }`;

  const sidebarContent = (
    <aside
      aria-label="Primary Sidebar"
      className="w-[196px] shrink-0 bg-dark-sidebar border-r border-dark-border h-full flex flex-col"
    >
      <div className="flex flex-col">
        <div className="h-12 px-4 flex items-center justify-between gap-2 border-b border-dark-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-dark-surface-high border border-dark-border flex items-center justify-center shrink-0">
              <TuxedoCatIcon className="w-6 h-6" />
            </div>
            <span className="font-headline text-[15px] font-semibold tracking-tight text-dark-on-surface">
              TradeSync
            </span>
          </div>
        </div>

        <nav aria-label="Main navigation" className="p-2 flex flex-col gap-1">
          <button
            type="button"
            className={navBtnClass('cockpit')}
            aria-current={activeTab === 'cockpit' ? 'page' : undefined}
            onClick={() => onSelectTab('cockpit')}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${activeTab === 'cockpit' ? 'text-brand-blue' : ''}`}
              aria-hidden="true"
            >
              speed
            </span>
            <span>Cockpit</span>
          </button>

          <button
            type="button"
            className={navBtnClass('analytics')}
            aria-current={activeTab === 'analytics' ? 'page' : undefined}
            onClick={() => onSelectTab('analytics')}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${activeTab === 'analytics' ? 'text-brand-blue' : ''}`}
              aria-hidden="true"
            >
              monitoring
            </span>
            <span>Analytics</span>
          </button>

          <button
            type="button"
            className={navBtnClass('connections')}
            aria-current={activeTab === 'connections' ? 'page' : undefined}
            onClick={() => onSelectTab('connections')}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${activeTab === 'connections' ? 'text-brand-blue' : ''}`}
              aria-hidden="true"
            >
              cable
            </span>
            <span>Connections</span>
          </button>

          <button
            type="button"
            className={navBtnClass('risk')}
            aria-current={activeTab === 'risk' ? 'page' : undefined}
            onClick={() => onSelectTab('risk')}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${activeTab === 'risk' ? 'text-brand-blue' : ''}`}
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="flex-1">Risk Management</span>
            {sessionLocked && (
              <span className="w-2 h-2 rounded-full bg-loss" title="Session Locked" aria-label="Session Locked" />
            )}
          </button>

          <button
            type="button"
            className={navBtnClass('calendar')}
            aria-current={activeTab === 'calendar' ? 'page' : undefined}
            onClick={() => onSelectTab('calendar')}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${activeTab === 'calendar' ? 'text-brand-blue' : ''}`}
              aria-hidden="true"
            >
              calendar_month
            </span>
            <span>Economic Calendar</span>
          </button>
        </nav>
      </div>
    </aside>
  );

  return (
    <div className="hidden md:flex shrink-0">{sidebarContent}</div>
  );
}

const MOBILE_NAV_ITEMS: ReadonlyArray<{ tab: NavTab; label: string; icon: string }> = [
  { tab: 'cockpit', label: 'Cockpit', icon: 'speed' },
  { tab: 'analytics', label: 'Analytics', icon: 'monitoring' },
  { tab: 'connections', label: 'Connect', icon: 'cable' },
  { tab: 'risk', label: 'Risk', icon: 'verified_user' },
  { tab: 'calendar', label: 'Calendar', icon: 'calendar_month' },
];

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  sessionLocked: boolean;
}

export function MobileBottomNav({ activeTab, onSelectTab, sessionLocked }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden shrink-0 bg-dark-sidebar border-t border-dark-border pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5">
        {MOBILE_NAV_ITEMS.map(({ tab, label, icon }) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 min-h-[54px] text-[10px] font-semibold tracking-[0.1px] transition-colors cursor-pointer ${
                isActive ? 'text-dark-on-surface' : 'text-dark-on-muted active:text-dark-on-surface'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 inset-x-3 h-[2px] rounded-b-full bg-brand-blue"
                  aria-hidden="true"
                />
              )}
              <span className="relative inline-flex">
                <span
                  className={`material-symbols-outlined text-[20px] ${isActive ? 'text-brand-blue' : ''}`}
                  aria-hidden="true"
                >
                  {icon}
                </span>
                {tab === 'risk' && sessionLocked && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-loss border border-dark-sidebar"
                    title="Session Locked"
                    aria-label="Session Locked"
                  />
                )}
              </span>
              <span className="leading-none truncate max-w-full px-0.5">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
