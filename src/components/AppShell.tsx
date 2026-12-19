import type { ReactNode } from 'react';
import {
  BarChart3,
  Home,
  LogOut,
  Moon,
  Plus,
  ReceiptText,
  Sun,
  User,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { GENERATED_IMAGES } from '../data/seedData';
import type { ScreenId } from '../types';
import { BrandMark } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface NavTab {
  id: ScreenId;
  labelKey: 'navHome' | 'navTransactions' | 'navBudgets' | 'navReports' | 'navProfile';
  icon: LucideIcon;
}

const NAV_TABS: NavTab[] = [
  { id: 'home', labelKey: 'navHome', icon: Home },
  { id: 'transactions', labelKey: 'navTransactions', icon: ReceiptText },
  { id: 'budgets', labelKey: 'navBudgets', icon: Wallet },
  { id: 'reports', labelKey: 'navReports', icon: BarChart3 },
  { id: 'profile', labelKey: 'navProfile', icon: User },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { screen, navigate, theme, toggleTheme, t, profile, isCloudSynced, logOut, toast } =
    usePaisaFlow();

  return (
    <div className="min-h-screen w-full bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 py-6 justify-between">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 px-2 text-left rounded-lg focus-visible:outline"
          >
            <BrandMark size="sm" />
            <span className="font-headline text-xl font-extrabold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              PaisaFlow
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('add-expense', { txType: 'expense' })}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t.addTransaction}
          </button>

          <nav aria-label="Sidebar Navigation" className="flex flex-col gap-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 min-h-[44px] px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{t[tab.labelKey]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <PWAInstallButton variant="sidebar" />
          <LanguageSwitcher variant="sidebar" />
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center justify-between min-h-[40px] px-3 rounded-lg text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
              {theme === 'dark' ? t.lightMode : t.darkMode}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors text-left"
          >
            <img
              src={profile.photoURL || GENERATED_IMAGES.avatarPriya}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
            />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {profile.displayName}
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {isCloudSynced ? t.cloudSynced : t.previewMode}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => void logOut()}
            className="flex items-center gap-2.5 min-h-[38px] px-3 rounded-lg text-xs font-semibold text-light-error dark:text-dark-error hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/40 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            {t.logOut}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="w-full max-w-6xl mx-auto flex-1 pb-24 lg:pb-10">{children}</div>
      </div>

      {/* Mobile Floating Plus Action Button */}
      <button
        type="button"
        onClick={() => navigate('add-expense', { txType: 'expense' })}
        aria-label="Quick Add Expense or Income"
        className="lg:hidden fixed bottom-20 right-4 w-14 h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-lg inline-flex items-center justify-center z-40 active:scale-95 transition-transform"
      >
        <Plus className="w-7 h-7" aria-hidden="true" />
      </button>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Primary Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-light-surface/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-1 py-1.5 z-30"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = screen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-1 rounded-lg transition-colors ${
                  active
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={active ? 2.5 : 2}
                  aria-hidden="true"
                />
                <span className="text-[11px] leading-tight font-semibold whitespace-nowrap truncate max-w-full px-0.5">
                  {t[tab.labelKey]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface text-sm font-semibold shadow-lg animate-slide-up whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
