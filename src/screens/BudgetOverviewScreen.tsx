import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import { CATEGORY_STYLES } from '../components/CategoryMeta';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { DEFAULT_REFERENCE_DATE } from '../data/seedData';
import type { BudgetPeriod, BudgetRecord, ExpenseCategory } from '../types';
import { formatFullMonthYear, formatMoney, getRemainingDaysInMonth } from '../utils/format';
import { EXPENSE_CATEGORIES } from '../utils/validation';
import { translateCategory } from '../utils/i18n';

export function BudgetOverviewScreen() {
  const { budgets, transactions, profile, selectedMonth, saveBudget, deleteBudget, language, t } =
    usePaisaFlow();

  const [period, setPeriod] = useState<BudgetPeriod>('monthly');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetRecord | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>('Food & Dining');
  const [limitStr, setLimitStr] = useState('12000');
  const [formError, setFormError] = useState<string | null>(null);

  const monthExpenses = useMemo(
    () => transactions.filter((t) => t.type === 'expense' && t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of monthExpenses) {
      map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
    }
    return map;
  }, [monthExpenses]);

  const factor = period === 'weekly' ? 0.25 : 1;

  const computedBudgets = useMemo(() => {
    return budgets.map((b) => {
      const limit = Math.round(b.limit * factor);
      const rawSpent = spentByCategory.get(b.category) ?? 0;
      const spent = period === 'weekly' ? Math.round(rawSpent * 0.25) : rawSpent;
      const pct = Math.round((spent / Math.max(1, limit)) * 100);
      return { ...b, displayLimit: limit, spent, pct, remaining: limit - spent };
    });
  }, [budgets, spentByCategory, factor, period]);

  const totalLimit = useMemo(
    () => computedBudgets.reduce((acc, b) => acc + b.displayLimit, 0) || Math.round(60000 * factor),
    [computedBudgets, factor]
  );
  const totalSpent = useMemo(
    () => monthExpenses.reduce((acc, t) => acc + t.amount, 0) * factor,
    [monthExpenses, factor]
  );
  const overallPct = Math.min(100, Math.round((totalSpent / Math.max(1, totalLimit)) * 100));
  const topAlert = computedBudgets
    .filter((b) => b.pct >= 80)
    .sort((a, b) => b.pct - a.pct)[0];

  const openNewModal = () => {
    setEditingBudget(null);
    setCategory('Entertainment');
    setLimitStr('5000');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (b: BudgetRecord) => {
    setEditingBudget(b);
    setCategory(b.category);
    setLimitStr(String(b.limit));
    setFormError(null);
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const remainingDays = useMemo(
    () => getRemainingDaysInMonth(selectedMonth, DEFAULT_REFERENCE_DATE),
    [selectedMonth]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const err = await saveBudget(
        category,
        Number(limitStr),
        editingBudget?.period ?? 'monthly',
        editingBudget?.id
      );
      if (err) {
        setFormError(err);
        return;
      }
      setModalOpen(false);
    } catch {
      setFormError('Could not save budget. Please try again.');
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8 flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
            {t.budgetsTitle}
          </h1>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {formatFullMonthYear(selectedMonth)}
          </span>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {t.newBudget}
        </button>
      </header>

      {/* Monthly / Weekly Toggle */}
      <div className="max-w-sm grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
        <button
          type="button"
          onClick={() => setPeriod('monthly')}
          className={`min-h-[40px] rounded-full text-xs font-semibold transition-colors ${
            period === 'monthly'
              ? 'bg-light-surface dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {t.monthly}
        </button>
        <button
          type="button"
          onClick={() => setPeriod('weekly')}
          className={`min-h-[40px] rounded-full text-xs font-semibold transition-colors ${
            period === 'weekly'
              ? 'bg-light-surface dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {t.weekly}
        </button>
      </div>

      {/* Overall Summary + Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <article className="lg:col-span-7 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {period === 'monthly' ? t.monthly : t.weekly} {t.totalBudget}
              </span>
              <p className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatMoney(totalLimit, profile.currency)}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                overallPct >= 90
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {overallPct >= 100 ? t.overLimit : overallPct >= 90 ? t.watchClosely : t.onTrack}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                overallPct >= 90 ? 'bg-warning' : 'bg-light-primary dark:bg-dark-primary'
              }`}
              style={{ width: `${overallPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {t.spent}: {formatMoney(totalSpent, profile.currency)}
            </span>
            <span className="font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              {totalLimit - totalSpent >= 0
                ? `${formatMoney(totalLimit - totalSpent, profile.currency)} ${t.left}`
                : `${formatMoney(totalSpent - totalLimit, profile.currency)} ${t.over}`}
            </span>
          </div>
        </article>

        {topAlert && (
          <div
            role="alert"
            className="lg:col-span-5 rounded-lg bg-warning-container text-on-warning-container p-4 sm:p-5 flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold">
                {topAlert.category} at {topAlert.pct}% of limit
              </span>
              <span className="text-xs tabular-nums leading-relaxed">
                {formatMoney(topAlert.spent, profile.currency)} spent of{' '}
                {formatMoney(topAlert.displayLimit, profile.currency)}{' '}
                {period === 'monthly' ? 'monthly' : 'weekly'} budget
                {remainingDays > 0 ? ` with ${remainingDays} day${remainingDays === 1 ? '' : 's'} left.` : '.'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Category Budgets Grid */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
          {t.categoryBudgets}
        </h2>

        {computedBudgets.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-8 border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-3">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.noBudgetsYet}
            </p>
            <button
              type="button"
              onClick={openNewModal}
              className="min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
            >
              {t.createFirstBudget}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {computedBudgets.map((b) => {
              const Icon = CATEGORY_STYLES[b.category]?.icon;
              const isWarn = b.pct >= 85 && b.pct < 100;
              const isOver = b.pct >= 100;
              const barWidth = Math.min(100, b.pct);
              return (
                <article
                  key={b.id}
                  onClick={() => openEditModal(b)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openEditModal(b);
                    }
                  }}
                  className="cursor-pointer rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {Icon && (
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            isOver
                              ? 'text-light-error dark:text-dark-error'
                              : isWarn
                              ? 'text-warning'
                              : 'text-light-primary dark:text-dark-primary'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {translateCategory(b.category, language)}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        isOver
                          ? 'text-light-error dark:text-dark-error'
                          : isWarn
                          ? 'text-warning'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {formatMoney(b.spent, profile.currency)} /{' '}
                      {formatMoney(b.displayLimit, profile.currency)}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOver
                          ? 'bg-light-error dark:bg-dark-error'
                          : isWarn
                          ? 'bg-warning'
                          : 'bg-light-primary dark:bg-dark-primary'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span>
                      {b.remaining >= 0
                        ? `${formatMoney(b.remaining, profile.currency)} ${t.left}`
                        : `${formatMoney(Math.abs(b.remaining), profile.currency)} ${t.over}`}
                    </span>
                    <span className="font-semibold">{b.pct}%</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Budget Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="budget-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form
            onSubmit={(e) => void handleSave(e)}
            className="w-full max-w-md rounded-xl bg-light-background dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h2
                id="budget-modal-title"
                className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {editingBudget ? t.editBudget : t.newCategoryBudget}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <p className="text-xs px-3 py-2 rounded-md bg-light-error-container text-light-on-error-container">
                {formError}
              </p>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="min-h-[46px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {translateCategory(c, language)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Monthly Limit (INR)
              </span>
              <input
                type="number"
                required
                min="1"
                value={limitStr}
                onChange={(e) => setLimitStr(e.target.value)}
                className="min-h-[46px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
              />
            </label>

            <div className="flex items-center gap-2 pt-2">
              {editingBudget && (
                <button
                  type="button"
                  onClick={() => {
                    void deleteBudget(editingBudget.id);
                    setModalOpen(false);
                  }}
                  aria-label="Delete budget"
                  className="inline-flex items-center justify-center min-h-[46px] w-12 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
              >
                {editingBudget ? t.saveChanges : t.createBudget}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
