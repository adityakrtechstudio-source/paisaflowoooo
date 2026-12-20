import { useEffect, useState, type FormEvent } from 'react';
import {
  ChevronRight,
  HelpCircle,
  IndianRupee,
  LayoutGrid,
  Lock,
  LogOut,
  Moon,
  PiggyBank,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { GENERATED_IMAGES } from '../data/seedData';
import type { CurrencyCode, ExpenseCategory, PaymentMethod } from '../types';
import { CURRENCY_META, formatMoney } from '../utils/format';
import { CURRENCIES, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../utils/validation';

type DrawerKind = 'categories' | 'goals' | 'recurring' | 'pin' | 'help' | null;

export function UserProfileScreen() {
  const {
    profile,
    theme,
    toggleTheme,
    logOut,
    isCloudSynced,
    signInWithGoogle,
    goals,
    saveGoal,
    deleteGoal,
    recurring,
    toggleRecurring,
    saveRecurring,
    deleteRecurring,
    updatePreferences,
    showToast,
    t,
  } = usePaisaFlow();

  const [drawer, setDrawer] = useState<DrawerKind>(null);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('2027-08-15');
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDay, setBillDay] = useState('15');
  const [billCat, setBillCat] = useState<ExpenseCategory>('Bills & Utilities');
  const [billMethod, setBillMethod] = useState<PaymentMethod>('UPI');
  const [drawerError, setDrawerError] = useState<string | null>(null);

  useEffect(() => {
    if (!drawer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawer(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [drawer]);

  const cycleCurrency = () => {
    const idx = CURRENCIES.indexOf(profile.currency);
    const next: CurrencyCode = CURRENCIES[(idx + 1) % CURRENCIES.length];
    void updatePreferences({ currency: next });
    showToast(`Currency switched to ${CURRENCY_META[next].label}`);
  };

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    setDrawerError(null);
    const targetNum = Number(goalTarget);
    const savedNum = Number(goalSaved || '0');
    if (!Number.isFinite(targetNum) || !Number.isFinite(savedNum)) {
      setDrawerError('Enter valid numeric amounts for your savings goal.');
      return;
    }
    try {
      const err = await saveGoal(goalName, targetNum, savedNum, goalDeadline);
      if (err) {
        setDrawerError(err);
        return;
      }
      setGoalName('');
      setGoalTarget('');
      setGoalSaved('');
    } catch {
      setDrawerError('Could not save this goal right now. Please try again.');
    }
  };

  const handleAddBill = async (e: FormEvent) => {
    e.preventDefault();
    setDrawerError(null);
    const amountNum = Number(billAmount);
    const dueDayNum = Number(billDay);
    if (!Number.isFinite(amountNum) || !Number.isFinite(dueDayNum)) {
      setDrawerError('Enter a valid amount and due day (1–31).');
      return;
    }
    try {
      const err = await saveRecurring({
        title: billTitle,
        amount: amountNum,
        category: billCat,
        dueDay: dueDayNum,
        paymentMethod: billMethod,
        active: true,
      });
      if (err) {
        setDrawerError(err);
        return;
      }
      setBillTitle('');
      setBillAmount('');
    } catch {
      setDrawerError('Could not save this recurring bill right now. Please try again.');
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8 flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
          {t.profileTitle}
        </h1>
        <div className="flex items-center gap-2">
          <LanguageSwitcher variant="icon" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light and Dark Mode"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Identity Column */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-4">
            <img
              src={profile.photoURL || GENERATED_IMAGES.avatarPriya}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
            />
            <div className="flex flex-col min-w-0 flex-1">
              <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                {profile.displayName}
              </h2>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {profile.email}
              </span>
              {profile.phone && (
                <span className="font-mono text-xs text-light-primary dark:text-dark-primary mt-0.5">
                  {profile.phone}
                </span>
              )}
            </div>
          </article>

          {!isCloudSynced && (
            <div className="rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">Sync across devices</span>
                <span className="text-xs opacity-90">
                  You are currently in local preview mode. Sign in with Google to save transactions and budgets to the cloud.
                </span>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="self-start min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
              >
                Sign in with Google
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void logOut()}
            className="hidden lg:inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            {t.logOut}
          </button>
        </div>

        {/* Menu Groups Column */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Money Tools */}
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              {t.moneyTools}
            </h3>
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerError(null);
                    setDrawer('categories');
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <LayoutGrid className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.expenseCategories}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerError(null);
                    setDrawer('goals');
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <PiggyBank className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.savingsGoals}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-light-on-surface-variant tabular-nums">
                    {goals.length}
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerError(null);
                    setDrawer('recurring');
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.recurringBills}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-light-on-surface-variant tabular-nums">
                    {recurring.filter((r) => r.active).length}
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            </ul>
          </section>

          {/* Preferences */}
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              {t.preferences}
            </h3>
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <li>
                <button
                  type="button"
                  onClick={cycleCurrency}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-3">
                    <IndianRupee className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.defaultCurrency}</span>
                  </div>
                  <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                    {CURRENCY_META[profile.currency].label}
                  </span>
                </button>
              </li>
              <LanguageSwitcher variant="list-row" />
              <li>
                <button
                  type="button"
                  onClick={() => setDrawer('pin')}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.appPinPrivacy}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-light-on-surface-variant">
                    {profile.pinEnabled ? t.enabled : t.off}
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </button>
              </li>
              <PWAInstallButton variant="list-row" />
              <li>
                <button
                  type="button"
                  onClick={() => setDrawer('help')}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors rounded-b-lg"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                    <span className="text-sm font-medium">{t.helpFaqAbout}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </section>

          <button
            type="button"
            onClick={() => void logOut()}
            className="lg:hidden inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            {t.logOut}
          </button>
        </div>
      </div>

      {/* Interactive Drawer Modal */}
      {drawer && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawer(null);
          }}
        >
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-xl bg-light-background dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl animate-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                {drawer === 'categories' && 'Expense Categories'}
                {drawer === 'goals' && 'Savings Goals'}
                {drawer === 'recurring' && 'Recurring Bills & Reminders'}
                {drawer === 'pin' && 'App PIN & Privacy'}
                {drawer === 'help' && 'Help, FAQ & About'}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDrawer(null)}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {drawerError && (
              <p className="text-xs px-3 py-2 rounded-md bg-light-error-container text-light-on-error-container">
                {drawerError}
              </p>
            )}

            {drawer === 'categories' && (
              <div className="grid grid-cols-2 gap-2.5">
                {EXPENSE_CATEGORIES.map((cat) => (
                  <div
                    key={cat}
                    className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high px-3.5 py-2.5 text-sm font-medium text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    {cat}
                  </div>
                ))}
              </div>
            )}

            {drawer === 'goals' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3">
                  {goals.map((g) => {
                    const pct = Math.min(100, Math.round((g.currentAmount / Math.max(1, g.targetAmount)) * 100));
                    return (
                      <div
                        key={g.id}
                        className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high p-3.5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{g.name}</span>
                          <button
                            type="button"
                            aria-label={`Delete ${g.name}`}
                            onClick={() => void deleteGoal(g.id)}
                            className="text-light-outline hover:text-light-error"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="w-full h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container overflow-hidden">
                          <div
                            className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          <span>
                            {formatMoney(g.currentAmount, profile.currency)} /{' '}
                            {formatMoney(g.targetAmount, profile.currency)}
                          </span>
                          <span>{pct}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={(e) => void handleAddGoal(e)} className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Add New Goal
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Goal name (e.g., Home Down Payment)"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="Target (INR)"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Saved so far"
                      value={goalSaved}
                      onChange={(e) => setGoalSaved(e.target.value)}
                      className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums"
                    />
                  </div>
                  <input
                    type="date"
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add Goal
                  </button>
                </form>
              </div>
            )}

            {drawer === 'recurring' && (
              <div className="flex flex-col gap-4">
                <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                  {recurring.map((r) => (
                    <li
                      key={r.id}
                      className="px-3.5 py-3 flex items-center justify-between gap-2 bg-light-surface-container-low dark:bg-dark-surface-container-high"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold truncate">{r.title}</span>
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {formatMoney(r.amount, profile.currency)} · Due day {r.dueDay} · {r.paymentMethod}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void toggleRecurring(r)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            r.active
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-container-highest dark:bg-dark-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {r.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${r.title}`}
                          onClick={() => void deleteRecurring(r.id)}
                          className="text-light-outline hover:text-light-error"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <form onSubmit={(e) => void handleAddBill(e)} className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Add Recurring Bill
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Bill title (e.g., Internet, EMI)"
                    value={billTitle}
                    onChange={(e) => setBillTitle(e.target.value)}
                    className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="Amount (INR)"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      max="31"
                      placeholder="Due Day (1-31)"
                      value={billDay}
                      onChange={(e) => setBillDay(e.target.value)}
                      className="min-h-[42px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={billCat}
                      onChange={(e) => setBillCat(e.target.value as ExpenseCategory)}
                      className="min-h-[42px] px-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={billMethod}
                      onChange={(e) => setBillMethod(e.target.value as PaymentMethod)}
                      className="min-h-[42px] px-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                    >
                      {PAYMENT_METHODS.map((pm) => (
                        <option key={pm} value={pm}>
                          {pm}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add Bill
                  </button>
                </form>
              </div>
            )}

            {drawer === 'pin' && (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Require a PIN confirmation preference for sensitive exports and edits on your account.
                </p>
                <div className="flex items-center justify-between rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high p-4 border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-sm font-semibold">Privacy Lock Preference</span>
                  <button
                    type="button"
                    onClick={() => {
                      void updatePreferences({ pinEnabled: !profile.pinEnabled });
                      showToast(!profile.pinEnabled ? 'Privacy lock enabled' : 'Privacy lock disabled');
                    }}
                    className={`min-h-[36px] px-4 rounded-full text-xs font-semibold ${
                      profile.pinEnabled
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-highest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {profile.pinEnabled ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {drawer === 'help' && (
              <div className="flex flex-col gap-3 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                <p>
                  <strong className="text-light-on-surface dark:text-dark-on-surface">PaisaFlow</strong> helps you track UPI, card, cash, and bank transactions with clear monthly budgets and spending reports.
                </p>
                <p>
                  Tap any transaction to edit or delete it. Switch currencies under Preferences to view balances in INR, USD, EUR, or GBP.
                </p>
                <p>
                  Sign in with Google on the Profile or Login screen to sync your transactions, budgets, goals, and recurring bills across devices.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
